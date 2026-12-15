'use strict';

const STORAGE_KEY = 'yuguang.favoriteIds.v1';

function normalizeIds(input) {
  if (!Array.isArray(input)) return [];
  const seen = {};
  const result = [];
  input.forEach((id) => {
    if (typeof id === 'string' && id && !seen[id]) {
      seen[id] = true;
      result.push(id);
    }
  });
  return result;
}

function getFavoriteIds() {
  try {
    return normalizeIds(wx.getStorageSync(STORAGE_KEY));
  } catch (error) {
    return [];
  }
}

function saveFavoriteIds(ids) {
  try {
    wx.setStorageSync(STORAGE_KEY, normalizeIds(ids));
    return true;
  } catch (error) {
    return false;
  }
}

function isFavorite(id) {
  return getFavoriteIds().indexOf(id) > -1;
}

function toggleFavorite(id) {
  const current = getFavoriteIds();
  if (typeof id !== 'string' || !id) {
    return { ok: false, isFavorite: false, ids: current };
  }
  const exists = current.indexOf(id) > -1;
  const next = exists ? current.filter((item) => item !== id) : current.concat(id);
  const ok = saveFavoriteIds(next);
  return {
    ok,
    isFavorite: ok ? !exists : exists,
    ids: ok ? next : current
  };
}

function removeFavorite(id) {
  const current = getFavoriteIds();
  const next = current.filter((item) => item !== id);
  const ok = saveFavoriteIds(next);
  return { ok, ids: ok ? next : current };
}

function getFavoriteProducts(products) {
  const list = Array.isArray(products) ? products : [];
  return getFavoriteIds()
    .map((id) => list.find((product) => product.id === id))
    .filter(Boolean);
}

module.exports = {
  STORAGE_KEY,
  getFavoriteIds,
  saveFavoriteIds,
  isFavorite,
  toggleFavorite,
  removeFavorite,
  getFavoriteProducts
};
