'use strict';

const content = require('../../data/index.js');
const favorites = require('../../services/favorites.js');
const { getGalleryLayout } = require('../../utils/editorial-gallery.js');
const { getDetailCopy, buildDetailFields, buildNotices } = require('../../utils/service-detail.js');

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

function captionText(caption) {
  return String(caption || '').replace(/^(?:LOOK|FRAME|STUDY)\s*\d+\s*·\s*/, '');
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
    notices: [],
    detailFields: [],
    detailCopy: getDetailCopy('clothing'),
    motionOn: false
  },

  onLoad(options) {
    const rawId = options && options.id ? options.id : '';
    let id = rawId;
    try {
      id = decodeURIComponent(rawId);
    } catch (error) {
      id = rawId;
    }
    const product = content.getActiveServiceItemById(id);

    if (!product) {
      this.setData({ notFound: true });
      wx.setNavigationBarTitle({ title: '项目档案' });
      return;
    }

    const detailCopy = getDetailCopy(product.businessId);
    const roles = getGalleryLayout(product.images.length);
    const gallery = product.images.map((image, index) => Object.assign({}, image, {
      displayNo: padNumber(index + 1),
      caption: captionText(image.caption),
      layout: roles[index].layout,
      roleLabel: roles[index].roleLabel,
      revealed: index === 0,
      referenceLabel: image.reference
        ? (image.referenceLabel || '参考视觉 · 非本服务实拍')
        : ''
    }));
    const productView = Object.assign({}, product, product.typeSpecificData || {}, {
      gallery,
      galleryCountLabel: padNumber(product.images.length),
      publishedLabel: (product.publishedAt || '').replace(/-/g, '.'),
      heroStamp: detailCopy.heroStamp,
      frameWord: product.businessId === 'clothing' ? 'LOOK' : 'FRAME'
    });
    const sizeRows = productView.sizeGuide && Array.isArray(productView.sizeGuide.rows)
      ? productView.sizeGuide.rows.map((cells, index) => ({ id: `size-row-${index}`, cells }))
      : [];

    this.setData({
      product: productView,
      galleryFailed: product.images.map(() => false),
      sizeRows,
      notices: buildNotices(product),
      detailFields: buildDetailFields(product),
      detailCopy
    });
    wx.setNavigationBarTitle({ title: product.name });
  },

  onReady() {
    this.ensureGalleryObserver();
  },

  onShow() {
    const product = this.data.product;
    if (product) {
      this.setData({ motionOn: true, isFavorite: favorites.isFavorite(product.id) });
      wx.nextTick(() => this.ensureGalleryObserver());
    }
  },

  onHide() {
    this.setData({ motionOn: false });
    this.stopGalleryObserver();
  },

  onUnload() {
    this.stopGalleryObserver();
  },

  stopGalleryObserver() {
    if (this._galleryObserver) {
      this._galleryObserver.disconnect();
      this._galleryObserver = null;
    }
  },

  ensureGalleryObserver() {
    const product = this.data.product;
    if (!product || this._galleryObserver) return;
    const pending = product.gallery.some((item, index) => index > 0 && !item.revealed);
    if (!pending || typeof this.createIntersectionObserver !== 'function') {
      if (pending) {
        const allVisible = {};
        product.gallery.forEach((item, index) => {
          if (index > 0 && !item.revealed) allVisible[`product.gallery[${index}].revealed`] = true;
        });
        this.setData(allVisible);
      }
      return;
    }

    const observer = this.createIntersectionObserver({
      observeAll: true,
      thresholds: [0.08],
      nativeMode: true
    });
    this._galleryObserver = observer;
    observer
      .relativeToViewport()
      .observe('.gallery-reveal', (result) => this.revealGalleryItem(result));
  },

  revealGalleryItem(result) {
    const index = Number(result && result.dataset ? result.dataset.index : -1);
    const product = this.data.product;
    if (!product || !Number.isInteger(index) || index <= 0 || index >= product.gallery.length) return;
    if (product.gallery[index].revealed) return;
    if (!result.intersectionRatio) return;

    this.setData({ [`product.gallery[${index}].revealed`]: true }, () => {
      const latest = this.data.product;
      if (!latest) return;
      const allRevealed = latest.gallery.every((item, itemIndex) => itemIndex === 0 || item.revealed);
      if (allRevealed) this.stopGalleryObserver();
    });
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
    const result = favorites.toggleFavorite({
      id: product.id,
      businessId: product.businessId,
      categoryId: product.categoryId
    });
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
