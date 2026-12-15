#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { validateAll } = require('./validate-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'miniprogram', 'data');
const FILES = [
  ['brand.json', 'brand.js'],
  ['categories.json', 'categories.js'],
  ['editorial.json', 'editorial.js'],
  ['products.json', 'products.js']
];

function toModule(value, sourceName) {
  return [
    '// AUTO-GENERATED FILE. DO NOT EDIT BY HAND.',
    '// Source: ' + path.join('data', sourceName),
    '// Run `npm run build:data` after editing the JSON source.',
    'module.exports = ' + JSON.stringify(value, null, 2) + ';',
    ''
  ].join('\n');
}

function main() {
  const summary = validateAll({ silent: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  FILES.forEach(([sourceName, outputName]) => {
    const sourcePath = path.join(ROOT, 'data', sourceName);
    const value = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
    const outputPath = path.join(OUTPUT_DIR, outputName);
    const next = toModule(value, sourceName);
    fs.writeFileSync(outputPath, next, 'utf8');
  });

  console.log('已生成运行期数据模块：' + FILES.map(([src, out]) => `${src} → data/${out}`).join('，'));
  console.log(`校验通过：${summary.products} 件商品 / ${summary.categories} 个分类 / ${summary.imageCount} 张商品图片 / 商品资源 ${(summary.productImageBytes / 1024).toFixed(1)} KB`);
}

try {
  main();
} catch (error) {
  console.error(error.message || error);
  process.exitCode = 1;
}
