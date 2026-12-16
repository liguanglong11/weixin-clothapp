'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const MINI = path.join(ROOT, 'miniprogram');
const businesses = require('../data/businesses.json');
const services = require('../data/services.json');
const products = require('../data/products.json');
const content = require('../miniprogram/data/index.js');
const { getGalleryLayout } = require('../miniprogram/utils/editorial-gallery.js');
const { setExploreTarget } = require('../miniprogram/utils/explore-target.js');

function read(relative) {
  return fs.readFileSync(path.join(MINI, relative), 'utf8');
}

function loadPage(relative) {
  const absolute = path.join(MINI, relative);
  let definition = null;
  const hadPage = Object.prototype.hasOwnProperty.call(global, 'Page');
  const previousPage = global.Page;
  global.Page = (value) => { definition = value; };
  try {
    delete require.cache[require.resolve(absolute)];
    require(absolute);
  } finally {
    if (hadPage) global.Page = previousPage;
    else delete global.Page;
  }
  assert.ok(definition, 'Page not registered: ' + relative);
  const page = { data: JSON.parse(JSON.stringify(definition.data)) };
  Object.keys(definition).forEach((key) => {
    if (key === 'data') return;
    page[key] = typeof definition[key] === 'function' ? definition[key].bind(page) : definition[key];
  });
  page.setData = function setData(patch, callback) {
    Object.keys(patch).forEach((key) => { this.data[key] = patch[key]; });
    if (typeof callback === 'function') callback();
  };
  return page;
}

function withMockApp(callback) {
  const app = { globalData: {} };
  const previousGetApp = global.getApp;
  const previousWx = global.wx;
  const calls = [];
  global.getApp = () => app;
  global.wx = {
    navigateTo(options) { calls.push(options.url); },
    switchTab(options) { calls.push(options.url); },
    getWindowInfo() { return { statusBarHeight: 44 }; }
  };
  try {
    callback(app, calls);
  } finally {
    if (previousGetApp === undefined) delete global.getApp;
    else global.getApp = previousGetApp;
    if (previousWx === undefined) delete global.wx;
    else global.wx = previousWx;
  }
}

test('P0.5 四业务色是全局 tone token，页面不散落业务色硬编码', () => {
  const tokens = read('styles/tokens.wxss');
  const tones = read('styles/business-tones.wxss');
  assert.ok(read('app.wxss').includes('business-tones.wxss'));
  for (const pair of [
    '--color-studio: #173B2D', '--color-biz-clothing: #15803D', '--color-biz-makeup: #D83D68',
    '--color-biz-travel: #2875C7', '--color-biz-handcraft: #C87519'
  ]) assert.ok(tokens.includes(pair), pair);
  for (const id of ['clothing', 'makeup', 'travel', 'handcraft']) {
    assert.ok(new RegExp(`\\.tone-${id}\\s*\\{\\s*--biz-color:\\s*var\\(--color-biz-${id}\\)`).test(tones));
    assert.ok(tones.includes(`--color-biz-${id}-soft`));
  }
  const pageWxml = ['pages/home/home.wxml', 'pages/explore/explore.wxml', 'pages/detail/detail.wxml', 'pages/favorites/favorites.wxml', 'pages/profile/profile.wxml']
    .map(read).join('\n');
  assert.ok(pageWxml.includes('tone-{{item.id}}') || pageWxml.includes('tone-{{activeBusinessId}}') || pageWxml.includes('tone-{{item.businessId}}') || pageWxml.includes('tone-{{product.businessId}}'));
  const pageCss = ['pages/home/home.wxss', 'pages/explore/explore.wxss', 'pages/detail/detail.wxss', 'pages/favorites/favorites.wxss', 'pages/profile/profile.wxss']
    .map(read).join('\n');
  for (const color of ['#D83D68', '#2875C7', '#C87519', '#15803D']) {
    assert.ok(!pageCss.includes(color), `业务色 ${color} 不应硬编码在页面 CSS`);
  }
});

test('P0.5 首页四业务入口都跳探索并带 pending 业务目标，不直接进旧业务页', () => {
  withMockApp((app, calls) => {
    const page = loadPage('pages/home/home.js');
    page.onLoad();
    assert.equal(page.data.businesses.length, 4);
    assert.equal(page.data.businesses.map((business) => business.id).join(','), 'clothing,makeup,travel,handcraft');
    page.goBusiness({ currentTarget: { dataset: { id: 'handcraft' } } });
    assert.equal(calls[calls.length - 1], '/pages/explore/explore');
    assert.deepEqual(app.globalData.pendingExploreTarget, { businessId: 'handcraft', categoryId: '' });
    assert.ok(!calls.some((url) => url.includes('/pages/business/business')));
  });
});

test('P0.5 探索 Tab 逻辑：服装保留5项二级分类(含全部)，其他三业务直达且没有分类层', () => {
  withMockApp((app, calls) => {
    const page = loadPage('pages/explore/explore.js');
    page.onLoad();
    let data = page.data;
    assert.equal(data.activeBusinessId, 'clothing');
    assert.equal(data.activeCategoryId, 'all');
    assert.equal(data.categoryTabs.length, 5);
    assert.equal(data.categoryTabs[0].name, '全部');
    assert.equal(data.itemCount, 10);
    assert.equal(data.leftColumn.length, 5);
    assert.equal(data.rightColumn.length, 5);
    let flat = data.leftColumn.concat(data.rightColumn);
    assert.ok(flat.every((item) => item.businessId === 'clothing' && item.coverReference === (item.images[0].reference === true)));
    assert.equal(new Set(flat.map((item) => item.variant)).size, 4, '服装列表应有四种错落图片比例');
    assert.ok(flat.some((item) => item.offsetTop === true) && flat.some((item) => item.offsetTop === false), '应有局部错位');

    page.onCategoryTap({ currentTarget: { dataset: { id: 'island' } } });
    data = page.data;
    assert.equal(data.activeCategoryId, 'island');
    assert.equal(data.itemCount, 3);
    assert.ok(data.leftColumn.concat(data.rightColumn).every((item) => item.categoryId === 'island' && item.businessId === 'clothing'));

    for (const [id, expected] of [['makeup', 3], ['travel', 3], ['handcraft', 3]]) {
      page.onBusinessTap({ currentTarget: { dataset: { id } } });
      data = page.data;
      assert.equal(data.activeBusinessId, id);
      assert.equal(data.categoryTabs.length, 0, id + ' 应直达项目，不出现分类 Tab');
      assert.equal(data.activeCategoryId, '');
      assert.equal(data.itemCount, expected);
      const items = data.leftColumn.concat(data.rightColumn);
      assert.ok(items.every((item) => item.businessId === id && item.coverReference === (item.images[0].reference === true)));
      assert.ok(new Set(items.map((item) => item.variant)).size >= 3, id + ' 图片高度应有节奏变化');
    }

    page.onBusinessTap({ currentTarget: { dataset: { id: 'clothing' } } });
    assert.equal(page.data.activeCategoryId, 'island', '切回服装应保留上次分辑');

    setExploreTarget({ businessId: 'travel' });
    page.onShow();
    assert.equal(page.data.activeBusinessId, 'travel');
    assert.equal(page.data.motionOn, true);

    setExploreTarget({ businessId: 'clothing', categoryId: 'outdoor' });
    page.onShow();
    assert.equal(page.data.activeBusinessId, 'clothing');
    assert.equal(page.data.activeCategoryId, 'outdoor');
    assert.equal(page.data.itemCount, 2);

    page.onItemSelect({ currentTarget: { dataset: { id: 'forest-denim-jacket' } } });
    assert.equal(calls[calls.length - 1], '/pages/detail/detail?id=forest-denim-jacket');

    page.onBusinessTap({ currentTarget: { dataset: { id: 'makeup' } } });
    page.onEmptyAction();
    assert.equal(page.data.activeBusinessId, 'clothing');
    assert.equal(page.data.activeCategoryId, 'all');
    assert.equal(page.data.itemCount, 10);
  });
});

test('P0.5 旧 /business 与 /category 路由重定向到探索的目标业务/分类，不保留旧分类跳转 UI', () => {
  withMockApp((app, calls) => {
    let page = loadPage('pages/business/business.js');
    page.onLoad({ id: 'makeup' });
    assert.equal(calls[calls.length - 1], '/pages/explore/explore');
    assert.deepEqual(app.globalData.pendingExploreTarget, { businessId: 'makeup', categoryId: '' });

    delete app.globalData.pendingExploreTarget;
    page = loadPage('pages/category/category.js');
    page.onLoad({ id: 'island' });
    assert.deepEqual(app.globalData.pendingExploreTarget, { businessId: 'clothing', categoryId: 'island' });

    delete app.globalData.pendingExploreTarget;
    page = loadPage('pages/category/category.js');
    page.onLoad({ id: 'makeup-clean' });
    assert.deepEqual(app.globalData.pendingExploreTarget, { businessId: 'makeup', categoryId: '' });
    assert.ok(read('pages/business/business.wxml').includes('legacy-redirect'));
    assert.ok(read('pages/category/category.wxml').includes('legacy-redirect'));
    assert.ok(!read('pages/business/business.wxml').includes('wx:for="{{categories}}"'));
  });
});

test('P0.5 我的页已把租赁方式换成四项独立服务流程，使用各自业务色与演示标记', () => {
  const wxml = read('pages/profile/profile.wxml');
  const js = read('pages/profile/profile.js');
  const css = read('pages/profile/profile.wxss');
  assert.ok(!wxml.includes('>租赁方式<'));
  assert.ok(wxml.includes('>服务流程<'));
  assert.ok(wxml.includes('wx:for="{{serviceFlows}}"'));
  assert.ok(wxml.includes('class="service-flow tone-{{item.id}}"'));
  assert.ok(wxml.includes('wx:for="{{item.serviceFlow.steps}}"'));
  assert.ok(wxml.includes('演示流程'));
  assert.ok(js.includes('content.listBusinesses()'));
  assert.ok(js.includes('serviceFlows'));
  assert.ok(css.includes('.guide-collapse--open') && css.includes('var(--color-studio-soft)'));
  assert.ok(css.includes('border-left: 6rpx solid var(--biz-color, var(--color-studio));'));
  assert.ok(css.includes('height 340ms') && css.includes('background-color 320ms ease'));
  assert.equal(businesses.every((business) => business.serviceFlow && business.serviceFlow.demo === true && business.serviceFlow.steps.length === 3), true);
  assert.equal(new Set(businesses.map((business) => business.serviceFlow.title)).size, 4);
  for (const business of businesses) {
    assert.ok(business.serviceFlow.title.includes(business.name));
    assert.ok(business.serviceFlow.note.includes('演示'));
    assert.ok(business.serviceFlow.steps.every((step) => step.title && step.desc.length > 5));
  }
  const descSets = businesses.map((business) => business.serviceFlow.steps.map((step) => step.desc).join('|'));
  assert.equal(new Set(descSets).size, 4, '四项流程说明必须各自独立');
  const allFlow = businesses.map((business) => business.serviceFlow.steps.map((step) => step.desc).join('')).join('');
  assert.ok(!/退款|退改|定金|押金必须|保证出片|承诺交付/.test(allFlow), '流程中不能写入未确认的经营政策');
});

test('P0.5 新业务图片全部是独立 Pexels 许可参考图，30 个 src 不重复且不再使用服装素材', () => {
  const productSources = new Set(products.flatMap((product) => product.images.map((image) => image.src)));
  const allSources = [];
  services.forEach((service) => {
    assert.equal(service.isDemo, true);
    assert.ok(service.galleryNote.includes('Pexels') && service.galleryNote.includes('参考'));
    assert.ok(service.images.length >= 3, `${service.id} 图片过少`);
    service.images.forEach((image) => {
      assert.equal(image.reference, true);
      assert.ok(image.referenceLabel.includes('非工作室'));
      assert.ok(image.caption);
      assert.ok(image.usage);
      assert.ok(image.src.startsWith(`/assets/images/references/${service.businessId}/`));
      assert.ok(!image.src.startsWith('/assets/images/products/'));
      assert.ok(fs.existsSync(path.join(MINI, image.src.replace(/^\//, ''))), image.src);
      assert.ok(image.sourceUrl.startsWith('https://www.pexels.com/photo/'));
      assert.ok(image.sourceUrl.includes(image.sourceId));
      assert.ok(image.author);
      assert.equal(image.license, 'Pexels License');
      assert.equal(image.licenseUrl, 'https://www.pexels.com/license/');
      assert.ok(image.sourceNote.includes('Pexels License'));
      allSources.push(image.src);
    });
  });
  assert.equal(allSources.length, 37);
  assert.equal(new Set(allSources).size, 37);
  assert.equal(allSources.some((src) => productSources.has(src)), false);
  assert.deepEqual(services.map((service) => service.images.length), [5, 4, 4, 4, 4, 4, 4, 4, 4]);
});

test('P0.5 三类素材角色覆盖：妆容整体/眼唇/肤质/造型，旅拍场景/姿态/过程/远近，手作成品/材料/过程/纹理', () => {
  const usage = (businessId) => services.filter((service) => service.businessId === businessId).flatMap((service) => service.images.map((image) => image.usage)).join(' | ');
  const makeup = usage('makeup');
  for (const role of ['整体妆容', '眼妆', '唇妆', '肤质', '不同氛围', '搭配服饰']) assert.ok(makeup.includes(role), '缺少妆容角色 ' + role);
  const travel = usage('travel');
  for (const role of ['人物旅拍成片', '不同人物姿态', '海岸', '山野', '拍摄过程', '不同远近景']) assert.ok(travel.includes(role), '缺少旅拍角色 ' + role);
  const handcraft = usage('handcraft');
  for (const role of ['手作成品', '材料', '制作过程', '纹理', '不同角度']) assert.ok(handcraft.includes(role), '缺少手作角色 ' + role);
  assert.ok(makeup.includes('材料工具：彩妆盘'));
});

test('P0.5 详情画廊按各项目实际张数动态展开，服装六图原样保留', () => {
  assert.equal(content.getServiceItemById('makeup-daylight').images.length, 5);
  assert.equal(content.getServiceItemById('travel-tide').images.length, 4);
  assert.equal(content.getServiceItemById('craft-knot-bag').images.length, 4);
  assert.equal(new Set(getGalleryLayout(5).map((item) => item.layout)).size, 5);
  assert.equal(getGalleryLayout(4)[3].layout, 'offset');
  const tide = content.getServiceItemById('tide-linen-dress');
  assert.equal(tide.images.length, 6);
  assert.equal(tide.images.filter((image) => image.reference).length, 4);
  assert.ok(tide.images.filter((image) => image.reference).every((image) => image.referenceLabel.includes('海岸系列')));
});

test('P0.5 详情页用业务色、来源标签与作者/许可可见，仍区分服装与非服装字段', () => {
  const wxml = read('pages/detail/detail.wxml');
  const css = read('pages/detail/detail.wxss');
  assert.ok(wxml.includes('class="detail tone-{{product.businessId}}'));
  assert.ok(wxml.includes('class="detail-hero__reference"'));
  assert.ok(wxml.includes('class="detail-shot__credit"'));
  assert.ok(wxml.includes('{{item.author}}') && wxml.includes('{{item.license}}'));
  assert.ok(wxml.includes('{{item.referenceLabel}}'));
  assert.ok(css.includes('var(--biz-color, var(--color-accent-vivid))'));
  assert.ok(css.includes('.detail-hero__reference') && css.includes('.detail-shot__credit'));
});

test('P0.5.1 项目卡双列错落排版：多比例/局部错位保留可读性与点击卡', () => {
  const explore = read('pages/explore/explore.js');
  const tileWxml = read('components/product-tile/product-tile.wxml');
  const tileCss = read('components/product-tile/product-tile.wxss');
  assert.ok(explore.includes("CARD_VARIANTS = ['compact', 'short', 'square', 'tall']"));
  assert.ok(explore.includes('index % CARD_VARIANTS.length'));
  assert.ok(explore.includes('offsetTop: index % 4 === 1'));
  assert.ok(tileWxml.includes('tone-{{product.businessId}}'));
  assert.ok(tileWxml.includes('tile__desc'));
  assert.ok(tileCss.includes('.tile__media--compact') && tileCss.includes('padding-top: 82%'));
  assert.ok(tileCss.includes('.tile__media--short') && tileCss.includes('padding-top: 100%'));
  assert.ok(tileCss.includes('.tile__media--square') && tileCss.includes('padding-top: 110%'));
  assert.ok(tileCss.includes('.tile__media--tall') && tileCss.includes('padding-top: 125%'));
  assert.ok(tileCss.includes('--biz-color'));
  assert.ok(tileWxml.includes('product.coverReference'));
  assert.ok(!tileWxml.includes("product.businessId !== 'clothing'"));
});

test('P0.5 首页和探索所有业务入口语义完整，不使用过时单业务文案', () => {
  const home = read('pages/home/home.wxml');
  const explore = read('pages/explore/explore.wxml');
  assert.ok(home.includes('ISOLA STUDIO'));
  assert.ok(home.includes('四项业务'));
  assert.ok(home.includes('hero__image'));
  assert.ok(home.includes('class="chapter chapter--{{item.variant}}'));
  assert.ok(explore.includes('四项业务由同一个商家经营'));
  assert.ok(explore.includes('四个章节，一间工作室。'));
  assert.ok(!home.includes('浏览本期可租衣橱'));
  assert.ok(!explore.includes('THE COLLECTION'));
  assert.ok(!explore.includes('THE FOUR CHAPTERS'));
});
