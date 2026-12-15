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
const GRID_VARIANTS = ['tall', 'square', 'short', 'wide', 'tall', 'short', 'square', 'tall', 'short', 'wide'];

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    categories: [],
    activeCategory: 'all',
    activeCategoryName: '全部',
    sort: 'recommended',
    sortLabel: getSortLabel('recommended'),
    sortOptions: SORT_OPTIONS,
    sortVisible: false,
    totalCount: content.products.length,
    issue: content.editorial.issue,
    resultCount: content.products.length,
    hasResults: true,
    leftColumn: [],
    rightColumn: [],
    motionOn: false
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
    this.setData({ motionOn: true });
  },

  onHide() {
    this.setData({ motionOn: false });
    if (this.data.sortVisible) {
      this.setData({ sortVisible: false });
    }
    setTabBarHidden(this, false);
  },

  refreshResults() {
    const categories = this.data.categories;
    const activeCategory = this.data.activeCategory;
    const activeCategoryItem = categories.find((category) => category.id === activeCategory);
    const activeCategoryName = activeCategoryItem ? activeCategoryItem.name : '全部';
    const results = filterProducts(content.products, {
      categoryId: activeCategory,
      sort: this.data.sort
    });
    const items = results.map((product, index) => Object.assign({}, product, {
      displayNo: padNumber(index + 1),
      variant: GRID_VARIANTS[index % GRID_VARIANTS.length],
      offsetTop: index === 1,
      enterDelay: 40 + index * 40
    }));
    const leftColumn = items.filter((item, index) => index % 2 === 0);
    const rightColumn = items.filter((item, index) => index % 2 === 1);

    this.setData({
      activeCategoryName,
      sortLabel: getSortLabel(this.data.sort),
      resultCount: results.length,
      hasResults: results.length > 0,
      leftColumn,
      rightColumn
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

  onProductSelect(event) {
    const dataset = event.currentTarget && event.currentTarget.dataset;
    const id = (dataset && dataset.id) || (event.detail && event.detail.id);
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  onEmptyAction() {
    this.setData({ activeCategory: 'all' }, () => {
      this.refreshResults();
    });
  }
});
