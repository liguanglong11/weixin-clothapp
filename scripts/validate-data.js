#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const MINIPROGRAM_DIR = path.join(ROOT, 'miniprogram');
const CONTACT_DEMO_WORD = '演示';

function readJson(fileName) {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`无法解析 ${path.relative(ROOT, filePath)}：${error.message}`);
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function assetExists(localPath) {
  if (!isNonEmptyString(localPath) || !localPath.startsWith('/assets/images/')) return false;
  const absolutePath = path.join(MINIPROGRAM_DIR, localPath.replace(/^\//, ''));
  return fs.existsSync(absolutePath) && fs.statSync(absolutePath).isFile();
}

function assetBytes(localPath) {
  if (!assetExists(localPath)) return 0;
  return fs.statSync(path.join(MINIPROGRAM_DIR, localPath.replace(/^\//, ''))).size;
}

function validateAll(options) {
  const silent = Boolean(options && options.silent);
  const errors = [];
  const fail = (message) => errors.push(message);
  const brand = readJson('brand.json');
  const categories = readJson('categories.json');
  const editorial = readJson('editorial.json');
  const products = readJson('products.json');

  if (!brand || typeof brand !== 'object') fail('brand.json 应为对象');
  ['name', 'nameEn', 'descriptor', 'tagline', 'intro', 'rentalPolicy', 'assetNote'].forEach((key) => {
    if (!brand || !isNonEmptyString(brand[key])) fail(`brand.${key} 必须为非空字符串`);
  });
  if (!brand.contact || typeof brand.contact !== 'object') {
    fail('brand.contact 必须存在');
  } else {
    if (!/^1\d{10}$/.test(brand.contact.phone || '')) fail('brand.contact.phone 应为 11 位演示手机号');
    if (!isNonEmptyString(brand.contact.phoneDisplay)) fail('brand.contact.phoneDisplay 不能为空');
    if (!isNonEmptyString(brand.contact.wechat)) fail('brand.contact.wechat 不能为空');
    if (!isNonEmptyString(brand.contact.note) || !brand.contact.note.includes(CONTACT_DEMO_WORD)) {
      fail('brand.contact.note 必须明确标记为演示信息');
    }
  }
  if (!Array.isArray(brand.servicePoints) || brand.servicePoints.length < 2) {
    fail('brand.servicePoints 至少需要 2 项');
  }

  if (!Array.isArray(categories) || categories.length < 3) {
    fail('categories.json 至少需要 3 个分类');
  }
  const categoryMap = {};
  (Array.isArray(categories) ? categories : []).forEach((category, index) => {
    const label = `categories[${index}]`;
    if (!isNonEmptyString(category.id)) fail(`${label}.id 不能为空`);
    if (!isNonEmptyString(category.name)) fail(`${label}.name 不能为空`);
    if (!isNonEmptyString(category.nameEn)) fail(`${label}.nameEn 不能为空`);
    if (!isNonEmptyString(category.line)) fail(`${label}.line 不能为空`);
    if (categoryMap[category.id]) fail(`分类 id 重复：${category.id}`);
    categoryMap[category.id] = category;
  });

  if (!Array.isArray(products) || products.length < 8) {
    fail('products.json 至少需要 8 件演示商品');
  }

  const productIds = new Set();
  const featuredRanks = new Set();
  let productImageBytes = 0;
  let imageCount = 0;
  let featuredCount = 0;
  let editorPickCount = 0;
  const countByCategory = {};

  (Array.isArray(products) ? products : []).forEach((product, index) => {
    const label = `products[${index}] ${product && product.id ? product.id : '(缺少 id)'}`;
    [
      'id', 'name', 'nameEn', 'categoryId', 'categoryName', 'cover', 'intro',
      'priceUnit', 'color', 'material', 'fit', 'scene', 'publishedAt'
    ].forEach((key) => {
      if (!isNonEmptyString(product[key])) fail(`${label}.${key} 不能为空`);
    });
    if (productIds.has(product.id)) fail(`商品 id 重复：${product.id}`);
    productIds.add(product.id);
    const category = categoryMap[product.categoryId];
    if (!category) {
      fail(`${label}.categoryId 未在 categories.json 中定义`);
    } else if (product.categoryName !== category.name) {
      fail(`${label}.categoryName 与分类配置不一致`);
    }
    countByCategory[product.categoryId] = (countByCategory[product.categoryId] || 0) + 1;

    if (!isPositiveInteger(product.rentalPrice)) fail(`${label}.rentalPrice 应为正整数`);
    if (!isPositiveInteger(product.retailPrice) || product.retailPrice < product.rentalPrice) {
      fail(`${label}.retailPrice 应为不低于租金的整数`);
    }
    if (!isPositiveInteger(product.featuredRank)) fail(`${label}.featuredRank 应为正整数`);
    if (featuredRanks.has(product.featuredRank)) {
      fail(`${label}.featuredRank 与其他商品重复`);
    }
    featuredRanks.add(product.featuredRank);
    if (typeof product.isFeatured !== 'boolean') fail(`${label}.isFeatured 应为布尔值`);
    if (typeof product.isEditorPick !== 'boolean') fail(`${label}.isEditorPick 应为布尔值`);
    if (product.isFeatured) featuredCount += 1;
    if (product.isEditorPick) editorPickCount += 1;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(product.publishedAt || '')) {
      fail(`${label}.publishedAt 应为 YYYY-MM-DD`);
    }
    if (!Array.isArray(product.tags) || product.tags.length < 3) fail(`${label}.tags 至少需要 3 项`);
    if (!assetExists(product.cover)) {
      fail(`${label}.cover 文件不存在：${product.cover}`);
    } else {
      productImageBytes += assetBytes(product.cover);
    }
    if (!Array.isArray(product.images) || product.images.length < 2) {
      fail(`${label}.images 至少需要 2 张本地图片`);
    } else {
      if (product.images[0].src !== product.cover) {
        fail(`${label}.images[0].src 应与 cover 一致`);
      }
      const seenSources = new Set();
      product.images.forEach((image, imageIndex) => {
        imageCount += 1;
        if (!isNonEmptyString(image.src) || /^https?:\/\//i.test(image.src)) {
          fail(`${label}.images[${imageIndex}].src 必须为本地路径`);
        } else if (!assetExists(image.src)) {
          fail(`${label}.images[${imageIndex}] 文件不存在：${image.src}`);
        } else if (imageIndex > 0) {
          productImageBytes += assetBytes(image.src);
        }
        if (!isNonEmptyString(image.caption)) fail(`${label}.images[${imageIndex}].caption 不能为空`);
        if (seenSources.has(image.src)) {
          fail(`${label}.images[${imageIndex}].src 与本商品已有图片重复`);
        }
        seenSources.add(image.src);
      });
    }
    const guide = product.sizeGuide || {};
    if (!Array.isArray(guide.columns) || guide.columns.length < 3) fail(`${label}.sizeGuide.columns 至少 3 列`);
    if (!Array.isArray(guide.rows) || guide.rows.length < 2) fail(`${label}.sizeGuide.rows 至少 2 行`);
    if (Array.isArray(guide.rows) && Array.isArray(guide.columns)) {
      guide.rows.forEach((row, rowIndex) => {
        if (!Array.isArray(row) || row.length !== guide.columns.length) {
          fail(`${label}.sizeGuide.rows[${rowIndex}] 列数不匹配`);
        }
      });
    }
    if (!isNonEmptyString(guide.note)) fail(`${label}.sizeGuide.note 不能为空`);
    if (!Array.isArray(product.rentalNotice) || product.rentalNotice.length < 3) {
      fail(`${label}.rentalNotice 至少需要 3 条`);
    }
  });

  Object.keys(categoryMap).forEach((id) => {
    if (!countByCategory[id]) fail(`分类「${categoryMap[id].name}」暂无商品`);
  });
  if (featuredCount < 3) fail('至少需要 3 件推荐/精选商品');
  if (editorPickCount < 1) fail('至少需要 1 件编辑精选商品');

  if (!editorial.hero || !isNonEmptyString(editorial.hero.title) || !assetExists(editorial.hero.image)) {
    fail('editorial.hero 配置或封面图片无效');
  }
  if (!editorial.note || !isNonEmptyString(editorial.note.title) || !isNonEmptyString(editorial.note.body)) {
    fail('editorial.note 配置不完整');
  }
  if (!editorial.feature || !productIds.has(editorial.feature.productId)) {
    fail('editorial.feature.productId 未指向有效商品');
  }
  if (!Array.isArray(editorial.curatedIds) || editorial.curatedIds.length < 4) {
    fail('editorial.curatedIds 至少需要 4 件商品');
  }
  (Array.isArray(editorial.curatedIds) ? editorial.curatedIds : []).forEach((id) => {
    if (!productIds.has(id)) fail(`editorial.curatedIds 包含不存在的商品：${id}`);
  });
  if (!editorial.mood || !assetExists(editorial.mood.image)) fail('editorial.mood 图片无效');

  if (errors.length > 0) {
    throw new Error('数据校验失败：\n- ' + errors.join('\n- '));
  }

  const summary = {
    products: products.length,
    categories: categories.length,
    imageCount,
    productImageBytes,
    featuredCount,
    editorPickCount,
    countByCategory
  };
  if (!silent) {
    console.log(`数据校验通过：${summary.products} 件商品，${summary.categories} 个分类，${summary.imageCount} 张商品图。`);
    console.log('分类分布：' + Object.keys(countByCategory).map((id) => `${categoryMap[id].name} ${countByCategory[id]} 件`).join(' / '));
  }
  return summary;
}

if (require.main === module) {
  try {
    validateAll();
  } catch (error) {
    console.error(error.message || error);
    process.exitCode = 1;
  }
}

module.exports = { validateAll, readJson, assetExists };
