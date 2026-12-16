'use strict';

const content = require('../data/index.js');

const STORAGE_KEY = 'yuguang.favoriteRecords.v1';
const LEGACY_STORAGE_KEY = 'yuguang.favoriteIds.v1';

function recordFor(id) {
  const item = content.getServiceItemById(id);
  if (!item) return null;
  return {
    id: item.id,
    businessId: item.businessId,
    categoryId: item.categoryId
  };
}

function normalizeRecords(input) {
  if (!Array.isArray(input)) return [];
  const seen = {};
  const records = [];
  input.forEach((entry) => {
    let record = null;
    if (typeof entry === 'string') {
      record = recordFor(entry);
    } else if (entry && typeof entry === 'object' && typeof entry.id === 'string') {
      record = recordFor(entry.id);
    }
    if (!record || seen[record.id]) return;
    seen[record.id] = true;
    records.push(record);
  });
  return records;
}

function legacyIds() {
  try {
    const raw = wx.getStorageSync(LEGACY_STORAGE_KEY);
    return Array.isArray(raw) ? normalizeRecords(raw).map((record) => record.id) : [];
  } catch (error) {
    return [];
  }
}

function getFavoriteRecords() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY);
    if (Array.isArray(raw)) return normalizeRecords(raw);
    const migrated = legacyIds()
      .map((id) => recordFor(id))
      .filter(Boolean);
    if (migrated.length > 0) {
      try {
        wx.setStorageSync(STORAGE_KEY, migrated);
      } catch (error) {
        // 迁移写入失败时仍返回读取到的旧收藏，不让旧用户丢失。
      }
    }
    return migrated;
  } catch (error) {
    return [];
  }
}

function saveFavoriteRecords(records) {
  try {
    wx.setStorageSync(STORAGE_KEY, normalizeRecords(records));
    return true;
  } catch (error) {
    return false;
  }
}

function getFavoriteIds() {
  return getFavoriteRecords().map((record) => record.id);
}

function saveFavoriteIds(ids) {
  return saveFavoriteRecords(ids);
}

function isFavorite(id) {
  return getFavoriteIds().indexOf(id) > -1;
}

function resolveRecord(target) {
  if (typeof target === 'string') return recordFor(target);
  if (!target || typeof target !== 'object') return null;
  const actual = recordFor(target.id);
  if (!actual) return null;
  return {
    id: actual.id,
    businessId: actual.businessId,
    categoryId: actual.categoryId
  };
}

function toggleFavorite(target) {
  const record = resolveRecord(target);
  const current = getFavoriteRecords();
  if (!record) {
    return { ok: false, isFavorite: false, ids: current.map((item) => item.id), records: current };
  }
  const exists = current.some((entry) => entry.id === record.id);
  const next = exists
    ? current.filter((entry) => entry.id !== record.id)
    : current.concat(record);
  const ok = saveFavoriteRecords(next);
  return {
    ok,
    isFavorite: ok ? !exists : exists,
    ids: ok ? next.map((entry) => entry.id) : current.map((entry) => entry.id),
    records: ok ? next : current
  };
}

function removeFavorite(id) {
  const current = getFavoriteRecords();
  const next = current.filter((entry) => entry.id !== id);
  const ok = saveFavoriteRecords(next);
  return {
    ok,
    ids: ok ? next.map((entry) => entry.id) : current.map((entry) => entry.id),
    records: ok ? next : current
  };
}

function getFavoriteItems(items) {
  const source = Array.isArray(items) ? items : content.serviceItems;
  const byId = {};
  source.forEach((item) => {
    if (item && item.id) byId[item.id] = item;
  });
  return getFavoriteRecords()
    .map((record) => byId[record.id])
    .filter(Boolean);
}

function getFavoriteProducts(products) {
  return getFavoriteItems(products);
}

module.exports = {
  STORAGE_KEY,
  LEGACY_STORAGE_KEY,
  getFavoriteRecords,
  saveFavoriteRecords,
  getFavoriteIds,
  saveFavoriteIds,
  isFavorite,
  toggleFavorite,
  removeFavorite,
  getFavoriteItems,
  getFavoriteProducts,
  normalizeRecords
};
