'use strict';

const products = require('./products.js');
const businesses = require('./businesses.js');
const categories = require('./categories.js');
const serviceItems = require('./service-items.js');
const brand = require('./brand.js');
const editorial = require('./editorial.js');
const { visibleSorted } = require('../utils/catalog.js');

const productMap = {};
const businessMap = {};
const categoryMap = {};
const serviceItemMap = {};

products.forEach((product) => {
  productMap[product.id] = product;
});

businesses.forEach((business) => {
  businessMap[business.id] = business;
});

categories.forEach((category) => {
  categoryMap[category.id] = category;
});

serviceItems.forEach((item) => {
  serviceItemMap[item.id] = item;
});

function getProductById(id) {
  return productMap[id] || null;
}

function getBusinessById(id) {
  return businessMap[id] || null;
}

function getActiveBusinessById(id) {
  const business = getBusinessById(id);
  return business && business.enabled !== false ? business : null;
}

function getCategoryById(id) {
  return categoryMap[id] || null;
}

function getActiveCategoryById(id) {
  const category = getCategoryById(id);
  if (!category || category.enabled === false) return null;
  return getActiveBusinessById(category.businessId) ? category : null;
}

function getServiceItemById(id) {
  return serviceItemMap[id] || null;
}

function getActiveServiceItemById(id) {
  const item = getServiceItemById(id);
  if (!item || item.enabled === false) return null;
  return getActiveCategoryById(item.categoryId) && getActiveBusinessById(item.businessId) ? item : null;
}

function listBusinesses() {
  return visibleSorted(businesses);
}

function listCategoriesByBusiness(businessId) {
  return visibleSorted(categories.filter((category) => category.businessId === businessId));
}

function listServiceItemsByCategory(categoryId) {
  return visibleSorted(serviceItems.filter((item) => item.categoryId === categoryId));
}

function listServiceItemsByBusiness(businessId) {
  return visibleSorted(serviceItems.filter((item) => item.businessId === businessId && Boolean(getActiveCategoryById(item.categoryId))));
}

function listActiveServiceItems() {
  return visibleSorted(serviceItems.filter((item) => Boolean(getActiveServiceItemById(item.id))));
}

module.exports = {
  products,
  businesses,
  categories,
  serviceItems,
  brand,
  editorial,
  getProductById,
  getBusinessById,
  getActiveBusinessById,
  getCategoryById,
  getActiveCategoryById,
  getServiceItemById,
  getActiveServiceItemById,
  listBusinesses,
  listCategoriesByBusiness,
  listServiceItemsByCategory,
  listServiceItemsByBusiness,
  listActiveServiceItems
};
