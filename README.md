# 屿光 ISOLA｜微信原生四业务结构小程序（P0.4）

> 服装租赁 · 化妆 · 旅拍 · 手作 —— 同一个品牌、同一个商家、四个章节。

面向年轻消费者的生活美学服务小程序原型。P0.4 在 P0.3 杂志视觉基础上，把原先单一服装租赁展示升级为统一的三级内容结构：**业务板块 → 业务分类 → 服务项目**。

本轮只做产品信息架构、页面交互和本地模拟数据，不接后端；成交方式仍是看项目详情 → 复制统一联系方式 → 商家人工确认。没有在线订单、支付、预约、库存预订、套餐核销、CloudBase 或真实管理后台。

P0.4 的本地截图、自动 JSON 与尺寸证据在 `.review-artifacts/p0.4/`（已 `.gitignore`，不进入仓库）。`.review-artifacts/p0.1` / `p0.2` / `p0.3` 是历史本地记录，`docs/screenshots/` 是 P0 基线历史截图。

## 当前状态

| 项目 | 结果 |
| --- | --- |
| 版本 | P0.4 Four-business Structure |
| 技术栈 | 微信原生小程序：JavaScript、WXML、WXSS、本地 JSON 数据 |
| 页面 | 首页、探索（四业务入口）、业务专区、分类项目列表、项目详情、收藏、我的；联系商家悬浮面板 |
| 信息架构 | 4 个业务 → 10 个分类 → 19 个服务项目 |
| 内容资产 | 10 件原服装 + 9 个化妆/旅拍/手作模拟项目；42 条图片引用 / 22 个不同本地文件；无新增图片 |
| 主包 | 102 个文件，1,613,318 字节（约 1.54 MiB，低于 2 MiB） |
| 自动校验 | `npm test`：**41 / 41 通过**；`npm run validate` 通过 |
| 微信开发者工具 | Stable 2.02.2608070、基础库 3.17.3 实际编译运行；390 动态回归 **94 / 94**，0 JS 异常 |
| 三尺寸 | 375×667、320×568 各 **76 / 76** 页面宽度检查；首页/探索/4 业务/10 分类/19 项目/收藏/我的全部 `scrollWidth === 视口宽` |
| 实体手机验证 | **未完成实体手机真机验证**；仅开发者工具模拟器 |
| 搜索 | 仍完全删除；探索页不再有筛选/排序/商品网格，也没有搜索框或搜索函数 |
| 多商家 | 没有；四个业务共享同一品牌、同一联系方式、同一收藏与同一页面框架 |

## 立即导入

1. 打开微信开发者工具 → 小程序 → 导入项目。
2. 项目目录选择本仓库根目录。
3. `project.config.json` 已指定 `miniprogramRoot: "miniprogram/"`、基础库 `3.17.3`。
4. 本机「测试号」写入的测试 AppID `wx68bb58e4f6d229c2` 只是公开标识，不是密钥；如不可用，导入窗口重新点「测试号」或换自己的 AppID。
5. 后端选择「不使用云服务」，点击「编译」。

### 手机预览

开发者工具点击「预览」即可用当前登录账号的微信扫码。官方 CLI 也可：

```bash
/Applications/wechatwebdevtools.app/Contents/MacOS/cli preview \
  --project "$(pwd)" \
  --qr-format image \
  --qr-output /private/tmp/yuguang-preview-qr.png
```

CLI 使用前需在「设置 → 安全设置」开启服务端口；预览码有时效，未提交。**P0.4 未生成预览码，也未做实体手机扫码。**

## 推荐体验路径

1. **首页**：保留 P0.3 的满宽直角封面、`NEW / SEASON` 左右大字、白文案块与服装 CTA；向下看新增的 **SAME HOUSE / 四件事，同一间屿光。** 四条业务索引，点击任一条进入对应业务专区。顶部「四大业务」去探索；服装租赁 CTA 仍直接去服装租赁业务专区。
2. **探索**：进入后是四张编辑画册入口（服装租赁 / 化妆 / 旅拍 / 手作），每张有独立封面、英文装饰大字、中文名、简介、分类数与项目数。这里不再直接铺服装商品，也没有筛选/排序或搜索。
3. **业务专区**：以「化妆」为例，只看化妆的两个分类：清透日常妆、主题氛围妆；其他业务的分类不会混入。每张分类卡是图片 + 大字 + 说明 + 条目数。头部 `THE HOUSE / 回到四大业务` 可回探索。
4. **分类项目列表**：点「清透日常妆」得到两个项目（晨雾清透妆、海盐微光妆），2 列画册卡显示图、名称、两行简介摘录和 ¥/单位。点项目进详情。
5. **项目详情**：化妆详情的字段是「妆容风格 / 服务内容 / 服务时长 / 适合场合」，没有服装尺码表；旅拍显示「拍摄主题 / 拍摄场景 / 套餐内容 / 拍摄时长 / 成片交付」；手作显示「体验内容 / 材料说明 / 制作时长 / 成品说明」。服装租赁仍保留 P0.3 六图画廊、颜色/版型/材质/场景、尺码表与租赁须知。
6. **收藏**：在四个业务里各收藏一项，到「收藏」可见业务名 · 分类名混合列表；可以进入详情、取消；取消后我的页收藏数同步。P0.3 只有 ID 的旧收藏会自动迁移。
7. **我的**：保留编辑部封底、腰封和 `ISOLA / 01` 大字；统计变为「四大业务 4 / 19 个项目」；同一个联系面板。

所有新分类、项目名、价格、时长、服务内容、材料/成品说明均为**本地模拟结构**，页面明确显示「演示项目 / 演示价格 / 本地模拟结构」；不是已经确认的商家经营方案。

## P0.4 主要改动

- **统一三层架构**：新增 `data/businesses.json`、`data/services.json` 与 `/pages/business/business`、`/pages/category/category`；`data/categories.json` 扩展 `businessId` 等；`data/products.json` 的 10 件服装原样迁移，只在源数据补 `businessId: clothing`、`sortOrder`、`enabled`、`isDemo`。构建时 `products + services` 生成统一 `miniprogram/data/service-items.js`（19 项）。
- **统一字段**：Business 含 `id / name / englishName / description / coverImage / sortOrder / enabled`；Category 含 `id / businessId / name / englishName / description / coverImage / sortOrder / enabled`；ServiceItem 含 `id / businessId / categoryId / name / description / price / priceUnit / images / sortOrder / enabled / typeSpecificData` 及 `nameEn / isDemo / cover / categoryName...`。三层均支持排序与展示开关。
- **探索改成四业务入口**：`THE / COLLECTION` 页头保留；四项业务入口是主体（不是商品货架）；每项独立封面、英文大字、左右交替构图、简介与进入箭头。旧商品列表、分类筛选、排序面板完整移出探索。
- **业务专区**：只显示该业务自己的分类画册；每业务 2–4 个分类，有封面、英文名、中文名、短说明、项目数和点击区域；空分类与无效 id 有独立空态。
- **分类项目列表**：2 列 masonry；`showDescription` 展示项目简介摘录（全文在详情）；统一 `price` 经视图映射兼容 `product-tile`；只显示当前分类；空项目与无效 id 有独立空态。
- **详情业务分流**：化妆/旅拍/手作各自 `typeSpecificData` → 展示专属字段；不渲染服装 `size-table`、不套用颜色/版型/材质/租赁规则。服装详情仍按 P0.3 六图 `getGalleryLayout`、IntersectionObserver（`nativeMode:true`）和尺码/须知渲染。详情印章分别为 `THE PIECE / THE LOOK / THE FRAME / THE CRAFT`。
- **统一收藏**：新存储 `yuguang.favoriteRecords.v1`，每条为 `{id, businessId, categoryId}`；旧 `yuguang.favoriteIds.v1` 首次读取自动迁移；收藏列表显示 `业务名 · 分类名`，`getFavoriteItems(serviceItems)` 支持四业务混排、打开和取消。
- **首页加入四业务表达**：新增 `SAME HOUSE` /「四件事，同一间屿光。」四业务索引；顶部入口改四大业务；服装 CTA 与「查看全部 10 件可租衣橱」改为直接进入服装租赁专区。原有 P0.3 封面和栏目没有推翻。
- **我的页/联系**：统计改「四大业务 4 / 19 个项目」；腰封副句改 `brand.businessLine`；品牌 intro/rentalPolicy 改为四业务语境但保留原封底腰封设计。联系面板标题改「和屿光聊聊这个项目」，手机号/微信仍是同一份 `brand.contact`。
- **图片不是新实拍**：9 个新模拟项目 × 2 张 = 18 张 `reference:true` 图片，全部复用已有本地素材，**18 个 src 在新增项目间与项目内均不重复**；每张有 `referenceLabel`（造型/样片/材质参考图），`galleryNote` 再声明；不冒充本服务真实照片。没有新增图片文件。
- **设计/动效**：仍用 P0.3 的纯白、鲜绿、直角、浅绿层次和杂志画册式图片排版；没有毛玻璃、没有 Emoji 功能图标、没有重新加圆角白卡。新页面都继承 `motionOn` 的 onShow 重放、onHide 复位；**没有改 P0.3 的动画 delay 优先级/关键帧机制**。
- **边界**：未接 CloudBase、管理后台、登录、订单、支付、预约、库存、套餐核销、搜索、多商家或商家切换；同一商家的统一联系方式没有改。

完整说明：[P0.4 四业务结构说明](docs/P0.4-四业务结构说明.md) · 验收数据：[P0.4 验收记录](docs/P0.4-验收记录.md)。

## 项目结构

```text
.
├── README.md
├── package.json                        只使用 Node 内置模块，无第三方运行依赖
├── project.config.json                 微信开发者工具项目配置
├── project.private.config.json         本机生成，已加入 .gitignore
├── .gitignore                          包含 .review-artifacts/
├── data/                              ← 唯一手写数据源
│   ├── businesses.json                4 个业务
│   ├── categories.json                10 个分类（4 服装 + 6 新业务）
│   ├── products.json                  10 件原服装（保留 P0.3 数据；补关系字段）
│   ├── services.json                  9 个新模拟项目
│   ├── editorial.json                 首页杂志封面、编辑精选、手记、色彩手记
│   └── brand.json                     「屿光 / ISOLA」同一商家品牌与统一联系方式
├── miniprogram/
│   ├── app.js / app.json / app.wxss   7 个页面路由、P0.3 动画体系、motion-on 门控
│   ├── styles/tokens.wxss             纯白、鲜绿、直角、阴影、字体与 motion token
│   ├── data/                          JSON 生成的运行期数据
│   │   ├── businesses.js / categories.js / products.js / editorial.js / brand.js
│   │   └── service-items.js           products + services 归一后的 19 个 serviceItems
│   ├── utils/
│   │   ├── product.js                 旧服装筛选/排序（保留测试）
│   │   ├── editorial-gallery.js       六图/少图/多图角色分配
│   │   ├── catalog.js                 三层通用 enabled/sortOrder 过滤排序
│   │   ├── service-detail.js          各业务详情字段标签/须知映射
│   │   └── tabbar.js                  同步选中 / 临时隐藏 TabBar
│   ├── services/favorites.js          统一收藏记录 + P0.3 仅 ID 迁移
│   ├── components/                    product-tile / empty-state / contact-sheet
│   ├── custom-tab-bar/                白底 ink 顶线、直角绿色选中条
│   ├── assets/images/                 20 张商品图 + 2 张编辑图（本轮未新增）
│   ├── assets/icons/                  18 个本地 PNG（本轮未新增）
│   └── pages/
│       ├── home/                      首页：P0.3 封面 + SAME HOUSE 四业务索引
│       ├── explore/                   探索：THE COLLECTION → 四业务入口
│       ├── business/                  新增：业务专区 → 该业务分类
│       ├── category/                  新增：分类项目列表（2 列画册）
│       ├── detail/                    项目详情：业务分流 / 服装六图
│       ├── favorites/                 统一收藏：THE KEEP LIST、业务·分类
│       └── profile/                   我的：ISOLA EDITORIAL、腰封、统一统计
├── scripts/
│   ├── validate-data.js               四业务/分类/项目关系、字段、参考图、去重校验
│   └── build-data.js                  JSON → 运行期 JS + 归一 service-items
├── tests/
│   ├── product.test.js                原服装筛选/排序/搜索移除回归
│   ├── favorites.test.js              统一收藏/旧 ID 迁移/失败分支
│   ├── editorial-gallery.test.js      P0.3 六图与图像模型
│   ├── four-business.test.js          P0.4 四业务结构/关系/字段/参考图/路由
│   └── project.test.js                页面结构、事件、视觉、动效、资源回归
├── docs/
│   ├── P0.4-四业务结构说明.md / P0.4-验收记录.md
│   ├── P0.3-视觉改版说明.md / P0.3-验收记录.md      历史
│   ├── P0.2-… / P0.1-… / P0-完成情况报告.md / 验收记录.md  历史
│   ├── 素材来源.md / 文件清单.md
│   └── screenshots/                  P0 基线历史截图
└── .review-artifacts/p0.4/            本地 P0.4 截图、三尺寸 JSON、94 项结果（不提交）
```

## 数据说明

小程序不能直接 `require` JSON，采用「JSON → JS 构建」：

```text
data/businesses.json ──┐
data/categories.json ──┤
data/products.json  ──┼── npm run build:data ──▶ miniprogram/data/*.js
data/services.json  ──┤                      └▶ service-items.js（19 项统一目录）
data/editorial.json ──┤
data/brand.json     ──┘
```

- 改数据只改 `data/*.json`，再 `npm run build:data`；`npm test` 的 pretest 会先生成。**不要手改** `miniprogram/data/*.js`。
- `scripts/validate-data.js` 检查：4 个必须的业务、业务/分类/项目 ID 唯一、分类归属、每业务至少 2 分类、每分类至少 1 项目、每业务至少 1 个多项目分类、业务字段必填、项目业务与分类一致、各业务 `typeSpecificData` 必填字段、`isDemo/reference` 标记、图片存在性、同一商品内不重复、新项目 18 张图片不重复、价格/发布时间/排序/开关、原服装尺码/须知/图片等。
- **排序与显示开关**：三个层级均 `sortOrder`/`enabled`。`utils/catalog.visibleSorted()` 负责过滤/排序；`data/index.js` 有 `listBusinesses / listCategoriesByBusiness / listServiceItemsByCategory / listServiceItemsByBusiness / getActiveBusinessById / getActiveCategoryById / getActiveServiceItemById`。当前没有管理 UI 改开关（未来后台），改数据后重建即可生效。
- **服装迁移**：原 `products.json` 10 个 ID 与 `categoryId`、`categoryName`、`cover`、`images`、`rentalPrice`、`retailPrice`、`intro`、`sizeGuide`、`rentalNotice` 等全部保留；build 增加 `businessId: clothing`、`description`、`price`、`typeSpecificData` 等统一视图，不改原值。`tide-linen-dress` 仍是 6 图样例（原 2 + 同系列参考 4）。
- **新业务**：`services.json` 9 项，均为 `isDemo:true`，`images[2]` 全为 `reference:true` 加 `referenceLabel`，并有 `galleryNote`；详情字段通过 `utils/service-detail.js` 映射。新业务没有 `sizeGuide/rentalNotice`。
- **素材**：全部图片仍在 `miniprogram/assets/images/`，无远程 URL。P0.4 未新增图片/图标；18 张参考图只在数据里引用已有本地文件，来源与 P0.3 素材记录见 [素材来源](docs/素材来源.md)。

## 设计与代码约定

- 所有页继续 P0.3 tokens：纯白底、`#15803D` 可读强调、`#16A34A` 装饰大字、零大圆角、直角/矩形/错位排版；无毛玻璃、无 Emoji、无字符箭头图标。
- 根节点 `motionOn` / `.motion-on`：onShow 重放，onHide 复位；新业务/分类页也遵守。**不要修改 P0.3 动画关键帧/delay 机制**（已知优先级问题另行处理）。
- 页面应按 `businessId`/`categoryId` 使用 `content` 的 active/list 方法，不能把四业务项目混在一个列表。
- 新业务的详情字段通过 `typeSpecificData`，不要为了保证统一而硬塞服装尺码/材质/租赁规则。
- 新图片若是参考必须 `reference:true` 并写 `referenceLabel`；同一新项目内两图不可重复，也不要跨项目重复同一张参考图。
- 仍保留唯一 `brand.contact`（统一演示手机号/微信号）；不新增商家、入驻或切换入口。

## 常用命令

```bash
npm run build:data   # JSON → 运行期 JS（含统一 service-items.js）
npm run validate     # 四业务/分类/项目/图片/关系校验
npm test             # 自动重建数据后运行 41 项测试
npm run check        # validate + test
```

要求 Node.js ≥ 18（本机 v20.19.5）；无需 `npm install`。

## 文档与验收材料

- [P0.4 四业务结构说明](docs/P0.4-四业务结构说明.md)：新旧信息架构、三层数据模型、分类/项目清单、字段映射、收藏迁移
- [P0.4 验收记录](docs/P0.4-验收记录.md)：41 项单测、94 项 390 回归、375/320 各 76 项扫描、空态/失败态、已知边界、待商家确认
- [P0.3 视觉改版说明](docs/P0.3-视觉改版说明.md) / [P0.3 验收记录](docs/P0.3-验收记录.md)：P0.3 杂志视觉与动效（历史）
- [P0.2 视觉改版说明](docs/P0.2-视觉改版说明.md) / [P0.2 验收记录](docs/P0.2-验收记录.md)：历史
- [P0.1 视觉改版说明](docs/P0.1-视觉改版说明.md) / [P0.1 验收记录](docs/P0.1-验收记录.md)：历史
- [P0 完成情况报告](docs/P0-完成情况报告.md) / [P0 验收记录](docs/验收记录.md)：历史基线
- [素材来源](docs/素材来源.md)：本地照片、图标与 P0.4 新增参考图；[文件清单](docs/文件清单.md)

本地 P0.4 截图、94 项 JSON、三尺寸扫描与 320/375 overview 位于 `.review-artifacts/p0.4/`；不入库、不上传 aipm-artifacts。
