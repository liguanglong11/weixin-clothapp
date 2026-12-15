'use strict';

const content = require('../../data/index.js');
const { syncTabBar } = require('../../utils/tabbar.js');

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
    editorial: content.editorial,
    productCount: content.products.length,
    statusBarHeight: 24,
    feature: null,
    curatedLeft: [],
    curatedRight: [],
    heroFailed: false,
    featureFailed: false,
    moodFailed: false,
    motionOn: false
  },

  onLoad() {
    const feature = content.getProductById(content.editorial.feature.productId);
    const curated = content.editorial.curatedIds
      .map((id) => content.getProductById(id))
      .filter(Boolean);
    const curatedLeft = [];
    const curatedRight = [];
    const variants = ['tall', 'short', 'square', 'tall'];

    curated.forEach((product, index) => {
      const tile = Object.assign({}, product, {
        indexLabel: padNumber(index + 1),
        variant: variants[index % variants.length],
        offsetTop: index === 1
      });
      if (index % 2 === 0) curatedLeft.push(tile);
      else curatedRight.push(tile);
    });

    this.setData({
      statusBarHeight: getStatusBarHeight(),
      feature,
      curatedLeft,
      curatedRight
    });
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

  goDetail(event) {
    const id = event.detail.id;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(id)}` });
  },

  goFeature() {
    const feature = this.data.feature;
    if (!feature) return;
    wx.navigateTo({ url: `/pages/detail/detail?id=${encodeURIComponent(feature.id)}` });
  },

  onHeroError() {
    this.setData({ heroFailed: true });
  },

  onFeatureError() {
    this.setData({ featureFailed: true });
  },

  onMoodError() {
    this.setData({ moodFailed: true });
  }
});
