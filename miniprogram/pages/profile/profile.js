'use strict';

const content = require('../../data/index.js');
const favorites = require('../../services/favorites.js');
const { syncTabBar, setTabBarHidden } = require('../../utils/tabbar.js');

const serviceFlows = content.listBusinesses().map((business) => ({
  id: business.id,
  name: business.name,
  englishName: business.englishName,
  serviceFlow: business.serviceFlow
}));

Page({
  data: {
    brand: content.brand,
    editorial: content.editorial,
    favoriteCount: 0,
    businessCount: content.listBusinesses().length,
    serviceItemCount: content.serviceItems.length,
    serviceFlows,
    contactVisible: false,
    guideOpen: false,
    guideHeight: '0px',
    coverFailed: false,
    motionOn: false
  },

  onShow() {
    syncTabBar(this, 3);
    this.setData({
      favoriteCount: favorites.getFavoriteItems(content.serviceItems).length,
      motionOn: true
    });
  },

  onHide() {
    this.setData({ motionOn: false });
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

  toggleGuide() {
    if (this.data.guideOpen) {
      this.setData({ guideOpen: false });
      return;
    }

    this.setData({ guideOpen: true }, () => {
      this.createSelectorQuery()
        .select('.guide-collapse__inner')
        .boundingClientRect((rect) => {
          if (rect && rect.height) {
            this.setData({ guideHeight: `${Math.ceil(rect.height)}px` });
          }
        })
        .exec();
    });
  },

  onCoverError() {
    this.setData({ coverFailed: true });
  },

  openContact() {
    this.setData({ contactVisible: true });
    setTabBarHidden(this, true);
  },

  closeContact() {
    this.setData({ contactVisible: false });
  },

  onContactClosed() {
    setTabBarHidden(this, false);
  }
});
