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
const LOOK_LAYOUTS = ['right', 'wide', 'left'];

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

function getExcerpt(intro) {
  const text = String(intro || '').trim();
  if (!text) return '';
  const match = text.match(/^[^。！？]+[。！？]?/);
  const sentence = match ? match[0] : text;
  return sentence.length > 52 ? `${sentence.slice(0, 50)}…` : sentence;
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
    resultCount: content.products.length,
    hasResults: true,
    looks: []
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
    const activeCategoryItem = categories.find((category) => category.id === activeCategory);
    const activeCategoryName = activeCategoryItem ? activeCategoryItem.name : '全部';
    const results = filterProducts(content.products, {
      categoryId: activeCategory,
      sort: this.data.sort
    });
    const looks = results.map((product, index) => Object.assign({}, product, {
      displayNo: padNumber(index + 1),
      layout: index === 0 ? 'lead' : LOOK_LAYOUTS[(index - 1) % LOOK_LAYOUTS.length],
      excerpt: getExcerpt(product.intro),
      imageFailed: false
    }));

    this.setData({
      activeCategoryName,
      sortLabel: getSortLabel(this.data.sort),
      resultCount: results.length,
      hasResults: results.length > 0,
      looks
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

  onLookTap(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  onLookImageError(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index)) return;
    this.setData({ [`looks[${index}].imageFailed`]: true });
  },

  onEmptyAction() {
    this.setData({ activeCategory: 'all' }, () => {
      this.refreshResults();
    });
  }
});
