# 屿光 ISOLA｜微信原生四业务工作室体验（P0.5）

> 服装租赁 · 化妆 · 旅拍 · 手作 —— 一个工作室品牌，四种平级业务，一处探索。

这是一个面向年轻消费者的生活美学工作室原型。P0.5 在 P0.4 四业务数据与 P0.3 杂志排版基础上，把**工作室品牌放到最高层**，把四项业务做成真正等权的体验：首页是品牌封面 + 四业务 2×2 目录，探索页可在四个同级 Tab 直接切换。

本轮仍只做微信原生小程序的前端交互原型：本地模拟数据，**不接 CloudBase，没有登录、订单、支付、在线预约、库存或正式后台**。成交仍只做到「看项目 → 联系工作室 → 商家确认」；品牌名、价格、联系方式和经营规则仍为原型内容，未确认正式信息。

本地验收证据：`.review-artifacts/p0.5/`（已 `.gitignore`，不入库、不上传 aipm-artifacts）。历史阶段见 [`docs/`](docs/) 与 `docs/screenshots/`。

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 版本 | P0.5 Studio Brand & Four-equal Experience |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 页面 | 首页、探索（四业务 Tab + 当前业务内容）、项目详情、收藏、我的；`/pages/business` 与 `/pages/category` 保留为旧路由兼容重定向，联系商家悬浮面板 |
| 信息架构 | 唯一工作室 → 4 个平级业务。服装有 4 个主题分类（+ 全部）→ 10 件；化妆/旅拍/手作不展示分类层，各自直接 3 个项目 |
| 内容资产 | 10 件原服装 + 9 个新模拟项目；**新增 30 张 Pexels 参考图**；54 条服务图片引用 / 50 个不同本地文件（另有 2 张 P0.3 编辑文件保留） |
| 主包 | **134 个文件，2,065,510 字节**（约 1.97 MiB，低于 2 MiB；余量 31,642 字节） |
| 自动校验 | `npm test`：**48 / 48 通过**；`npm run validate` 通过（4 业务 / 10 分类 / 19 项目 / 54 条图片引用 / 50 个不同文件） |
| 微信开发者工具 | Stable 2.02.2608070、基础库 3.17.3 实际编译运行；390×844 主流程 **110/110**；390/375/320 同口径全页扫描各 **68/68**；0 JS exception |
| 图片加载 | 390 逐 19 项目滚到详情底部：54 个 gallery 图片实例，0 个 `galleryFailed` |
| 真机 | **未验证**。仅微信开发者工具模拟器（390 / 375 / 320）；未做实体手机扫码或真机性能验证 |
| 搜索 | 仍完全删除；探索页没有搜索框、筛选或排序面板 |
| 多商家 | 没有；四业务共享同一品牌、同一联系方式与同一收藏 |

## 立即导入

1. 打开微信开发者工具 → 小程序 → 导入项目。
2. 项目目录选择本仓库根目录。
3. `project.config.json` 已指定 `miniprogramRoot: "miniprogram/"`、基础库 `3.17.3`。
4. 本机「测试号」写入的测试 AppID `wx68bb58e4f6d229c2` 只是公开标识，不是密钥；如不可用，导入窗口重新点「测试号」或换自己的 AppID。
5. 后端选择「不使用云服务」，点击「编译」。

```bash
npm run build:data   # data/*.json → miniprogram/data/*.js（含统一 19 项 service-items.js）
npm run validate     # 四业务 + 素材许可 + 服务流程 + 图片关系校验
npm test             # 预构建后运行 48 项 Node 单测
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5）；无需 `npm install`，无第三方运行依赖。

## 推荐体验路径

1. **首页**：`ISOLA STUDIO` 品牌大字 →「四件事，同一间工作室。」→ 四条四业务索引 → **THE FOUR CHAPTERS 2×2 业务目录**。四张卡等宽等高，分别有业务色编号/底线、封面、简介、项目数和进入箭头；三张新业务封面标「参考视觉」。首页已无服装 hero、服装 CTA、服装商品数量或编辑精选栏目。
2. **探索**：打开就是同级四项 Tab —— `01 服装租赁 / 02 化妆 / 03 旅拍 / 04 手作`；每项有独立色线、编号、英文和选中浅底。点击「化妆」直接看到 3 张项目卡，不经过旧业务专区或分类页；「旅拍」「手作」同样直达。页面保持 `THE / STUDIO` 杂志页头与当前业务介绍。
3. **服装租赁**：选择服装 Tab 后，探索页先出现二级分辑：全部 / 海岛度假 / 城市漫游 / 户外轻行 / 东方日常（10 / 3 / 3 / 2 / 2）；选一个分辑才显示对应服装项目。切换分辑不跳页；从其他业务切回保留上次分辑。
4. **项目卡片**：紧凑双列；每个项目一张独立卡；统一 82% 图片高度（4:5 观感）、两行简介、名称、价格和业务色编号。新业务卡图角标「参考素材」。点击整卡进入项目详情。
5. **详情**：
   - 服装仍保留 P0.3 六图 `getGalleryLayout`、颜色/版型/材质/场景、3 行尺码、4 条租赁须知；原商品 ID、图片、价格全部保留；
   - 化妆：妆容风格 / 服务内容 / 服务时长 / 适合场合，5 或 3 张图的无服装尺码画廊；印章 `THE LOOK`；
   - 旅拍：拍摄主题 / 拍摄场景 / 套餐内容 / 拍摄时长 / 成片交付，4 或 3 张图；`THE FRAME`；
   - 手作：体验内容 / 材料说明 / 制作时长 / 成品说明，3 张图；`THE CRAFT`。
   - 新业务首图有「参考素材 · 非工作室实拍」、每张非首图显示作者 / 许可、底部 `galleryNote` 明确说明 Pexels 参考素材非屿光客片。
6. **收藏**：四个业务各收藏一项后，收藏页混合显示 4 张卡：业务名 · 分类名、业务色编号、「参考素材」提示（非服装）、价格与封面；可打开详情/取消。原 `yuguang.favoriteIds.v1` 的旧 ID 收藏首次读取自动迁移到 `yuguang.favoriteRecords.v1` 的 `{id,businessId,categoryId}`。
7. **我的**：第二项是 **服务流程**（不再是租赁方式）；展开见四项独立流程，每项 3 步并用各自业务色：了解项目 → 联系工作室 → 确认安排。每项标「演示流程」、note 以「待商家确认」结尾，没有把租赁/退款/交付规则套给其他业务。
8. **旧路由**：`/pages/business?id=…` 与 `/pages/category?id=…` 仍可访问，但立刻用 `switchTab` 兼容重定向到探索；业务/分类 ID 会带入并选中对应业务（服装分类还选中对应分辑）。

## P0.5 主要改动

- **首页完全重构**：`home.wxml/wxss/js` 改为工作室品牌封面 + 四条等权业务索引 + 2×2 四业务等宽卡；不再加载 P0.4 的服装 hero、编辑精选/手记和 SAME HOUSE 索引。`brand.businessIntro / brand.intro / brand.tagline` 为品牌正文。
- **探索页完全重构**：四条 `<button class="biz-tab tone-…">` 同级 Tab + 当前业务信息；只有 clothing 构建 `categoryTabs`，其余业务直接取项目；设置 `variant: 'compact'`、`showDescription:true`、`offsetTop:false`。旧探索业务入口卡片/大图移除。
- **路由状态**：新增 `utils/explore-target.js`，`setExploreTarget({businessId,categoryId})` → `getApp().globalData.pendingExploreTarget` → explore `onShow` 的 `takeExploreTarget()`；首页四业务入口和两个旧路由都走此机制。首页 `goBusiness` 只 `switchTab` 到探索，不再 `navigateTo` 旧业务专区。
- **统一颜色系统**：`styles/tokens.wxss` 新增 `--color-studio: #173B2D` 与四组业务色/浅色；新增 `styles/business-tones.wxss`，`.tone-clothing/makeup/travel/handcraft` 统一生成 `--biz-color`、`--biz-soft`；全局 `--color-accent`/`--color-ink` 回到工作室深绿。页面只在局部（编号、线、标签、选中浅底等）用业务色。
- **详情素材升级**：`data/services.json` 9 个新项目共 30 张 `miniprogram/assets/images/references/<business>/…webp`，30 个 `src`/`sourceId` 不重复，不引用任何服装图；每张有 `reference:true / sourceId / sourceUrl / author / license / licenseUrl / sourceNote / usage`。P0.4 的 18 条服装参考引用全部从新业务中移除。
- **动态画廊**：新项目图片数为 5/3/3、4/3/3、3/3/3；`getGalleryLayout(count)` 按 1–6+ 分配 cover/detail/motion/offset/wide/closing。详情首图新增「参考素材 · 非工作室实拍」；每张显示 `referenceLabel` 与非首图作者/许可 text。
- **我的页**：`businesses.json` 每业务新增 `serviceFlow {title,demo,note,steps[3]}`；`profile.js` 定义 `serviceFlows`；WXML 从 `brand.servicePoints`（旧服装租赁规则）改为四个 `service-flow`；样式从 `var(--color-mint)` 换成 `var(--color-studio-soft)`，仍保留 `toggleGuide()` 的动态高度展开/收起。
- **旧路由兼容**：`pages/business`、`pages/category` 只保留短过渡页与 redirect JS；`app.json` 仍保留 7 个页面项。旧分类深链仍可落到探索对应 business/category。
- **数据校验与测试**：`scripts/validate-data.js` 强制新业务图片必须有 Pexels 来源字段、正确目录、`reference:true`、`usage`、不得跨项目重复；业务/分类封面来自 references；`serviceFlow` 4 业务必填；新增 `tests/p05-studio-brand.test.js` 11 项和 Page harness。
- **仍是原型**：未接 CloudBase/后端/登录/订单/支付/预约/库存/后台；不确定正式品牌名/价格/联系方式；不修改 P0.3 动画 delay specificity 机制。

## 数据与素材

```text
data/businesses.json   4 个业务（含 4 个 serviceFlow、3 个新业务 references 封面）
data/categories.json   10 个分类（服装 4 + 新业务 6；6 个新业务分类封面换 references）
data/products.json     10 件原服装原数据（保留 ID/分类/图片/价格/尺码/须知；给 4 条原参考图补回原 referenceLabel）
data/services.json     9 个模拟项目；30 张新参考图图库与逐图许可元数据
data/editorial.json    P0.3 编辑内容保留（P0.5 只用 issue 期号）
data/brand.json        屿光 ISOLA 品牌与统一演示联系
```

`miniprogram/data/service-items.js` 由 `npm run build:data` 从 `products + services` 生成 19 个统一 ServiceItem，不手改。当前 4 业务 / 10 分类 / 19 项目；54 条图片引用 / 50 个不同本地文件（20 张原商品图 + 30 张新 references；此外 2 张 P0.3 editorial 文件仍保留）。每个业务均可 `enabled/sortOrder` 过滤排序；列表数据由 `data/index.js` 的 active/list 方法按 businessId/categoryId 获取。

**素材边界**：这 30 张全部是 Pexels **参考素材**，不是商家真实作品；业务级角色覆盖 化妆 11 / 旅拍 10 / 手作 9，逐张来源、作者、许可、用途与未解决缺口见 [P0.5 外部素材清单](docs/P0.5-外部素材清单.md)。Pexels License 允许免费商用、修改且不强制署名；页面通过 `reference:true`、`referenceLabel`、`galleryNote` 和详情来源文字让用户知道它们是参考，不是工作室实拍。没有同一张图复制凑数，也没有跨业务复用。正式上线前须替换为商家授权的真实妆造/客片/手作/现场素材，并自行复核肖像、商标等第三方权利。

## 项目结构

```text
.
├── README.md
├── package.json                        只使用 Node 内置模块
├── project.config.json                 微信开发者工具配置（miniprogramRoot=miniprogram/）
├── data/                               唯一手写数据源
│   ├── businesses.json                 4 业务 + serviceFlow
│   ├── categories.json                 10 分类
│   ├── products.json                   10 件原服装
│   ├── services.json                   9 新项目 + 30 张有许可信息的参考图
│   ├── editorial.json                  P0.3 编辑内容（保留）
│   └── brand.json                      同一工作室品牌 / 统一联系方式
├── miniprogram/
│   ├── app.js / app.json / app.wxss     7 页面路由 + P0.3 动画体系（未改）
│   ├── styles/
│   │   ├── tokens.wxss                 工作室深绿 + 四业务色 token
│   │   └── business-tones.wxss         tone-* → --biz-color / --biz-soft
│   ├── data/                           JSON → 运行期 JS（service-items.js 19 项）
│   ├── utils/
│   │   ├── editorial-gallery.js        getGalleryLayout(1–6+)
│   │   ├── catalog.js / service-detail.js / tabbar.js / product.js
│   │   └── explore-target.js           首页/旧路由 → 探索的目标 business/category
│   ├── services/favorites.js           统一收藏 + 旧 ID 迁移
│   ├── components/                     product-tile / empty-state / contact-sheet
│   ├── custom-tab-bar/                 原四 Tab 导航
│   ├── assets/images/
│   │   ├── products/ editorial/          20 件服装 + 2 张 P0.3 编辑图保留
│   │   └── references/{makeup,travel,handcraft}/  30 张新 Pexels WebP（400×500）
│   ├── assets/icons/                   18 个本地图标（未新增）
│   └── pages/
│       ├── home/                       品牌封面 + 四业务 2×2 目录
│       ├── explore/                    四业务 Tab + 服装分类/其他直达项目
│       ├── business/ category/         旧路由兼容 redirect（不是主路径）
│       ├── detail/                     业务详情 / 来源 / 动态画廊
│       ├── favorites/                  统一收藏
│       └── profile/                    我的 + 四项服务流程
├── scripts/
│   ├── validate-data.js                P0.5 四业务 / 许可 / 流程 / 图片校验
│   └── build-data.js                   JSON → miniprogram/data/*.js
├── tests/                              48 项：project 15 / four-business 6 / favorites 6 / product 6 / editorial-gallery 4 / p05-studio-brand 11
└── docs/
    ├── P0.5-工作室品牌体验说明.md
    ├── P0.5-验收记录.md
    ├── P0.5-外部素材清单.md
    ├── P0.4-四业务结构说明.md / P0.4-验收记录.md      历史（已被 P0.5 取代）
    ├── P0.3-… / P0.2-… / P0.1-… / P0-…                历史
    ├── 素材来源.md / 文件清单.md
    └── screenshots/                     P0 基线历史截图
```

## 设计与代码约定

- 初始方案保持 P0.3 的白底、直角色块、衬线中文标题 + 细小英文、错位杂志排版；新增的四业务色只做局部识别，不铺满页面。品牌文字/全局强调统一 `#173B2D`。
- 根节点 `motionOn` / `.motion-on` 在 onShow 重放、onHide 复位；新首页/探索仍遵循；**不要改 P0.3 的 `animation-delay` 关键帧/优先级机制**（本轮明确不处理）。
- 所有页面按 `businessId` / `categoryId` 取数据，不能混业务；`getActiveServiceItemById` 负责详情有效 ID。样式必须用 `tone-*` / `var(--biz-color)`，不要在其他页面硬编码四业务色。
- 新业务图片必须 `reference:true` + `referenceLabel` + `sourceUrl/author/license/licenseUrl/sourceNote/usage`，不跨项目重复，不用服装图；`galleryNote` 明确参考性质。
- 网络/云服务：没有。运行时数据无远程图片 URL，只有图片来源元数据里保留 `sourceUrl/licenseUrl` 字符串（`project.test.js` 对除此之外的 URL 严格断言）。
- 唯一 `brand.contact`（演示手机号/微信号）继续共用；没有多商家、门店或登录入口。

## 文档与验收材料

- [P0.5 工作室品牌体验说明](docs/P0.5-工作室品牌体验说明.md)：首页/探索/卡片/素材/服务流程/颜色/token 全说明
- [P0.5 验收记录](docs/P0.5-验收记录.md)：48 单测、110 项 390 主流程、三尺寸各 68 项、图片加载审计、九大设计完成度问答、未完成事项
- [P0.5 外部素材清单](docs/P0.5-外部素材清单.md)：30 张逐张作者/来源/许可/用途/纳入记录与素材缺口
- [P0.4 四业务结构说明](docs/P0.4-四业务结构说明.md) / [P0.4 验收记录](docs/P0.4-验收记录.md)：历史阶段，已被 P0.5 取代
- [P0.3 视觉改版说明](docs/P0.3-视觉改版说明.md) / [P0.3 验收记录](docs/P0.3-验收记录.md)、P0.2 / P0.1 / P0 基线：更早历史
- [素材来源](docs/素材来源.md)：P0.3 图片原始来源（P0.5 的 30 张新素材见上面的独立清单）
- [文件清单](docs/文件清单.md)

本地截图、automation JSON、三尺寸扫描和总览位于 `.review-artifacts/p0.5/`；按任务要求仅保存在本地，不入库、不上传。
