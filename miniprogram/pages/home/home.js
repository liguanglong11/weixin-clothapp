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

const CHAPTER_VARIANTS = ['tall', 'short', 'square', 'tall'];

Page({
  data: {
    brand: content.brand,
    editorial: content.editorial,
    statusBarHeight: 24,
    businesses: [],
    chapterLeft: [],
    chapterRight: [],
    heroFailed: false,
    moodFailed: false,
    motionOn: false
  },

  onLoad() {
    const businesses = content.listBusinesses().map((business, index) => Object.assign({}, business, {
      displayNo: padNumber(index + 1),
      categoryCount: content.listCategoriesByBusiness(business.id).length,
      itemCount: content.listServiceItemsByBusiness(business.id).length,
      variant: CHAPTER_VARIANTS[index % CHAPTER_VARIANTS.length],
      offsetTop: index === 1,
      enterDelay: 60 + index * 60,
      imageFailed: false
    }));
    this.setData({
      statusBarHeight: getStatusBarHeight(),
      businesses,
      chapterLeft: [businesses[0], businesses[2]].filter(Boolean),
      chapterRight: [businesses[1], businesses[3]].filter(Boolean)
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

  goBusiness(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id) return;
    setExploreTarget({ businessId: id });
    wx.switchTab({ url: '/pages/explore/explore' });
  },

  onHeroError() {
    this.setData({ heroFailed: true });
  },

  onMoodError() {
    this.setData({ moodFailed: true });
  },

  onChapterImageError(event) {
    const id = event.currentTarget && event.currentTarget.dataset ? event.currentTarget.dataset.id : '';
    if (!id) return;
    const patch = {};
    this.data.chapterLeft.forEach((item, index) => {
      if (item.id === id) patch[`chapterLeft[${index}].imageFailed`] = true;
    });
    this.data.chapterRight.forEach((item, index) => {
      if (item.id === id) patch[`chapterRight[${index}].imageFailed`] = true;
    });
    if (Object.keys(patch).length) this.setData(patch);
  }
});
