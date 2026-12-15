'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const products = require('../data/products.json');
const {
  filterProducts,
  searchProducts,
  sortProducts,
  getSortOptions,
  getSortLabel
} = require('../miniprogram/utils/product.js');

test('演示数据包含至少 8 件商品且字段完整', () => {
  assert.ok(products.length >= 8);
  const ids = new Set(products.map((product) => product.id));
  assert.equal(ids.size, products.length);
  products.forEach((product) => {
    assert.ok(product.name);
    assert.ok(product.categoryId);
    assert.ok(product.cover.startsWith('/assets/images/'));
    assert.ok(product.images.length >= 2);
    assert.ok(product.rentalPrice > 0);
    assert.ok(product.sizeGuide.rows.length >= 2);
    assert.ok(product.rentalNotice.length >= 3);
  });
});

test('搜索「亚麻」返回相关商品且不漏项', () => {
  const result = searchProducts(products, '亚麻');
  assert.deepEqual(result.map((product) => product.id).sort(), ['sea-linen-shirt', 'tide-linen-dress']);
});

test('搜索支持多关键词 AND、首尾空格和英文大小写', () => {
  const narrowed = searchProducts(products, '  亚麻   抹胸  ');
  assert.deepEqual(narrowed.map((product) => product.id), ['tide-linen-dress']);
  const english = searchProducts(products, 'LINEN');
  assert.ok(english.some((product) => product.id === 'sea-linen-shirt'));
  assert.ok(searchProducts(products, '   ').length === products.length);
});

test('分类筛选只返回对应分类', () => {
  const island = filterProducts(products, { categoryId: 'island' });
  assert.equal(island.length, 3);
  assert.ok(island.every((product) => product.categoryId === 'island'));
  const outdoor = filterProducts(products, { categoryId: 'outdoor' });
  assert.deepEqual(outdoor.map((product) => product.id).sort(), ['forest-denim-jacket', 'sunset-windbreaker']);
});

test('分类 + 搜索无结果时返回空数组', () => {
  assert.deepEqual(filterProducts(products, { categoryId: 'oriental', query: '亚麻' }), []);
  assert.deepEqual(filterProducts(products, { query: '完全不存在的衣服' }), []);
});

test('四种排序结果正确且不修改原数组', () => {
  const originalIds = products.map((product) => product.id);
  const asc = sortProducts(products, 'priceAsc');
  const desc = sortProducts(products, 'priceDesc');
  const newest = sortProducts(products, 'newest');
  assert.deepEqual(asc.map((product) => product.rentalPrice), [68, 88, 118, 128, 138, 158, 168, 188, 198, 228]);
  assert.deepEqual(desc.map((product) => product.rentalPrice), [228, 198, 188, 168, 158, 138, 128, 118, 88, 68]);
  assert.equal(newest[0].id, 'sunset-windbreaker');
  for (let index = 1; index < newest.length; index += 1) {
    assert.ok(Date.parse(newest[index - 1].publishedAt) >= Date.parse(newest[index].publishedAt));
  }
  assert.equal(sortProducts(products, 'recommended')[0].id, 'tide-linen-dress');
  assert.deepEqual(products.map((product) => product.id), originalIds);
  assert.equal(new Set(getSortOptions().map((option) => option.value)).size, 4);
  assert.equal(getSortLabel('priceAsc'), '租金从低到高');
  assert.equal(getSortLabel('unknown'), '综合推荐');
});

test('组合筛选、搜索、排序同时生效', () => {
  const result = filterProducts(products, { query: '衬衫', categoryId: 'city', sort: 'priceAsc' });
  assert.deepEqual(result.map((product) => product.id), ['bridge-plaid-shirt']);
  const allShirts = filterProducts(products, { query: '衬衫', sort: 'priceDesc' });
  assert.deepEqual(allShirts.map((product) => product.id), ['bridge-plaid-shirt', 'sea-linen-shirt']);
});
