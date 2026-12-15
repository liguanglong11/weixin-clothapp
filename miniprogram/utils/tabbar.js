'use strict';

function syncTabBar(page, index) {
  if (!page || typeof page.getTabBar !== 'function') return;
  const tabBar = page.getTabBar();
  if (tabBar) tabBar.setData({ selected: index });
}

function setTabBarHidden(page, hidden) {
  if (!page || typeof page.getTabBar !== 'function') return;
  const tabBar = page.getTabBar();
  if (tabBar) tabBar.setData({ hidden: Boolean(hidden) });
}

module.exports = { syncTabBar, setTabBarHidden };
