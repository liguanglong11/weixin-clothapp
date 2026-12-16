'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MINI = path.join(ROOT, 'miniprogram');
const ROLLBACK = path.join(ROOT, 'rollback', 'p0.5.1-webp');
const content = require('../miniprogram/data/index.js');

function walkFiles(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(absolute, out);
    else out.push(absolute);
  });
  return out;
}

test('P0.5.2 正式图片资源为 77 张 JPEG，全部被引用且路径存在，.webp 引用为 0', () => {
  const refs = new Set([
    ...content.serviceItems.flatMap((item) => item.images.map((image) => image.src)),
    content.editorial.hero.image,
    content.editorial.mood.image
  ]);
  assert.equal(refs.size, 77);
  assert.ok([...refs].every((src) => src.endsWith('.jpg')));
  refs.forEach((src) => assert.ok(fs.existsSync(path.join(MINI, src.slice(1))), src + ' 文件不存在'));
  const assets = walkFiles(path.join(MINI, 'assets', 'images'), []);
  const jpgs = assets.filter((file) => /\.jpg$/i.test(file));
  const webps = assets.filter((file) => /\.webp$/i.test(file));
  assert.equal(jpgs.length, 77);
  assert.equal(webps.length, 0);
  const relJpgs = new Set(jpgs.map((file) => path.relative(MINI, file).split(path.sep).join('/')));
  assert.deepEqual(relJpgs, new Set([...refs].map((src) => src.slice(1))));
  const textFiles = walkFiles(MINI, []).filter((file) => /\.(?:js|json|wxml|wxss)$/i.test(file));
  textFiles.forEach((file) => {
    assert.equal(fs.readFileSync(file, 'utf8').includes('.webp'), false, path.relative(MINI, file) + ' 仍引用 .webp');
  });
});

test('P0.5.2 旧 WebP 仍以 77 个文件保留在 rollback，全部有对应 JPG', () => {
  const rollbackImages = walkFiles(path.join(ROLLBACK, 'miniprogram', 'assets', 'images'), []);
  const webps = rollbackImages.filter((file) => /\.webp$/i.test(file));
  assert.equal(webps.length, 77);
  webps.forEach((file) => {
    const rel = path.relative(path.join(ROLLBACK, 'miniprogram'), file).split(path.sep).join('/');
    assert.ok(fs.existsSync(path.join(MINI, rel.replace(/\.webp$/i, '.jpg'))), rel + ' 没有对应 jpg');
  });
  assert.equal(fs.existsSync(path.join(ROLLBACK, 'README.md')), true);
});
