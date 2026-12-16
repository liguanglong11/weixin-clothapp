'use strict';

const content = require('../../data/index.js');
const { syncTabBar } = require('../../utils/tabbar.js');
const { setExploreTarget } = require('../../utils/explore-target.js');

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

function getStatusBarHeight() {
  try {
    return wx.getWindowInfo().statusBarHeight || 24;
  } catch (error) {
    return 24;
  }
}

Page({
  data: {
    brand: content.brand,
    issue: content.editorial.issue,
    businesses: [],
    statusBarHeight: 24,
    motionOn: false
  },

  onLoad() {
    const businesses = content.listBusinesses().map((business, index) => Object.assign({}, business, {
      displayNo: padNumber(index + 1),
      categoryCount: content.listCategoriesByBusiness(business.id).length,
      itemCount: content.listServiceItemsByBusiness(business.id).length,
      enterDelay: 80 + index * 70,
      imageFailed: false
    }));
    this.setData({ statusBarHeight: getStatusBarHeight(), businesses });
  },

  onShow() {
    syncTabBar(this, 0);
    this.setData({ motionOn: true });
  },

  onHide() {
    this.setData({ motionOn: false });
  },

  goExplore() {
    wx.switchTab({ url: '/pages/explore/explore' });
  },

  goBusiness(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id) return;
    setExploreTarget({ businessId: id });
    wx.switchTab({ url: '/pages/explore/explore' });
  },

  onBusinessImageError(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index) || index < 0) return;
    if (!this.data.businesses[index]) return;
    this.setData({ [`businesses[${index}].imageFailed`]: true });
  }
});
