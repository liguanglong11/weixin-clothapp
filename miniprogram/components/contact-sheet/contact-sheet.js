'use strict';

const PANEL_EXIT_MS = 300;

Component({
  options: {
    styleIsolation: 'apply-shared'
  },
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    brand: {
      type: Object,
      value: {}
    }
  },
  data: {
    rendered: false,
    shown: false,
    copiedField: '',
    copyError: ''
  },
  observers: {
    visible(visible) {
      if (visible) {
        this.revealSheet();
      } else {
        this.hideSheet();
      }
    }
  },
  lifetimes: {
    detached() {
      this.clearMotionTimers();
    }
  },
  methods: {
    clearMotionTimers() {
      if (this._openTimer) {
        clearTimeout(this._openTimer);
        this._openTimer = null;
      }
      if (this._closeTimer) {
        clearTimeout(this._closeTimer);
        this._closeTimer = null;
      }
    },
    revealSheet() {
      this.clearMotionTimers();
      if (!this.data.rendered) {
        this.setData({ rendered: true, shown: false, copiedField: '', copyError: '' });
        this._openTimer = setTimeout(() => {
          this._openTimer = null;
          this.setData({ shown: true });
        }, 20);
      } else {
        this.setData({ shown: true });
      }
    },
    hideSheet() {
      if (this._openTimer) {
        clearTimeout(this._openTimer);
        this._openTimer = null;
      }
      if (!this.data.rendered) return;
      this.setData({ shown: false });
      this.clearMotionTimers();
      this._closeTimer = setTimeout(() => {
        this._closeTimer = null;
        this.setData({ rendered: false, copiedField: '', copyError: '' });
        this.triggerEvent('closed');
      }, PANEL_EXIT_MS);
    },
    noop() {},
    handleMaskTap() {
      this.triggerEvent('close');
    },
    handleClose() {
      this.triggerEvent('close');
    },
    handleCopy(event) {
      const dataset = event.currentTarget.dataset;
      const field = dataset.field;
      const value = dataset.value;
      const component = this;

      if (!value) {
        this.setData({ copyError: '联系方式暂不可用，请稍后再试。' });
        return;
      }

      wx.setClipboardData({
        data: String(value),
        success() {
          const title = field === 'phone' ? '手机号已复制' : '微信号已复制';
          component.setData({ copiedField: field, copyError: '' });
          wx.showToast({ title, icon: 'none', duration: 1600 });
        },
        fail() {
          component.setData({ copiedField: '', copyError: '复制失败，请长按联系方式手动复制。' });
          wx.showToast({ title: '复制失败，请手动复制', icon: 'none' });
        }
      });
    }
  }
});
