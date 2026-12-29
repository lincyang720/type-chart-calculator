# TypeMatchup — SEO 运营决策日志

本文件记录**证据 → 假设 → 改动 → 复盘 → 决策**，用于避免反复修改、凭印象判断。任何记录都必须能追溯到 GSC、GitHub PR、Vercel 或明确标注的人工观察。日期统一按 Asia/Taipei (UTC+08:00)。

## 状态定义

- ⏳ 待观察：已执行，但尚无足够的后续搜索数据判定。
- ✅ 有证据支持保留：达到事先定义的观察要求，且记录了局限性。
- ❌ 已撤回：有明确的失败证据、技术问题或与用户意图不符；记录回退 PR。
- ⚪ 未执行：仅发现机会或提出假设，不视为已上线。

> 提醒：GitHub CI 通过、Vercel READY、网页能访问，只能证明技术上线，**不能证明 SEO 提升**。

## 2026-11-11｜EXP-20261111-01｜属性弱点搜索意图优化

| 字段 | 事实 / 决策 |
|---|---|
| 状态 | ⏳ 待观察 |
| 来源 | Google Search Console → 搜索效果 → 查询；经已连接 GSC 数据接口读取 |
| 基线统计窗 | 2026-10-14 至 2026-11-10，28 个完整自然日 |
| 发现 | 主要属性弱点查询已有大量展示，但点击很少；平均排名约 6–8，不能单凭低 CTR 断言标题错误 |
| 搜索词样例 | `ghost type weakness`：16,084 曝光 / 2 点击 / 平均排名 7.0004；`poison type weakness`：12,124 / 2 / 6.9656；`dark type weakness`：16,121 / 2 / 6.8374；`psychic type weakness`：8,453 / 3 / 7.591 |
| 假设 | 对搜索意图更直白的首屏弱点、抗性、免疫摘要，以及 Poison / Dark 更清晰的 H1 与页面 metadata，可能改善搜索匹配与用户理解 |
| 执行 | 四个页面：`/types/ghost`, `/types/poison`, `/types/dark`, `/types/psychic`。增加可计算的 2×、0.5×、0× 摘要；调整 Poison / Dark 标题和描述 |
| 代码证据 | [PR #30](https://github.com/lincyang720/type-chart-calculator/pull/30)，合并提交 `e863e24896c7be5f38d9ce1036c191a11c21d6bf` |
| 上线证据 | 2026-11-11 Vercel 正式部署 READY；上述四个公开页面内容已再次读取核实 |
| 保护范围 | 未改 canonical、广告或统计配置；未修改其他属性页面 |
| SEO 结果 | **待观察**，目前不能宣称有效或 CTR 已改善 |
| 下次行动 | 按 `weekly-reviews.md` 中的同口径 GSC 指标逐周跟踪；有足够数据后决定保留、迭代或撤回 |

### 复盘记录（每次追加，不覆盖）

| 复盘日期 | 前后统计区间 | GSC 证据 | 结论与理由 | 决策 | 链接 |
|---|---|---|---|---|---|
| 待填 | 待填 | 待填 | 尚未形成对比 | ⏳ 待观察 | 待填 |

## 新决策模板

### YYYY-MM-DD｜EXP-YYYYMMDD-NN｜实验名称

- **状态：** ⚪ 未执行 / ⏳ 待观察 / ✅ 有证据支持保留 / ❌ 已撤回
- **发现与原始出处：** GSC 维度、时间窗、查询词、落地页、读数或具体页面证据
- **假设：** 为什么认为修改可能满足用户意图
- **范围与对照：** 修改页、保持不变的相似页面、设备与国家筛选
- **实际改动：** GitHub PR、部署时间、版本
- **成功/失败信号：** 上线前定义，见 `optimization-rules.md`
- **复盘：** 同口径数据、外部变化、局限性和最终决策

---

## 2026-11-12｜DIAG-20261112-02｜第二批四页 SEO 精细化诊断（仅分析，未修改页面）

**状态：⚪ 未执行优化。** 本记录是诊断与候选实验，不是已经上线的 SEO 实验；本次只修改 `operations/decisions.md`。日期为 Asia/Taipei。

### 数据口径与重大时序提醒

- **来源**：已连接的 Google Search Console 官方 Search Analytics 数据接口，资源 `https://www.typematchup.org/`，搜索类型 Web；统计时间 **2026-10-14—2026-11-10（28 天）**。
- 页面总量按 `page` 精确 URL 聚合读取；查询明细按 `page + query` 读取。CTR 为点击/曝光；平均排名按 GSC 原始口径，不可简单地把页面整体排名归因到某个查询。
- **关键时序**：该 28 天数据截至 11 月 10 日；[PR #31](https://github.com/lincyang720/type-chart-calculator/pull/31)（`c2a7c8b20f03f34c2d8510597f3848065d7e3dba`）于 **2026-11-11** 修改多个属性弱点页的 Title、H1、首屏、互动计算器、反制列表和内链。**以下历史指标不能当作 PR #31 上线后的表现，也不能证明当前页面仍存在旧问题。**
- 数据未额外按 Google US / 地区 / 设备过滤。公开网页对比只作用户意图参考，**不是经过国家和设备固定的 Google US 实际 SERP 排名审计**。

### 页面级真实 GSC 基线

| 优先级（下一轮检查） | 页面 | 曝光 | 点击 | CTR（计算） | 平均排名 | 现阶段判断 |
|---|---|---:|---:|---:|---:|---|
| P1 | [Fairy](https://www.typematchup.org/types/fairy) | 57,268 | 19 | 0.033% | 7.8311 | 低 CTR、排名偏后；先核验新版搜索结果展现 |
| P2 | [Flying](https://www.typematchup.org/types/flying) | 52,801 | 21 | 0.040% | 7.3384 | 低 CTR、排名偏后；先核验新版展现 |
| P3 | [Electric](https://www.typematchup.org/types/electric) | 71,200 | 53 | 0.074% | 6.5797 | 曝光最高之一，但排位靠后；先关注位置和 SERP |
| P4 | [Dragon](https://www.typematchup.org/types/dragon) | 78,917 | 65 | 0.082% | 6.6964 | 曝光最高、相对点击稍好；新版已增强，不急于重改 |

四页合计 **260,186 曝光、158 点击**（仅这四个 URL 的页面级汇总，不代表全站）。

### 主要查询词 → 具体 URL（GSC page+query 精确匹配）

| 页面 | 查询词 | 曝光 | 点击 | CTR | 平均排名 |
|---|---|---:|---:|---:|---:|
| Electric | `electric type weakness` | 10,095 | 3 | 0.030% | 6.5919 |
| Electric | `electric weakness` | 3,143 | 1 | 0.032% | 7.2157 |
| Electric | `electric pokemon weakness` | 2,524 | 5 | 0.198% | 7.1276 |
| Dragon | `dragon type weakness` | 9,402 | 2 | 0.021% | 6.6990 |
| Dragon | `dragon weakness` | 3,677 | 1 | 0.027% | 7.0155 |
| Dragon | `dragon weakness pokemon` | 1,452 | 0 | 0% | 7.6625 |
| Fairy | `fairy type weakness` | 7,278 | 0 | 0% | 8.5555 |
| Fairy | `fairy weakness` | 4,421 | 1 | 0.023% | 8.1253 |
| Fairy | `what is fairy weak to` | 988 | 0 | 0% | 9.9706 |
| Flying | `flying type weakness` | 7,927 | 2 | 0.025% | 8.1166 |
| Flying | `flying weakness` | 3,356 | 0 | 0% | 7.0834 |
| Flying | `flying pokemon weakness` | 1,397 | 0 | 0% | 8.3572 |

### 当前线上 Title / H1 / 首屏（2026-11-12 页面实际读取；与源码交叉核对）

源码：[页面模板](https://github.com/lincyang720/type-chart-calculator/blob/main/app/types/%5Btype%5D/page.tsx)、[页面文案数据](https://github.com/lincyang720/type-chart-calculator/blob/main/lib/typePageCopy.json)、[通用指南组件](https://github.com/lincyang720/type-chart-calculator/blob/main/components/SingleTypeGuide.tsx)、[交互计算器](https://github.com/lincyang720/type-chart-calculator/blob/main/components/TypeMiniCalculator.tsx)。

| 页面 | 实测 Title 与 H1 | 实测 Description 摘要 | 首屏弱点答案 | canonical |
|---|---|---|---|---|
| Electric | `Electric Type Weakness: Dual Typings, Counters & 4×`（Title=H1） | “Electric type weakness is only the start…”；突出 second type、counters、calculator | **Ground 2×**；抗 Electric/Flying/Steel，无免疫 | `/types/electric` |
| Dragon | `Dragon Type Weakness: Dual-Type 4× List & Counters`（Title=H1） | “Dragon type weakness tools an overview leaves out…” | **Ice/Dragon/Fairy 2×**；抗 Fire/Water/Electric/Grass | `/types/dragon` |
| Fairy | `Fairy Type Weakness: Dual-Type Chart & Counter List`（Title=H1） | “Fairy type weakness guide for dual typings…” | **Poison/Steel 2×**；抗 Fighting/Bug/Dark；**Dragon 0×** | `/types/fairy` |
| Flying | `Flying Type Weakness: 4× Cases, Counters & Species`（Title=H1） | “Flying type weakness page covering…” | **Electric/Ice/Rock 2×**；抗 Grass/Fighting/Bug；**Ground 0×** | `/types/flying` |

**首屏结构**：Title/H1 → 导语（先强调双属性差异） → “Quick answer” → 内页导航 → 可选第二属性的 `Interactive ... weakness calculator` → 倍率矩阵 → 反制 Pokémon 列表 / 精灵数据 / 4× 双属性例外 / FAQ。已检查实际页面内容和组件实现。

**内链验证**：
- 四页均通过页头及组件链接至 `/types`、`/calculator`、`/dual-type-chart`、`/pokemon/team-calculator` 等工具；首屏内部锚点包括 `#type-calculator`、`#counters`、`#species`、`#exceptions`、`#faq`。
- `SingleTypeGuide.tsx` 中反制 Pokémon 使用 `/pokemon/{id}`，可索引双属性组合及其他属性使用 `/types/{slug}`；未找到“完全缺少内链”的证据。
- **有待实机核对**：移动端导航与宽表横向滚动可用性（代码中使用 `overflow-x-auto` 和最小表格宽度）；此处仅完成源代码及文本层审查，不能宣称移动端交互已经逐项通过。

### 对照用户搜索意图与公开内容

主要查询如 `fairy type weakness` / `flying type weakness` / `electric type weakness` 首先是**快速查防守弱点**，其次才是双属性 4×、反制 Pokémon / 招式以及具体宝可梦。宝可梦官方属性相克表 https://sg.portal-pokemon.com/game/type-chart/ 也突出攻击方与防守方的方向区别。其他公开页面如 https://pokemonref.com/types/electric 以 “Defense — what beats Electric” 和 “Offense — what Electric moves hit” 分组呈现。

**推断，不是已验证 Google SERP 结论**：现有标题着重 “4× / counters / dual typings”，与单纯寻找一行弱点答案的查询需求可能存在信息侧重点不同，但当前 Quick answer 已正确回答，不能只因历史 CTR 低就重写它。需要用固定国家、设备的实际 Google 搜索结果截图核对 Google 最终展示标题、摘要、SERP 特性，以及前 3 个结果内容之后，再决定是否做元信息实验。

### 可执行优化候选（仅建议，未实施）

1. **P1 Fairy（先验收，后决定）**：对 `fairy type weakness`、`fairy weakness` 和 `what is fairy weak to` 截取 Google US 桌面+手机的实际结果（含 Google 所选标题与摘要、前 3 条竞争结果）；如仍排名 7–10 且 snippet 侧重 4×/list，候选小实验是让 Title/Description 的首句直接明示 “Weak to Poison & Steel”，但保留现有计算器和详情。切忌同时全面改正文。
2. **P2 Flying**：同法对 `flying type weakness` 等做 SERP 实测。可候选在搜索标题/描述开头明确 “Electric, Ice & Rock”，并区分防守弱点与攻击优势；当前正文已经解释 Ground 免疫，避免重复堆字。
3. **P3 Electric**：主页面已有单一 Ground 弱点的完整答案和精灵工具。优先判断排名差距、SERP 是否直接给答案；只在搜索结果数据证实相关性不足后测试 “Weak to Ground” 的标题/描述。重点保护互动工具。
4. **P4 Dragon**：标题已提供双属性 4× 与反制工具，实体页面内容完整。先核对 Google 展示与现有竞争格局；若对 `dragon type weakness` 的搜索摘要没有展示 Ice/Dragon/Fairy，可考虑小范围元信息试验，暂不改已有长文。
5. **四页共同**：单独核验手机与桌面的计算器、各内页锚点、反制表格可滚动及 4× 例子准确性；如果发现在共享组件里的事实/可用性错误，走独立修复 PR，不把功能问题和 SEO 标题实验混在一起。
6. **保护条件**：任何后续实际改动先写独立实验与明确的旧版指标、PR、上线时间；至少观察两个以上完整周，考虑谷歌抓取延迟和未修改参照页；不自动认定有效、不自动回滚、不动广告/robots/canonical。

### 诊断结论

- **本批不是“待补标题”的四个空页面**；PR #31 已在 11-11 改版并补充交互功能。
- 现在最有价值的是**基于改版后完整数据和真实 SERP 判断新的低 CTR 是否持续**；优先跟踪 Fairy → Flying → Electric → Dragon。
- 本次状态：**⚪ 已完成诊断 / 未执行页面优化 / 未上线任何 SEO 改动。**


### 2026-11-12｜实时复核与执行条件

- 重新读取 GSC 的 `https://www.typematchup.org/` 资源，按 Web、2026-10-14 至 2026-11-10、四个精确 URL 分别请求页面聚合与查询明细（不纳入未定稿数据）。上表四个页面总量及 12 条查询读数全部复核一致。以下两条 Fairy 查询补足方向差异：`fairy type strong against`（596 曝光、0 点击、0% CTR、平均排名 7.5101）查的是 Fairy 招式打谁；`what is super effective against fairy`（534 曝光、0 点击、0% CTR、平均排名 7.1873）查的是怎么打 Fairy。后续保留两种方向的独立标签。
- 四个线上 URL 的 Title、H1、速答与正文内链已重新读取。电页可从物种表进入 Electric/Flying（Zapdos），龙页可进入 Flying/Dragon（Dragonite），妖精页可进入 Psychic/Fairy（Gardevoir），飞行页可进入 Fire/Flying（Charizard）。各页已有计算器、反制、物种和双属性例外的锚点，首轮无需追加通用内链。这里的首屏核对指页面顶部内容顺序，尚未实测移动视口折叠线。
- **Flying 反制表另有可复现的内容问题。** 线上 Groudon 和 Landorus-Therian 的 “Super-effective move” 栏显示 Stealth Rock。该招式是换入时触发的场地陷阱，Stone Edge 才是同列的直接岩石攻击。[招式机制](https://bulbapedia.bulbagarden.net/wiki/Stealth_Rock_(move))。根因在 [`lib/singleTypeGuide.ts` 的 `countersFor`](https://github.com/lincyang720/type-chart-calculator/blob/main/lib/singleTypeGuide.ts#L198)：只按 `MOVE_TYPES` 匹配，没有区分伤害招式和变化招式。候选独立修复：为反制表只选择能直接造成伤害的招式；若保留 Stealth Rock，放在明确标为入场陷阱的战术说明。验收时检查 Flying 的两行仍显示 Stone Edge，并检查四页共享组件的反制表。这个准确性问题可先于标题实验进入评审。
- **标题实验顺序仍为 Fairy → Flying → Electric → Dragon。** 先等 PR #31 后至少两个完整周的 GSC 数据，按固定查询、国家与设备核查搜索结果展示和平均排名。若 Fairy 的主词仍低点击且 Google 展示没有直接回答弱点，首轮只在 `lib/typePageCopy.json` 试 Fairy 的标题 `Fairy Type Weakness: Poison & Steel | Pokémon`。当前路由共用该字段生成 Title 和 H1，若要只测试 Title，先为 Fairy 分开设置 metadata 与 H1，避免同时改正文。按同口径跟踪固定查询的曝光、点击、CTR 和平均排名，并用未修改的三页辅助判断同期变化。Flying 后续候选明确 Electric、Ice、Rock，Electric 候选明确 Ground，Dragon 候选明确 Ice、Dragon、Fairy。

## 2026-11-12｜产品待办｜分享我的队伍

- 状态：待排期。先完成 11 月 30 日的 Fairy GSC 复盘，再评估是否启动。
- 第一版：在组队计算器提供分享链接，由用户主动分享。分享页默认 `noindex`，只展示结构化的队伍成员、对战规则和属性覆盖，暂不开自由外链。
- 验证指标：去重后的分享链接创建人数、被他人打开的链接占比。先看分享功能是否有真实需求。
- 搜索入口：以一个核心关键词或一组同义搜索词对应一个编辑页。先验证真实搜索需求，并检查现有页面是否已覆盖该意图；已有页面优先补充。经作者同意与审核，在对应页面引用一个或多个去重后的用户队伍，配上编辑分析和适用规则。只有编辑页具备开放索引、加入 sitemap 和获取站内入口的资格，用户分享页持续默认 `noindex`。同一套队伍或细微变体不创建新的搜索入口。


---

## 2026-11-30｜REVIEW-20261130-FAIRY｜11 月 11 日改版复盘（证据受限，保持现状）

**状态：已完成可取得证据的复盘；前窗数据缺失，不能判定改版成败；标题候选未执行。** 本次只追加本文件，不修改线上页面、SEO 标题、H1、描述或应用代码。

### 统计口径与读取结果

- 读取日期：2026-11-30（UTC+08:00）。已连接 GSC 资源：`https://www.typematchup.org/`；`searchconsole` 连接器；搜索类型精确筛选 `web`；`include_fresh_data=false`。
- 前窗 **2026-10-28—2026-11-10**、后窗 **2026-11-12—2026-11-25**，均含首尾，共 14 天；排除 11 月 11 日。未擅自缩短或平移窗口。
- 页面口径：`page == https://www.typematchup.org/types/fairy`，全部国家、全部设备；查询口径额外精确筛选 `query == fairy type weakness`，不是包含匹配，也不是全站该词。
- 返回字段：`page, search_type, [query], impressions, clicks, ctr, position`。CTR 下表以 clicks ÷ impressions 计算百分比，避免连接器返回小数四位的舍入损失；排名直接使用返回值。
- **前窗两次请求均被服务套餐拦截**，原始错误核心：`No data returned: your trial includes the last 30 days of data history, and this request asks for older data.` 这是连接服务历史权限限制，不是 GSC 的 16 个月历史已不存在；未返回数据不等于零。
- 直读 GSC 的本地浏览器备用通道调用失败：`Unknown tool({"name":"browser.js"})`。未取得可用的 GSC 登录会话，未伪造前窗读数；此前日志的 10-14—11-10 共 28 天基线不替代本次 14 天前窗。

| 口径 | 窗口 | 曝光 | 点击 | CTR（计算） | GSC 平均排名 |
|---|---|---:|---:|---:|---:|
| Fairy 精确页面，全部国家/设备 | 10-28—11-10 | 未取得 | 未取得 | 未取得 | 未取得 |
| Fairy 精确页面，全部国家/设备 | 11-12—11-25 | 21,641 | 6 | 0.0277% | 8.5031 |
| 同页精确查询 `fairy type weakness`，全部国家/设备 | 10-28—11-10 | 未取得 | 未取得 | 未取得 | 未取得 |
| 同页精确查询 `fairy type weakness`，全部国家/设备 | 11-12—11-25 | 2,487 | 1 | 0.0402% | 8.9079 |

连接器后窗原始聚合行（ctr 为比例）：页面 `{"impressions":21641,"clicks":6,"ctr":0.0003,"position":8.5031}`；同页精确查询 `{"query":"fairy type weakness","impressions":2487,"clicks":1,"ctr":0.0004,"position":8.9079}`。两次状态均为 `done`，`total_rows=1`。

### Google US 设备补充（真实 GSC，仍不是 SERP 标题证据）

另读后窗的 `country + device` 维度，从返回的 `country=United States` 行提取；其他筛选与上表一致。前窗仍不可取得，因此下表不能证明美国设备排名“相近”或改善。

| 口径 | 美国设备 | 曝光 | 点击 | CTR | 平均排名 |
|---|---|---:|---:|---:|---:|
| Fairy 页面 | DESKTOP | 1,072 | 0 | 0% | 11.3386 |
| Fairy 页面 | MOBILE | 2,161 | 0 | 0% | 9.3850 |
| Fairy 页面 | TABLET | 19 | 0 | 0% | 9.0000 |
| 同页精确查询 `fairy type weakness` | DESKTOP | 66 | 0 | 0% | 11.1515 |
| 同页精确查询 `fairy type weakness` | MOBILE | 182 | 0 | 0% | 10.1099 |
| 同页精确查询 `fairy type weakness` | TABLET | 2 | 0 | 0% | 9.0000 |

### Google 实际展示核查与线上 metadata 的区别

- 2026-11-30 在云端桌面 Chrome 实际打开查询 `fairy type weakness`，指定 `gl=us&hl=en&pws=0`；[实际访问的 Google 查询 URL](https://www.google.com/search?q=fairy+type+weakness&gl=us&hl=en&pws=0&sei=ksoMa7qNEoiuptQP-cSjgAg)。仅指定美国地区参数，**没有独立验证美国出口 IP 或精确地点**，不视为完整固定地点的美国 SERP 审计。
- 当前已读取的第一页结果中未找到 TypeMatchup，故本站桌面实际展示标题与摘要均标 **无法验证**。未看到不等于未收录，也不能据此断言该词排名不存在。没有以 site: 限定查询冒充原查询展示。
- 本次工具未提供可验证的手机 UA/设备模拟控制，因此**美国手机实际展示标题：无法验证；实际摘要：无法验证**。GSC MOBILE 数字不能代替手机 SERP 抓取。
- 此次桌面观察中 AI Overview 已直接回答 Poison、Steel 和 2×，并出现其他网站结果。它只能说明当次 SERP 有直接答案；没有历史对照，不能据此断言低点击由 AI Overview 导致。
- [线上页面](https://www.typematchup.org/types/fairy)已直接用浏览器 DOM 读取：Title 与 H1 均为 `Pokemon Fairy Weakness: What Beats Fairy Types?`；meta description 为 `Fairy Pokémon are weak to Poison and Steel (2×), resist Fighting, Bug and Dark, and are immune to Dragon. Explore 18-type matchups, dual types and FAQs.`。**这是当前页面 metadata，不是 Google 所选标题或摘要**；不能称 Google 摘要未回答弱点。

### 重要归因干扰：后窗还包含 11 月 12 日第二次 Fairy 改版

- [PR #35](https://github.com/lincyang720/type-chart-calculator/pull/35) 的[合并提交 7555941](https://github.com/lincyang720/type-chart-calculator/commit/7555941926a5c038dbd5f07e675d4c106db2bb22)时间为 **2026-11-12 01:22:26 UTC / 09:22:26 UTC+08**。本次读取 commit diff，确认其为 Fairy 单独设置上述新 Title、Description、H1、首段、18 属性矩阵和 FAQ；它晚于 11-11 改版且落入后窗。
- [11-13 部署记录提交 d9b70ad](https://github.com/lincyang720/type-chart-calculator/commit/d9b70ad5ffdd2cbb46f2c3c5428515b48f85c438)记录该 Fairy 提交 Vercel production status success 于 11-13 获确认；该文档当时仍标线上人工核验待做。**这里只引用已有部署记录，不冒充本次重新读取 Vercel 的历史部署时间。**
- 因而即使补齐前窗，也只能先比较两窗整体变化，不能把后窗表现单独归因于 11-11，或当作只改标题的实验。GSC 日期按服务返回日界使用，不把本地提交时间等同于 GSC 数据日期。

### 决策与下一步

1. **保持线上页面和 SEO 标题现状。** 后窗点击和 CTR 很低，但缺少等长前窗，无法计算曝光/点击/CTR/排名差值；不宣称改版有效、无效或排名相近。
2. **暂不触发 Poison & Steel 标题测试。** 用户给定的三项条件中，目前仅确认后窗低点击；“前后排名相近”尚无数据，“Google 摘要没有直接回答弱点”尚未验证，且当前 meta description 已直接回答弱点。
3. **条件式候选，未实施：** 若补齐相同 14 天前窗并确认美国相同设备排名相近、点击仍低，而且原查询下实际展示摘要仍未直接回答 Poison / Steel，再建议只测试 SEO Title：`Fairy Type Weakness: Poison & Steel | Pokémon`。保持现有 H1、description、正文和工具不变，避免同时更改多个变量。
4. 如后续实施，需修改当前 Fairy 的专用 metadata 分支；不能只改 `lib/typePageCopy.json` 后误以为线上 Fairy Title 已改变。PR #35 已使 Fairy Title/H1 在路由中单独处理，11-12 日志里“共用 copy.title”的实现判断已不适用于当前 Fairy 分支。
5. 缺失证据明确为：**10-28—11-10 的同口径 GSC 页面与精确查询数据（含美国设备拆分），以及固定美国地区的手机/桌面本站实际标题和摘要。** 可由有完整历史权限的 GSC 访问或精确筛选导出补齐；不得从旧 28 天数据折半估算。

## 2026-12-01 · TypeMatchup TOP3 Growth · 美国搜索诊断

已核对既有实验、周报及改版提交。比较同一 www URL 前缀的美国 Web 搜索，前期 10-05 至 11-01，本期 11-02 至 11-29。曝光 393,205 → 406,071，点击 581 → 846（+265）。本期曝光前 100 中选定 20 个增长词，固定这组查询的点击 2 → 53，按 28 天平均排名 ≤3 计，两窗均为 0 个。域名资源未获授权，未合并裸域或其他子域。

**决策为仅提交 1 页待审提案。** 三个 coverage 查询在资源级获得 1,438 次曝光、32 次点击，实际首位页面支持招式组合进攻覆盖；本站主要提供六成员防守分析。建议评审在现有 `/type-coverage-calculator` 增加招式组合模式，保留核心词与原防守入口。Bug 和 Grass 继续观察，队伍弱点优先由 `/pokemon/team-calculator` 承接。Steel/Fairy 的 combo 路径已经 308 到 types 路径。仅登记诊断，不登记已运行实验。上线提交、生产验收、后窗和回退决定均待后续批准及实际发生后追加。

[完整诊断、验收及复盘口径](top3-growth-2026-12-01.md) · [逐词 SERP 及竞争页](serp-audit-2026-12-01.md) · [前 100 原始口径与差值](2026-12-01-us-top100.csv) · [逐词逐页设备明细](2026-12-01-us-query-page-device.csv) · [前后窗页面与设备](2026-12-01-us-page-device-comparison.csv)

**同日补核。** 已逐词记录 20 个候选词的美国地区参数桌面前三，共 60 个名次。最后核对的四词均有 AI Overview。本站在 Fighting 长尾、Normal 主词和 Psychic 短词上分别为当次第 4、4 和 5；Water 主词未见于前六条。Google 在 Fighting 长尾页显示无法确定位置，纽约参数只代表请求地点。四个词继续由既有属性页承接，首批待审提案仍为覆盖计算器 1 页。[逐词核验](serp-audit-2026-12-01.md)

### 2026-12-01 · 招式进攻覆盖已实现，待确认上线

用户批准为既有覆盖计算器增加进攻模式，并要求上线前单独确认。代码已提交到[草稿 PR #44](https://github.com/lincyang720/type-chart-calculator/pull/44)，[实现提交 c5cee20](https://github.com/lincyang720/type-chart-calculator/commit/c5cee206b5045bbbf516a3e895bd41f55b907639)，改动前版本为 c5aa022。页面默认展示六成员防守计算器，保留 SEO Title、H1、description 和分享链接。新增模式从 1–4 种招式中取对每种单属性对手的最高倍率。

依据为上述三条美国 Web 查询在 www 资源级的 1,438 次曝光、32 次点击、0 个查询均排进入前三，以及三个查询首位竞品的招式组合功能。桌面与窄屏 Chromium 共 4 项测试通过，验证 Normal 对 Ghost 为 0×、加 Dark 后为 2×、选项上限、输入保留及六成员防守分享还原。本地生产构建与仓库验证通过。Vercel 的 PR 预览检查返回 “Account is blocked.”。当前阶段为待发布审核。

发布确认后再记录紧邻上线的完整 28 天基线、合并提交、部署日期及生产验收。上线第 7 天检查功能与索引，第 28 天数据完整后按既定口径复盘三个固定词的前三数和点击净增，按设备拆分并参照队伍计算器查询。若确认倍率或防守分享异常，回退该功能提交。

### 2026-12-01 · 招式进攻覆盖已发布并完成生产验收

用户确认发布。[代码 PR #44](https://github.com/lincyang720/type-chart-calculator/pull/44) 于北京时间 22:03 合并，合并提交为 [78b2d72](https://github.com/lincyang720/type-chart-calculator/commit/78b2d72179c9875f731a4ea23eac5fa428674369)，[主分支验证通过](https://github.com/lincyang720/type-chart-calculator/actions/runs/46663054272)。22:04:54 Cloudflare Workers 已向 100% 流量发布版本 `bfd5a34a-96ca-44b4-9aa7-8d3d35722b03`。发布前 Worker 版本为 `3a6a1675-b64f-436f-93e3-99672aae2b71`。

[正式页面](https://www.typematchup.org/type-coverage-calculator) 返回 HTTP 200，canonical 指向原 URL。SEO Title、H1 和描述保留。发布初次访问时，两项浏览器检查未找到模式切换；重开浏览器访问同一正式 URL 后，桌面及手机宽度共 4 项测试全部通过。已核验最高倍率、18 种单属性分组、四种选择上限、两种模式输入保留、六成员防守计算结果及分享链接还原。

上线时从 Windsor/GSC 重新取数，关闭 fresh data，www 资源、美国、Web 的 11-30 尚未返回终版数据。最近可用的完整 28 天为 11-02 至 11-29。按资源级精确查询计，type coverage calculator 为 570 次曝光、19 次点击、均排 5.7053；pokemon type coverage calculator 为 582、10、6.8093；pokemon coverage calculator 为 286、3、8.2587。三词共 1,438 次曝光、32 次点击、0 个均排前三。已安排每周跟踪，12-08 首查功能与索引。首个完整后窗为 12-02 至 12-29，待 GSC 数据完整后按查询、页面、设备复盘。SEO 效果待观察。

### 2026-12-08 · EXP-20261201-01 首周复核

Google 网址检查确认覆盖计算器已编入索引，Google 选择的规范网址与站点声明一致。Googlebot 智能手机版最近一次抓取成功，控制台显示 12-01 22:14:03。线上 sitemap 列出该网址一次，页面声明 index, follow。[GSC 网址检查](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&id=G6XUoZuZDCSH3RZ9-0nzpw)

桌面和手机宽度的 4 项生产浏览器测试全部通过。测试覆盖招式进攻倍率、选择四项上限、切换模式保留输入和六成员防守分享还原。[回归用例](https://github.com/lincyang720/type-chart-calculator/blob/78b2d72179c9875f731a4ea23eac5fa428674369/tests/browser/move-coverage.spec.ts)

Windsor/GSC 取 www 资源、美国、Web，关闭 fresh data。12-02 至 12-06 连续五天有终版数据，12-07 尚未返回。取发布前同星期的 11-25 至 11-29 作五日参照（含美国感恩节），下表按资源级精确查询聚合。

| 查询 | 点击 前 → 后 | 曝光 前 → 后 | 均排 前 → 后 |
| --- | ---: | ---: | ---: |
| type coverage calculator | 0 → 7 | 136 → 123 | 6.05 → 5.33 |
| pokemon type coverage calculator | 1 → 6 | 118 → 172 | 6.90 → 6.00 |
| pokemon coverage calculator | 1 → 3 | 35 → 156 | 8.94 → 6.10 |
| pokemon team weakness calculator | 1 → 1 | 84 → 114 | 7.89 → 6.49 |
| pokemon team type calculator | 2 → 2 | 83 → 67 | 6.53 → 7.75 |

三个目标词五天内由 2 次点击增至 16 次（+14），曝光由 289 增至 451，查询均排进入前三的数量均为 0。两个队伍参照词合计仍为 3 次点击。覆盖页承接目标词全部 16 次点击，手机和桌面各 8 次，平板 0 次。两个队伍词的 3 次点击均落在队伍计算器。分页面曝光与资源级曝光的聚合方式不同。[逐词、逐页、逐设备明细](2026-12-08-coverage-page-device.csv)

继续观察。发布前 28 天基准为 32 次点击、0 个前三词。12-02 至 12-29 全窗终版数据齐备后再计算 28 天点击净增。此次等长五日比较包含节日和需求变化，无法单独归因于新增进攻模式。

### 2026-12-15 · 覆盖计算器第二周复核（EXP-20261201-01）

**页面均排仍为 6.5，未达到 ≤5。** 复用可核对的 6.5 记录口径：精确 www 覆盖页、Web、所有国家和设备、所有查询、滚动 28 天。11-15 至 12-12 的同日早先记录为 439 点击、约 1.35 万曝光、均排 6.5。原生 GSC 最新完整 28 天表止于 12-13，11-16 至 12-13 为 431 点击、13,528 曝光、均排 6.5（界面显示一位小数）。两窗重叠 27 天。同一后窗仅筛美国时，页面均排为 7.4。另一个有原始记录的全球窗口 11-14 至 12-11 为 433 / 13,320、均排 6.56，在 GSC 界面显示 6.6。这些是页面指标。[全球页面明细](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&start_date=20261116&end_date=20261213&breakdown=page&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION)

**美国目标查询。** Windsor 因账户配额暂停读取，改用已登录的 Google Search Console 原生效果报告。取 www URL 前缀、美国、Web、所有设备，读取精确查询行。为比较等长且星期构成相同的窗口，取 11-18 至 11-29 对 12-02 至 12-13，各 12 天。前窗含感恩节。原生 28 天报告最新日期为 12-13，本轮略去 12-14、12-15。

| 查询 | 点击 前 → 后 | 曝光 前 → 后 | 均排 前 → 后 |
| --- | ---: | ---: | ---: |
| type coverage calculator | 2 → 10 | 281 → 260 | 6.4 → 5.4 |
| pokemon type coverage calculator | 4 → 11 | 278 → 395 | 6.9 → 6.5 |
| pokemon coverage calculator | 2 → 7 | 88 → 309 | 9.1 → 6.8 |
| pokemon team weakness calculator（参照） | 3 → 1 | 175 → 214 | 7.7 → 6.9 |
| pokemon team type calculator（参照） | 9 → 4 | 201 → 145 | 6.6 → 9.0 |

三词点击 8 → 28（净增 20），曝光 647 → 964，均排前三词数 0 → 0。12-07 至 12-13 新增的完整一周贡献 12 次点击。原定上线前 28 天基线是 32 点击、0 个前三；12-02 至 12-29 后窗仍待完整。两个参照词从 12 次点击降到 5 次，本期 5 次均由 /pokemon/team-calculator 承接。[美国查询明细](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&start_date=20261202&end_date=20261213&country=usa&query=*calculator&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION)

每行按精确查询切换网页和设备维度。下表每格依次为点击 / 曝光 / 均排，设备维度为资源级。三个目标词的 28 次点击全部落在覆盖页，其中桌面 16 次、手机 12 次。首词另有博客 2 次曝光、单招式工具 1 次曝光，第二词另有特性属性表 2 次曝光，均为 0 点击。资源和网页曝光分别聚合。

| 查询 | 主落地页（指标） | 桌面 | 手机 | 平板 |
| --- | --- | --- | --- | --- |
| type coverage calculator | 覆盖页 10 / 259 / 5.3 | 5 / 138 / 6.0 | 5 / 116 / 4.9 | 0 / 6 / 3.0 |
| pokemon type coverage calculator | 覆盖页 11 / 393 / 6.5 | 8 / 256 / 6.7 | 3 / 135 / 6.1 | 0 / 4 / 5.8 |
| pokemon coverage calculator | 覆盖页 7 / 309 / 6.8 | 3 / 172 / 7.0 | 4 / 135 / 6.5 | 0 / 2 / 6.0 |
| pokemon team weakness calculator | 队伍页 1 / 213 / 6.9 | 1 / 107 / 7.0 | 0 / 103 / 6.8 | 0 / 4 / 6.2 |
| pokemon team type calculator | 队伍页 4 / 129 / 7.8 | 2 / 102 / 9.5 | 2 / 43 / 7.9 | 未返回 |

**技术与决策。** 12-15 查阅 GSC 网址检查报告，显示已收录，Google 选择所检查的网址为规范网址。报告所列手机 Googlebot 最近成功抓取时间为 12-01 22:14:03。按当前主分支的用例验收正式域名，桌面和手机宽度共 6 项通过，涵盖最高倍率与四项上限、模式切换、六成员防守分享还原和招式推荐。12-14 的进攻默认入口及推荐功能更新晚于数据截止日，12-15 的队伍页标题变更也影响后续参照解释。继续观察，现有数据无法隔离功能、搜索需求或本月外链的独立贡献。[索引报告](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&id=G6XUoZuZDCSH3RZ9-0nzpw)

### 2026-12-22 · 覆盖计算器第三周复核（EXP-20261201-01）

**最近一周三词点击从 12 降至 3，曝光从 513 降至 502。** 12-14 至 12-20 的 3 次点击全部来自 pokemon type coverage calculator。另两词共 310 次曝光、0 次点击。其中 pokemon coverage calculator 的均排由 7.4 改善到 6.4，点击仍从 4 降至 0。同期两个队伍参照词合计点击从 2 增至 5。

Windsor 的搜索表现读取受账户配额限制。以下直接取自 Google Search Console 的 https://www.typematchup.org/ URL 前缀资源，固定美国、网页搜索、全部设备。标准 28 天报告的日期表止于 12-20，本轮截至该日，未纳入 12-21 和 12-22。按包含 calculator 的查询表读取各精确行，均排为界面显示的一位小数。表格每格依次为点击 / 曝光 / 平均排名。

| 查询 | [11-11 至 11-29](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261111&end_date=20261129&query=*calculator) | [12-02 至 12-20](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261202&end_date=20261220&query=*calculator) | [12-07 至 12-13](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261207&end_date=20261213&query=*calculator) | [12-14 至 12-20](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261214&end_date=20261220&query=*calculator) |
| --- | --- | --- | --- | --- |
| type coverage calculator | 5 / 409 / 6.5 | 10 / 390 / 5.8 | 3 / 137 / 5.5 | 0 / 130 / 6.6 |
| pokemon type coverage calculator | 7 / 416 / 7.2 | 14 / 587 / 6.6 | 5 / 223 / 6.8 | 3 / 192 / 7.0 |
| pokemon coverage calculator | 2 / 123 / 9.1 | 7 / 489 / 6.6 | 4 / 153 / 7.4 | 0 / 180 / 6.4 |
| pokemon team weakness calculator（参照） | 6 / 271 / 7.7 | 5 / 298 / 6.7 | 0 / 100 / 7.3 | 4 / 84 / 6.4 |
| pokemon team type calculator（参照） | 11 / 297 / 6.9 | 5 / 220 / 8.5 | 2 / 78 / 10.1 | 1 / 75 / 7.6 |

**累计 19 天。** 两个等长窗口的星期构成一致，前窗含美国感恩节。目标三词点击 14 → 31（净增 17），曝光 948 → 1,466，均排 ≤3 的词数 0 → 0。队伍参照词点击 17 → 10。原定 11-02 至 11-29 的 28 天基线为 32 次点击、1,438 次曝光、0 个前三词。12-02 至 12-29 仍缺 9 天，待全窗终版数据齐备后再计算 28 天净增。

**12-02 至 12-20 的承接页与设备。** 在每个精确查询下分别读取网页和设备。覆盖页为 `/type-coverage-calculator`，队伍页为 `/pokemon/team-calculator`。三词 31 次点击均由覆盖页承接（桌面 18、移动 13）。两参照词 10 次点击均由队伍页承接。参照词在覆盖页分别有 2 次和 1 次曝光，均无点击。设备按资源聚合，网页曝光与资源曝光单独统计。

| 查询 | 主承接页 | 桌面 | 移动 | 平板 |
| --- | --- | --- | --- | --- |
| type coverage calculator | 覆盖页 10 / 389 / 5.8 | 5 / 223 / 6.3 | 5 / 161 / 5.2 | 0 / 6 / 3.0 |
| pokemon type coverage calculator | 覆盖页 14 / 585 / 6.6 | 10 / 382 / 7.0 | 4 / 201 / 6.0 | 0 / 4 / 5.8 |
| pokemon coverage calculator | 覆盖页 7 / 489 / 6.6 | 3 / 258 / 7.2 | 4 / 229 / 5.9 | 0 / 2 / 6.0 |
| pokemon team weakness calculator | 队伍页 5 / 297 / 6.7 | 3 / 159 / 6.8 | 2 / 134 / 6.6 | 0 / 5 / 6.2 |
| pokemon team type calculator | 队伍页 5 / 196 / 7.8 | 2 / 144 / 8.8 | 3 / 76 / 7.9 | 未返回 |

**线上核验。** [网址检查](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&id=zv3EOZ5aCBdMtiR44TAmjQ) 显示已提交并收录，最近成功抓取为 12-21 08:16:24 UTC，robots 允许，Google 与站点均选定 www 覆盖页为规范网址。无头浏览器遇到 Cloudflare 验证页，14 项自动化用例未完成有效验收。普通 Chrome 直接访问正式站，确认 Normal 对 Ghost 为 0×，加入 Dark 后为 2×，推荐 Fighting 新增 5 个克制目标。选满四项后第五项禁用，18 个单属性分为 9 个克制、9 个普通。切换模式保留四招和六成员队伍。Ice + Electric 示例切换 Ground、Grass 可独立更新结果。本轮未复验移动端及分享链接还原。

**继续观察。** 12-14 的入口和防守摘要、12-16 的小屏布局及 12-18 的招式示例均处于后窗内，队伍页也有同期变更。短期点击数小，无法拆分各项更新、需求波动或外链的影响。12-29 复查两个零点击词的设备表现和全窗数据完整性。本轮只更新运营记录。

### 2026-12-29 · 覆盖计算器第四周复核（EXP-20261201-01）

**美国三词周点击从 3 回升至 16，曝光从 502 增至 533。** 12-21 至 12-27，前一周零点击的 type coverage calculator 和 pokemon coverage calculator 分别获得 6 次和 3 次点击。同期两个队伍参照词的点击从 5 降至 2。

**上线后 26 天获得 47 次点击，比上线前等长窗口多 17 次，均排前三仍为 0/3。** 三词合计曝光 1,409 → 1,999。pokemon type coverage calculator 贡献 11 次净增，pokemon coverage calculator 贡献 7 次，type coverage calculator 减少 1 次。参照词合计点击 17 → 12。

Windsor 的效果数据读取受配额限制。直接查看 GSC 原生 https://www.typematchup.org/ 资源，固定美国、Web、全部设备，取表中精确查询行。标准 28 天日表为 11-30 至 12-27，最后一周七天均有数据。本次比较星期构成相同的两个 26 天窗口，分别包含感恩节和圣诞节。下表各格为点击 / 曝光 / 平均排名，排名按界面显示保留一位小数。

| 查询 | [11-04 至 11-29](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261104&end_date=20261129&query=*calculator) | [12-02 至 12-27](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261202&end_date=20261227&query=*calculator) | [12-21 至 12-27](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&country=usa&metrics=CLICKS%2CIMPRESSIONS%2CPOSITION&start_date=20261221&end_date=20261227&query=*calculator) |
| --- | --- | --- | --- |
| type coverage calculator | 17 / 561 / 5.7 | 16 / 529 / 5.9 | 6 / 139 / 6.1 |
| pokemon type coverage calculator | 10 / 572 / 6.8 | 21 / 789 / 6.5 | 7 / 202 / 6.0 |
| pokemon coverage calculator | 3 / 276 / 8.3 | 10 / 681 / 6.5 | 3 / 192 / 6.1 |
| pokemon team weakness calculator（参照） | 6 / 372 / 7.6 | 5 / 400 / 6.4 | 0 / 102 / 5.5 |
| pokemon team type calculator（参照） | 11 / 378 / 7.0 | 7 / 316 / 8.3 | 2 / 96 / 7.9 |

**12-02 至 12-27 的承接页和设备。** 各精确查询分别切换网页及设备维度。三词的 47 次点击均由 `/type-coverage-calculator` 承接，桌面 27 次、移动 20 次。两参照词的 12 次点击均由 `/pokemon/team-calculator` 承接，在覆盖页分别有 5 和 1 次曝光、均无点击。设备按资源汇总，页面曝光独立聚合。

| 查询 | 主承接页 | 桌面 | 移动 | 平板 |
| --- | --- | --- | --- | --- |
| type coverage calculator | 覆盖页 16 / 528 / 5.8 | 9 / 301 / 6.3 | 7 / 218 / 5.4 | 0 / 10 / 4.2 |
| pokemon type coverage calculator | 覆盖页 21 / 787 / 6.5 | 14 / 494 / 6.9 | 7 / 291 / 5.8 | 0 / 4 / 5.8 |
| pokemon coverage calculator | 覆盖页 10 / 681 / 6.5 | 4 / 346 / 7.1 | 6 / 332 / 5.9 | 0 / 3 / 5.3 |
| pokemon team weakness calculator | 队伍页 5 / 399 / 6.4 | 3 / 209 / 6.5 | 2 / 186 / 6.4 | 0 / 5 / 6.2 |
| pokemon team type calculator | 队伍页 7 / 292 / 7.9 | 4 / 191 / 8.7 | 3 / 125 / 7.9 | 未返回 |

单看 12-21 至 12-27，三词的桌面 / 移动点击按上表顺序为 4 / 2、4 / 3、1 / 2。两个上周零点击的词在桌面和移动端都有恢复。

**线上核验。** [GSC 网址检查](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&id=Ka9KbuzCVUJp1e1qmt_YNg) 显示已提交并收录，最近抓取成功于 12-28 21:27:33 UTC，允许抓取，Google 和站点声明的规范网址一致。正式站 Chrome 中 Normal 对 Ghost 为 0×，加入 Dark 后为 2×。选满四招后第五项禁用，18 个单属性分为 9 个克制和 9 个普通。切换模式后进攻选择和示例队伍防守表均保留。另以 390 × 844 视口重新加载，手选 Normal、Dark 后屏内可见 2/18 的摘要，往返切换后防守表一致。手机宽度复核使用桌面 Chrome 模拟。

**等待全窗定稿。** 原定 11-02 至 11-29 基线为 32 次点击、1,438 次曝光、0 个均排前三词。12-02 至 12-29 尚缺 12-28 和 12-29，完整 28 天净增待 2027-01-05 周检时核对终版。节日需求波动、12-14 至 12-18 的入口、布局及内容调整均影响比较，现有观察无法单独归因于进攻模式或外链。此次仅更新运营记录。
