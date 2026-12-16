'use strict';

const content = require('../../data/index.js');
const { syncTabBar, setTabBarHidden } = require('../../utils/tabbar.js');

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
    hasBusinesses: true,
    motionOn: false
  },

  onLoad() {
    const businesses = content.listBusinesses().map((business, index) => {
      const categories = content.listCategoriesByBusiness(business.id);
      const itemCount = categories.reduce((total, category) => {
        return total + content.listServiceItemsByCategory(category.id).length;
      }, 0);
      return Object.assign({}, business, {
        displayNo: padNumber(index + 1),
        categoryCount: categories.length,
        itemCount,
        align: index % 2 === 0 ? 'left' : 'right',
        imageFailed: false,
        enterDelay: 70 + index * 70
      });
    });
    this.setData({
      businesses,
      businessCount: businesses.length,
      totalServiceCount: businesses.reduce((total, business) => total + business.itemCount, 0),
      hasBusinesses: businesses.length > 0
    });
  },

  onShow() {
    syncTabBar(this, 1);
    this.setData({ motionOn: true });
  },

  onHide() {
    this.setData({ motionOn: false });
    setTabBarHidden(this, false);
  },

  onBusinessTap(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id) return;
    wx.navigateTo({ url: `/pages/business/business?id=${encodeURIComponent(id)}` });
  },

  onBusinessImageError(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index) || index < 0) return;
    if (!this.data.businesses[index]) return;
    this.setData({ [`businesses[${index}].imageFailed`]: true });
  },

  onEmptyAction() {
    wx.switchTab({ url: '/pages/home/home' });
  }
});
