# 屿光 ISOLA｜微信服装租赁小程序交互原型（P0）

> 借一件衣服，去过今天。

面向年轻消费者的服装租赁小程序原型。视觉采用数字时尚杂志的编辑方式，核心是「看衣服 → 了解租赁信息 → 收藏 → 联系商家」，不是内容社区，也不是普通服装电商。

![屿光 ISOLA P0 五个页面总览](docs/screenshots/18-overview.jpg)

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 演示商品 | 10 件，4 个分类（海岛度假 3 / 城市漫游 3 / 户外轻行 2 / 东方日常 2） |
| 页面 | 首页、探索、商品详情、收藏、我的；另有联系商家底部面板 |
| 主包体积 | 1,486,976 字节（约 1.42 MiB，低于 2 MiB 限制） |
| 自动校验 | `npm test`：17 项通过 |
| 微信开发者工具 | 36.6.0（Stable 2.02.2608070）实际导入、编译、模拟器运行 |
| 编译基础库 | 3.17.3；iPhone 12/13 (Pro) 390×844 模拟器 |
| 开发者工具问题面板 | 0 个问题，见 [17-devtools-problems.png](docs/screenshots/17-devtools-problems.png) |
| 最终交互回归 | 22 项通过，详见 [验收记录](docs/验收记录.md) |
| 官方预览码 | CLI 预览成功，生成 1.4 MB 预览包；**未在本轮执行实体手机扫码/真机验证** |

P0 以外没有接后端、云开发、数据库、云函数、真实登录、在线支付、预约、订单或会员；运行时不请求外部图片或网络接口。

交付时已重置模拟器里的测试收藏，首次打开是干净的 0 收藏初始状态；按下方「推荐体验路径」收藏一件后，即可看到收藏列表与「我的」计数。开发者工具服务端口也在验证结束后恢复为关闭状态。

## 立即导入

1. 打开微信开发者工具 → 小程序 → 导入项目。
2. 项目目录选择本目录（仓库根目录）。
3. `project.config.json` 已指定 `miniprogramRoot: "miniprogram/"`、基础库 `3.17.3`，无需手动修改目录。
4. 本机导入时，工具「测试号」写入了测试 AppID `wx68bb58e4f6d229c2`。如果该 AppID 在你的开发者工具账号下不可用，请在导入窗口点击「测试号」，或换成你自己的小程序 AppID。它是公开标识，不是密钥；不要写入 AppSecret。
5. 后端服务选择「不使用云服务」，点击「编译」即可。项目**没有**使用游客 AppID 导入，因为本机工具会在导入页禁用 `touristappid`。

### 手机预览

在开发者工具点击「预览」，用当前登录账号的微信扫码。也可用官方 CLI：

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli preview \
  --project "$(pwd)" \
  --qr-format image \
  --qr-output /private/tmp/yuguang-preview-qr.png
```

使用 CLI 前需在「设置 → 安全设置」开启服务端口。预览码有时效，所以没有提交到仓库。本轮已实际预演成功，预览包约 1.4 MB；二维码没有被实体手机扫描，详见已知限制。

## 推荐体验路径

1. **首页**：看「潮汐之间」封面 → 向下翻阅编辑手记、本周编辑精选、色彩手记和精选衣橱；点封面按钮或「查看全部 10 件衣橱」进入探索。
2. **探索**：搜索「亚麻」→ 看到 2 件结果；清空后点「海岛度假」→ 3 件；打开「综合推荐」排序面板，切换「租金从低到高」（首位变为 ¥68 的沙丘罗纹针织衫）、「租金从高到低」或「最近上架」。
3. **详情**：从探索「第一眼」卡片进入任意商品；左右滑看两张写真，向下看衣服档案、尺码表、租赁须知；点心形图标收藏。
4. **联系商家**：在详情或「我的」打开底部面板 → 点「复制」复制手机号 / 微信号 → 观察「已复制」与 Toast 提示。
5. **收藏**：底部导航「收藏」→ 进入已收藏商品；可点「取消收藏」。全部取消后出现空状态和「去探索衣橱」入口。
6. **我的**：访客模式，无需登录；看收藏数、租赁方式、品牌说明；「联系屿光」复用同一个联系面板。

搜索无结果时，空状态的「清空搜索与筛选」会恢复 10 件列表（保留当前排序）。详情页遇到不存在的 `id` 时显示「这件衣服不在衣橱里」及回到探索入口。

## 项目结构

```text
.
├── README.md
├── package.json                     只使用 Node 内置模块，无第三方运行依赖
├── project.config.json              微信开发者工具项目配置
├── project.private.config.json      本机工具自动生成，已加入 .gitignore
├── .gitignore
├── data/                            ← 唯一手写数据源
│   ├── products.json                10 件商品
│   ├── brand.json                   「屿光 / ISOLA」品牌与统一联系方式
│   ├── categories.json              4 个商品分类
│   └── editorial.json               首页封面、编辑精选、主题手记、色彩手记
├── miniprogram/
│   ├── app.js / app.json / app.wxss
│   ├── sitemap.json
│   ├── styles/tokens.wxss           统一颜色、字体、间距、圆角变量
│   ├── data/
│   │   ├── index.js                 统一读取入口（手写）
│   │   └── *.js                     ← 由 data/*.json 生成，请勿手改
│   ├── utils/
│   │   ├── product.js               搜索、分类筛选、4 种排序纯函数
│   │   └── tabbar.js                同步选中项 / 临时隐藏底部导航
│   ├── services/favorites.js        微信本地存储收藏
│   ├── components/
│   │   ├── product-tile/            商品图块（自定义事件 select）
│   │   ├── empty-state/             空列表 / 无结果状态
│   │   └── contact-sheet/           联系商家底部面板（复制 API）
│   ├── custom-tab-bar/              四个入口的自定义底部导航
│   ├── assets/images/
│   │   ├── products/                10 件商品共 20 张本地写真
│   │   └── editorial/               hero-tides.jpg、mood-stripes.jpg
│   ├── assets/icons/                本地 PNG 导航与功能图标
│   └── pages/
│       ├── home/                    首页
│       ├── explore/                 探索
│       ├── detail/                  商品详情
│       ├── favorites/               收藏
│       └── profile/                 我的
├── scripts/
│   ├── validate-data.js             数据、字段、图片与引用完整性校验
│   └── build-data.js                校验后把 JSON 生成运行期 JS 模块
├── tests/
│   ├── product.test.js              数据、搜索、筛选、排序
│   ├── favorites.test.js            收藏存储与失败分支
│   └── project.test.js              项目结构、事件绑定、资源引用、包体积
└── docs/
    ├── P0-完成情况报告.md
    ├── 验收记录.md
    ├── 素材来源.md
    ├── 文件清单.md
    └── screenshots/                 01–17 共 17 张验收截图，另加 18-overview.jpg 总览
```

## 数据说明

原生小程序不能直接 `require` JSON，因此采用「JSON 单一数据源 → 生成 JS 模块」的简单方案：

```text
data/products.json  ──npm run build:data──▶  miniprogram/data/products.js
data/brand.json     ───────────────────────▶  miniprogram/data/brand.js
data/categories.json ──────────────────────▶  miniprogram/data/categories.js
data/editorial.json ───────────────────────▶  miniprogram/data/editorial.js
```

改数据只改 `data/*.json`，再运行 `npm run build:data`；`npm test` 会自动先执行生成。`scripts/validate-data.js` 会检查必填字段、商品 ID 唯一性、分类对应、租金、尺码表、租赁须知、图片存在性、编辑引用和演示联系方式标记。

**商品字段**：`id`、`name`、`nameEn`、`categoryId`、`categoryName`、`cover`、`images[{src,caption}]`、`intro`、`rentalPrice`、`retailPrice`、`priceUnit`、`color`、`material`、`fit`、`scene`、`tags`、`isFeatured`、`isEditorPick`、`featuredRank`、`publishedAt`、`sizeGuide{columns,rows,note}`、`rentalNotice[]`，以及可选的 `assetNote`。

**商家配置**只有一份 `data/brand.json`，商品不保存自己的联系方式。`contact.phone = 13800000000`、`contact.wechat = yuguang_demo`，面板上明确写了「原型演示信息，并非真实商家联系方式」。

**收藏**只存商品 ID 数组，键为 `yuguang.favoriteIds.v1`，用 `wx.getStorageSync / setStorageSync` 持久化；详情页 `onShow`、收藏页 `onShow`、我的页 `onShow` 都从同一服务读取。写入失败时不会假装收藏成功。

**图片**全部在 `miniprogram/assets/images/`，无远程 URL。10 件商品各含 2 张图：除「落日橙轻量风衣」第 2 张为同色系山野参考外，其余第 2 张都是同一张写真的裁切细节；详情页脚注会说明演示素材属性。来源和授权记录见 [素材来源](docs/素材来源.md)。

## 设计与代码约定

- 视觉：暖纸色 `#F4EFE5`、深海墨绿 `#173C38`、珊瑚 `#C96649`；Songti SC 衬线标题配系统无衬线正文。
- 统一变量集中在 `miniprogram/styles/tokens.wxss`；各页的版式节奏不同：全幅封面 → 手记 → 大图专题 → 色彩横幅 → 非对称双列 → 深色服务带。
- 全屏写真、无衬线小字、大留白、编号和英文眉题有编辑感，但整体保持自然、年轻，不做高冷奢侈品风。
- 底部导航和所有弹层都处理了安全区域；打开排序 / 联系面板时临时隐藏自定义 tabBar，关闭或离开页面时恢复，避免弹层被导航遮住。
- `app.json` 不启用 `style: "v2"`：新版按钮内置的 184px 默认宽度会干扰自定义胶囊按钮，项目已自行重置按钮样式。
- 没有假按钮：每个可点元素都有真实事件、API 或页面跳转；静态图片、编号和标签不伪装成操作项。

## 常用命令

```bash
npm run build:data   # JSON → 运行期 JS
npm run validate     # 仅数据与图片校验
npm test             # 自动重建数据后运行 17 项测试
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5）；无需 `npm install`。

## 文档与验收材料

- [P0 完成情况报告](docs/P0-完成情况报告.md)：逐项需求对照、实现说明、已知问题
- [验收记录](docs/验收记录.md)：环境、命令、开发者工具、22 项交互回归与预览结果
- [素材来源](docs/素材来源.md)：13 张 Pexels 演示写真的作者、来源与处理方式
- [文件清单](docs/文件清单.md)：全部源码、数据、图片、文档与截图
- 截图 `01` – `16`：真实小程序模拟器截图；`17`：开发者工具问题面板；`18`：五页总览（共 18 个图片文件）
