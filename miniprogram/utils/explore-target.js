'use strict';

const PENDING_KEY = 'pendingExploreTarget';

function appData() {
  const app = getApp();
  if (!app.globalData) app.globalData = {};
  return app.globalData;
}

function setExploreTarget(target) {
  if (!target || !target.businessId) return;
  appData()[PENDING_KEY] = {
    businessId: target.businessId,
    categoryId: target.categoryId || ''
  };
}

function takeExploreTarget() {
  const data = appData();
  const target = data[PENDING_KEY] || null;
  delete data[PENDING_KEY];
  return target;
}

module.exports = { PENDING_KEY, setExploreTarget, takeExploreTarget };
