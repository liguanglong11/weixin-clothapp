'use strict';

Component({
  options: {
    styleIsolation: 'apply-shared'
  },
  properties: {
    product: {
      type: Object,
      value: null
    },
    variant: {
      type: String,
      value: 'tall'
    },
    indexLabel: {
      type: String,
      value: ''
    },
    offsetTop: {
      type: Boolean,
      value: false
    },
    showDescription: {
      type: Boolean,
      value: false
    }
  },
  data: {
    imageFailed: false
  },
  observers: {
    product() {
      this.setData({ imageFailed: false });
    }
  },
  methods: {
    onImageError() {
      this.setData({ imageFailed: true });
    },
    handleTap() {
      const product = this.data.product;
      if (!product || !product.id) return;
      this.triggerEvent('select', { id: product.id });
    }
  }
});
