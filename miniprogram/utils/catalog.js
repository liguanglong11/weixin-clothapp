'use strict';

function sortOrderOf(item) {
  const value = Number(item && item.sortOrder);
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}

function isVisible(item) {
  return Boolean(item) && item.enabled !== false;
}

function visibleSorted(items) {
  return (Array.isArray(items) ? items : [])
    .filter(isVisible)
    .slice()
    .sort((a, b) => sortOrderOf(a) - sortOrderOf(b));
}

module.exports = {
  isVisible,
  visibleSorted,
  sortOrderOf
};
