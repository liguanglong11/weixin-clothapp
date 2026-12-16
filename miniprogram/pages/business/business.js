'use strict';

const content = require('../../data/index.js');

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    business: null,
    categories: [],
    itemCount: 0,
    notFound: false,
    coverFailed: false,
    hasCategories: true,
    motionOn: false
  },

  onLoad(options) {
    const rawId = options && options.id ? options.id : '';
    let id = rawId;
    try {
      id = decodeURIComponent(rawId);
    } catch (error) {
      id = rawId;
    }
    const business = content.getActiveBusinessById(id);
    if (!business) {
      this.setData({ notFound: true });
      wx.setNavigationBarTitle({ title: '业务专区' });
      return;
    }

    const categories = content.listCategoriesByBusiness(business.id).map((category, index) => {
      const items = content.listServiceItemsByCategory(category.id);
      return Object.assign({}, category, {
        displayNo: padNumber(index + 1),
        itemCount: items.length,
        align: index % 2 === 0 ? 'left' : 'right',
        imageFailed: false,
        enterDelay: 80 + index * 90
      });
    });
    const itemCount = categories.reduce((total, category) => total + category.itemCount, 0);

    this.setData({
      business,
      categories,
      itemCount,
      hasCategories: categories.length > 0
    });
    wx.setNavigationBarTitle({ title: business.name });
  },

  onShow() {
    this.setData({ motionOn: true });
  },

  onHide() {
    this.setData({ motionOn: false });
  },

  onCategoryTap(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id) return;
    wx.navigateTo({ url: `/pages/category/category?id=${encodeURIComponent(id)}` });
  },

  onCoverError() {
    this.setData({ coverFailed: true });
  },

  onCategoryImageError(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index) || index < 0) return;
    if (!this.data.categories[index]) return;
    this.setData({ [`categories[${index}].imageFailed`]: true });
  },

  goExplore() {
    wx.switchTab({ url: '/pages/explore/explore' });
  }
});
