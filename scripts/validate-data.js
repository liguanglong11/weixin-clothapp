#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const MINIPROGRAM_DIR = path.join(ROOT, 'miniprogram');
const CONTACT_DEMO_WORD = '演示';
const BUSINESS_IDS = ['clothing', 'makeup', 'travel', 'handcraft'];
const TYPE_FIELDS = {
  makeup: ['style', 'serviceContent', 'serviceDuration', 'occasion', 'notes'],
  travel: ['theme', 'scene', 'packageContent', 'shootDuration', 'delivery', 'notes'],
  handcraft: ['experience', 'materials', 'duration', 'finished', 'notes']
};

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
  const businesses = readJson('businesses.json');
  const categories = readJson('categories.json');
  const editorial = readJson('editorial.json');
  const products = readJson('products.json');
  const services = readJson('services.json');

  if (!brand || typeof brand !== 'object') fail('brand.json 应为对象');
  ['name', 'nameEn', 'descriptor', 'tagline', 'intro', 'rentalPolicy', 'assetNote', 'businessLine', 'businessIntro'].forEach((key) => {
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

  if (!Array.isArray(businesses) || businesses.length < 4) {
    fail('businesses.json 至少需要四个业务');
  }
  const businessMap = {};
  (Array.isArray(businesses) ? businesses : []).forEach((business, index) => {
    const label = `businesses[${index}]`;
    ['id', 'name', 'englishName', 'description', 'coverImage', 'coverCaption'].forEach((key) => {
      if (!isNonEmptyString(business[key])) fail(`${label}.${key} 不能为空`);
    });
    if (!isNonEmptyString(business.id)) return;
    if (businessMap[business.id]) fail(`业务 id 重复：${business.id}`);
    businessMap[business.id] = business;
    if (!isPositiveInteger(business.sortOrder)) fail(`${label}.sortOrder 应为正整数`);
    if (typeof business.enabled !== 'boolean') fail(`${label}.enabled 应为布尔值`);
    if (typeof business.coverReference !== 'boolean') fail(`${label}.coverReference 应为布尔值`);
    if (!assetExists(business.coverImage)) fail(`${label}.coverImage 文件不存在：${business.coverImage}`);
    if (business.id !== 'clothing' && (!business.coverImage.startsWith('/assets/images/references/') || business.coverReference !== true)) fail(`${label} 新业务封面必须使用 references 参考图并标记 coverReference:true`);
    const flow = business.serviceFlow;
    if (!flow || !isNonEmptyString(flow.title) || flow.demo !== true || !isNonEmptyString(flow.note)) fail(`${label}.serviceFlow 必须有 title/demo/note`);
    else if (!Array.isArray(flow.steps) || flow.steps.length < 3) fail(`${label}.serviceFlow.steps 至少 3 步`);
    else flow.steps.forEach((step, stepIndex) => { if (!step || !isNonEmptyString(step.title) || !isNonEmptyString(step.desc)) fail(`${label}.serviceFlow.steps[${stepIndex}] 不完整`); });
  });
  BUSINESS_IDS.forEach((id) => {
    if (!businessMap[id]) fail(`缺少业务：${id}`);
  });
  if (new Set(businesses.map((business) => business.coverImage)).size !== businesses.length) {
    fail('不同业务入口不应共用同一张封面图');
  }

  if (!Array.isArray(categories) || categories.length < 4) {
    fail('categories.json 至少需要 4 个分类');
  }
  const categoryMap = {};
  const categoriesByBusiness = {};
  (Array.isArray(categories) ? categories : []).forEach((category, index) => {
    const label = `categories[${index}]`;
    ['id', 'businessId', 'name', 'englishName', 'description', 'coverImage'].forEach((key) => {
      if (!isNonEmptyString(category[key])) fail(`${label}.${key} 不能为空`);
    });
    if (!isNonEmptyString(category.id)) return;
    if (categoryMap[category.id]) fail(`分类 id 重复：${category.id}`);
    categoryMap[category.id] = category;
    if (!businessMap[category.businessId]) fail(`${label}.businessId 未在 businesses.json 中定义`);
    if (!isPositiveInteger(category.sortOrder)) fail(`${label}.sortOrder 应为正整数`);
    if (typeof category.enabled !== 'boolean') fail(`${label}.enabled 应为布尔值`);
    if (typeof category.coverReference !== 'boolean') fail(`${label}.coverReference 应为布尔值`);
    if (!isNonEmptyString(category.englishName)) fail(`${label}.englishName 不能为空`);
    if (!assetExists(category.coverImage)) fail(`${label}.coverImage 文件不存在：${category.coverImage}`);
    if (category.businessId !== 'clothing' && (!category.coverImage.startsWith('/assets/images/references/') || category.coverReference !== true)) fail(`${label} 新业务分类封面必须使用 references 参考图并标记 coverReference:true`);
    categoriesByBusiness[category.businessId] = categoriesByBusiness[category.businessId] || [];
    categoriesByBusiness[category.businessId].push(category);
  });
  BUSINESS_IDS.forEach((businessId) => {
    if ((categoriesByBusiness[businessId] || []).length < 2) {
      fail(`业务 ${businessId} 至少需要 2 个分类`);
    }
  });

  if (!Array.isArray(products) || products.length < 8) {
    fail('products.json 至少需要 8 件演示商品');
  }

  const productIds = new Set();
  const allItemIds = new Set();
  const featuredRanks = new Set();
  let productImageBytes = 0;
  let imageCount = 0;
  let distinctImageCount = 0;
  let featuredCount = 0;
  let editorPickCount = 0;
  const countByCategory = {};
  const countByBusiness = {};
  const distinctImages = new Set();
  const clothingReferenceSources = new Set();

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
    allItemIds.add(product.id);
    if (product.businessId !== 'clothing') fail(`${label}.businessId 必须为 clothing`);
    if (!isPositiveInteger(product.sortOrder)) fail(`${label}.sortOrder 应为正整数`);
    if (typeof product.enabled !== 'boolean') fail(`${label}.enabled 应为布尔值`);
    if (typeof product.isDemo !== 'boolean') fail(`${label}.isDemo 应为布尔值`);
    const category = categoryMap[product.categoryId];
    if (!category) {
      fail(`${label}.categoryId 未在 categories.json 中定义`);
    } else {
      if (category.businessId !== 'clothing') fail(`${label}.categoryId 必须属于服装租赁`);
      if (product.categoryName !== category.name) fail(`${label}.categoryName 与分类配置不一致`);
    }
    countByCategory[product.categoryId] = (countByCategory[product.categoryId] || 0) + 1;
    countByBusiness.clothing = (countByBusiness.clothing || 0) + 1;

    if (!isPositiveInteger(product.rentalPrice)) fail(`${label}.rentalPrice 应为正整数`);
    if (!isPositiveInteger(product.retailPrice) || product.retailPrice < product.rentalPrice) {
      fail(`${label}.retailPrice 应为不低于租金的整数`);
    }
    if (!isPositiveInteger(product.featuredRank)) fail(`${label}.featuredRank 应为正整数`);
    if (featuredRanks.has(product.featuredRank)) fail(`${label}.featuredRank 与其他商品重复`);
    featuredRanks.add(product.featuredRank);
    if (typeof product.isFeatured !== 'boolean') fail(`${label}.isFeatured 应为布尔值`);
    if (typeof product.isEditorPick !== 'boolean') fail(`${label}.isEditorPick 应为布尔值`);
    if (product.isFeatured) featuredCount += 1;
    if (product.isEditorPick) editorPickCount += 1;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(product.publishedAt || '')) fail(`${label}.publishedAt 应为 YYYY-MM-DD`);
    if (!Array.isArray(product.tags) || product.tags.length < 3) fail(`${label}.tags 至少需要 3 项`);
    if (!assetExists(product.cover)) {
      fail(`${label}.cover 文件不存在：${product.cover}`);
    } else {
      productImageBytes += assetBytes(product.cover);
    }
    if (!Array.isArray(product.images) || product.images.length < 3) {
      fail(`${label}.images 至少需要 3 张本地图片（封面 + 多个不同内容）`);
    } else {
      if (product.images[0].src !== product.cover) fail(`${label}.images[0].src 应与 cover 一致`);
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
        if (isNonEmptyString(image.src)) distinctImages.add(image.src);
        if (!isNonEmptyString(image.caption)) fail(`${label}.images[${imageIndex}].caption 不能为空`);
        if (seenSources.has(image.src)) fail(`${label}.images[${imageIndex}].src 与本商品已有图片重复`);
        seenSources.add(image.src);
        if (image.reference === true && !isNonEmptyString(image.referenceLabel)) fail(`${label}.images[${imageIndex}] 参考图必须有 referenceLabel`);
        if (image.src.startsWith('/assets/images/references/clothing/')) {
          if (image.reference !== true) fail(`${label}.images[${imageIndex}] 新增服装参考图必须 reference:true`);
          if (!isNonEmptyString(image.sourceUrl) || !image.sourceUrl.startsWith('https://www.pexels.com/photo/')) fail(`${label}.images[${imageIndex}].sourceUrl 必须为 Pexels 原图页面 URL`);
          if (!isNonEmptyString(image.sourceId) || !image.sourceUrl.includes(image.sourceId)) fail(`${label}.images[${imageIndex}].sourceUrl 应包含 sourceId`);
          if (!isNonEmptyString(image.author)) fail(`${label}.images[${imageIndex}].author 不能为空`);
          if (image.license !== 'Pexels License' || image.licenseUrl !== 'https://www.pexels.com/license/') fail(`${label}.images[${imageIndex}] 必须记录 Pexels License 及许可 URL`);
          if (!isNonEmptyString(image.sourceNote)) fail(`${label}.images[${imageIndex}].sourceNote 不能为空`);
          if (!isNonEmptyString(image.usage)) fail(`${label}.images[${imageIndex}].usage 不能为空`);
          if (clothingReferenceSources.has(image.src)) fail(`${label}.images[${imageIndex}] 被多个服装项目重复使用`);
          clothingReferenceSources.add(image.src);
        }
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
    if (!Array.isArray(product.rentalNotice) || product.rentalNotice.length < 3) fail(`${label}.rentalNotice 至少需要 3 条`);
  });

  if (!Array.isArray(services) || services.length < 3) fail('services.json 至少需要三个新增模拟项目');
  const serviceImageSources = new Set();
  const serviceIds = new Set();
  (Array.isArray(services) ? services : []).forEach((service, index) => {
    const label = `services[${index}] ${service && service.id ? service.id : '(缺少 id)'}`;
    ['id', 'businessId', 'categoryId', 'name', 'nameEn', 'description', 'priceUnit', 'publishedAt'].forEach((key) => {
      if (!isNonEmptyString(service[key])) fail(`${label}.${key} 不能为空`);
    });
    if (!isNonEmptyString(service.id)) return;
    if (serviceIds.has(service.id) || allItemIds.has(service.id)) fail(`服务项目 id 重复：${service.id}`);
    serviceIds.add(service.id);
    allItemIds.add(service.id);
    if (!businessMap[service.businessId]) fail(`${label}.businessId 未在 businesses.json 中定义`);
    if (service.businessId === 'clothing') fail(`${label}.businessId 不应是 clothing，服装项目仍来自 products.json`);
    const category = categoryMap[service.categoryId];
    if (!category) fail(`${label}.categoryId 未在 categories.json 中定义`);
    else if (category.businessId !== service.businessId) fail(`${label}.categoryId 不属于该业务`);
    if (!isPositiveInteger(service.price)) fail(`${label}.price 应为正整数`);
    if (!isPositiveInteger(service.sortOrder)) fail(`${label}.sortOrder 应为正整数`);
    if (typeof service.enabled !== 'boolean') fail(`${label}.enabled 应为布尔值`);
    if (service.isDemo !== true) fail(`${label}.isDemo 必须为 true，明确标记本地模拟`);
    if (typeof service.isEditorPick !== 'boolean') fail(`${label}.isEditorPick 应为布尔值`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(service.publishedAt || '')) fail(`${label}.publishedAt 应为 YYYY-MM-DD`);

    if (!service.typeSpecificData || typeof service.typeSpecificData !== 'object') {
      fail(`${label}.typeSpecificData 必须存在`);
    } else {
      (TYPE_FIELDS[service.businessId] || []).forEach((field) => {
        const value = service.typeSpecificData[field];
        if (field === 'notes') {
          if (!Array.isArray(value) || value.length < 1) fail(`${label}.typeSpecificData.notes 至少 1 条`);
        } else if (!isNonEmptyString(value)) {
          fail(`${label}.typeSpecificData.${field} 不能为空`);
        }
      });
    }

    if (!Array.isArray(service.images) || service.images.length < 3) {
      fail(`${label}.images 至少需要 3 张本地参考图`);
    } else {
      if (service.images[0].src === service.images[1].src) fail(`${label} 的图片不可重复`);
      service.images.forEach((image, imageIndex) => {
        imageCount += 1;
        if (!isNonEmptyString(image.src) || /^https?:\/\//i.test(image.src)) {
          fail(`${label}.images[${imageIndex}].src 必须为本地路径`);
        } else if (!assetExists(image.src)) {
          fail(`${label}.images[${imageIndex}] 文件不存在：${image.src}`);
        }
        if (!isNonEmptyString(image.caption)) fail(`${label}.images[${imageIndex}].caption 不能为空`);
        if (image.reference !== true) fail(`${label}.images[${imageIndex}] 必须标记为参考图 reference:true`);
        if (!isNonEmptyString(image.referenceLabel)) fail(`${label}.images[${imageIndex}].referenceLabel 不能为空`);
        if (!image.src.startsWith(`/assets/images/references/${service.businessId}/`)) fail(`${label}.images[${imageIndex}].src 必须使用本业务 references 参考素材，不能借用服装图`);
        if (!isNonEmptyString(image.sourceUrl) || !image.sourceUrl.startsWith('https://www.pexels.com/photo/')) fail(`${label}.images[${imageIndex}].sourceUrl 必须为 Pexels 原图页面 URL`);
        if (!isNonEmptyString(image.sourceId) || !image.sourceUrl.includes(image.sourceId)) fail(`${label}.images[${imageIndex}].sourceUrl 应包含 sourceId`);
        if (!isNonEmptyString(image.author)) fail(`${label}.images[${imageIndex}].author 不能为空`);
        if (image.license !== 'Pexels License' || image.licenseUrl !== 'https://www.pexels.com/license/') fail(`${label}.images[${imageIndex}] 必须记录 Pexels License 及许可 URL`);
        if (!isNonEmptyString(image.sourceNote)) fail(`${label}.images[${imageIndex}].sourceNote 不能为空`);
        if (!isNonEmptyString(image.usage)) fail(`${label}.images[${imageIndex}].usage 不能为空`);
        if (serviceImageSources.has(image.src)) fail(`${label}.images[${imageIndex}] 被多个新增模拟项目重复使用`);
        serviceImageSources.add(image.src);
        distinctImages.add(image.src);
      });
    }
    if (!isNonEmptyString(service.galleryNote) || !service.galleryNote.includes('参考') || !service.galleryNote.includes('Pexels')) {
      fail(`${label}.galleryNote 必须说明参考图性质与 Pexels 来源`);
    }
    countByCategory[service.categoryId] = (countByCategory[service.categoryId] || 0) + 1;
    countByBusiness[service.businessId] = (countByBusiness[service.businessId] || 0) + 1;
  });

  Object.keys(categoryMap).forEach((id) => {
    if (!countByCategory[id]) fail(`分类「${categoryMap[id].name}」暂无项目`);
  });
  BUSINESS_IDS.forEach((businessId) => {
    const cats = categoriesByBusiness[businessId] || [];
    if (!cats.some((category) => (countByCategory[category.id] || 0) >= 2)) {
      fail(`业务 ${businessId} 至少需要一个包含多个项目的分类`);
    }
  });
  if (featuredCount < 3) fail('至少需要 3 件推荐/精选服装');
  if (editorPickCount < 1) fail('至少需要 1 件编辑精选服装');
  if (new Set(Array.isArray(services) ? services.flatMap((service) => service.images.map((image) => image.src)) : []).size !== (Array.isArray(services) ? services.reduce((n, service) => n + service.images.length, 0) : 0)) {
    fail('新增模拟项目的参考图片必须彼此不同');
  }
  distinctImageCount = distinctImages.size;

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
    businesses: businesses.length,
    categories: categories.length,
    products: products.length,
    services: services.length,
    imageCount,
    distinctImageCount,
    productImageBytes,
    featuredCount,
    editorPickCount,
    countByCategory,
    countByBusiness
  };
  if (!silent) {
    console.log(`数据校验通过：${summary.businesses} 个业务，${summary.categories} 个分类，${summary.products} 件原有服装 + ${summary.services} 个新增模拟项目，${summary.imageCount} 条图片引用（${summary.distinctImageCount} 个不同本地文件）。`);
    console.log('业务分布：' + BUSINESS_IDS.map((id) => `${businessMap[id].name} ${(categoriesByBusiness[id] || []).length} 分类/${countByBusiness[id] || 0} 项目`).join(' / '));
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
