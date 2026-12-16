# 屿光 ISOLA｜微信原生四业务工作室体验（P0.5.2）

> 服装租赁 · 化妆 · 旅拍 · 手作 —— 一个工作室品牌，四种平级业务，一处探索。

面向年轻消费者的生活美学工作室原型。P0.5.2 在 P0.5.1 的视觉与四业务架构之上，把 77 张本地 WebP 正式迁移为 q45 JPEG，修复微信预览包不包含本地 WebP 导致真机图片不显示的问题。

本项目仍是**本地模拟数据的微信原生小程序**：不接 CloudBase、后端、登录、订单、支付、在线预约、库存或正式后台。品牌名、价格、联系方式、服务规则都未被确认为正式经营信息，也未做实体真机验证。

P0.5.2 的本地证据在 `.review-artifacts/p0.5.2/`（gitignored，不入库）；P0.5.1 及之前的说明、截图与证据保留为历史。

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 版本 | P0.5.2 JPEG Assets Migration |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 页面 | 首页、探索（四业务 Tab + 当前业务内容）、详情、收藏、我的；旧 `/pages/business`、`/pages/category` 只做兼容重定向 |
| 信息架构 | 唯一工作室 → 4 个平级业务。服装 4 个主题分类（+ 全部）→ 10 件；化妆 / 旅拍 / 手作不展示分类层，各直达 3 个项目 |
| 首页视觉 | P0.3 风格的 600rpx 大幅头图 + 叠压标题块；保留顶部横排 1–4 四业务索引；业务内容为错落的双列章节画册 |
| 内容资产 | 19 个项目都有 **4–6 张不同图片**；79 条图片引用 / 75 个不同本地文件；**77 张正式 JPEG**（含 55 张 references，P0.5 30 张 + P0.5.1 补 25 张）。旧 77 张 WebP 仅在 `rollback/p0.5.1-webp/`，不在上传包 |
| 主包 | **159 个文件；DevTools 实际 preview 1,930,392 字节**（约 1.84 MiB；余量 **166,760** 字节）。代码依赖分析源文件合计 1,989,397 字节 |
| 自动校验 | `npm test`：**54 / 54 通过**；`npm run validate`：4 业务 / 10 分类 / 19 项目 / 79 条图片引用 / 75 个不同文件 |
| 开发者工具 | Stable 2.02.2608070、基础库 3.17.3，迁移后实际编译并 preview 成功；代码依赖清单 77 JPG / 0 WebP；390 / 375 / 320 关键首页、探索卡片、详情与联系弹窗已检查 |
| 真机 | **未验证**；仅开发者工具模拟器 |
| 搜索 / 多商家 | 搜索仍删除；没有多商家 |

## P0.5.2 本轮修改

1. **正式图片**：77 张本地 WebP → 同名 `.jpg`（q45、baseline、4:2:0、`optimize=True`、原尺寸）。全部来自转换前原始图源（55 张 Pexels 原始 JPEG + 22 张 P0.5.1 之前提交的原始 JPG），没有从 WebP 二次转码。
2. **引用**：正式数据、生成数据和模板里的 `.webp` 引用已全部改为 `.jpg`；不再有任何本地 WebP 引用。
3. **撤回无效修复**：移除 9 个 `<image webp="{{true}}">` 属性；`project.config.json` 恢复 `ignoreUploadUnusedFiles: true`、无 `ignoreDevUnusedFiles`、`packOptions.include: []`。
4. **回滚材料**：77 张旧 WebP 原样移到 `rollback/p0.5.1-webp/miniprogram/assets/images/…`（含 `README.md`）。不在 `miniprogram` 内，不进入上传包。
5. **诊断清理**：临时诊断页面、路由和诊断图片已删除。
6. **验证**：`npm test` 54/54、`npm run validate` 通过；实际 `cli preview` 被服务端接受（1,930,392 字节）；代码依赖分析导出 159 文件、77 JPG、0 WebP、无诊断残留；文件路径集合与预期 77 张完全一致。真机仍需 Human 扫码验收。

## P0.5.1 修改了什么（历史）

> P0.5.2 已把下面的 WebP 方案迁移为 JPEG，并撤回其中 `webp` 属性、unused-files 与 include 改动；本节保留为历史。

1. **首页恢复 P0.3 杂志视觉**：整幅头图、海报式 `ISOLA STUDIO` 标题、主副标题、叠压文字块、栏目编号、细线、留白、编辑手记、色彩手记；`hero / note / mood` 的编辑结构回到 `pages/home`。
2. **四业务仍然平级**：保留顶部横向 01–04 业务索引；业务内容从统一 2×2 小卡改成四个非等大的“章节”卡：两种 125% 高图、100% 短图和 110% 方图，右列首卡错位；每个业务仍有相同编号、标题、说明、项目数与完整点击区。
3. **探索卡片错落**：`CARD_VARIANTS = ['compact','short','square','tall']` 轮流使用，82% / 100% / 110% / 125% 四种图高；每 4 张的第 2 张通过 `offsetTop` 留出 64rpx 局部错位。双列、名称、价格、编号、整卡点击与业务信息架构均保留。
4. **图片补齐**：19 项都至少 4 张；服装 9 个原本只有 2 张的项目各补 2 张参考图（`tide-linen-dress` 继续保留原六图），三个新业务中 7 个原为 3 张的项目各补 1 张。新增图都有 `reference:true`、`referenceLabel`、作者、来源 URL、许可、用途、来源说明；没有跨项目重复。
5. **资源与 main 体积**：原 20 张服装图 + 2 张 editorial 图按同尺寸转为 WebP（q75），原有画面与服装数据保留；删除已被替代的旧 JPG。P0.5.1 的 25 张补图为 400×500 WebP(q65)，共 472,286 字节。主包从 1.97MiB 降到约 1.87MiB。
6. **按单张图片判断 reference**：build 为每个 ServiceItem 派生 `coverReference = images[0].reference === true`；探索项目卡与收藏卡角标改看 `item.coverReference`，不再判断 `businessId`。详情本来就按每张 `image.reference`。
7. **详情首图来源信息**：首图下补 `参考素材 · 作者 / Pexels License`（条件 `product.gallery[0].author`），与后续图片的 credit 一致；首图左上保留「参考素材 · 非工作室实拍」。
8. **联系弹窗内距**：WXML 新增真正的内容容器 `.contact__inner`；`.contact__panel` 改为 `left/right/bottom:16px` + `padding:0`，`.contact__inner` 为 `24px 24px 20px`（≤350px 为 `20px 20px 16px`），并加 `max-height: calc(100vh - 32px)` / 内部滚动保护。320 / 375 / 390 实测内容左边缘距内层 24/20px，无贴边或按钮挤压。
10. **真机预览本地 WebP**：P0.5.1 把内容图改成了本地 `.webp`。官方 `image` 组件的 WebView 专用 `webp` 属性默认为 `false`（默认不解析本地 WebP，只支持网络资源），开发者工具会解码但真机可能不显示。已在 9 个内容 `<image>`（首页 hero/chapter/mood、项目 tile、详情 hero/shot、收藏封面、我的 colophon）加 `webp="{{true}}"`；未转图片、未改版式。同时把 `ignoreUploadUnusedFiles` / `ignoreDevUnusedFiles` 设为 false，并在 `packOptions.include` 加入 `assets/images` 文件夹，作为动态绑定图片不被无依赖分析误过滤的保险。
9. **修正比例描述错误**：P0.5 文稿把 `.tile__media--compact { padding-top:82% }` 写成“4:5 观感”是不准确的——82% 是**高/宽比**，实际宽:高 ≈ 1.22:1（约 5:4 横向），不是 4:5 竖图。P0.5.1 已改正 README 与说明；P0.5 文档加 errata。

## 推荐体验

1. **首页**：`ISOLA STUDIO` 大图海报 → 叠压标题块（`潮汐之间` 与品牌介绍）→ 横向 1–4 四业务索引 → 错落的四个章节卡 → THE EDIT 手记 → A COLOR STUDY 色彩手记。
2. **探索**：四项同级 Tab；选服装后有 5 个分辑（全部 / 海岛 / 城市 / 户外 / 东方），选其他三业务直达各自项目。图片按 4 种比例错落，右列部分卡片有 64rpx 错位。
3. **详情**：19 项每项有 4–6 张图，`getGalleryLayout` 按 1–6+ 动态排版；首图与后续图分别展示来源信息。服装 10 件的 ID、分类、价格、尺码、租赁须知与原有图源保留。
4. **联系商家**：详情底部按钮弹出联系卡片；外层 16px 边距、内层 24px（小屏 20px）padding，复制手机号/微信号流程不变。
5. **我的**：第二项服务流程、四个独立流程与业务色继续保留；收藏及旧 ID 迁移、统一联系、旧路由重定向均未改。

## 常用命令

```bash
npm run build:data   # JSON → miniprogram/data/*.js（19 个 serviceItems）
npm run validate     # 业务/项目/图片/许可/provider 元数据校验
npm test             # 54 项 Node 单测（含 P0.5.2 JPEG 迁移断言）
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5），无需 `npm install`。

## 本轮文件索引

- 首页：`miniprogram/pages/home/home.{js,wxml,wxss}`；`data/editorial.json`（品牌化文案）；`data/products.json`、`data/products.js`、`data/service-items.js`（补图）
- 探索：`miniprogram/pages/explore/explore.js`（variants/offset）、`product-tile`（`coverReference`）、`pages/favorites`（同）
- 详情：`miniprogram/pages/detail/detail.{wxml,wxss}`
- 联系：`miniprogram/components/contact-sheet/contact-sheet.{wxml,wxss}`
- 数据：`data/services.json`（7 张增补）、`data/products.json`（18 张增补）；`miniprogram/assets/images/references/`；原服装/编辑图等共 77 张正式图 P0.5.2 迁移为 q45 JPEG
- 校验/测试：`scripts/build-data.js`、`scripts/validate-data.js`、`tests/p051-editorial-visual-fix.test.js` 及旧测试更新

## 素材与文档

P0.5.2 的图片迁移与验证记录见 [P0.5.2 JPEG 迁移记录](docs/P0.5.2-JPEG迁移记录.md)；新增 25 张参考图的来源/作者/许可/用途见 [P0.5.1 轻量迭代记录](docs/P0.5.1-轻量迭代记录.md) 的逐张表；P0.5 原 30 张见 [P0.5 外部素材清单](docs/P0.5-外部素材清单.md)。全部 55 张都是 Pexels 参考素材，页面继续标「参考素材 · 非工作室实拍」，不冒充商家真实客片。

当前仍**未完成**：实体真机验证；商家真实授权图片与项目级实拍；正式品牌/价格/联系/服务政策；P0.3 animation-delay 问题继续暂缓。完整此前验收见 [P0.5 验收记录](docs/P0.5-验收记录.md)（历史；P0.5.1 覆盖其首页/卡片/图片数量/主包数字）。

## 项目结构（简）

```text
data/                       唯一手写数据源（businesses/categories/products/services/editorial/brand）
miniprogram/
  pages/{home,explore,detail,favorites,profile,business,category}
  components/{product-tile,empty-state,contact-sheet}
  assets/images/references/{clothing,makeup,travel,handcraft}/
  rollback/p0.5.1-webp/miniprogram/assets/images/   # 旧 WebP，仅回滚，不进包
  assets/images/products/*.jpg   assets/images/editorial/*.jpg
  styles/{tokens,business-tones}.wxss  utils/explore-target.js
scripts/{build-data,validate-data}.js
tests/                      54 项：project / four-business / favorites / product / editorial-gallery / p05 / p051 / p052
docs/                       P0.5 / P0.5.1 / P0.5.2 说明、素材、文件清单与历史文档
```

本地证据：`.review-artifacts/p0.5.2/`；未上传 aipm-artifacts。
