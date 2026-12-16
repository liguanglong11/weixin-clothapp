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
    assert.ok(!/https?:\/\//i.test(source), `${path.relative(ROOT, file)} 出现外部 URL`);
  });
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

test('P0.3 视觉 tokens 为纯白、鲜亮绿与直角基底', () => {
  const tokens = fs.readFileSync(path.join(MINI, 'styles/tokens.wxss'), 'utf8');
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  assert.ok(tokens.includes('--color-paper: #FFFFFF'));
  assert.ok(tokens.includes('--color-accent: #15803D'));
  assert.ok(tokens.includes('--color-accent-vivid: #16A34A'));
  assert.ok(tokens.includes('--color-accent-soft: #DCFCE7'));
  assert.ok(tokens.includes('--color-ink: #10261A'));
  assert.ok(tokens.includes('--radius-card: 0rpx'));
  assert.ok(tokens.includes('--radius-panel: 0rpx'));
  assert.ok(tokens.includes('--shadow-card:'));
  assert.ok(tokens.includes('--shadow-float:'));
  assert.ok(tokens.includes('--motion-enter:'));
  for (const oldColor of ['#F4EFE5', '#FAF7F0', '#F6F8F4', '#E8EFE9', '#DDE9E1', '#2D6B53', '#337F62', '#66B89A', '#DDF2E6', '#F4FBF7', '#E7F5ED', '#173B2D', '#456055', '#78877F', '#ECF7F1', '#A44B3B', '#C96649', '#E2B55B', '--color-coral', '--color-sun']) {
    const runtimeHits = miniFiles
      .filter((file) => /\.(js|json|wxml|wxss)$/.test(file))
      .filter((file) => fs.readFileSync(file, 'utf8').includes(oldColor));
    assert.deepEqual(runtimeHits, [], `仍引用旧视觉值 ${oldColor}`);
  }
  assert.equal(appConfig.window.backgroundColor, '#FFFFFF');
  assert.equal(appConfig.window.navigationBarBackgroundColor, '#FFFFFF');
  assert.equal(appConfig.tabBar.backgroundColor, '#FFFFFF');
});

test('首页首屏以大幅写真承载明确的服装租赁业务表达', () => {
  const home = fs.readFileSync(path.join(MINI, 'pages/home/home.wxml'), 'utf8');
  const firstBusiness = home.indexOf('服装租赁');
  const noteIndex = home.indexOf('class="home-section note');
  assert.ok(home.includes('class="hero__image motion-photo motion-d2"'));
  assert.ok(home.includes('hero-copy__heading motion-rise motion-d1'));
  assert.ok(home.includes('hero-copy__display'));
  assert.ok(home.includes('line-slide--left line-delay-1">NEW'));
  assert.ok(home.includes('line-slide--right line-delay-2">SEASON'));
  assert.ok(home.includes('line-slide--left line-delay-2">THE EDIT'));
  assert.ok(home.includes('line-slide--right line-delay-2">STYLE NOTES'));
  assert.ok(home.includes('motion-rise'));
  assert.ok(firstBusiness > -1 && firstBusiness < noteIndex, '服装租赁表达未出现在首屏区域');
  assert.ok(home.includes('件可租造型'));
  assert.ok(home.includes('联系商家确认档期'));
  assert.ok(home.includes('editorial.hero.cta'));
});

test('P0.4 探索页为四大业务入口，不再直接展示服装商品列表', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/explore/explore.js'), 'utf8');
  assert.ok(wxml.includes('wx:for="{{businesses}}"'));
  assert.ok(wxml.includes('class="business-entry business-entry--{{item.align}} motion-rise"'));
  assert.ok(wxml.includes('bindtap="onBusinessTap"'));
  assert.ok(wxml.includes('data-id="{{item.id}}"'));
  assert.ok(wxml.includes('business-entry__title line-slide line-slide--{{item.align}}'));
  assert.ok(wxml.includes('{{item.coverImage}}'));
  assert.ok(wxml.includes('{{item.description}}'));
  assert.ok(wxml.includes('{{item.categoryCount}}') && wxml.includes('{{item.itemCount}}'));
  assert.ok(wxml.includes('参考视觉'));
  assert.ok(wxml.includes('empty-state'));
  assert.ok(!wxml.includes('<product-tile'));
  assert.ok(!wxml.includes('looks__grid'));
  assert.ok(!wxml.includes('onProductSelect'));
  assert.ok(js.includes('content.listBusinesses()'));
  assert.ok(js.includes('listCategoriesByBusiness'));
  assert.ok(js.includes('listServiceItemsByCategory'));
  assert.ok(js.includes('`/pages/business/business?id=${encodeURIComponent(id)}`'));
  assert.ok(js.includes('onBusinessImageError'));
  assert.ok(!/search|query|onSearch/i.test(js));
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
  assert.ok(css.includes('right: 28rpx;') && css.includes('left: 28rpx;'));
  assert.ok(css.includes('background: var(--color-mint);'));
  assert.ok(css.includes('padding: 46rpx 48rpx 34rpx;'));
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
