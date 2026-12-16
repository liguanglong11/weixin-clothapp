'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MINI = path.join(ROOT, 'miniprogram');
const businesses = require('../data/businesses.json');
const categories = require('../data/categories.json');
const services = require('../data/services.json');
const products = require('../data/products.json');
const content = require('../miniprogram/data/index.js');
const { visibleSorted } = require('../miniprogram/utils/catalog.js');
const {
  buildDetailFields,
  buildNotices,
  getDetailCopy
} = require('../miniprogram/utils/service-detail.js');

test('P0.4 四个业务排序、开关与独立封面完整，且四个一级业务名称正确', () => {
  assert.deepEqual(businesses.map((business) => business.id), ['clothing', 'makeup', 'travel', 'handcraft']);
  assert.deepEqual(businesses.map((business) => business.name), ['服装租赁', '化妆', '旅拍', '手作']);
  assert.equal(new Set(businesses.map((business) => business.englishName)).size, 4);
  assert.equal(new Set(businesses.map((business) => business.coverImage)).size, 4);
  businesses.forEach((business) => {
    assert.ok(business.description.length > 10);
    assert.ok(business.coverImage.startsWith('/assets/images/'));
    assert.ok(fs.existsSync(path.join(MINI, business.coverImage.replace(/^\//, ''))));
    assert.equal(typeof business.enabled, 'boolean');
    assert.equal(typeof business.sortOrder, 'number');
  });
  assert.ok(businesses.filter((business) => business.enabled).length === 4);
});

test('P0.4 每个业务只拥有自己的分类，十类都有 sortOrder/enabled 并属于明确业务', () => {
  assert.equal(categories.length, 10);
  assert.equal(new Set(categories.map((category) => category.id)).size, 10);
  categories.forEach((category) => {
    assert.ok(businesses.some((business) => business.id === category.businessId));
    assert.ok(category.englishName && category.description);
    assert.ok(category.coverImage.startsWith('/assets/images/'));
    assert.equal(typeof category.enabled, 'boolean');
    assert.equal(typeof category.sortOrder, 'number');
  });
  assert.deepEqual(content.listCategoriesByBusiness('clothing').map((category) => category.id), ['island', 'city', 'outdoor', 'oriental']);
  assert.deepEqual(content.listCategoriesByBusiness('makeup').map((category) => category.id), ['makeup-clean', 'makeup-story']);
  assert.deepEqual(content.listCategoriesByBusiness('travel').map((category) => category.id), ['travel-coast', 'travel-wild']);
  assert.deepEqual(content.listCategoriesByBusiness('handcraft').map((category) => category.id), ['craft-fiber', 'craft-scent']);
  for (const business of businesses) {
    const owned = content.listCategoriesByBusiness(business.id);
    assert.ok(owned.length >= 2);
    assert.ok(owned.every((category) => category.businessId === business.id));
  }
});

test('P0.4 十九个项目全部明确归属，分类下多个项目不会跨业务混合', () => {
  assert.equal(content.serviceItems.length, 19);
  assert.equal(content.listActiveServiceItems().length, 19);
  assert.equal(content.listServiceItemsByBusiness('clothing').length, 10);
  assert.equal(content.listServiceItemsByBusiness('makeup').length, 3);
  assert.equal(content.listServiceItemsByBusiness('travel').length, 3);
  assert.equal(content.listServiceItemsByBusiness('handcraft').length, 3);

  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  content.serviceItems.forEach((item) => {
    assert.ok(item.id && item.name && item.description && item.price > 0 && item.priceUnit);
    assert.ok(item.images.length >= 2);
    const category = categoryMap.get(item.categoryId);
    assert.ok(category, `${item.id} 缺少分类`);
    assert.equal(category.businessId, item.businessId, `${item.id} 的业务和分类不匹配`);
    assert.ok(content.listServiceItemsByCategory(category.id).includes(item));
    assert.equal(typeof item.sortOrder, 'number');
    assert.equal(typeof item.enabled, 'boolean');
    assert.ok(item.typeSpecificData && typeof item.typeSpecificData === 'object');
  });

  const counts = categories.map((category) => content.listServiceItemsByCategory(category.id).length);
  assert.ok(counts.every((count) => count > 0), '每个分类都应有项目');
  assert.ok(counts.some((count) => count >= 2), '至少一个分类应有多个项目');
  assert.deepEqual(content.listServiceItemsByCategory('makeup-clean').map((item) => item.id), ['makeup-daylight', 'makeup-salt-glow']);
  assert.deepEqual(content.listServiceItemsByCategory('travel-coast').map((item) => item.id), ['travel-tide', 'travel-cliff']);
  assert.deepEqual(content.listServiceItemsByCategory('craft-fiber').map((item) => item.id), ['craft-knot-bag', 'craft-dye-scarf']);
  assert.equal(content.listServiceItemsByCategory('makeup-clean').some((item) => item.businessId === 'travel'), false);
});

test('P0.4 业务/分类/项目共享 visibleSorted 的排序与 enabled 开关，无需页面自行硬编码', () => {
  const sample = [
    { id: 'third', sortOrder: 3, enabled: true },
    { id: 'hidden', sortOrder: 0, enabled: false },
    { id: 'first', sortOrder: 1, enabled: true },
    { id: 'second', sortOrder: 2, enabled: false },
    { id: 'tie', sortOrder: 2, enabled: true }
  ];
  assert.deepEqual(visibleSorted(sample).map((entry) => entry.id), ['first', 'tie', 'third']);
  assert.deepEqual(visibleSorted([]), []);
  assert.deepEqual(visibleSorted(null), []);
  ['businesses', 'categories', 'serviceItems'].forEach((name) => {
    const dataName = name === 'businesses' ? 'businesses.json' : name === 'categories' ? 'categories.json' : 'services.json';
    const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', dataName), 'utf8'));
    assert.ok(raw.every((entry) => typeof entry.enabled === 'boolean' && Number.isFinite(entry.sortOrder)), dataName);
  });
});

test('P0.4 原有十件服装、ID、分类与图片完整迁移到统一 serviceItems', () => {
  const originalIds = [
    'tide-linen-dress', 'cloud-halter-dress', 'sea-linen-shirt', 'night-slip-dress',
    'bridge-plaid-shirt', 'dune-rib-knit', 'sunset-windbreaker',
    'forest-denim-jacket', 'celadon-qipao', 'mist-hanfu'
  ];
  assert.deepEqual(products.map((product) => product.id), originalIds);
  originalIds.forEach((id) => {
    const sourced = products.find((product) => product.id === id);
    const unified = content.getServiceItemById(id);
    assert.ok(unified, `统一 collection 缺少 ${id}`);
    assert.equal(unified.businessId, 'clothing');
    assert.equal(unified.categoryId, sourced.categoryId);
    assert.equal(unified.categoryName, sourced.categoryName);
    assert.equal(unified.price, sourced.rentalPrice);
    assert.equal(unified.description, sourced.intro);
    assert.deepEqual(unified.images, sourced.images);
    assert.deepEqual(unified.typeSpecificData.sizeGuide, sourced.sizeGuide);
    assert.deepEqual(unified.typeSpecificData.rentalNotice, sourced.rentalNotice);
  });
  assert.equal(products.reduce((n, product) => n + product.images.length, 0), 24);
  assert.equal(new Set(products.flatMap((product) => product.images.map((image) => image.src))).size, 20);
  assert.equal(content.getActiveServiceItemById('tide-linen-dress').name, '潮汐抹胸亚麻裙');
});

test('P0.4 三类新业务各自只带自己的专属字段，不套用尺码与租赁规则', () => {
  const makeup = content.getServiceItemById('makeup-daylight');
  const travel = content.getServiceItemById('travel-tide');
  const craft = content.getServiceItemById('craft-knot-bag');
  assert.deepEqual(buildDetailFields(makeup).map((field) => field.label), ['妆容风格', '服务内容', '服务时长', '适合场合']);
  assert.deepEqual(buildDetailFields(travel).map((field) => field.label), ['拍摄主题', '拍摄场景', '套餐内容', '拍摄时长', '成片交付']);
  assert.deepEqual(buildDetailFields(craft).map((field) => field.label), ['体验内容', '材料说明', '制作时长', '成品说明']);
  [makeup, travel, craft].forEach((item) => {
    assert.equal(item.businessId === 'clothing', false);
    assert.equal(item.sizeGuide, undefined);
    assert.equal(item.rentalNotice, undefined);
    assert.ok(item.typeSpecificData);
    assert.ok(buildNotices(item).length >= 1);
  });
  assert.equal(getDetailCopy('makeup').heroStamp, 'THE LOOK');
  assert.equal(getDetailCopy('travel').heroStamp, 'THE FRAME');
  assert.equal(getDetailCopy('handcraft').heroStamp, 'THE CRAFT');
  assert.deepEqual(buildDetailFields(content.getServiceItemById('tide-linen-dress')).map((field) => field.label), ['颜色', '版型', '材质', '场景']);
  assert.ok(buildNotices(content.getServiceItemById('tide-linen-dress')).length >= 3);
});

test('P0.4 新增模拟项目全部明确参考图与演示价，九个项目的 18 张 src 彼此不重复', () => {
  const allSources = [];
  services.forEach((service) => {
    assert.equal(service.isDemo, true);
    assert.equal(service.enabled, true);
    assert.ok(service.galleryNote.includes('参考'));
    assert.ok(service.typeSpecificData.notes.length >= 2);
    assert.equal(service.images.length, 2);
    assert.equal(new Set(service.images.map((image) => image.src)).size, 2);
    service.images.forEach((image) => {
      assert.equal(image.reference, true);
      assert.ok(image.referenceLabel.includes('参考'));
      assert.ok(image.caption);
      assert.ok(image.src.startsWith('/assets/images/'));
      assert.ok(fs.existsSync(path.join(MINI, image.src.replace(/^\//, ''))));
      allSources.push(image.src);
    });
  });
  assert.equal(allSources.length, 18);
  assert.equal(new Set(allSources).size, 18);
  assert.equal(services.filter((service) => service.businessId === 'clothing').length, 0);
});

test('P0.4 探索页四业务入口与业务/分类/详情路由通过明确 id 传递，不给旧商品列表入口', () => {
  const explore = fs.readFileSync(path.join(MINI, 'pages/explore/explore.wxml'), 'utf8');
  const business = fs.readFileSync(path.join(MINI, 'pages/business/business.wxml'), 'utf8');
  const businessJs = fs.readFileSync(path.join(MINI, 'pages/business/business.js'), 'utf8');
  const category = fs.readFileSync(path.join(MINI, 'pages/category/category.wxml'), 'utf8');
  const categoryJs = fs.readFileSync(path.join(MINI, 'pages/category/category.js'), 'utf8');
  const detail = fs.readFileSync(path.join(MINI, 'pages/detail/detail.wxml'), 'utf8');
  const detailJs = fs.readFileSync(path.join(MINI, 'pages/detail/detail.js'), 'utf8');

  assert.ok(explore.includes('wx:for="{{businesses}}"'));
  assert.ok(explore.includes('bindtap="onBusinessTap"'));
  assert.ok(business.includes('wx:for="{{categories}}"'));
  assert.ok(business.includes('bindtap="onCategoryTap"'));
  assert.ok(businessJs.includes('content.getActiveBusinessById(id)'));
  assert.ok(businessJs.includes('content.listServiceItemsByCategory(category.id)'));
  assert.ok(businessJs.includes('`/pages/category/category?id=${encodeURIComponent(id)}`'));
  assert.ok(category.includes('wx:for="{{leftColumn}}"'));
  assert.ok(category.includes('bindtap="onItemSelect"'));
  assert.ok(category.includes('show-description="{{true}}"'));
  assert.ok(categoryJs.includes('content.listServiceItemsByCategory(category.id)'));
  assert.ok(categoryJs.includes('`/pages/detail/detail?id=${encodeURIComponent(id)}`'));
  assert.ok(category.includes('empty-state') && category.includes('notFound'));
  assert.ok(business.includes('empty-state') && business.includes('notFound'));
  assert.ok(detail.includes("product.businessId === 'clothing'"));
  assert.ok(detail.includes('detailFields'));
  assert.ok(detail.includes('detailCopy.fieldEyebrow'));
  assert.ok(detail.includes('{{item.referenceLabel}}'));
  assert.ok(detailJs.includes('getActiveServiceItemById(id)'));
  assert.ok(detailJs.includes('buildDetailFields(product)'));
});

test('P0.4 首页有同一品牌四业务索引，我的/收藏/联系均接入统一业务目录', () => {
  const home = fs.readFileSync(path.join(MINI, 'pages/home/home.wxml'), 'utf8');
  const homeJs = fs.readFileSync(path.join(MINI, 'pages/home/home.js'), 'utf8');
  const favorites = fs.readFileSync(path.join(MINI, 'pages/favorites/favorites.js'), 'utf8');
  const favoritesWxml = fs.readFileSync(path.join(MINI, 'pages/favorites/favorites.wxml'), 'utf8');
  const profile = fs.readFileSync(path.join(MINI, 'pages/profile/profile.js'), 'utf8');
  const profileWxml = fs.readFileSync(path.join(MINI, 'pages/profile/profile.wxml'), 'utf8');
  const contact = fs.readFileSync(path.join(MINI, 'components/contact-sheet/contact-sheet.wxml'), 'utf8');

  assert.ok(home.includes('class="home-house page-body motion-rise motion-d2"'));
  assert.ok(home.includes('SAME HOUSE'));
  assert.ok(home.includes('四件事，同一间屿光。'));
  assert.ok(home.includes('wx:for="{{businesses}}"'));
  assert.ok(home.includes('bindtap="goBusiness"'));
  assert.ok(home.includes('bindtap="goClothing"'));
  assert.ok(home.includes('{{brand.businessIntro}}'));
  assert.ok(homeJs.includes('content.listBusinesses()') && homeJs.includes('goBusiness(event)') && homeJs.includes('goClothing()'));
  assert.ok(favorites.includes('getFavoriteItems(content.serviceItems)'));
  assert.ok(favoritesWxml.includes('item.businessName') && favoritesWxml.includes('item.categoryName'));
  assert.ok(favoritesWxml.includes('去探索四业务'));
  assert.ok(profile.includes('serviceItemCount') && profile.includes('businessCount'));
  assert.ok(profileWxml.includes('四大业务') && profileWxml.includes('{{serviceItemCount}} 个项目'));
  assert.ok(contact.includes('和屿光聊聊这个项目'));
  assert.ok(contact.includes('{{brand.contact.phoneDisplay}}'));
  assert.ok(contact.includes('{{brand.contact.wechat}}'));
  assert.equal((contact.match(/contact__panel/g) || []).length >= 1, true);
});

test('P0.4 新增业务/分类页继承 P0.3 根级 motion-on、onShow 重放与 onHide 重置', () => {
  ['business', 'category'].forEach((pageName) => {
    const wxml = fs.readFileSync(path.join(MINI, `pages/${pageName}/${pageName}.wxml`), 'utf8');
    const js = fs.readFileSync(path.join(MINI, `pages/${pageName}/${pageName}.js`), 'utf8');
    assert.ok(wxml.includes('{{motionOn ? \'motion-on\' : \'\'}}'));
    assert.ok(wxml.includes('line-slide--left'));
    assert.ok(js.includes('motionOn: false'));
    assert.ok(js.includes('onShow()') && js.includes('onHide()'));
    assert.ok(js.includes('this.setData({ motionOn: true })'));
    assert.ok(js.includes('this.setData({ motionOn: false })'));
  });
});
