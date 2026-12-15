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

test('P0.1 探索页已完整移除搜索入口、状态与搜索工具', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const exploreJs = fs.readFileSync(path.join(MINI, 'pages/explore/explore.js'), 'utf8');
  const productJs = fs.readFileSync(path.join(MINI, 'utils/product.js'), 'utf8');
  assert.ok(!/<input\b/i.test(wxml), '探索页仍然存在输入框');
  assert.ok(!/search|搜索|query/i.test(wxml), '探索页仍然存在搜索文案或状态');
  assert.ok(!/search|query|onSearch|hasActiveFilter|filter-note/i.test(exploreJs));
  assert.ok(!/search|normalizeQuery|matchesQuery/i.test(productJs));
  assert.equal(fs.existsSync(path.join(MINI, 'assets/icons/search.png')), false);
});

test('P0.1 视觉 tokens 已切换为白底绿色体系', () => {
  const tokens = fs.readFileSync(path.join(MINI, 'styles/tokens.wxss'), 'utf8');
  const appConfig = JSON.parse(fs.readFileSync(path.join(MINI, 'app.json'), 'utf8'));
  assert.ok(tokens.includes('--color-paper: #F6F8F4'));
  assert.ok(tokens.includes('--color-accent: #2D6B53'));
  for (const oldColor of ['#F4EFE5', '#FAF7F0', '#E8DFD0', '#C96649', '#E2B55B', '#EAC7B9', '--color-coral', '--color-sun']) {
    const runtimeHits = miniFiles
      .filter((file) => /\.(js|json|wxml|wxss)$/.test(file))
      .filter((file) => fs.readFileSync(file, 'utf8').includes(oldColor));
    assert.deepEqual(runtimeHits, [], `仍引用旧视觉值 ${oldColor}`);
  }
  assert.equal(appConfig.window.backgroundColor, '#F6F8F4');
  assert.equal(appConfig.tabBar.backgroundColor, '#FFFFFF');
  assert.ok(!['#F4EFE5', '#FAF7F0'].includes(appConfig.window.navigationBarBackgroundColor));
});

test('首页首屏以大幅写真承载明确的服装租赁业务表达', () => {
  const home = fs.readFileSync(path.join(MINI, 'pages/home/home.wxml'), 'utf8');
  const firstBusiness = home.indexOf('服装租赁');
  const noteIndex = home.indexOf('class="home-section note');
  assert.ok(home.includes('class="hero__image"'));
  assert.ok(firstBusiness > -1 && firstBusiness < noteIndex, '服装租赁表达未出现在首屏区域');
  assert.ok(home.includes('件可租造型'));
  assert.ok(home.includes('联系商家确认档期'));
  assert.ok(home.includes('editorial.hero.cta'));
});

test('探索结果是一列纵向画册流，图片、名称、简介与价格交错呈现', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'pages/explore/explore.js'), 'utf8');
  assert.ok(wxml.includes('class="look look--{{item.layout}}"'));
  assert.ok(wxml.includes('look__image'));
  assert.ok(wxml.includes('look__name'));
  assert.ok(wxml.includes('look__excerpt'));
  assert.ok(wxml.includes('look__price'));
  assert.ok(!wxml.includes('results__grid'));
  assert.ok(!wxml.includes('<swiper'));
  assert.ok(js.includes("const LOOK_LAYOUTS = ['right', 'wide', 'left']"));
  assert.ok(js.includes("layout: index === 0 ? 'lead'"));
});

test('联系商家面板使用本地统一图标且不再含 emoji 或胶囊拖拽条', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.js'), 'utf8');
  for (const icon of ['phone.png', 'wechat.png', 'copy.png', 'close.png']) {
    assert.ok(wxml.includes(`/assets/icons/${icon}`), `联系面板未使用 ${icon}`);
  }
  assert.ok(!/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(wxml), '联系面板出现 emoji 符号');
  assert.ok(!wxml.includes('contact__handle'));
  assert.ok(js.includes('wx.setClipboardData'));
});

test('我的页面采用屿光编辑部与封底式编辑排版，不使用出版社表述', () => {
  const wxml = fs.readFileSync(path.join(MINI, 'pages/profile/profile.wxml'), 'utf8');
  assert.ok(wxml.includes('屿光编辑部'));
  assert.ok(wxml.includes('腰封'));
  assert.ok(wxml.includes('封底手记'));
  assert.ok(wxml.includes('我的收藏'));
  assert.ok(!wxml.includes('出版社'));
});
