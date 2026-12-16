'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MINI = path.join(ROOT, 'miniprogram');

function walk(dir) {
  const result = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walk(target));
    else result.push(target);
  });
  return result;
}

const miniFiles = walk(MINI);

test('app.json 声明的页面和全局组件文件完整', () => {
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  assert.deepEqual(appConfig.pages, [
    'pages/home/home',
    'pages/explore/explore',
    'pages/business/business',
    'pages/category/category',
    'pages/favorites/favorites',
    'pages/profile/profile',
    'pages/detail/detail'
  ]);
  appConfig.pages.forEach((pagePath) => {
    ['.js', '.json', '.wxml', '.wxss'].forEach((ext) => {
      assert.ok(fs.existsSync(path.join(MINI, `${pagePath}${ext}`)), `${pagePath}${ext} 缺失`);
    });
  });
  appConfig.pages.forEach((pagePath) => {
    const pageConfig = JSON.parse(fs.readFileSync(path.join(MINI, `${pagePath}.json`), 'utf8'));
    Object.values(pageConfig.usingComponents || {}).forEach((componentPath) => {
      const base = path.join(MINI, componentPath.replace(/^\//, ''));
      ['.js', '.json', '.wxml', '.wxss'].forEach((ext) => {
        assert.ok(fs.existsSync(`${base}${ext}`), `${componentPath}${ext} 缺失`);
      });
    });
  });
  assert.equal(appConfig.tabBar.custom, true);
  assert.equal(appConfig.tabBar.list.length, 4);
  appConfig.tabBar.list.forEach((item) => {
    assert.ok(appConfig.pages.includes(item.pagePath));
  });
  ['index.js', 'index.json', 'index.wxml', 'index.wxss'].forEach((name) => {
    assert.ok(fs.existsSync(path.join(MINI, 'custom-tab-bar', name)), `custom-tab-bar/${name} 缺失`);
  });
});

test('WXML 中出现的页面/组件事件处理函数均有定义', () => {
  const handlerRe = /\b(?:bind|catch|capture-bind|capture-catch)(?::?[a-zA-Z-]+)="([^"]+)"/g;
  const wxmlFiles = miniFiles.filter((file) => file.endsWith('.wxml'));
  const missing = [];
  wxmlFiles.forEach((file) => {
    const source = fs.readFileSync(file, 'utf8');
    const jsFile = file.replace(/\.wxml$/, '.js');
    assert.ok(fs.existsSync(jsFile), `缺少配对 JS：${path.relative(ROOT, jsFile)}`);
    const js = fs.readFileSync(jsFile, 'utf8');
    let match;
    while ((match = handlerRe.exec(source))) {
      const handler = match[1];
      if (/[{}]/.test(handler)) continue;
      const defined = new RegExp(`\\b${handler}\\s*\\(`).test(js);
      if (!defined) missing.push(`${path.relative(ROOT, file)} → ${handler}`);
    }
  });
  assert.deepEqual(missing, []);
});

test('页面使用的自定义组件都已在对应页面 JSON 中注册', () => {
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  const localComponents = ['product-tile', 'empty-state', 'contact-sheet'];
  appConfig.pages.forEach((pagePath) => {
    const wxml = fs.readFileSync(path.join(MINI, `${pagePath}.wxml`), 'utf8');
    const pageConfig = JSON.parse(fs.readFileSync(path.join(MINI, `${pagePath}.json`), 'utf8'));
    localComponents.forEach((componentName) => {
      if (new RegExp(`<${componentName}(?=[\\s>])`).test(wxml)) {
        assert.ok(
          pageConfig.usingComponents && pageConfig.usingComponents[componentName],
          `${pagePath} 使用了 ${componentName} 但未注册`
        );
      }
    });
  });
  assert.equal(appConfig.usingComponents, undefined);
});

test('所有静态 /assets 资源引用均指向真实本地文件', () => {
  const assetRe = /\/assets\/[A-Za-z0-9_./-]+\.(?:png|jpg|jpeg|webp|svg)/g;
  const missing = [];
  miniFiles.filter((file) => /\.(js|json|wxml|wxss)$/.test(file)).forEach((file) => {
    const source = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = assetRe.exec(source))) {
      const assetPath = path.join(MINI, match[0].replace(/^\//, ''));
      if (!fs.existsSync(assetPath)) missing.push(`${path.relative(ROOT, file)} → ${match[0]}`);
    }
  });
  assert.deepEqual(missing, []);
});

test('原型不依赖远程图片、网络请求或云服务', () => {
  const runtimeFiles = miniFiles.filter((file) => /\.(js|json|wxml|wxss)$/.test(file));
  runtimeFiles.forEach((file) => {
    const source = fs.readFileSync(file, 'utf8');
    assert.ok(!/wx\.(?:request|uploadFile|downloadFile|connectSocket|cloud)\b/.test(source), `${path.relative(ROOT, file)} 出现本阶段禁止的网络/云 API`);
    const metadataUrls = source.replace(/"(?:sourceUrl|licenseUrl)"\s*:\s*"[^"]+"/g, '');
    assert.ok(!/https?:\/\//i.test(metadataUrls), `${path.relative(ROOT, file)} 出现未许可的外部 URL（仅 sourceUrl/licenseUrl 元数据可保留）`);
  });
  const allJsonMetadata = miniFiles.filter((file) => file.endsWith('.js')).map((file) => fs.readFileSync(file, 'utf8')).join('\n');
  assert.ok(allJsonMetadata.includes('https://www.pexels.com/license/'));
  assert.ok(allJsonMetadata.includes('https://www.pexels.com/photo/'));
  const contactJs = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.js'), 'utf8');
  assert.ok(contactJs.includes('wx.setClipboardData'));
});

test('project.config.json 指向原生小程序根目录且主包小于 2MB', () => {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.config.json'), 'utf8'));
  assert.equal(config.compileType, 'miniprogram');
  assert.equal(config.miniprogramRoot, 'miniprogram/');
  assert.ok(config.libVersion);
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  assert.notEqual(appConfig.style, 'v2');
  const bytes = miniFiles.reduce((total, file) => total + fs.statSync(file).size, 0);
  assert.ok(bytes < 2 * 1024 * 1024, `主包体积 ${(bytes / 1024).toFixed(1)} KB 超过 2MB`);
});

test('探索页已完整移除搜索入口、状态与搜索工具', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const exploreJs = fs.readFileSync(path.join(MINI, 'pages/explore/explore.js'), 'utf8');
  const productJs = fs.readFileSync(path.join(MINI, 'utils/product.js'), 'utf8');
  assert.ok(!/<input\b/i.test(wxml), '探索页仍然存在输入框');
  assert.ok(!/search|搜索|query/i.test(wxml), '探索页仍然存在搜索文案或状态');
  assert.ok(!/search|query|onSearch|hasActiveFilter|filter-note/i.test(exploreJs));
  assert.ok(!/search|normalizeQuery|matchesQuery/i.test(productJs));
  assert.equal(fs.existsSync(path.join(MINI, 'assets/icons/search.png')), false);
});

test('P0.5 视觉 tokens：工作室深绿 + 四个独立业务色，统一 tone 变量与直角基底', () => {
  const tokens = fs.readFileSync(path.join(MINI, 'styles/tokens.wxss'), 'utf8');
  const tones = fs.readFileSync(path.join(MINI, 'styles/business-tones.wxss'), 'utf8');
  const appCss = fs.readFileSync(path.join(MINI, 'app.wxss'), 'utf8');
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  assert.ok(appCss.includes('@import "./styles/business-tones.wxss";'));
  for (const pair of [
    '--color-studio: #173B2D', '--color-biz-clothing: #15803D', '--color-biz-clothing-soft: #E6F5EC',
    '--color-biz-makeup: #D83D68', '--color-biz-makeup-soft: #FCE8EC',
    '--color-biz-travel: #2875C7', '--color-biz-travel-soft: #E5F1FC',
    '--color-biz-handcraft: #C87519', '--color-biz-handcraft-soft: #FFF0D9'
  ]) assert.ok(tokens.includes(pair), `缺少 ${pair}`);
  assert.ok(tokens.includes('--color-paper: #FFFFFF'));
  assert.ok(tokens.includes('--color-ink: #173B2D'));
  assert.ok(tokens.includes('--color-accent: #173B2D'));
  assert.ok(tokens.includes('--color-accent-vivid: #173B2D'));
  assert.ok(tokens.includes('--radius-card: 0rpx'));
  assert.ok(tokens.includes('--radius-panel: 0rpx'));
  assert.ok(!tokens.includes('--color-accent: #15803D'));
  assert.ok(!tokens.includes('#16A34A'));
  for (const [id, token] of [['clothing', 'clothing'], ['makeup', 'makeup'], ['travel', 'travel'], ['handcraft', 'handcraft']]) {
    assert.ok(tones.includes(`.tone-${id}`) && tones.includes(`--color-biz-${token}`));
  }
  for (const oldColor of ['#F4EFE5', '#FAF7F0', '#F6F8F4', '#E8EFE9', '#DDE9E1', '#2D6B53', '#337F62', '#66B89A', '#DDF2E6', '#F4FBF7', '#E7F5ED', '#456055', '#78877F', '#ECF7F1', '#A44B3B', '#C96649', '#E2B55B', '--color-coral', '--color-sun']) {
    const runtimeHits = miniFiles
      .filter((file) => /\.(js|json|wxml|wxss)$/.test(file))
      .filter((file) => fs.readFileSync(file, 'utf8').includes(oldColor));
    assert.deepEqual(runtimeHits, [], `仍引用旧视觉值 ${oldColor}`);
  }
  assert.equal(appConfig.window.backgroundColor, '#FFFFFF');
  assert.equal(appConfig.window.navigationBarBackgroundColor, '#FFFFFF');
  assert.equal(appConfig.tabBar.backgroundColor, '#FFFFFF');
});

test('P0.5.1 首页恢复 P0.3 海报、章节、编辑手记、色彩手记，同时保留四业务同级索引', () => {
  const home = fs.readFileSync(path.join(MINI, 'pages/home/home.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/home/home.js'), 'utf8');
  const css = fs.readFileSync(path.join(MINI, 'pages/home/home.wxss'), 'utf8');
  assert.ok(home.includes('class="hero"'));
  assert.ok(home.includes('class="hero__image motion-photo motion-d2"'));
  assert.ok(home.includes('{{editorial.hero.image}}'));
  assert.ok(home.includes('class="hero-copy"'));
  assert.ok(home.includes('class="hero-copy__display"'));
  assert.ok(home.includes('line-slide--left line-delay-1">ISOLA'));
  assert.ok(home.includes('line-slide--right line-delay-2">STUDIO'));
  assert.ok(home.includes('{{editorial.hero.title}}') && home.includes('{{editorial.hero.titleEn}}'));
  assert.ok(home.includes('{{editorial.hero.subtitle}}'));
  assert.ok(home.includes('class="studio-cover__index motion-rise motion-d3"'));
  assert.ok(home.includes('class="studio-cover__index-item tone-{{item.id}}"'));
  assert.equal((home.match(/class="studio-cover__index-item tone-/g) || []).length, 1);
  assert.equal((home.match(/wx:for="\{\{businesses\}\}"/g) || []).length, 1);
  assert.ok(home.includes('class="chapters__grid"'));
  assert.ok(home.includes('wx:for="{{chapterLeft}}"') && home.includes('wx:for="{{chapterRight}}"'));
  assert.ok(home.includes('chapter chapter--{{item.variant}}'));
  assert.ok(home.includes(`{{item.offsetTop ? 'chapter--offset' : ''}}`));
  assert.ok(home.includes('{{item.coverReference}}'));
  assert.ok(home.includes('class="section-marker"') && home.includes('home-display__word'));
  assert.ok(home.includes('{{editorial.note.title}}') && home.includes('{{editorial.note.body}}'));
  assert.ok(home.includes('{{editorial.mood.image}}') && home.includes('{{editorial.mood.title}}'));
  assert.ok(home.includes('bindtap="goBusiness"'));
  assert.ok(home.includes('home-footer__brandnote') && home.includes('非已确认商用品牌信息'));
  assert.ok(!home.includes('class="studio-grid"'));
  assert.ok(!home.includes('class="studio-card'));
  assert.ok(!home.includes('curated__grid'));
  assert.ok(!home.includes('service-band'));
  assert.ok(!home.includes('件可租造型'));
  assert.ok(css.includes('height: 600rpx;') && css.includes('margin: -70rpx 24rpx 0;'));
  assert.ok(css.includes('.chapters__grid {') && css.includes('width: calc(50% - 14rpx);'));
  assert.ok(css.includes('.chapter--tall .chapter__media') && css.includes('padding-top: 125%;'));
  assert.ok(css.includes('.chapter--short .chapter__media') && css.includes('padding-top: 100%;'));
  assert.ok(css.includes('.chapter--square .chapter__media') && css.includes('padding-top: 110%;'));
  assert.ok(css.includes('.chapter--offset') && css.includes('margin-top: 64rpx;'));
  assert.ok(css.includes('.studio-cover__index {') && css.includes('display: flex'));
  assert.ok(js.includes('content.listBusinesses()'));
  assert.ok(js.includes('chapterLeft') && js.includes('chapterRight'));
  assert.ok(js.includes('onHeroError') && js.includes('onMoodError') && js.includes('onChapterImageError'));
  assert.ok(js.includes('setExploreTarget({ businessId: id })'));
  assert.ok(js.includes("wx.switchTab({ url: '/pages/explore/explore' })"));
  assert.ok(!js.includes('goClothing()'));
});

test('P0.5 探索页是四项同级业务 Tab，服装保留二级分类，其他业务直接列项目', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/explore/explore.js'), 'utf8');
  assert.ok(wxml.includes(`class="biz-tab tone-{{item.id}} {{activeBusinessId === item.id ? 'biz-tab--active' : ''}}"`));
  assert.ok(wxml.includes('bindtap="onBusinessTap"'));
  assert.ok(wxml.includes('wx:for="{{businesses}}"'));
  assert.ok(wxml.includes("wx:if=\"{{activeBusinessId === 'clothing'}}\""));
  assert.ok(wxml.includes('wx:for="{{categoryTabs}}"'));
  assert.ok(wxml.includes('bindtap="onCategoryTap"'));
  assert.ok(wxml.includes('variant="{{item.variant}}"'));
  assert.ok(wxml.includes('show-description="{{true}}"'));
  assert.ok(wxml.includes('<product-tile'));
  assert.ok(wxml.includes('empty-state'));
  assert.ok(wxml.includes("activeBusinessId === 'clothing' ? '先选服装分辑，再看这一辑的造型。' : '选择即看项目 · 无需再经过分类。'"));
  assert.ok(wxml.includes('tone-{{activeBusinessId}}'));
  assert.ok(js.includes('takeExploreTarget'));
  assert.ok(js.includes('applyBusiness('));
  assert.ok(js.includes('CARD_VARIANTS'));
  assert.ok(js.includes("CARD_VARIANTS = ['compact', 'short', 'square', 'tall']"));
  assert.ok(js.includes('offsetTop: index % 4 === 1'));
  assert.ok(js.includes('coverReference: Boolean(item.images'));
  assert.ok(js.includes("business.id === 'clothing'"));
  assert.ok(js.includes(`content.listCategoriesByBusiness('clothing')`));
  assert.ok(js.includes('content.listServiceItemsByCategory(activeCategoryId)'));
  assert.ok(js.includes('content.listServiceItemsByBusiness(business.id)'));
  assert.ok(!js.includes('/pages/business/business?id='));
  assert.ok(!js.includes('/pages/category/category?id='));
  assert.ok(!/search|query|onSearch/i.test(js));
  assert.ok(!wxml.includes('business-entry'));
  assert.ok(wxml.includes('class="looks__grid"'));
});

test('联系商家面板以更大的卡片内边距重排，并保留进出场过渡', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.js'), 'utf8');
  const css = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.wxss'), 'utf8');
  for (const icon of ['phone.png', 'wechat.png', 'copy.png', 'close.png']) {
    assert.ok(wxml.includes(`/assets/icons/${icon}`), `联系面板未使用 ${icon}`);
  }
  assert.ok(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(wxml), '联系面板出现 emoji 符号');
  assert.ok(!wxml.includes('contact__handle'));
  assert.ok(js.includes('wx.setClipboardData'));
  assert.ok(wxml.includes('wx:if="{{rendered}}"'));
  assert.ok(wxml.includes('contact--shown'));
  assert.ok(js.includes('rendered: false'));
  assert.ok(js.includes('shown: false'));
  assert.ok(js.includes('revealSheet()'));
  assert.ok(js.includes('hideSheet()'));
  assert.ok(css.includes('transition: transform 320ms'));
  assert.ok(wxml.includes('class="contact__inner"'));
  assert.ok(css.includes('right: 16px;') && css.includes('left: 16px;') && css.includes('bottom: 16px;'));
  assert.ok(css.includes('.contact__inner {') && css.includes('padding: 24px 24px 20px;'));
  assert.ok(css.includes('padding-bottom: calc(20px + env(safe-area-inset-bottom));'));
  assert.ok(css.includes('padding: 20px 20px 16px;'));
  assert.ok(css.includes('max-height: calc(100vh - 32px);'));
  assert.ok(css.includes('background: var(--color-mint);'));
  assert.ok(css.includes('padding: 24rpx 28rpx 26rpx;'));
  assert.ok(!css.includes('border-radius: 24rpx'));
  assert.ok(!css.includes('backdrop-filter'));
});

test('我的页面增强编辑部封底与腰封，并默认收起租赁方式', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/profile/profile.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/profile/profile.js'), 'utf8');
  const css = fs.readFileSync(path.join(MINI, 'pages/profile/profile.wxss'), 'utf8');
  assert.ok(wxml.includes('屿光编辑部'));
  assert.ok(wxml.includes('腰封'));
  assert.ok(wxml.includes('封底手记'));
  assert.ok(wxml.includes('我的收藏'));
  assert.ok(wxml.includes('menu-row--toggle'));
  assert.ok(wxml.includes('guide-collapse'));
  assert.ok(wxml.includes('bindtap="toggleGuide"'));
  assert.ok(wxml.includes('colophon__plate motion-photo motion-d3'));
  assert.ok(wxml.includes('colophon__display'));
  assert.ok(wxml.includes('colophon__display-word line-slide line-slide--left'));
  assert.ok(wxml.includes('colophon__display-issue line-slide line-slide--right'));
  assert.ok(wxml.includes('obi__back'));
  assert.ok(wxml.includes('obi__serial'));
  assert.ok(wxml.includes("guide-collapse {{guideOpen ? 'guide-collapse--open' : ''}}"));
  assert.ok(css.includes('background-color 320ms ease'));
  assert.ok(css.includes('.guide-collapse--open'));
  assert.ok(js.includes('guideOpen: false'));
  assert.ok(js.includes('toggleGuide()'));
  assert.ok(!wxml.includes('出版社'));
});

test('P0.3 全站无 Emoji/箭头与毛玻璃，纸张纹理仅用于我的封面', () => {
  const runtimeFiles = miniFiles.filter((file) => /\.(js|json|wxml|wxss)$/.test(file));
  const gradientFiles = [];
  runtimeFiles.forEach((file) => {
    const source = fs.readFileSync(file, 'utf8');
    assert.ok(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]/u.test(source), `${path.relative(ROOT, file)} 存在 Emoji 或箭头字形`);
    assert.ok(!/backdrop-filter/i.test(source), `${path.relative(ROOT, file)} 存在毛玻璃`);
    if (/(?:linear|radial)-gradient/i.test(source)) gradientFiles.push(path.relative(ROOT, file));
  });
  assert.deepEqual(gradientFiles, ['miniprogram/pages/profile/profile.wxss']);
  assert.ok(fs.readFileSync(path.join(MINI, 'pages/profile/profile.wxss'), 'utf8').includes('repeating-linear-gradient'));
});

test('P0.3 大字左右入场与页面重进重放均有实现，并保留减少动效降级', () => {
  const css = fs.readFileSync(path.join(MINI, 'app.wxss'), 'utf8');
  assert.ok(css.includes('@keyframes p03-rise'));
  assert.ok(css.includes('@keyframes p03-photo'));
  assert.ok(css.includes('@keyframes p03-line-left'));
  assert.ok(css.includes('@keyframes p03-line-right'));
  assert.ok(css.includes('translate3d(-112vw, 0, 0)'));
  assert.ok(css.includes('translate3d(112vw, 0, 0)'));
  assert.ok(css.includes('.motion-on .motion-rise'));
  assert.ok(css.includes('.motion-on .motion-photo'));
  assert.ok(css.includes('.motion-on .line-slide--left'));
  assert.ok(css.includes('.motion-on .line-slide--right'));
  assert.ok(css.includes('.line-window'));
  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes('animation: none !important'));
  for (const page of ['home', 'explore', 'detail', 'favorites', 'profile']) {
    const wxml = fs.readFileSync(path.join(MINI, `pages/${page}/${page}.wxml`), 'utf8');
    const js = fs.readFileSync(path.join(MINI, `pages/${page}/${page}.js`), 'utf8');
    assert.ok(wxml.includes('motion-'), `${page}.wxml 未使用入场动效类`);
    assert.ok(wxml.includes('motion-on'), `${page}.wxml 的根节点未接收 motionOn 重放状态`);
    assert.ok(wxml.includes('line-slide--left') && wxml.includes('line-slide--right'), `${page}.wxml 未安排左右交替大字`);
    assert.ok(js.includes('motionOn: false'), `${page}.js 未初始化 motionOn`);
    assert.ok(js.includes('onHide()'), `${page}.js 缺少 onHide 重置`);
  }
  const tokens = fs.readFileSync(path.join(MINI, 'styles/tokens.wxss'), 'utf8');
  assert.ok(tokens.includes('--shadow-soft:'));
  assert.ok(tokens.includes('--shadow-card:'));
  assert.ok(tokens.includes('--shadow-float:'));
});

test('P0.3 详情后续照片只在进入视口后显示，并有 observer 生命周期管理', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/detail/detail.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/detail/detail.js'), 'utf8');
  assert.ok(wxml.includes('detail-shot detail-shot--{{item.layout}} gallery-reveal'));
  assert.ok(wxml.includes('is-revealed'));
  assert.ok(wxml.includes('data-index="{{index}}"'));
  assert.ok(wxml.includes('detail-hero__stamp'));
  assert.ok(js.includes('createIntersectionObserver'));
  assert.ok(js.includes('nativeMode: true'));
  assert.ok(js.includes("observe('.gallery-reveal'"));
  assert.ok(js.includes('relativeToViewport'));
  assert.ok(js.includes('stopGalleryObserver'));
  assert.ok(js.includes('onUnload()'));
  assert.ok(js.includes('onHide()'));
});
