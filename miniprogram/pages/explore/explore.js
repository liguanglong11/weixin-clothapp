'use strict';

const content = require('../../data/index.js');
const {
  filterProducts,
  getSortOptions,
  getSortLabel
} = require('../../utils/product.js');
const { syncTabBar, setTabBarHidden } = require('../../utils/tabbar.js');

const SORT_DESCRIPTIONS = {
  recommended: '按编辑推荐顺序浏览',
  priceAsc: '先看租金更轻的',
  priceDesc: '先看租金更高的',
  newest: '刚刚上架的优先'
};
const SORT_OPTIONS = getSortOptions().map((option) => Object.assign({}, option, {
  description: SORT_DESCRIPTIONS[option.value]
}));
const REST_VARIANTS = ['tall', 'short', 'square', 'tall', 'tall', 'short', 'wide', 'tall', 'short'];

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    categories: [],
    activeCategory: 'all',
    activeCategoryName: '全部',
    query: '',
    sort: 'recommended',
    sortLabel: getSortLabel('recommended'),
    sortOptions: SORT_OPTIONS,
    sortVisible: false,
    totalCount: content.products.length,
    resultCount: content.products.length,
    resultSummary: '',
    activeFilterSummary: '',
    hasActiveFilter: false,
    hasResults: true,
    lead: null,
    leadFailed: false,
    leftColumn: [],
    rightColumn: []
  },

  onLoad() {
    const categories = [
      {
        id: 'all',
        name: '全部',
        nameEn: 'ALL LOOKS',
        count: content.products.length
      }
    ].concat(content.categories.map((category) => ({
      id: category.id,
      name: category.name,
      nameEn: category.nameEn,
      count: content.products.filter((product) => product.categoryId === category.id).length
    })));

    this.setData({ categories }, () => {
      this.refreshResults();
    });
  },

  onShow() {
    syncTabBar(this, 1);
  },

  onHide() {
    if (this.data.sortVisible) {
      this.setData({ sortVisible: false });
    }
    setTabBarHidden(this, false);
  },

  refreshResults() {
    const categories = this.data.categories;
    const activeCategory = this.data.activeCategory;
    const query = this.data.query;
    const trimmedQuery = query.trim();
    const activeCategoryItem = categories.find((category) => category.id === activeCategory);
    const activeCategoryName = activeCategoryItem ? activeCategoryItem.name : '全部';
    const results = filterProducts(content.products, {
      query,
      categoryId: activeCategory,
      sort: this.data.sort
    });
    const lead = results.length > 0
      ? Object.assign({}, results[0], { displayNo: '01' })
      : null;
    const rest = results.slice(1).map((product, index) => Object.assign({}, product, {
      displayNo: padNumber(index + 2),
      variant: REST_VARIANTS[index % REST_VARIANTS.length],
      offsetTop: index === 1
    }));
    const leftColumn = rest.filter((item, index) => index % 2 === 0);
    const rightColumn = rest.filter((item, index) => index % 2 === 1);
    const filterParts = [];
    if (trimmedQuery) filterParts.push(`搜索「${trimmedQuery}」`);
    if (activeCategory !== 'all') filterParts.push(activeCategoryName);

    this.setData({
      activeCategoryName,
      sortLabel: getSortLabel(this.data.sort),
      resultCount: results.length,
      resultSummary: `${activeCategory === 'all' ? '全部衣橱' : activeCategoryName} · ${results.length} 件`,
      activeFilterSummary: filterParts.join(' · '),
      hasActiveFilter: filterParts.length > 0,
      hasResults: results.length > 0,
      lead,
      leadFailed: false,
      leftColumn,
      rightColumn
    });
  },

  onSearchInput(event) {
    this.setData({ query: event.detail.value }, () => {
      this.refreshResults();
    });
  },

  onSearchConfirm() {
    this.refreshResults();
  },

  onClearSearch() {
    this.setData({ query: '' }, () => {
      this.refreshResults();
    });
  },

  onCategoryTap(event) {
    const categoryId = event.currentTarget.dataset.id;
    if (!categoryId || categoryId === this.data.activeCategory) return;
    this.setData({ activeCategory: categoryId }, () => {
      this.refreshResults();
    });
  },

  onSortTap() {
    this.setData({ sortVisible: true });
    setTabBarHidden(this, true);
  },

  closeSort() {
    this.setData({ sortVisible: false });
    setTabBarHidden(this, false);
  },

  selectSort(event) {
    const sort = event.currentTarget.dataset.sort;
    if (!sort) return;
    this.setData({ sortVisible: false, sort }, () => {
      this.refreshResults();
    });
    setTabBarHidden(this, false);
  },

  noop() {
  },

  onResetFilters() {
    this.setData({
      query: '',
      activeCategory: 'all'
    }, () => {
      this.refreshResults();
    });
  },

  onLeadTap(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  onProductSelect(event) {
    const id = event.detail.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  onLeadImageError() {
    this.setData({ leadFailed: true });
  },

  onEmptyAction() {
    this.onResetFilters();
  }
});
