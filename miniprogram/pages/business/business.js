'use strict';

const content = require('../../data/index.js');
const { setExploreTarget } = require('../../utils/explore-target.js');

Page({
  data: {
    message: '正在打开四业务探索…'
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
    if (business) setExploreTarget({ businessId: business.id });
    wx.switchTab({ url: '/pages/explore/explore' });
  }
});
