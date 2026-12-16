'use strict';

const content = require('../../data/index.js');

const GRID_VARIANTS = ['tall', 'square', 'short', 'wide', 'tall', 'short', 'square', 'tall', 'short', 'wide'];

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    business: null,
    category: null,
    items: [],
    leftColumn: [],
    rightColumn: [],
    itemCount: 0,
    hasItems: true,
    notFound: false,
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
    const category = content.getActiveCategoryById(id);
    if (!category) {
      this.setData({ notFound: true });
      wx.setNavigationBarTitle({ title: '分类项目' });
      return;
    }
    const business = content.getActiveBusinessById(category.businessId);
    if (!business) {
      this.setData({ notFound: true });
      return;
    }

    const rawItems = content.listServiceItemsByCategory(category.id);
    const items = rawItems.map((item, index) => Object.assign({}, item, {
      displayNo: padNumber(index + 1),
      variant: GRID_VARIANTS[index % GRID_VARIANTS.length],
      offsetTop: index === 1,
      enterDelay: 40 + index * 45,
      // product-tile 使用同一组 P0.3 字段；列表只展示当前分类的项目。
      rentalPrice: item.price,
      categoryName: category.name,
      description: item.description,
      cover: item.cover || (item.images && item.images[0] ? item.images[0].src : '')
    }));
    const leftColumn = items.filter((item, index) => index % 2 === 0);
    const rightColumn = items.filter((item, index) => index % 2 === 1);

    this.setData({
      business,
      category,
      items,
      itemCount: items.length,
      hasItems: items.length > 0,
      leftColumn,
      rightColumn
    });
    wx.setNavigationBarTitle({ title: category.name });
  },

  onShow() {
    this.setData({ motionOn: true });
  },

  onHide() {
    this.setData({ motionOn: false });
  },

  onItemSelect(event) {
    const dataset = event.currentTarget && event.currentTarget.dataset;
    const id = (dataset && dataset.id) || (event.detail && event.detail.id);
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  goBusiness() {
    const business = this.data.business;
    if (business && business.id) {
      wx.redirectTo({ url: `/pages/business/business?id=${encodeURIComponent(business.id)}` });
      return;
    }
    wx.switchTab({ url: '/pages/explore/explore' });
  },

  goExplore() {
    wx.switchTab({ url: '/pages/explore/explore' });
  }
});
