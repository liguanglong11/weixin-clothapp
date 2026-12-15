'use strict';

const SORT_ORDER = ['recommended', 'priceAsc', 'priceDesc', 'newest'];
const SORT_LABELS = {
  recommended: '综合推荐',
  priceAsc: '租金从低到高',
  priceDesc: '租金从高到低',
  newest: '最近上架'
};

function sortProducts(products, sortKey) {
  const key = Object.prototype.hasOwnProperty.call(SORT_LABELS, sortKey) ? sortKey : 'recommended';
  const list = (Array.isArray(products) ? products : []).slice();
  const byRank = (a, b) => a.featuredRank - b.featuredRank;

  if (key === 'priceAsc') {
    return list.sort((a, b) => (a.rentalPrice - b.rentalPrice) || byRank(a, b));
  }
  if (key === 'priceDesc') {
    return list.sort((a, b) => (b.rentalPrice - a.rentalPrice) || byRank(a, b));
  }
  if (key === 'newest') {
    return list.sort((a, b) => {
      const diff = Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
      return diff || byRank(a, b);
    });
  }
  return list.sort(byRank);
}

function filterProducts(products, options) {
  const settings = options || {};
  const categoryId = settings.categoryId || 'all';
  const sort = settings.sort || 'recommended';
  const list = Array.isArray(products) ? products : [];
  const matched = list.filter((product) => {
    return categoryId === 'all' || product.categoryId === categoryId;
  });
  return sortProducts(matched, sort);
}

function getSortOptions() {
  return SORT_ORDER.map((value) => ({ value, label: SORT_LABELS[value] }));
}

function getSortLabel(sortKey) {
  return SORT_LABELS[sortKey] || SORT_LABELS.recommended;
}

module.exports = {
  SORT_ORDER,
  SORT_LABELS,
  sortProducts,
  filterProducts,
  getSortOptions,
  getSortLabel
};
