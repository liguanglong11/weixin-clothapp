'use strict';

const content = require('../../data/index.js');
const favorites = require('../../services/favorites.js');
const { syncTabBar } = require('../../utils/tabbar.js');

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    brand: content.brand,
    items: [],
    count: 0,
    loaded: false,
    motionOn: false
  },

  onShow() {
    syncTabBar(this, 2);
    this.setData({ motionOn: true });
    this.loadFavorites();
  },

  onHide() {
    this.setData({ motionOn: false });
  },

  loadFavorites() {
    const items = favorites.getFavoriteItems(content.serviceItems).map((item, index) => {
      const business = content.getBusinessById(item.businessId);
      const category = content.getCategoryById(item.categoryId);
      return Object.assign({}, item, {
        displayNo: padNumber(index + 1),
        businessName: business ? business.name : '',
        categoryName: category ? category.name : item.categoryName,
        price: item.price,
        cover: item.cover || (item.images && item.images[0] ? item.images[0].src : ''),
        imageFailed: false
      });
    });
    this.setData({
      items,
      count: items.length,
      loaded: true
    });
  },

  onSelect(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  onRemove(event) {
    const id = event.currentTarget.dataset.id;
    if (!id) return;
    const result = favorites.removeFavorite(id);
    if (!result.ok) {
      wx.showToast({ title: '取消失败，请重试', icon: 'none' });
      return;
    }
    this.loadFavorites();
    wx.showToast({ title: '已取消收藏', icon: 'none', duration: 1300 });
  },

  onItemImageError(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index)) return;
    this.setData({ [`items[${index}].imageFailed`]: true });
  },

  onEmptyAction() {
    wx.switchTab({ url: '/pages/explore/explore' });
  }
});
