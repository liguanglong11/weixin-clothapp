# 屿光 ISOLA｜微信服装租赁小程序交互原型（P0.2 视觉精修）

> 借一件衣服，去过今天。

面向年轻消费者的服装租赁小程序原型。P0.2 在 P0.1 基础上继续优化：页面回到纯白，辅助面改为极浅薄荷绿，保留少量明亮中绿作为操作强调；探索页恢复紧凑双列，联系商家面板重做留白与进出场过渡，我的页加入封面照片与可折叠的租赁方式，全站补上克制的杂志式入场动效并清除文字箭头。

本轮 P0.2 截图保存在本地 `.review-artifacts/p0.2/`（已 `.gitignore`，不进入仓库）。`docs/screenshots/` 中的 18 个文件是 **P0 基线历史截图**，`.review-artifacts/p0.1/` 是上一轮本地验收记录；二者都不代表当前界面。

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 版本 | P0.2 视觉精修与动态体验 |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 演示商品 | 10 件，4 个分类（海岛度假 3 / 城市漫游 3 / 户外轻行 2 / 东方日常 2） |
| 页面 | 首页、探索、商品详情、收藏、我的；另有联系商家悬浮面板 |
| 主包体积 | 89 个文件，1,496,147 字节（约 1.43 MiB，低于 2 MiB 限制） |
| 自动校验 | `npm test`：**25 / 25 通过**；`npm run validate` 通过 |
| 微信开发者工具 | Stable 2.02.2608070 实际导入、编译、模拟器运行；构建进度 100%，0 编译错误 |
| 模拟器验收 | 390×844、375×667、320×568；390 最终自动回归 **66 / 66 通过**，运行期间 0 个 JS 异常 |
| 实体手机验证 | **未进行**；仅开发者工具模拟器，未用实体手机扫码，也没有真机性能测试 |
| 搜索 | 仍完全删除：无搜索框、查询状态、搜索方法、搜索图标与搜索测试 |

本轮没有接 CloudBase、数据库、云函数、登录、在线订单、支付、预约、AI 搜索、服务器、域名或其他云资源；运行时不请求外部图片或网络接口。

## 立即导入

1. 打开微信开发者工具 → 小程序 → 导入项目。
2. 项目目录选择本仓库根目录。
3. `project.config.json` 已指定 `miniprogramRoot: "miniprogram/"`、基础库 `3.17.3`，无需手动修改目录。
4. 本机导入时，工具「测试号」写入了测试 AppID `wx68bb58e4f6d229c2`。它只是公开标识，不是密钥；如果该 AppID 在你的开发者工具账号下不可用，请在导入窗口点击「测试号」，或换成你自己的小程序 AppID。
5. 后端服务选择「不使用云服务」，点击「编译」即可。

### 手机预览

在开发者工具点击「预览」，用当前登录账号的微信扫码。也可用官方 CLI：

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli preview \
  --project "$(pwd)" \
  --qr-format image \
  --qr-output /private/tmp/yuguang-preview-qr.png
```

使用 CLI 前需在「设置 → 安全设置」开启服务端口；预览码有时效，因此未提交到仓库。**P0.2 本轮未生成预览码，也未做实体手机扫码。**

## 推荐体验路径

1. **首页**：纯白基底下是一张带阴影的圆角封面卡与向上压住照片下缘的白色文案卡；大标题「潮汐之间」、`服装租赁 / 10 件可租造型 · 按次租赁`、说明与「浏览本期可租衣橱」依次出现。再向下看手记、本周编辑、主理手记、双列精选衣橱与浅薄荷绿租赁服务带。
2. **探索**：恢复紧凑双列，首屏能看到两列多排商品；点「海岛度假」筛选 3 件，打开「排序」切换租金从低到高、从高到低或最近上架。页面没有搜索框，也没有「正在看……清除」提示条。
3. **详情**：从探索卡片进入。大图、标题、价格与正文相接，第二张图片嵌入后文；衣服档案、尺码参考、租赁须知与演示说明按原顺序保留。图片与文字叠层只改变视觉，不改商品资料。
4. **联系商家**：在详情或「我的」打开悬浮卡片；面板左右 28rpx、内部再留白，两个浅绿字段分别展示手机号/微信号与复制按钮。从底部上浮、背景淡入，关闭时平滑退场。复制成功有「已复制」和 Toast。
5. **收藏**：底部「收藏」可看到跨页同步的收藏卡；可取消收藏。0 件时出现空状态「去探索衣橱」。
6. **我的**：继续采用「屿光编辑部」书籍封底式排版，新增封面照片、期号、读者信息和浅绿腰封。目录有三个并列入口：我的收藏、租赁方式、联系屿光。租赁方式默认收起，点开在原地展示三条原始说明，再点平滑收起。

探索页空状态只提供「查看全部衣橱」重置分类；详情页遇到不存在的 `id` 显示「这件衣服不在衣橱里」并回到探索；首页、详情图片异常均有本地占位。所有价格、租期、尺码、须知、手机号和微信号仍为演示数据。

## P0.2 改版重点

- **更明亮的白绿体系**：`--color-paper: #FFFFFF`；辅助薄荷绿 `#F4FBF7`、`#E7F5ED`；深绿只用于标题/正文（`#173B2D`）；主强调 `#337F62`（对白 4.82:1），亮绿 `#66B89A` 只做装饰线与浅底层次，不再大面积深绿铺底。
- **悬浮感来自光与层叠**：只给主要白卡、图片、按钮、面板加柔和 `--shadow-soft/card/float/button`；首页文案压图、详情信息面压图、我的腰封压封底。全站无 `backdrop-filter`、无 CSS 渐变、无毛玻璃。
- **探索恢复紧凑双列**：`leftColumn` / `rightColumn` 各 5 件，使用 `product-tile` 的 tall/short/square/wide 高度节奏与 64rpx 首行错位；分类条/结果栏压紧。继续无搜索，筛选与排序保持不变。
- **重点重做联系面板**：左右 28rpx 悬浮留白 + 面板内部 32rpx padding + 浅绿字段内部 padding；标题、标签、号码、复制按钮、DEMO 声明分层；`rendered` / `shown` 状态支持关闭动画，退出 300ms 后再卸载。遮罩淡入、面板自底部上浮，均无毛玻璃。
- **我的页租赁方式**：第三个并列入口「02 租赁方式」，默认不展开；点击后量取 `.guide-collapse__inner` 实际高度，做 340ms 高度过渡，保留 `brand.servicePoints` 三条说明的原文。新增 `colophon__plate` 封面照片，并保留失败占位。
- **动态节奏**：标题/文字上浮淡入、照片轻缩放淡入、腰封自左滑入、卡片错开上浮、收藏图标 `p02-pop`、按钮按压回弹、分类下划线和排序 chevron 过渡。全部是 WXSS keyframes/transition/transform/opacity，无 JS 连续 `setData`、无无限循环动画。
- **减少动态效果**：`app.wxss` 增加 `@media (prefers-reduced-motion: reduce)` 关闭动画并压缩过渡；基础样式不依赖动画才可见。
- **清理字形**：运行期不再含 Emoji 或 `→` / `↗` / `⌄` 等箭头字符。新增本地图标 `arrow-right.png`、`arrow-right-light.png`、`chevron-down.png`，统一用于首页、探索、详情、收藏、我的与空状态。
- **共享视觉统一**：`product-tile` 变白卡圆角与阴影；`empty-state`、`custom-tab-bar` 同步新配色；导航/收藏/联系图标按新 token 色重绘。我的页见下节，详情/收藏的动效与留白同步。

完整改动清单与验收数据见 [P0.2 视觉改版说明](docs/P0.2-视觉改版说明.md) 与 [P0.2 验收记录](docs/P0.2-验收记录.md)。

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
│   ├── app.js / app.json / app.wxss  全局样式、动效关键帧与 reduced-motion
│   ├── sitemap.json
│   ├── styles/tokens.wxss           白底清新绿、阴影、圆角与动效变量
│   ├── data/                        由 data/*.json 生成的运行期模块
│   ├── utils/
│   │   ├── product.js               分类筛选、4 种排序纯函数（无搜索）
│   │   └── tabbar.js                同步选中项 / 临时隐藏底部导航
│   ├── services/favorites.js        微信本地存储收藏
│   ├── components/
│   │   ├── product-tile/            白卡商品图块（原组件复用）
│   │   ├── empty-state/             空状态
│   │   └── contact-sheet/           悬浮联系面板（进出场 + 复制）
│   ├── custom-tab-bar/              四个入口的自定义底部导航
│   ├── assets/images/               products/ 20 张；editorial/ 2 张本地写真
│   ├── assets/icons/                18 个本地 PNG 图标
│   └── pages/
│       ├── home/                    首页：封面卡、租赁信息、浅绿服务带
│       ├── explore/                 探索：分类 + 排序 + 双列商品网格
│       ├── detail/                  详情：满宽写真、错位第二图、资料区
│       ├── favorites/               收藏：卡片列表、空状态
│       └── profile/                 我的：编辑部封底、封面照片、腰封、折叠说明
├── scripts/
│   ├── validate-data.js             数据、字段、图片与引用完整性校验
│   └── build-data.js                校验后把 JSON 生成运行期 JS 模块
├── tests/
│   ├── product.test.js              数据、分类过滤、排序、搜索移除回归
│   ├── favorites.test.js            收藏存储与失败分支
│   └── project.test.js              页面结构、事件绑定、资源、动效与视觉回归
├── docs/
│   ├── P0.2-视觉改版说明.md
│   ├── P0.2-验收记录.md
│   ├── P0.1-视觉改版说明.md          上一轮历史文档
│   ├── P0.1-验收记录.md              上一轮历史文档
│   ├── P0-完成情况报告.md             P0 历史基线
│   ├── 验收记录.md                   P0 历史验收记录
│   ├── 素材来源.md
│   ├── 文件清单.md
│   └── screenshots/                 P0 历史截图（18 个文件）
└── .review-artifacts/p0.2/           本地 P0.2 截图与自动化结果（不提交）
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

**商品字段**：`id`、`name`、`nameEn`、`categoryId`、`categoryName`、`cover`、`images[{src,caption}]`、`intro`、`rentalPrice`、`retailPrice`、`priceUnit`、`color`、`material`、`fit`、`scene`、`tags`、`isFeatured`、`isEditorPick`、`featuredRank`、`publishedAt`、`sizeGuide{columns,rows,note}`、`rentalNotice[]`，以及可选的 `assetNote`。P0.2 没有改动这些数据。

**商家配置**只有一份 `data/brand.json`，商品不保存自己的联系方式。`contact.phone = 13800000000`、`contact.wechat = yuguang_demo`，面板明确写了「原型演示信息，并非真实商家联系方式」。

**收藏**只保存商品 ID 数组，键为 `yuguang.favoriteIds.v1`，用 `wx.getStorageSync / setStorageSync` 持久化；详情页 `onShow`、收藏页 `onShow`、我的页 `onShow` 都从同一服务读取。写入失败时不会假装收藏成功。

**图片**全部在 `miniprogram/assets/images/`，无远程 URL。10 件商品各含 2 张图、2 张编辑图。P0.2 未新增照片，只重着色现有线条图标并新增 3 个箭头/展开图标。

## 设计与代码约定

- P0.2 以纯白 `#FFFFFF` 为底、极浅薄荷绿为辅助面；宋体标题与系统无衬线正文；页面左右间距仍为 36rpx（`--page-gutter`）。
- 阴影只属于少数重要表面：图片/卡片、按钮、悬浮面板；不会对每一行文字使用阴影。
- 动效遵循「一次、轻、错时、不打乱版式」：标题/照片/卡片按需依次入场；使用 WXSS keyframes 与 transition，js 不做连续 `setData`；不包含无限漂浮、弹跳、旋转文字、打字机。
- 约 340ms 的折叠、220–320ms 的遮罩/面板过渡与 300ms 退出卸载均由 CSS + 单次定时器完成；tabBar 在联系面板退出结束后才恢复。
- `app.json` 不启用 `style: "v2"`：新版按钮默认宽度会干扰自定义按钮，项目已重置按钮样式。
- 组件只在使用的页面本地注册，避免全局 `usingComponents` 的按需注入警告；探索页的 `product-tile` 已在本地补回注册并由测试守卫。
- 没有假按钮：每个可点元素都有真实事件、API 或页面跳转；静态编号与标签不伪装成操作项。
- 所有颜色/阴影/动效变量集中在 `miniprogram/styles/tokens.wxss` 与 `app.wxss`；组件样式使用同一套 token。

## 常用命令

```bash
npm run build:data   # JSON → 运行期 JS
npm run validate     # 仅数据与图片校验
npm test             # 自动重建数据后运行 25 项测试
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5）；无需 `npm install`。

## 文档与验收材料

- [P0.2 视觉改版说明](docs/P0.2-视觉改版说明.md)：色板/阴影、动效系统、五页变化、联系面板、租赁折叠、Emoji 清理
- [P0.2 验收记录](docs/P0.2-验收记录.md)：环境、命令、66 项 390 回归、三尺寸、动效实读与未解决边界
- [P0.1 视觉改版说明](docs/P0.1-视觉改版说明.md)：上一轮白绿视觉、搜索清理与改动边界（历史）
- [P0.1 验收记录](docs/P0.1-验收记录.md)：上一轮 48 项验收（历史）
- [P0 完成情况报告](docs/P0-完成情况报告.md)：P0 历史基线与原始需求
- [P0 验收记录](docs/验收记录.md)：P0 历史验收（包含已移除的搜索功能，仅作历史）
- [素材来源](docs/素材来源.md)：13 张 Pexels 写真与本地图标说明
- [文件清单](docs/文件清单.md)：P0.2 提交范围全部文件

本地 P0.2 截图与自动检查结果在 `.review-artifacts/p0.2/`（390×844、375×667、320×568 截图与 `automation-results.json`）；按任务要求不入库。
