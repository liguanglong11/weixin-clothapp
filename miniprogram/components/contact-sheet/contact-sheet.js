'use strict';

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
    copiedField: '',
    copyError: ''
  },
  observers: {
    visible(visible) {
      if (!visible) {
        this.setData({ copiedField: '', copyError: '' });
      }
    }
  },
  methods: {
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
