# 屿光 ISOLA｜微信服装租赁小程序交互原型（P0.3 杂志视觉与动态编排）

> 借一件衣服，去过今天。

面向年轻消费者的服装租赁小程序原型。P0.3 把界面从白色 APP 卡片进一步推向**数字时尚杂志**：纯白底、鲜亮高饱和绿色、直角与错位照片、英文装饰大字、左右交错入场、滚动揭示的六图编辑画报，以及重新排过的联系商家面板。

本轮截图保存在本地 `.review-artifacts/p0.3/`（已 `.gitignore`，不进入仓库）。`docs/screenshots/` 是 P0 基线历史截图；`.review-artifacts/p0.1/`、`.review-artifacts/p0.2/` 是前两轮本地验收记录，均不代表当前界面。

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 版本 | P0.3 Editorial Design & Motion |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 演示商品 | 10 件；4 个分类（海岛度假 3 / 城市漫游 3 / 户外轻行 2 / 东方日常 2） |
| 页面 | 首页、探索、商品详情、收藏、我的；联系商家悬浮面板 |
| 图片 | 24 条商品图引用 / 20 张不同本地商品照片；其中 1 件六图编辑样例 |
| 主包 | 90 个文件，1,517,574 字节（约 1.45 MiB，低于 2 MiB） |
| 自动校验 | `npm test`：**30 / 30 通过**；`npm run validate` 通过 |
| 微信开发者工具 | Stable 2.02.2608070 实际编译运行；390 全流程 0 JS 异常 |
| 模拟器验收 | 390×844 最终自动回归 **66 / 66 通过**；375×667、320×568 五页无横向溢出 |
| 实体手机验证 | **未完成实体手机真机验证**；仅开发者工具模拟器 |
| 搜索 | 仍完全删除；无搜索框、搜索查询、搜索函数、搜索图标或搜索测试 |

本轮没有接 CloudBase、数据库、云函数、登录、在线订单、支付、预约、AI 搜索、服务器、域名或其他云资源；运行时不请求外部图片或网络接口。未做 P1。

## 立即导入

1. 打开微信开发者工具 → 小程序 → 导入项目。
2. 项目目录选择本仓库根目录。
3. `project.config.json` 已指定 `miniprogramRoot: "miniprogram/"`、基础库 `3.17.3`。
4. 本机「测试号」写入的测试 AppID `wx68bb58e4f6d229c2` 只是公开标识，不是密钥；如不可用，请在导入窗口重新点「测试号」或换自己的 AppID。
5. 后端服务选择「不使用云服务」，点击「编译」。

### 手机预览

在开发者工具点击「预览」，用当前登录账号的微信扫码。也可用官方 CLI：

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli preview \
  --project "$(pwd)" \
  --qr-format image \
  --qr-output /private/tmp/yuguang-preview-qr.png
```

使用 CLI 前需在「设置 → 安全设置」开启服务端口；预览码有时效，未提交。**P0.3 未生成预览码，也未做实体手机扫码。**

## 推荐体验路径

1. **首页**：看 640→600rpx 的满宽直角封面；白文案块向上压住照片，`NEW` / `SEASON` 从左右屏外滑入后落位，下面依次是「潮汐之间」、服装租赁、CTA。再向下看 `THE EDIT`、`WEEKEND ESCAPE`、`A DIFFERENT MOOD`、`STYLE NOTES` 等大字与直角图片卡。
2. **探索**：`THE COLLECTION` 页头下仍是 5+5 双列紧凑画册；点「海岛度假」筛选 3 件，打开「排序」切换四种排序。没有搜索。
3. **详情**：从探索进入 `tide-linen-dress`，看六图编辑画报：满宽 `THE PIECE` 封面、`THE DETAIL`、`IN MOTION`、`OFFSET`、`WIDE SHOT` 横幅与 `THE LAST FRAME`；后五张随滚动进入视口才依次出现。第三至第六张有 `EDITORIAL REF / 非本款实拍` 的明确标记。
4. **联系商家**：在详情或「我的」打开悬浮面板，看卡片内边距、浅绿字段、复制按钮与底部 DEMO 说明。复制手机号或微信号后按钮变「已复制」；关闭按钮/遮罩都会平滑退出。
5. **收藏**：底部「收藏」显示跨页同步的直角收藏列表；可进入详情、取消收藏，0 件时显示空状态。
6. **我的**：看 `ISOLA` / `01` 大字、编辑部封底、纸质相片、鲜绿腰封与错位背带；目录「我的收藏 / 租赁方式 / 联系屿光」三个入口。点「租赁方式」在当前位置展开 3 条原说明，整块背景变浅绿，再点收起恢复透明。

探索页空状态只提供「查看全部衣橱」重置分类；无效商品 id 显示未找到；图片失败显示本地占位；所有价格、租期、尺码、须知、手机号和微信号仍是演示数据。

## P0.3 改版重点

- **鲜绿 + 纯白**：`--color-paper: #FFFFFF`；可读强调 `--color-accent: #15803D`（对白 5.02:1），高饱和装饰 `--color-accent-vivid: #16A34A`；浅绿 `#F2FCF6` / `#DCFCE7`；深绿文字 `#10261A`。不再用旧 P0.2 的暗灰绿和统一圆角。
- **恢复直角语言**：`--radius-card: 0`、`--radius-panel: 0`，实际 CSS 中所有圆角归零；没有圆形胶囊；照片用满宽、76%/84%/58%/68% 宽、45% 横幅、切角 `clip-path`、错位边距和不同长宽比建立角色。
- **装饰大字与左右交错**：新增 `p03-line-left/right`，从 ±112vw、860ms、`cubic-bezier(.16,.84,.28,1)` 直接滑到排版落位；首页 `NEW`（左）/`SEASON`（右）；`THE EDIT`（左）/`WEEKEND ESCAPE`（右）；探索 `THE`/`COLLECTION`；详情 `THE`/`SELECTION`；收藏 `THE`/`KEEP LIST`；我的 `ISOLA`/`01` 与中文标题。只有装饰字用该效果，价格/尺码/正文不横向飞入。
- **页面重进重放**：五页都加 `motionOn`（初始 false；onShow true；onHide false），根节点挂 `motion-on`；页面切回时会重放大字与模块入场。
- **滚动揭示**：详情后 5 张 `.gallery-reveal` 在 `prefers-reduced-motion: no-preference` 时初始隐藏，由 `createIntersectionObserver` 进入视口才逐张加 `.is-revealed`；onHide/onUnload 断开、onShow 重建，完成全部揭示后停止。
- **六图数据模型**：`utils/editorial-gallery.js` 提供 `getGalleryLayout(count)`；六角色依次为 cover / detail / motion / offset / wide / closing；少于 6 张自然截断，多于 6 张使用 extra-landscape / extra-portrait / extra-inset 三种版式继续，不相邻重复。六图样例为 `tide-linen-dress`：2 张主款 + 4 张同系列真实参考，标 `reference: true` 与非本款实拍提示；其余 9 件保持 2 张。
- **联系内边距重做**：屏幕外距仍 28rpx；390/375 卡片内距 48rpx、320 为 40rpx（比 P0.2 增约 50%）；字段内距 28/24rpx；实测 390 标题距卡片 25px、手机号 40px、复制按钮右边 40px。文字未用缩字号掩盖 padding。
- **我的页印刷细节**：新增 `colophon__display`（ISOLA/01）、封面纸质边框与硬偏移、`colophon__stockline`、`obi__back` 错位背带、`ISOLA` 腰封印纹、`ISSUE NO. 01`、顶部/底部 4rpx 深绿边与纸纹。保留「屿光编辑部」，无「出版社」。
- **租赁背景**：入口行与展开区都在 `guideOpen` 时显示 `#F2FCF6`，透明度与高度按钮 320ms / 340ms 过渡；默认入口透明；展开后 390 高度 192px、320 为 157px。
- **其它反馈**：首页/模块 `p03-rise`、照片 `p03-photo`、收藏 `p03-pop`、按钮按压回弹、分类下划线、排序 chevron、联系遮罩 220ms/面板 320ms、退出 300ms；无连续 JS 动画、无毛玻璃。
- **减少动态**：`prefers-reduced-motion: reduce` 同时禁用大写 line 关键帧与 reveal 隐藏；基础样式不把内容设为永久不可见。
- **无 Emoji 回归**：运行期 `miniprogram/` 扫描仍无 Emoji 与 `→/↗/⌄`；P0.2 的本地箭头/chevron 图标继续使用。

完整改动说明见 [P0.3 视觉改版说明](docs/P0.3-视觉改版说明.md)，验收数据见 [P0.3 验收记录](docs/P0.3-验收记录.md)。

## 项目结构

```text
.
├── README.md
├── package.json                     只使用 Node 内置模块，无第三方运行依赖
├── project.config.json              微信开发者工具项目配置
├── project.private.config.json      本机自动生成，已加入 .gitignore
├── .gitignore                       包含 .review-artifacts/ 本地截图目录
├── data/                            ← 唯一手写数据源
│   ├── products.json                10 件商品；tide-linen-dress 为六图样例
│   ├── brand.json                   「屿光 / ISOLA」品牌与统一联系方式
│   ├── categories.json              4 个商品分类
│   └── editorial.json               首页封面、编辑精选、主题手记、色彩手记
├── miniprogram/
│   ├── app.js / app.json / app.wxss  P0.3 动效关键帧、motion-on 门控
│   ├── sitemap.json
│   ├── styles/tokens.wxss           鲜绿、灰阶、零圆角、阴影、字体与 motion token
│   ├── data/                        data/*.json 生成的运行期模块
│   ├── utils/
│   │   ├── product.js               分类筛选、4 种排序（无搜索）
│   │   ├── editorial-gallery.js     六图/少于六图/多于六图角色分配
│   │   └── tabbar.js                同步选中项 / 临时隐藏底部导航
│   ├── services/favorites.js       微信本地存储收藏
│   ├── components/
│   │   ├── product-tile/            直角无卡图块 + 大编号 + 绿色短线
│   │   ├── empty-state/             空状态
│   │   └── contact-sheet/           悬浮联系面板（进出场 + 复制）
│   ├── custom-tab-bar/              白底 ink 顶线、直角绿色选中条
│   ├── assets/images/               products/ 20 张、editorial/ 2 张本地图
│   ├── assets/icons/                18 个本地 PNG（含 P0.2 三个箭头图标）
│   └── pages/
│       ├── home/                    首页：NEW SEASON、压图白块、编辑栏目
│       ├── explore/                 探索：THE COLLECTION + 双列 masonry
│       ├── detail/                  六图编辑画报 + 滚动揭示 + 档案尺码须知
│       ├── favorites/               收藏：THE KEEP LIST、直角保存列表
│       └── profile/                 我的：ISOLA EDITORIAL、腰封、折叠与目录
├── scripts/
│   ├── validate-data.js             字段/引用/去重校验
│   └── build-data.js                JSON → 运行期 JS
├── tests/
│   ├── product.test.js              数据、筛选、排序、搜索移除回归
│   ├── favorites.test.js            收藏存储与失败分支
│   ├── editorial-gallery.test.js    六图角色、少量/多量、参考图去重
│   └── project.test.js              页面结构、事件、资源、动效与视觉回归
├── docs/
│   ├── P0.3-视觉改版说明.md
│   ├── P0.3-验收记录.md
│   ├── P0.2-视觉改版说明.md          历史
│   ├── P0.2-验收记录.md              历史
│   ├── P0.1-视觉改版说明.md          历史
│   ├── P0.1-验收记录.md              历史
│   ├── P0-完成情况报告.md             P0 历史基线
│   ├── 验收记录.md                   P0 历史验收
│   ├── 素材来源.md
│   ├── 文件清单.md
│   └── screenshots/                 P0 历史截图（18 个文件）
└── .review-artifacts/p0.3/           本地 P0.3 截图、动效关键帧与验收 JSON（不提交）
```

## 数据说明

原生小程序不能直接 `require` JSON，采用「JSON 单一数据源 → 生成 JS 模块」：

```text
data/products.json  ──npm run build:data──▶  miniprogram/data/products.js
data/brand.json     ───────────────────────▶  miniprogram/data/brand.js
data/categories.json ──────────────────────▶  miniprogram/data/categories.js
data/editorial.json ───────────────────────▶  miniprogram/data/editorial.js
```

改数据只改 `data/*.json`，再运行 `npm run build:data`；`npm test` 会自动先生成。`scripts/validate-data.js` 检查必填字段、商品 ID、分类、租金、尺码表、须知、图片存在性、编辑引用、演示联系方式，并检查**同一商品内的图片 src 不重复**。

**商品图片字段**：`images: Array<{ src, caption, reference? }>`；`cover` 必须等于 `images[0].src`；每件至少 2 张。`reference: true` 表示同系列编辑参考图，不是同一商品实拍。`getGalleryLayout(count)` 负责角色与版式，不要求每个商品都有 6 张。本轮 `tide-linen-dress` 有 6 条（2 条本款 + 4 条同系列参考）；其他 9 件各 2 条。本地共 20 张不同商品照片文件，24 条引用。

**商品字段**：`id`、`name`、`nameEn`、`categoryId`、`categoryName`、`cover`、`images`、`intro`、`rentalPrice`、`retailPrice`、`priceUnit`、`color`、`material`、`fit`、`scene`、`tags`、`isFeatured`、`isEditorPick`、`featuredRank`、`publishedAt`、`sizeGuide`、`rentalNotice[]`、`assetNote`，以及本轮样例的 `galleryNote`。价格/租期/尺码/须知/联系方式未改。

**商家配置**只有一份：`contact.phone = 13800000000`、`contact.wechat = yuguang_demo`。面板明确写了「原型演示信息，并非真实商家联系方式」。

**收藏**只存商品 ID 数组，键 `yuguang.favoriteIds.v1`，`wx.getStorageSync / setStorageSync` 持久化；详情 onShow、收藏 onShow、我的 onShow 共用同一服务；写入失败不会假装成功。

**图片**全部在 `miniprogram/assets/images/`，无远程 URL。P0.3 未新增照片文件，只把同系列已有照片作为四个明确标记的参考引用加入六图样例；P0.3 的图标沿用 P0.2。

## 设计与代码约定

- 页面白底、鲜绿识别；宋体中文 + Didot/Georgia 英文 display + 系统无衬线正文。
- 不再使用统一圆角容器；纸面感来自图片比例、留白、细线、编号、裁切、硬偏移与极淡纸纹。纸张纹理只在 `.colophon` / `.obi`，其余页面为纯白。
- `motion-on` 门控所有通用入场 CSS；`motionOn` 在 onShow 置 true、onHide 置 false。不要加 JS 连续 `setData` 动画或无限循环。
- 详情每张图必须走 `getGalleryLayout`；不要复制同一 src 假装多图；参考图必须保留 `reference` 并让页面显示非本款实拍提示。
- 详情后图只用 `createIntersectionObserver` 触发 `.is-revealed`；`onHide/onUnload` 必须断开且防止重复创建。
- 联系面板大小由 token/页面 CSS 控制；屏幕外距与卡片内距分开写，内距不可缩到贴边。保留 300ms 退出与 `closed` 事件。
- `app.json` 不启用 `style:"v2"`；组件只在使用的页面本地注册；没有假按钮、没有搜索、没有新网络/云能力。

## 常用命令

```bash
npm run build:data   # JSON → 运行期 JS
npm run validate     # 数据、图片存在性与去重校验
npm test             # 自动重建数据后运行 30 项测试
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5）；无需 `npm install`。

## 文档与验收材料

- [P0.3 视觉改版说明](docs/P0.3-视觉改版说明.md)：鲜绿直角体系、左右交错大字、页面重进、滚动揭示、六图模型、联系内边距
- [P0.3 验收记录](docs/P0.3-验收记录.md)：30 项测试、66 项 390 回归、三尺寸、联系内距实测、动效专项证据、已知边界
- [P0.2 视觉改版说明](docs/P0.2-视觉改版说明.md) / [P0.2 验收记录](docs/P0.2-验收记录.md)：上一轮历史
- [P0.1 视觉改版说明](docs/P0.1-视觉改版说明.md) / [P0.1 验收记录](docs/P0.1-验收记录.md)：更早历史
- [P0 完成情况报告](docs/P0-完成情况报告.md) / [P0 验收记录](docs/验收记录.md)：P0 历史基线
- [素材来源](docs/素材来源.md)：本地照片、图标与同系列参考图说明
- [文件清单](docs/文件清单.md)：P0.3 提交范围全部文件

本地 P0.3 截图、66 项结果、动效关键帧与三尺寸联系内距 JSON 在 `.review-artifacts/p0.3/`；按任务要求不入库，也没有上传到 aipm-artifacts。
