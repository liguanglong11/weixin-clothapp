'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const products = require('../data/products.json');

let storage = {};
let failWrites = false;
global.wx = {
  getStorageSync(key) {
    return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : '';
  },
  setStorageSync(key, value) {
    if (failWrites) throw new Error('storage unavailable');
    storage[key] = value;
  }
};

const favorites = require('../miniprogram/services/favorites.js');

test.beforeEach(() => {
  storage = {};
  failWrites = false;
});

test('空收藏、旧版异常存储值会安全回退', () => {
  assert.deepEqual(favorites.getFavoriteIds(), []);
  storage[favorites.STORAGE_KEY] = 'not-an-array';
  assert.deepEqual(favorites.getFavoriteIds(), []);
  storage[favorites.STORAGE_KEY] = ['a', 'a', 123, null, 'b'];
  assert.deepEqual(favorites.getFavoriteIds(), ['a', 'b']);
});

test('收藏切换在两次调用之间保持一致', () => {
  const first = favorites.toggleFavorite('tide-linen-dress');
  assert.equal(first.ok, true);
  assert.equal(first.isFavorite, true);
  assert.equal(favorites.isFavorite('tide-linen-dress'), true);
  assert.deepEqual(favorites.getFavoriteIds(), ['tide-linen-dress']);

  favorites.toggleFavorite('bridge-plaid-shirt');
  assert.deepEqual(favorites.getFavoriteIds(), ['tide-linen-dress', 'bridge-plaid-shirt']);

  const removed = favorites.toggleFavorite('tide-linen-dress');
  assert.equal(removed.ok, true);
  assert.equal(removed.isFavorite, false);
  assert.equal(favorites.isFavorite('tide-linen-dress'), false);
  assert.deepEqual(favorites.getFavoriteIds(), ['bridge-plaid-shirt']);
});

test('取消收藏与按收藏顺序获取商品', () => {
  favorites.toggleFavorite('night-slip-dress');
  favorites.toggleFavorite('mist-hanfu');
  assert.deepEqual(
    favorites.getFavoriteProducts(products).map((product) => product.id),
    ['night-slip-dress', 'mist-hanfu']
  );
  const result = favorites.removeFavorite('night-slip-dress');
  assert.equal(result.ok, true);
  assert.deepEqual(favorites.getFavoriteIds(), ['mist-hanfu']);
  assert.equal(favorites.getFavoriteProducts(products)[0].name, '月白轻纱汉服');
});

test('存储写入失败时不假装收藏成功', () => {
  failWrites = true;
  const result = favorites.toggleFavorite('tide-linen-dress');
  assert.equal(result.ok, false);
  assert.equal(result.isFavorite, false);
  assert.deepEqual(result.ids, []);
});

test('无效商品 id 不写入收藏', () => {
  const result = favorites.toggleFavorite('');
  assert.equal(result.ok, false);
  assert.deepEqual(favorites.getFavoriteIds(), []);
});
