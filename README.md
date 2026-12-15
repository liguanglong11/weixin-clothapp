# 屿光 ISOLA｜微信服装租赁小程序交互原型（P0.1 视觉改版）

> 借一件衣服，去过今天。

面向年轻消费者的服装租赁小程序原型。P0.1 对 P0 做了第一轮视觉与体验改版：视觉从暖土黄色切换为白绿杂志体系，首页首屏明确写出「服装租赁」与可租衣橱，探索页移除搜索并改成纵向画册，详情页的交错写真与演示说明，联系面板和「我的」页面也同步重做。

本轮 P0.1 新截图只保存在本地 `.review-artifacts/p0.1/`（已 `.gitignore`，不进入仓库）。`docs/screenshots/` 中的 18 个文件是 **P0 基线历史截图**，用它对照旧设计即可，不代表当前界面。

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 版本 | P0.1 第一轮视觉改版 |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 演示商品 | 10 件，4 个分类（海岛度假 3 / 城市漫游 3 / 户外轻行 2 / 东方日常 2） |
| 页面 | 首页、探索、商品详情、收藏、我的；另有联系商家底部面板 |
| 主包体积 | 1,484,627 字节（约 1.42 MiB，低于 2 MiB 限制） |
| 自动校验 | `npm test`：**22 / 22 通过**；`npm run validate` 通过 |
| 微信开发者工具 | Stable 2.02.2608070 实际导入、编译、模拟器运行；构建进度 100%，0 编译错误 |
| 模拟器验收 | 390×844、375×667、320×568 三种视口；最终自动回归 **48 / 48 通过**，运行期间 0 个 JS 异常 |
| 实体手机验证 | **未进行**；仅开发者工具模拟器，未用实体手机扫码，也没有真机性能测试 |
| 搜索 | 搜索框、查询状态、搜索方法、空结果搜索文案、搜索图标与搜索测试均已删除 |

本轮没有接 CloudBase、数据库、云函数、登录、在线订单、支付、预约、AI 搜索、服务器、域名或其他云资源；运行时不请求外部图片或网络接口。

## 立即导入

1. 打开微信开发者工具 → 小程序 → 导入项目。
2. 项目目录选择本仓库根目录。
3. `project.config.json` 已指定 `miniprogramRoot: "miniprogram/"`、基础库 `3.17.3`，无需手动修改目录。
4. 本机导入时，工具「测试号」写入了测试 AppID `wx68bb58e4f6d229c2`。如果该 AppID 在你的开发者工具账号下不可用，请在导入窗口点击「测试号」，或换成你自己的小程序 AppID。它是公开标识，不是密钥；不要写入 AppSecret。
5. 后端服务选择「不使用云服务」，点击「编译」即可。

### 手机预览

在开发者工具点击「预览」，用当前登录账号的微信扫码。也可用官方 CLI：

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli preview \
  --project "$(pwd)" \
  --qr-format image \
  --qr-output /private/tmp/yuguang-preview-qr.png
```

使用 CLI 前需在「设置 → 安全设置」开启服务端口；预览码有时效，因此未提交到仓库。**P0.1 本轮未生成预览码，也未做实体手机扫码。**

## 推荐体验路径

1. **首页**：看大幅写真「潮汐之间」与首屏的「服装租赁 / 10 件可租造型 · 按次租赁」；点「浏览本期可租衣橱」进入探索，或向下翻阅编辑手记、本周编辑、色彩手记与精选衣橱。
2. **探索**：点「海岛度假」筛选 3 件造型；打开「排序」面板切换租金从低到高、租金从高到低或最近上架。页面是单列纵向画册，没有搜索输入框，也没有「正在看……清除」提示条。
3. **详情**：从探索点任意造型进入；大幅写真、标题、价格、介绍与第二张写真纵向交错；向下看衣服档案、尺码参考、租赁须知与演示说明；点收藏。
4. **联系商家**：在详情或「我的」打开底部面板 → 点二维码式复制按钮复制手机号或微信号 → 看到「已复制」与 Toast。关闭按钮或遮罩都能关闭。
5. **收藏**：底部导航「收藏」→ 看到已收藏商品；可取消收藏。取消到 0 件时看到新的空状态与「去探索衣橱」。
6. **我的**：访客模式与「屿光编辑部」封底式排版；可查看收藏数、可租衣橱数、租赁方式与封底手记，并复用同一个联系商家面板。

探索页的空状态只提供「查看全部衣橱」重置分类。详情页遇到不存在的 `id` 会显示「这件衣服不在衣橱里」与回到探索入口。所有价格、租期、尺码、须知、手机号和微信号都是演示数据。

## P0.1 改版重点

- **统一白绿视觉**：底色 `#F6F8F4`、内容面 `#FFFFFF`、文字 `#132C24`、唯一强调色 `#2D6B53`；移除旧 `--color-coral` / `--color-sun` 等土黄与珊瑚色值。取消 CSS 渐变和胶囊标签，保留大幅写真、细线、编号与留白的编辑排版。
- **首页**：顶部「服装租赁 · 按次把喜欢的穿出门」与「可租衣橱」入口常驻首屏；640rpx 封面下方依次是期号、主题、服装租赁说明和「浏览本期可租衣橱」CTA。首屏 CTA 在 390×844 下完整可见。
- **探索**：删除搜索 UI、状态、方法、工具函数、样式、图标和对应测试；分类变为下划线 tab；结果改为单列纵向画册，布局在 lead / right / wide / left 间循环，每件都有图片、名称、简介、价格与入口。
- **详情**：取消顶部 swiper，改为大幅首图加正文内第二张写真；用 section marker 和细线分隔衣服档案、尺码表与租赁须知；价格、尺码、须知旁分别有「演示价格」「模拟数据」「演示须知」低干扰说明。
- **联系商家**：使用 `phone.png`、`wechat.png`、`copy.png`、`close.png`、`check.png` 本地线条图标（无 Emoji），重新安排左右 44rpx 边距、行高与底部 demo 声明；保留两个复制动作和失败提示。
- **我的**：以「屿光编辑部」为封底标题，加入「本册读者」、读者须知、目录、全宽绿色腰封（品牌 tagline）与编辑部署名；收藏、可租衣橱统计与联系入口保留。
- **收藏**：同步新配色与排版，序号从图片上的胶囊移到白底图注；保留取消收藏与空状态。
- **代码整理**：`product-tile`、`empty-state`、`custom-tab-bar`、`contact-sheet` 更新视觉与图标；`usingComponents` 下放到实际使用的页面，避免全局组件影响按需注入。

完整改动清单见 [P0.1 视觉改版说明](docs/P0.1-视觉改版说明.md)。

## 项目结构

```text
.
├── README.md
├── package.json                     只使用 Node 内置模块，无第三方运行依赖
├── project.config.json              微信开发者工具项目配置
├── project.private.config.json      本机自动生成，已加入 .gitignore
├── .gitignore                       包含 .review-artifacts/ 本地截图目录
├── data/                            ← 唯一手写数据源
│   ├── products.json                10 件商品
│   ├── brand.json                   「屿光 / ISOLA」品牌与统一联系方式
│   ├── categories.json              4 个商品分类
│   └── editorial.json               首页封面、编辑精选、主题手记、色彩手记
├── miniprogram/
│   ├── app.js / app.json / app.wxss
│   ├── sitemap.json
│   ├── styles/tokens.wxss           白绿视觉、字体、间距变量
│   ├── data/                        由 data/*.json 生成的运行期模块
│   ├── utils/
│   │   ├── product.js               分类筛选、4 种排序纯函数（无搜索）
│   │   └── tabbar.js                同步选中项 / 临时隐藏底部导航
│   ├── services/favorites.js        微信本地存储收藏
│   ├── components/
│   │   ├── product-tile/            白底图注图块
│   │   ├── empty-state/             空列表 / 无结果状态
│   │   └── contact-sheet/           联系商家底部面板（复制 API）
│   ├── custom-tab-bar/              四个入口的自定义底部导航
│   ├── assets/images/               products/ 20 张；editorial/ 2 张本地写真
│   ├── assets/icons/                15 个本地 PNG 图标
│   └── pages/
│       ├── home/                    首页：杂志封面与服装租赁首屏
│       ├── explore/                 探索：分类 + 排序 + 纵向画册
│       ├── detail/                  商品详情：写真与文字交错
│       ├── favorites/               收藏
│       └── profile/                 我的：屿光编辑部封底
├── scripts/
│   ├── validate-data.js             数据、字段、图片与引用完整性校验
│   └── build-data.js                校验后把 JSON 生成运行期 JS 模块
├── tests/
│   ├── product.test.js              数据、分类过滤、排序、搜索移除回归
│   ├── favorites.test.js            收藏存储与失败分支
│   └── project.test.js              页面结构、事件绑定、资源、包体积与视觉回归
├── docs/
│   ├── P0.1-视觉改版说明.md
│   ├── P0.1-验收记录.md
│   ├── P0-完成情况报告.md             P0 历史基线
│   ├── 验收记录.md                   P0 历史验收记录
│   ├── 素材来源.md
│   ├── 文件清单.md
│   └── screenshots/                 P0 历史截图（18 个文件）
└── .review-artifacts/p0.1/           本地 P0.1 截图与自动化结果（不提交）
```

## 数据说明

原生小程序不能直接 `require` JSON，因此采用「JSON 单一数据源 → 生成 JS 模块」的简单方案：

```text
data/products.json  ──npm run build:data──▶  miniprogram/data/products.js
data/brand.json     ───────────────────────▶  miniprogram/data/brand.js
data/categories.json ──────────────────────▶  miniprogram/data/categories.js
data/editorial.json ───────────────────────▶  miniprogram/data/editorial.js
```

改数据只改 `data/*.json`，再运行 `npm run build:data`；`npm test` 会自动先执行生成。`scripts/validate-data.js` 检查必填字段、商品 ID、分类、租金、尺码表、须知、图片存在性、编辑引用与演示联系方式。

**商品字段**：`id`、`name`、`nameEn`、`categoryId`、`categoryName`、`cover`、`images[{src,caption}]`、`intro`、`rentalPrice`、`retailPrice`、`priceUnit`、`color`、`material`、`fit`、`scene`、`tags`、`isFeatured`、`isEditorPick`、`featuredRank`、`publishedAt`、`sizeGuide{columns,rows,note}`、`rentalNotice[]`，以及可选的 `assetNote`。

**商家配置**只有一份 `data/brand.json`，商品不保存自己的联系方式。`contact.phone = 13800000000`、`contact.wechat = yuguang_demo`，面板明确写了「原型演示信息，并非真实商家联系方式」。

**收藏**只存商品 ID 数组，键为 `yuguang.favoriteIds.v1`，用 `wx.getStorageSync / setStorageSync` 持久化；详情页 `onShow`、收藏页 `onShow`、我的页 `onShow` 都从同一服务读取。写入失败时不会假装收藏成功。

**图片**全部在 `miniprogram/assets/images/`，无远程 URL。10 件商品各含 2 张图；照片来源与授权记录见 [素材来源](docs/素材来源.md)。P0.1 未新增照片，新绘制的是 5 个联系商家线条图标，并重着色导航/收藏图标。

## 设计与代码约定

- P0.1 使用白绿配色、宋体标题与系统无衬线正文；页面左右间距统一为 36rpx（`--page-gutter`），详情页与联系面板另按层次留白。
- 所有颜色、字体、间距变量集中在 `miniprogram/styles/tokens.wxss`。不使用线性/径向渐变、999rpx 胶囊按钮或满屏圆角卡片；`--radius-s` 只用于少量直角感按钮与输入型控件，底部面板保留 24rpx 顶角。
- 所有页面均为微信原生小程序页面；自定义 tabBar 固定在底部并处理 safe-area；打开排序/联系面板时临时隐藏 tabBar，关闭或离开时恢复。
- `app.json` 不启用 `style: "v2"`：新版按钮的默认宽度会干扰自定义按钮，项目已重置按钮样式。
- 组件只在使用的页面本地注册，避免全局 `usingComponents` 的按需注入警告。
- 没有假按钮：每个可点元素都有真实事件、API 或页面跳转；静态编号与标签不伪装成操作项。

## 常用命令

```bash
npm run build:data   # JSON → 运行期 JS
npm run validate     # 仅数据与图片校验
npm test             # 自动重建数据后运行 22 项测试
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5）；无需 `npm install`。

## 文档与验收材料

- [P0.1 视觉改版说明](docs/P0.1-视觉改版说明.md)：色板、五页、联系面板、搜索清理与改动边界
- [P0.1 验收记录](docs/P0.1-验收记录.md)：环境、命令、三尺寸、48 项模拟器回归与未解决问题
- [P0 完成情况报告](docs/P0-完成情况报告.md)：P0 历史基线与原始需求
- [P0 验收记录](docs/验收记录.md)：P0 历史验收（包含已移除的搜索功能，仅作历史）
- [素材来源](docs/素材来源.md)：13 张 Pexels 写真与本地图标说明
- [文件清单](docs/文件清单.md)：P0.1 提交范围全部文件

本地 P0.1 截图与自动检查结果在 `.review-artifacts/p0.1/`（390×844、375×667、320×568 截图与 `automation-results.json`）；按任务要求不入库。
