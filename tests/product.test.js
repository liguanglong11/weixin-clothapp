'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const products = require('../data/products.json');
const {
  filterProducts,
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

test('分类筛选只返回对应分类', () => {
  const island = filterProducts(products, { categoryId: 'island' });
  assert.equal(island.length, 3);
  assert.ok(island.every((product) => product.categoryId === 'island'));
  const outdoor = filterProducts(products, { categoryId: 'outdoor' });
  assert.deepEqual(outdoor.map((product) => product.id).sort(), ['forest-denim-jacket', 'sunset-windbreaker']);
});

test('空分类、未知分类与空列表都会返回空结果，筛选不修改原数组', () => {
  const originalIds = products.map((product) => product.id);
  assert.deepEqual(filterProducts(products, { categoryId: 'not-a-category' }), []);
  assert.deepEqual(filterProducts([], { categoryId: 'island' }), []);
  assert.equal(filterProducts(products, {}).length, products.length);
  filterProducts(products, { categoryId: 'city', sort: 'priceAsc' });
  assert.deepEqual(products.map((product) => product.id), originalIds);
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

test('分类筛选与四种排序可以组合生效', () => {
  const cityAsc = filterProducts(products, { categoryId: 'city', sort: 'priceAsc' });
  assert.deepEqual(cityAsc.map((product) => product.id), ['dune-rib-knit', 'bridge-plaid-shirt', 'night-slip-dress']);
  assert.deepEqual(cityAsc.map((product) => product.rentalPrice), [68, 118, 128]);
  const allDesc = filterProducts(products, { sort: 'priceDesc' });
  assert.equal(allDesc[0].id, 'mist-hanfu');
  assert.equal(filterProducts(products, { categoryId: 'oriental', sort: 'newest' }).length, 2);
});

test('P0.1 已删除搜索工具，遗留 query 参数不会改变筛选结果', () => {
  const productApi = require('../miniprogram/utils/product.js');
  assert.equal(productApi.searchProducts, undefined);
  assert.equal(productApi.matchesQuery, undefined);
  assert.equal(productApi.normalizeQuery, undefined);
  assert.equal(filterProducts(products, { query: '亚麻' }).length, products.length);
});
