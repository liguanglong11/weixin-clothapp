'use strict';

const SORT_ORDER = ['recommended', 'priceAsc', 'priceDesc', 'newest'];
const SORT_LABELS = {
  recommended: '综合推荐',
  priceAsc: '租金从低到高',
  priceDesc: '租金从高到低',
  newest: '最近上架'
};

function normalizeQuery(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

function searchableText(product) {
  if (!product) return '';
  return [
    product.name,
    product.nameEn,
    product.categoryId,
    product.categoryName,
    product.color,
    product.material,
    product.fit,
    product.scene,
    Array.isArray(product.tags) ? product.tags.join(' ') : ''
  ].join(' ').toLowerCase();
}

function matchesQuery(product, query) {
  const terms = normalizeQuery(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = searchableText(product);
  return terms.every((term) => haystack.includes(term));
}

function searchProducts(products, query) {
  const list = Array.isArray(products) ? products : [];
  return list.filter((product) => matchesQuery(product, query));
}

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
  const query = settings.query || '';
  const categoryId = settings.categoryId || 'all';
  const sort = settings.sort || 'recommended';
  const matched = searchProducts(products, query).filter((product) => {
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
  normalizeQuery,
  searchableText,
  matchesQuery,
  searchProducts,
  sortProducts,
  filterProducts,
  getSortOptions,
  getSortLabel
};
