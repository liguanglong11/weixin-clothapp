'use strict';

Component({
  options: {
    styleIsolation: 'apply-shared'
  },
  data: {
    selected: 0,
    hidden: false,
    list: [
      {
        pagePath: '/pages/home/home',
        text: '首页',
        icon: '/assets/icons/home.png',
        activeIcon: '/assets/icons/home-active.png'
      },
      {
        pagePath: '/pages/explore/explore',
        text: '探索',
        icon: '/assets/icons/explore.png',
        activeIcon: '/assets/icons/explore-active.png'
      },
      {
        pagePath: '/pages/favorites/favorites',
        text: '收藏',
        icon: '/assets/icons/heart.png',
        activeIcon: '/assets/icons/heart-active.png'
      },
      {
        pagePath: '/pages/profile/profile',
        text: '我的',
        icon: '/assets/icons/user.png',
        activeIcon: '/assets/icons/user-active.png'
      }
    ]
  },
  methods: {
    switchTab(event) {
      const dataset = event.currentTarget.dataset;
      const index = Number(dataset.index);
      const url = dataset.path;
      if (index === this.data.selected) return;
      const previous = this.data.selected;
      const component = this;
      this.setData({ selected: index });
      wx.switchTab({
        url,
        fail() {
          component.setData({ selected: previous });
        }
      });
    }
  }
});
