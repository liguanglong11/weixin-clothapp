#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { validateAll } = require('./validate-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'miniprogram', 'data');
const FILES = [
  ['brand.json', 'brand.js'],
  ['businesses.json', 'businesses.js'],
  ['categories.json', 'categories.js'],
  ['editorial.json', 'editorial.js'],
  ['products.json', 'products.js']
];

function readJson(name) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', name), 'utf8'));
}

function toModule(value, sourceName) {
  return [
    '// AUTO-GENERATED FILE. DO NOT EDIT BY HAND.',
    '// Source: ' + sourceName,
    '// Run `npm run build:data` after editing the source JSON.',
    'module.exports = ' + JSON.stringify(value, null, 2) + ';',
    ''
  ].join('\n');
}

function clothingService(product, index, category) {
  const specific = {
    rentalPrice: product.rentalPrice,
    retailPrice: product.retailPrice,
    priceUnit: product.priceUnit,
    color: product.color,
    material: product.material,
    fit: product.fit,
    scene: product.scene,
    tags: product.tags,
    sizeGuide: product.sizeGuide,
    rentalNotice: product.rentalNotice,
    galleryNote: product.galleryNote || '',
    assetNote: product.assetNote || ''
  };
  return Object.assign({}, product, {
    businessId: product.businessId || 'clothing',
    categoryName: category ? category.name : product.categoryName,
    cover: product.cover || product.images[0].src,
    coverReference: Boolean(product.images[0] && product.images[0].reference === true),
    description: product.description || product.intro,
    price: product.price || product.rentalPrice,
    sortOrder: product.sortOrder || index + 1,
    enabled: product.enabled !== false,
    isDemo: product.isDemo !== false,
    typeSpecificData: specific
  });
}

function newService(service, category, business) {
  return Object.assign({}, service, {
    categoryName: category ? category.name : '',
    businessName: business ? business.name : '',
    cover: service.images[0].src,
    coverReference: Boolean(service.images[0] && service.images[0].reference === true)
  });
}

function main() {
  const summary = validateAll({ silent: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  FILES.forEach(([sourceName, outputName]) => {
    const value = readJson(sourceName);
    fs.writeFileSync(path.join(OUTPUT_DIR, outputName), toModule(value, path.join('data', sourceName)), 'utf8');
  });

  const products = readJson('products.json');
  const categories = readJson('categories.json');
  const businesses = readJson('businesses.json');
  const services = readJson('services.json');
  const categoryMap = {};
  const businessMap = {};
  categories.forEach((category) => { categoryMap[category.id] = category; });
  businesses.forEach((business) => { businessMap[business.id] = business; });

  const clothingItems = products.map((product, index) => clothingService(product, index, categoryMap[product.categoryId]));
  const otherItems = services.map((service) => newService(service, categoryMap[service.categoryId], businessMap[service.businessId]));
  const serviceItems = clothingItems.concat(otherItems);
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'service-items.js'),
    toModule(serviceItems, 'data/products.json + data/services.json'),
    'utf8'
  );

  console.log('已生成运行期数据模块：' + FILES.map(([src, out]) => `${src} → data/${out}`).join('，') + '，products + services → data/service-items.js');
  console.log(`校验通过：${summary.businesses} 个业务 / ${summary.categories} 个分类 / ${summary.products} 件服装 / ${summary.services} 个新增模拟项目 / ${summary.imageCount} 条图片引用（${summary.distinctImageCount} 个不同文件）`);
}

try {
  main();
} catch (error) {
  console.error(error.message || error);
  process.exitCode = 1;
}
