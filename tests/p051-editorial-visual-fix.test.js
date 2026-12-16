'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MINI = path.join(ROOT, 'miniprogram');
const content = require('../miniprogram/data/index.js');

function read(relative) {
  return fs.readFileSync(path.join(MINI, relative), 'utf8');
}

function walkFiles(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(absolute, out);
    else out.push(absolute);
  });
  return out;
}

test('P0.5.1 十九个项目都有4张以上不同图片，封面 reference 严格来自首图', () => {
  const items = content.serviceItems;
  assert.equal(items.length, 19);
  assert.ok(items.every((item) => item.images.length >= 4), '每个项目至少 4 张图');
  assert.equal(items.reduce((total, item) => total + item.images.length, 0), 79);
  assert.equal(new Set(items.flatMap((item) => item.images.map((image) => image.src))).size, 75);
  items.forEach((item) => {
    assert.equal(new Set(item.images.map((image) => image.src)).size, item.images.length, item.id + ' 图片不可重复');
    assert.equal(item.cover, item.images[0].src);
    assert.equal(item.coverReference, item.images[0].reference === true, item.id + ' coverReference 必须取首图自身状态');
  });
  assert.equal(items.filter((item) => item.businessId === 'clothing').every((item) => item.coverReference === false), true);
  assert.equal(items.filter((item) => item.businessId !== 'clothing').every((item) => item.coverReference === true), true);
});

test('P0.5.1 25 张补充参考图均有逐图来源/许可，P0.5.2 起正式图统一为同尺寸 JPEG', () => {
  const newClothing = [];
  const newServices = [];
  content.serviceItems.forEach((item) => {
    item.images.forEach((image) => {
      if (image.src.startsWith('/assets/images/references/clothing/')) newClothing.push(image);
      else if (image.src.startsWith('/assets/images/references/') && image.reference !== true) throw new Error('参考目录图片缺少 reference');
      if (image.src.startsWith('/assets/images/references/') && image.sourceId) newServices.push(image);
    });
  });
  assert.equal(newClothing.length, 18);
  assert.equal(newServices.length, 55);
  assert.equal(new Set(newServices.map((image) => image.src)).size, 55, '55 张 reference 的 src 必须唯一');
  newClothing.forEach((image) => {
    assert.equal(image.reference, true);
    assert.ok(image.referenceLabel);
    assert.ok(image.sourceId && image.sourceUrl.includes(image.sourceId));
    assert.ok(image.author && image.license === 'Pexels License' && image.licenseUrl === 'https://www.pexels.com/license/');
    assert.ok(image.usage && image.sourceNote);
    assert.ok(fs.existsSync(path.join(MINI, image.src.slice(1))));
  });
  const allAssets = walkFiles(path.join(MINI, 'assets'), []);
  assert.equal(allAssets.filter((file) => /\.jpg$/i.test(file)).length, 77);
  assert.equal(allAssets.filter((file) => /\.webp$/i.test(file)).length, 0);
  const mainFiles = walkFiles(MINI, []);
  const mainBytes = mainFiles.reduce((total, file) => total + fs.statSync(file).size, 0);
  assert.ok(mainBytes < 2 * 1024 * 1024, '主包必须仍低于 2MiB');
  assert.ok(mainBytes < 2_000_000, '为主包留出合理余量');
});

test('P0.5.2 回退无效的 WebP 预览设置与 webp 属性，恢复原 project.config 配置', () => {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.config.json'), 'utf8'));
  assert.equal(config.setting.ignoreUploadUnusedFiles, true);
  assert.equal('ignoreDevUnusedFiles' in config.setting, false);
  assert.deepEqual(config.packOptions.include, []);
  assert.ok(config.miniprogramRoot === 'miniprogram/');
  const files = walkFiles(MINI, []).filter((file) => file.endsWith('.wxml'));
  files.forEach((file) => {
    const text = fs.readFileSync(file, 'utf8');
    assert.equal(/<image\b[^>]*\bwebp=/.test(text), false, path.relative(MINI, file) + ' 不应保留无效 webp 属性');
  });
});

test('P0.5.1 详情首图有 credit 行，联系卡片有真实内层容器与至少16px内距', () => {
  const detail = read('pages/detail/detail.wxml');
  const contactWxml = read('components/contact-sheet/contact-sheet.wxml');
  const contactCss = read('components/contact-sheet/contact-sheet.wxss');
  assert.ok(detail.includes('class="detail-shot__credit detail-head__credit"'));
  assert.ok(detail.includes('{{product.gallery[0].author}}') && detail.includes('{{product.gallery[0].license}}'));
  assert.ok(contactWxml.includes('class="contact__panel"') && contactWxml.includes('class="contact__inner"'));
  assert.ok(contactCss.includes('right: 16px;') && contactCss.includes('left: 16px;') && contactCss.includes('bottom: 16px;'));
  assert.ok(contactCss.includes('padding: 24px 24px 20px;'));
  assert.ok(contactCss.includes('padding: 20px 20px 16px;'));
  assert.ok(contactCss.includes('max-height: calc(100vh - 32px);'));
  assert.ok(contactCss.includes('.contact__inner {'));
});
