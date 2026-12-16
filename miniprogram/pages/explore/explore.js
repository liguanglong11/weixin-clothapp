'use strict';

const content = require('../../data/index.js');
const { syncTabBar, setTabBarHidden } = require('../../utils/tabbar.js');
const { takeExploreTarget } = require('../../utils/explore-target.js');

// P0.5.1：保持双列，但用四种适当的图片比例与局部错位形成画册节奏。
const CARD_VARIANTS = ['compact', 'short', 'square', 'tall'];

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    brand: content.brand,
    issue: content.editorial.issue,
    businesses: [],
    businessCount: 0,
    totalServiceCount: 0,
    activeBusinessId: '',
    activeBusiness: null,
    categoryTabs: [],
    activeCategoryId: 'all',
    currentLabel: '全部',
    itemCount: 0,
    leftColumn: [],
    rightColumn: [],
    hasItems: true,
    motionOn: false
  },

  onLoad() {
    const businesses = content.listBusinesses().map((business, index) => Object.assign({}, business, {
      displayNo: padNumber(index + 1),
      itemCount: content.listServiceItemsByBusiness(business.id).length
    }));
    this.setData({
      businesses,
      businessCount: businesses.length,
      totalServiceCount: businesses.reduce((total, business) => total + business.itemCount, 0)
    });
    this._clothingCategoryId = 'all';
    this.applyBusiness('clothing', 'all');
  },

  onShow() {
    syncTabBar(this, 1);
    this.setData({ motionOn: true });
    const pending = takeExploreTarget();
    if (pending && pending.businessId) {
      const requestedCategory = pending.categoryId || (pending.businessId === 'clothing' ? 'all' : '');
      this.applyBusiness(pending.businessId, requestedCategory);
    }
  },

  onHide() {
    this.setData({ motionOn: false });
    setTabBarHidden(this, false);
  },

  applyBusiness(businessId, categoryId) {
    const business = content.getActiveBusinessById(businessId);
    if (!business) return;

    let categoryTabs = [];
    let activeCategoryId = '';
    if (business.id === 'clothing') {
      const categories = content.listCategoriesByBusiness('clothing');
      const total = categories.reduce((sum, category) => {
        return sum + content.listServiceItemsByCategory(category.id).length;
      }, 0);
      categoryTabs = [{ id: 'all', name: '全部', count: total }].concat(categories.map((category) => ({
        id: category.id,
        name: category.name,
        count: content.listServiceItemsByCategory(category.id).length
      })));
      const selected = categoryId && categoryTabs.some((tab) => tab.id === categoryId)
        ? categoryId
        : (this._clothingCategoryId && categoryTabs.some((tab) => tab.id === this._clothingCategoryId) ? this._clothingCategoryId : 'all');
      activeCategoryId = selected;
      this._clothingCategoryId = selected;
    }

    let sourceItems;
    if (business.id === 'clothing' && activeCategoryId !== 'all') {
      sourceItems = content.listServiceItemsByCategory(activeCategoryId);
    } else {
      sourceItems = content.listServiceItemsByBusiness(business.id);
    }

    const items = sourceItems.map((item, index) => Object.assign({}, item, {
      displayNo: padNumber(index + 1),
      variant: CARD_VARIANTS[index % CARD_VARIANTS.length],
      offsetTop: index % 4 === 1,
      coverReference: Boolean(item.images && item.images[0] && item.images[0].reference === true),
      enterDelay: 35 + index * 35,
      rentalPrice: item.price,
      categoryName: item.categoryName || business.name,
      description: item.description,
      cover: item.cover || (item.images && item.images[0] ? item.images[0].src : '')
    }));
    const selectedTab = categoryTabs.find((tab) => tab.id === activeCategoryId);
    const currentLabel = business.id === 'clothing' && selectedTab && activeCategoryId !== 'all'
      ? selectedTab.name
      : (business.id === 'clothing' ? '全部造型' : '全部项目');

    this.setData({
      activeBusinessId: business.id,
      activeBusiness: business,
      categoryTabs,
      activeCategoryId,
      currentLabel,
      itemCount: items.length,
      hasItems: items.length > 0,
      leftColumn: items.filter((item, index) => index % 2 === 0),
      rightColumn: items.filter((item, index) => index % 2 === 1)
    });
  },

  onBusinessTap(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id || id === this.data.activeBusinessId) return;
    this.applyBusiness(id, id === 'clothing' ? (this._clothingCategoryId || 'all') : '');
  },

  onCategoryTap(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id || id === this.data.activeCategoryId || this.data.activeBusinessId !== 'clothing') return;
    this._clothingCategoryId = id;
    this.applyBusiness('clothing', id);
  },

  onItemSelect(event) {
    const dataset = event.currentTarget && event.currentTarget.dataset;
    const id = (dataset && dataset.id) || (event.detail && event.detail.id);
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  onEmptyAction() {
    this._clothingCategoryId = 'all';
    this.applyBusiness('clothing', 'all');
  }
});
