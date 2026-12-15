'use strict';

const content = require('../../data/index.js');
const favorites = require('../../services/favorites.js');
const { syncTabBar, setTabBarHidden } = require('../../utils/tabbar.js');

Page({
  data: {
    brand: content.brand,
    editorial: content.editorial,
    favoriteCount: 0,
    productCount: content.products.length,
    contactVisible: false
  },

  onShow() {
    syncTabBar(this, 3);
    this.setData({
      favoriteCount: favorites.getFavoriteProducts(content.products).length
    });
  },

  onHide() {
    if (this.data.contactVisible) {
      this.setData({ contactVisible: false });
    }
    setTabBarHidden(this, false);
  },

  goFavorites() {
    wx.switchTab({ url: '/pages/favorites/favorites' });
  },

  goExplore() {
    wx.switchTab({ url: '/pages/explore/explore' });
  },

  openContact() {
    this.setData({ contactVisible: true });
    setTabBarHidden(this, true);
  },

  closeContact() {
    this.setData({ contactVisible: false });
    setTabBarHidden(this, false);
  }
});
