'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../miniprogram/data/index.js');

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

test('空收藏、旧版异常存储值和未知 ID 会安全回退', () => {
  assert.deepEqual(favorites.getFavoriteRecords(), []);
  storage[favorites.STORAGE_KEY] = 'not-an-array';
  assert.deepEqual(favorites.getFavoriteRecords(), []);
  storage[favorites.STORAGE_KEY] = ['a', 'a', 123, null, 'b'];
  assert.deepEqual(favorites.getFavoriteRecords(), []);
  storage[favorites.STORAGE_KEY] = [
    { id: 'tide-linen-dress', businessId: 'wrong', categoryId: 'wrong' },
    { id: 'tide-linen-dress', businessId: 'clothing', categoryId: 'island' },
    { id: 'missing-project' }
  ];
  assert.deepEqual(favorites.getFavoriteRecords(), [
    { id: 'tide-linen-dress', businessId: 'clothing', categoryId: 'island' }
  ]);
});

test('四大业务的收藏记录同时保存项目 ID、业务类型和分类 ID', () => {
  favorites.toggleFavorite({ id: 'tide-linen-dress', businessId: 'clothing', categoryId: 'island' });
  favorites.toggleFavorite('makeup-daylight');
  favorites.toggleFavorite('travel-tide');
  favorites.toggleFavorite('craft-candle');

  assert.deepEqual(storage[favorites.STORAGE_KEY], [
    { id: 'tide-linen-dress', businessId: 'clothing', categoryId: 'island' },
    { id: 'makeup-daylight', businessId: 'makeup', categoryId: 'makeup-clean' },
    { id: 'travel-tide', businessId: 'travel', categoryId: 'travel-coast' },
    { id: 'craft-candle', businessId: 'handcraft', categoryId: 'craft-scent' }
  ]);
  assert.deepEqual(favorites.getFavoriteIds(), [
    'tide-linen-dress',
    'makeup-daylight',
    'travel-tide',
    'craft-candle'
  ]);
  assert.equal(favorites.isFavorite('travel-tide'), true);
  assert.equal(favorites.isFavorite('travel-cliff'), false);
});

test('统一收藏的列表顺序与 P0.3 商品收藏切换保持兼容', () => {
  favorites.toggleFavorite('night-slip-dress');
  favorites.toggleFavorite('mist-hanfu');
  assert.deepEqual(
    favorites.getFavoriteItems(content.serviceItems).map((item) => item.id),
    ['night-slip-dress', 'mist-hanfu']
  );

  const removed = favorites.removeFavorite('night-slip-dress');
  assert.equal(removed.ok, true);
  assert.deepEqual(favorites.getFavoriteIds(), ['mist-hanfu']);
  assert.equal(favorites.getFavoriteItems(content.serviceItems)[0].name, '月白轻纱汉服');

  const toggled = favorites.toggleFavorite('mist-hanfu');
  assert.equal(toggled.ok, true);
  assert.equal(toggled.isFavorite, false);
  assert.deepEqual(favorites.getFavoriteIds(), []);
});

test('P0.3 仅存 ID 的旧收藏会在首次读取时迁移成统一记录', () => {
  storage[favorites.LEGACY_STORAGE_KEY] = ['tide-linen-dress', 'makeup-daylight', 'unknown-id'];
  const records = favorites.getFavoriteRecords();
  assert.deepEqual(records, [
    { id: 'tide-linen-dress', businessId: 'clothing', categoryId: 'island' },
    { id: 'makeup-daylight', businessId: 'makeup', categoryId: 'makeup-clean' }
  ]);
  assert.ok(Array.isArray(storage[favorites.STORAGE_KEY]));
  assert.equal(storage[favorites.STORAGE_KEY].length, 2);
  assert.equal(storage[favorites.STORAGE_KEY][0].businessId, 'clothing');
});

test('存储写入失败时不假装收藏成功，原有记录不被破坏', () => {
  favorites.toggleFavorite('tide-linen-dress');
  const before = favorites.getFavoriteIds();
  failWrites = true;
  const result = favorites.toggleFavorite('makeup-sunset');
  assert.equal(result.ok, false);
  assert.equal(result.isFavorite, false);
  assert.deepEqual(favorites.getFavoriteIds(), before);
});

test('无效项目 ID 不写入收藏；去重保持插入顺序', () => {
  const result = favorites.toggleFavorite('');
  assert.equal(result.ok, false);
  assert.deepEqual(favorites.getFavoriteIds(), []);
  favorites.toggleFavorite('tide-linen-dress');
  assert.deepEqual(favorites.getFavoriteIds(), ['tide-linen-dress']);
  assert.deepEqual(favorites.normalizeRecords([
    'tide-linen-dress',
    { id: 'tide-linen-dress', businessId: 'clothing', categoryId: 'island' },
    { id: 'makeup-daylight' },
    'makeup-daylight'
  ]).map((record) => record.id), ['tide-linen-dress', 'makeup-daylight']);
});
