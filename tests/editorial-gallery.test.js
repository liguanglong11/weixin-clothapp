'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const products = require('../data/products.json');
const { getGalleryLayout } = require('../miniprogram/utils/editorial-gallery.js');

const ROOT = path.resolve(__dirname, '..');
const MINI = path.join(ROOT, 'miniprogram');

test('P0.3 六图详情按编辑角色分配六种不同版式', () => {
  const six = getGalleryLayout(6);
  assert.deepEqual(six.map((item) => item.layout), [
    'cover',
    'detail',
    'motion',
    'offset',
    'wide',
    'closing'
  ]);
  assert.equal(new Set(six.map((item) => item.layout)).size, 6);
  assert.equal(six[0].roleLabel, 'COVER STORY');
  assert.equal(six[5].roleLabel, 'THE LAST FRAME');
});

test('P0.3 少于六张自然截断，多于六张用三种后段版式继续', () => {
  assert.deepEqual(getGalleryLayout(0), []);
  assert.deepEqual(getGalleryLayout(2).map((item) => item.layout), ['cover', 'detail']);
  assert.deepEqual(getGalleryLayout(3).map((item) => item.layout), ['cover', 'detail', 'motion']);
  const eight = getGalleryLayout(8);
  assert.deepEqual(eight.slice(6).map((item) => item.layout), ['extra-landscape', 'extra-portrait']);
  const ten = getGalleryLayout(10);
  assert.equal(new Set(ten.slice(6).map((item) => item.layout)).size, 3);
  for (let index = 1; index < ten.length; index += 1) {
    assert.notEqual(ten[index].layout, ten[index - 1].layout, '相邻图片不应机械重复同一版式');
  }
  assert.deepEqual(ten.map((item) => item.index), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('P0.3 六图样例使用六张不同本地照片，并明确标注四张同系列参考图', () => {
  const tide = products.find((product) => product.id === 'tide-linen-dress');
  assert.ok(tide);
  assert.equal(tide.images.length, 6);
  assert.equal(new Set(tide.images.map((image) => image.src)).size, 6);
  assert.equal(tide.images[0].src, tide.cover);
  assert.equal(tide.images.filter((image) => image.reference).length, 4);
  assert.ok(tide.images.slice(2).every((image) => image.reference === true));
  assert.ok(tide.galleryNote.includes('不是本款商品'));
  assert.ok(tide.galleryNote.includes('LOOK 01—02'));
  tide.images.forEach((image) => {
    assert.ok(image.src.startsWith('/assets/images/products/'));
    assert.ok(fs.existsSync(path.join(MINI, image.src.replace(/^\//, ''))));
  });
});

test('P0.3 十件商品均无重复图片来源，整体仍只有二十张独立商品图', () => {
  products.forEach((product) => {
    assert.equal(
      new Set(product.images.map((image) => image.src)).size,
      product.images.length,
      `${product.id} 同一商品内存在重复图片`
    );
  });
  assert.equal(products.reduce((total, product) => total + product.images.length, 0), 24);
  assert.equal(new Set(products.flatMap((product) => product.images.map((image) => image.src))).size, 20);
  assert.ok(products.filter((product) => product.id !== 'tide-linen-dress').every((product) => product.images.length === 2));
});
