'use strict';

const products = require('./products.js');
const brand = require('./brand.js');
const categories = require('./categories.js');
const editorial = require('./editorial.js');

const productMap = {};
const categoryMap = {};

products.forEach((product) => {
  productMap[product.id] = product;
});

categories.forEach((category) => {
  categoryMap[category.id] = category;
});

function getProductById(id) {
  return productMap[id] || null;
}

function getCategoryById(id) {
  return categoryMap[id] || null;
}

module.exports = {
  products,
  brand,
  categories,
  editorial,
  getProductById,
  getCategoryById
};
