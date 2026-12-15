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

test('P0.2 视觉 tokens 为纯白底、清新绿与悬浮阴影', () => {
  const tokens = fs.readFileSync(path.join(MINI, 'styles/tokens.wxss'), 'utf8');
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  assert.ok(tokens.includes('--color-paper: #FFFFFF'));
  assert.ok(tokens.includes('--color-accent: #337F62'));
  assert.ok(tokens.includes('--color-mint: #F4FBF7'));
  assert.ok(tokens.includes('--shadow-card:'));
  assert.ok(tokens.includes('--shadow-float:'));
  assert.ok(tokens.includes('--motion-enter:'));
  for (const oldColor of ['#F4EFE5', '#FAF7F0', '#F6F8F4', '#E8EFE9', '#DDE9E1', '#2D6B53', '#C96649', '#E2B55B', '--color-coral', '--color-sun']) {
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
  assert.ok(home.includes('motion-rise'));
  assert.ok(firstBusiness > -1 && firstBusiness < noteIndex, '服装租赁表达未出现在首屏区域');
  assert.ok(home.includes('件可租造型'));
  assert.ok(home.includes('联系商家确认档期'));
  assert.ok(home.includes('editorial.hero.cta'));
});

test('探索页恢复双列紧凑画册，图片、名称、价格与动效层次保留', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/explore/explore.js'), 'utf8');
  assert.ok(wxml.includes('class="looks__grid"'));
  assert.ok(wxml.includes('class="looks__column"'));
  assert.ok(wxml.includes('bindtap="onProductSelect"'));
  assert.ok(wxml.includes('data-id="{{item.id}}"'));
  assert.ok(wxml.includes('motion-rise'));
  assert.ok(wxml.includes('/assets/icons/chevron-down.png'));
  assert.ok(!wxml.includes('look--{{item.layout}}'));
  assert.ok(!wxml.includes('<swiper'));
  assert.ok(js.includes("const GRID_VARIANTS = ['tall', 'square', 'short', 'wide', 'tall', 'short', 'square', 'tall', 'short', 'wide']"));
  assert.ok(js.includes('const leftColumn = items.filter'));
  assert.ok(js.includes('offsetTop: index === 1'));
  assert.ok(js.includes('enterDelay: 40 + index * 40'));
});

test('联系商家面板使用悬浮卡片、独立内外边距与进出场过渡', () => {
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
  assert.ok(!css.includes('backdrop-filter'));
});

test('我的页面增强编辑部封底排版，并默认收起租赁方式', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/profile/profile.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/profile/profile.js'), 'utf8');
  assert.ok(wxml.includes('屿光编辑部'));
  assert.ok(wxml.includes('腰封'));
  assert.ok(wxml.includes('封底手记'));
  assert.ok(wxml.includes('我的收藏'));
  assert.ok(wxml.includes('menu-row--toggle'));
  assert.ok(wxml.includes('guide-collapse'));
  assert.ok(wxml.includes('bindtap="toggleGuide"'));
  assert.ok(wxml.includes('colophon__plate motion-photo motion-d3'));
  assert.ok(js.includes('guideOpen: false'));
  assert.ok(js.includes('toggleGuide()'));
  assert.ok(!wxml.includes('出版社'));
});

test('P0.2 全站无 Emoji/箭头字形，且没有毛玻璃或 CSS 渐变', () => {
  const runtimeFiles = miniFiles.filter((file) => /\.(js|json|wxml|wxss)$/.test(file));
  runtimeFiles.forEach((file) => {
    const source = fs.readFileSync(file, 'utf8');
    assert.ok(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}]/u.test(source), `${path.relative(ROOT, file)} 存在 Emoji 或箭头字形`);
    assert.ok(!/backdrop-filter|linear-gradient|radial-gradient/i.test(source), `${path.relative(ROOT, file)} 存在毛玻璃或渐变`);
  });
});

test('P0.2 动效基础包含关键帧、悬浮阴影与减少动态效果降级', () => {
  const css = fs.readFileSync(path.join(MINI, 'app.wxss'), 'utf8');
  assert.ok(css.includes('@keyframes p02-rise'));
  assert.ok(css.includes('@keyframes p02-photo'));
  assert.ok(css.includes('.motion-rise'));
  assert.ok(css.includes('.motion-photo'));
  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes('animation: none !important'));
  for (const page of ['home', 'explore', 'detail', 'favorites', 'profile']) {
    const wxml = fs.readFileSync(path.join(MINI, `pages/${page}/${page}.wxml`), 'utf8');
    assert.ok(wxml.includes('motion-'), `${page}.wxml 未使用入场动效类`);
  }
  const tokens = fs.readFileSync(path.join(MINI, 'styles/tokens.wxss'), 'utf8');
  assert.ok(tokens.includes('--shadow-soft:'));
  assert.ok(tokens.includes('--shadow-card:'));
  assert.ok(tokens.includes('--shadow-float:'));
});
