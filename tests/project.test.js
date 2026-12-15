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
  Object.values(appConfig.usingComponents).forEach((componentPath) => {
    const base = path.join(MINI, componentPath.replace(/^\//, ''));
    ['.js', '.json', '.wxml', '.wxss'].forEach((ext) => {
      assert.ok(fs.existsSync(`${base}${ext}`), `${componentPath}${ext} 缺失`);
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
