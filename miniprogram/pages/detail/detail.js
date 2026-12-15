'use strict';

const content = require('../../data/index.js');
const favorites = require('../../services/favorites.js');

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

Page({
  data: {
    product: null,
    brand: content.brand,
    notFound: false,
    galleryFailed: [],
    isFavorite: false,
    contactVisible: false,
    sizeRows: [],
    notices: []
  },

  onLoad(options) {
    const rawId = options && options.id ? options.id : '';
    let id = rawId;
    try {
      id = decodeURIComponent(rawId);
    } catch (error) {
      id = rawId;
    }
    const product = content.getProductById(id);

    if (!product) {
      this.setData({ notFound: true });
      wx.setNavigationBarTitle({ title: '造型档案' });
      return;
    }

    const productView = Object.assign({}, product, {
      gallery: product.images.map((image, index) => Object.assign({}, image, {
        displayNo: padNumber(index + 1),
        caption: image.caption.replace(/^LOOK\s*\d+\s*·\s*/, '')
      })),
      galleryCountLabel: padNumber(product.images.length),
      publishedLabel: product.publishedAt.replace(/-/g, '.')
    });

    this.setData({
      product: productView,
      galleryFailed: product.images.map(() => false),
      sizeRows: product.sizeGuide.rows.map((cells, index) => ({
        id: `size-row-${index}`,
        cells
      })),
      notices: product.rentalNotice.map((text, index) => ({
        id: `notice-${index}`,
        no: padNumber(index + 1),
        text
      }))
    });
    wx.setNavigationBarTitle({ title: product.name });
  },

  onShow() {
    const product = this.data.product;
    if (product) {
      this.setData({ isFavorite: favorites.isFavorite(product.id) });
    }
  },

  onGalleryError(event) {
    const index = Number(event.currentTarget.dataset.index);
    if (!Number.isInteger(index) || index < 0) return;
    if (!this.data.product || index >= this.data.product.gallery.length) return;
    this.setData({ [`galleryFailed[${index}]`]: true });
  },

  onPreview(event) {
    const index = Number(event.currentTarget.dataset.index);
    const product = this.data.product;
    if (!product) return;
    const urls = [];
    let current = '';
    product.gallery.forEach((image, imageIndex) => {
      if (this.data.galleryFailed[imageIndex]) return;
      urls.push(image.src);
      if (imageIndex === index) current = image.src;
    });
    if (urls.length === 0) {
      wx.showToast({ title: '图片暂不可用', icon: 'none' });
      return;
    }
    wx.previewImage({ urls, current: current || urls[0] });
  },

  toggleFavorite() {
    const product = this.data.product;
    if (!product) return;
    const result = favorites.toggleFavorite(product.id);
    if (!result.ok) {
      wx.showToast({ title: '收藏未保存，请重试', icon: 'none' });
      return;
    }
    this.setData({ isFavorite: result.isFavorite });
    wx.showToast({
      title: result.isFavorite ? '已收藏' : '已取消收藏',
      icon: 'none',
      duration: 1300
    });
  },

  openContact() {
    this.setData({ contactVisible: true });
  },

  closeContact() {
    this.setData({ contactVisible: false });
  },

  goExplore() {
    wx.switchTab({ url: '/pages/explore/explore' });
  }
});
