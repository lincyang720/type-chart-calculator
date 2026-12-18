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

## 2026-12-14 · EXP-20261214-01 · Dark 搜索标题测试

- 基线取自 12 月 14 日导出的 www 资源 GSC 网页报告，2026-11-14 至 2026-12-11，全地区与设备。页面数据与站点查询分开记录在本地。以 [Bug](https://www.typematchup.org/types/bug) 作为趋势参考。期间包含 [PR #45](https://github.com/lincyang720/type-chart-calculator/pull/45) 的标题调整，无法隔离上次实验的效果。
- 只把 Dark 的文档标题改为 Dark Type Weakness Calculator – Counters & 4× Matchups，凸显副属性计算和克制查询。保留原 H1、分享标题、描述、首段、canonical 与正文。上线后核实抓取与实际展示标题，按相同查询、国家、设备和相近排名比较完整 28 天，观察点击和 CTR。排名或点击持续下降时复核并可恢复原文档标题。Google 可重写标题。
- 工具独立改动只增强已有功能。在队伍弱点中推荐补位属性并列出代价，在进攻模式提示下一个招式属性。保留原文档标题及 URL。记录本次发布对 12 月 1 日进攻模式观察窗的干扰，不将后续变化全部归因于前次更新。

### 发布核验 · 2026-12-14

[PR #50](https://github.com/lincyang720/type-chart-calculator/pull/50) 已合并到 [50f41bc](https://github.com/lincyang720/type-chart-calculator/commit/50f41bcb2ebb2381c5e0060ec0d9587478b8ce6f)。[站点验证](https://github.com/lincyang720/type-chart-calculator/actions/runs/49205915542)和本地 10 项浏览器检查通过。Cloudflare Workers 版本 0835801d 已承接全部流量。线上已核验 Dark 与 Bug 标题、两个计算器、双属性表、canonical、广告脚本和 ads.txt。SEO 效果待观察。

后续制作预览版本时先运行 OpenNext Cloudflare build 和 upload，让 OpenNext 填充静态页面缓存。直接用 Wrangler 上传未填充缓存的构建会导致预生成属性页返回 404。部署前检查预览中的属性页及工具页。

## 2026-12-14 · EXP-20261214-02 and 03 · Player intent

Baseline from the www Search Console property, web, all countries and devices, Nov 14–Dec 11. Page totals in clicks / impressions and average position. Separate exact page plus query checks on US mobile, Nov 15–Dec 12. These windows precede the redesign.

* 02. /types/water-ground had 23 / 12,024 at 6.71. US mobile on this page had 0 / 252 at 9.5 for “water ground pokemon” and 0 / 185 at 3.0 for “water ground weakness”. Serve the roster as well as the weakness, check ability exceptions, and offer a two-type team preset. Preserve the URL and the immediate 4× answer. Add a type filter and guide path to /dual-type-chart (269 / 17,811 at 6.42). Watch combined clicks and position by intent. Use /types/steel-fairy and /types/water-electric for directional context only.
* 03. /type-coverage-calculator had 433 / 13,320 at 6.56 and /pokemon/team-calculator had 420 / 7,716 at 6.72. US mobile “type coverage calculator” on the former had 6 / 265 at 5.7. Check dual-type gaps in addition to the current single-type results. Preserve the entry mode, ranking titles and shared team format. Keep example teammates out of explicit single-pair imports. Watch coverage and team queries separately, alongside /team-builder as a directional reference. This changes the context for the earlier move feature.
* Owner: TypeMatchup maintainer. Use the linked pull request and Cloudflare release record for deployment time and rollback. Revert the release if calculations, mobile layout or shared URLs break. Review after recrawl using 28 complete days, same query, device, country and similar position. Reconsider if list clicks fail to grow while weakness or team clicks decline repeatedly. Shared visual changes and ad tests confound attribution. No change to Dark, Bug, ad settings, tracking, indexing rules or canonical URLs.

### 2026-12-14 · Production verification and EXP-20261214-04

[PR #53](https://github.com/lincyang720/type-chart-calculator/pull/53) merged as 45e3344. Cloudflare release 0db01acb-8d57-49f5-9262-6097cc6e8ad8 received all traffic at 13:12 Asia/Shanghai. Ten live routes and preset variants passed the mobile checks, including Dark and Bug. The prior deployment was 8602399c-19cb-4dc3-8344-11da3f86d999. The standalone team tool now starts with only the explicitly provided type. The existing coverage demo and hash-based team shares keep their prior behavior.

For /pokemon/type-chart, the Nov 14–Dec 11 www Web all-device, all-country page baseline was 23 clicks / 3,955 impressions at 17.88. Site query “pokemon type chart” separately had 0 / 359 at 21.64. A 390px viewport placed the table at 1,198px without ads and Chromium printed three landscape pages with clipped columns. Bring the chart and a move/defender check to the top, remove redundant synonyms, and print a single complete sheet. Keep title, canonical, existing mechanics and ad settings. Monitor ranking and clicks for chart queries after recrawl over 28 complete days. Check /pokemon/nature-chart as directional context, and check layout against the same 390px viewport. A new chart and the global redesign overlap. Revert on incorrect multipliers, broken print or sustained loss of search clicks at comparable positions. Owner: TypeMatchup maintainer. Use the release PR and Cloudflare history for rollback.

### EXP-20261214-05 · Tool use and layout stability

Owner: site maintenance. Prior query and page baselines follow EXP-20261214-02 through 04. No prior interaction counts. Measure valid interactive results separately from default reports and distinguish visibility from further edits. Compare by landing path and device for full weeks, within consented GA traffic only. Exclude team text, input values, identifiers and URL parameters from custom events. No tag, CMP, ad, search metadata or allocation change. Do not infer satisfaction, ad revenue or SEO effects from events alone.

Reproduced delayed font swaps with third parties blocked (390px Bug 0.0892 CLS, Water/Ground 0.0218). Compare the same paths at 360, 390 and 1280 after preloading local Latin fonts with optional display. Check correct results after unknown team names and manual edits. Watch for missing events, duplicates, layout or font regressions. Roll back via previous Cloudflare version or a revert PR. Release evidence tracked in the PR and local maintenance log.

The two team tools now share a local roster snapshot and support alternate forms. The builder also accepts explicitly confirmed Showdown text imports. Keep the curated replacement pool, existing share formats and separate editorial species routes. Record builder_import and builder_visible separately. Inspect mobile layout, click-through from the calculator and organic builder searches in the next full review. No historical import baseline. The new builder description and expanded roster ship together, so their individual effects cannot be isolated.

### EXP-20261214-06 · Which teammate should fill my last slot?

Owner: site maintenance. Global www Web, 2026-11-14 to 12-11, /team-builder had 55 clicks from 1,284 impressions (4.28%, position 9.1). Exact site query "pokemon team builder type coverage" had 3 from 130 (7.83). No measured volume for a last-slot phrase. Players discuss [the last member](https://www.reddit.com/r/PokemonChampions/comments/1tlr6xe/need_help_finding_last_team_member/) and [typing gaps](https://pokemondb.net/pokebase/437135/how-should-i-approach-a-type-based-hole-in-any-team). DexTeam offers auto-fill. Our named builder previously withheld recommendations until six.

Offer specific candidates for incomplete teams with defensive trade-offs and manual comparison. Keep full-team swaps separate. No new landing page or ad settings. Check search mix by device and country after recrawl, consented builder_add_partner and builder_compare, and mobile layout. Compare equivalent 28-day windows. Import and roster changes earlier today overlap. Avoid attributing effects to any single change. Previous CF version or revert PR for rollback. Production release records are maintained separately.

### EXP-20261214-07 · What can my imported team actually hit?

Owner: site maintenance. Global www Web, Nov 14–Dec 11, /team-builder recorded 55 clicks, 1,284 impressions, CTR 4.28% and position 9.1. The site query pokemon team builder type coverage had 3 clicks on 130 impressions. Participants in [this coverage discussion](https://www.reddit.com/r/stunfisk/comments/1ov8r0i/i_built_a_pok%C3%A9mon_teambuilder_tool_focused_on/) describe confusion between team and move typing.

Show a separate offensive report on the named builder, identify overlapping attacks and let players preview reversible changes supported by direct Gen 9 learnset entries. Update visible instructions and the discovery description. Keep ads, the independent four-type calculator, defensive results, canonical and title unchanged. Review builder events and organic queries by country and device for comparable complete windows after recrawl. Check mobile interaction, invalid move exclusions and task completion. The roster and next-partner changes overlap. Revert via the previous Cloudflare version or a revert PR. Release details in the maintenance record.

The owner selected the moonlit adventure treatment. Preserve the illustrated six slots, reduced-motion support and initial tool position. Improve the selected-type cue on / and /calculator and link both to the move report. Shared banner decoration also appears on other calculator routes. Do not treat those routes as unaffected visual controls. Evaluate tool engagement separately from search CTR, ad CTR and page RPM. The design and move feature ship together, so changes in revenue cannot be attributed to the theme alone.

## EXP-20261214-08 · Start a team without typing

The owner found six empty search fields and the two-stage sample confusing. Use six illustrated first picks and an optional browser. Show the first weakness immediately and offer reversible completion from the curated shortlist. Preserve named search, Showdown import, move analysis, title, canonical, ad and consent settings. Use the same Nov 14–Dec 11 global Web baseline as EXP-20261214-07. Compare mobile and desktop starts and completion trials after real first picks, keeping demo starts separate. Watch for undo, lower real imports or fewer viewed results. Recent design and coverage releases overlap. Site maintenance owns follow-up and may roll back via the preceding Cloudflare version.

## EXP-20261214-09 · Picture picker and random teams

The owner approved simpler visual picking and random generation. Use original pixel icons and an optional local Chinese species-name lookup. Keep the existing canonical, title, defenses, sample flow, ads and consent checks. Randomize open slots only. Keep manually chosen or imported members, allow users to keep random picks and reverse a shuffle. Show how each proposed type fits. Check mobile and desktop starts, rerolls, reversals and detailed report views separately. Prior changes overlap. The Nov 14–Dec 11 www Web baseline of 55 clicks / 1,284 impressions is page-level only. The random generator query is a hypothesis with no assumed search volume. Site maintenance owns follow-up and rollback to the prior Cloudflare version.

## Bing heading and title repair · 2026-12-14

Bing listed 21 recommendations across 12 distinct URLs. Both missing-field rows point to the obsolete SVG image. Retire it with a 301 to the live PNG and preserve its source outside public assets. The live sitemap scan found 22 articles with two H1s, including titles missing from the Bing sample. Keep the visible article header and drop redundant Markdown titles. Use short independent search titles when needed. Treat the standalone assistant heading as H1 and retain H2 on the homepage. Retain article publication dates and record separate SEO modification timestamps. Validate final HTML at build time. No change to ad positions or analytics. Confirm in a subsequent Bing crawl.

## Team library and random filters · 2026-12-14

Keep the existing team builder URL and first-pick cards. Add an optional debut generation and type filter to new random draws, with an explicit shortage message. Preserve existing moves and choices. Allow ten manually saved browser snapshots and explicit sharing of a normalized lineup. Document storage and sharing in the privacy page. No raw exports in snapshots or custom events. Monitor repeated use, saves, restores and link creation separately. The latest changes overlap, and their individual effect on ads cannot be inferred from a single comparison. Rollback is via the preceding Cloudflare version.

### EXP-20261214-10 · TypeMatchup Picks
The favorites guide received 88 clicks on 2,674 impressions in [GSC web](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F) for Nov 15–Dec 12 worldwide across all devices. Test whether an invitation after the table can prompt visitors to make a card that another visitor compares. Add /picks with a small curated roster and a companion entry after the redemption steps on the independent Crocs guide. Keep article metadata, existing tools, ad placements, consent, redemption controls and domains stable. Compare complete weeks by device and country. Track friend arrivals and comparisons apart from copies, check guide clicks and page RPM, and monitor branded queries. No equivalent untreated page or causal claim. Maintainer records PR, rollout and receipts in the release log. Remove companion links first if retiring the route, then revert the feature PR.

### EXP-20261214-11 · Coverage entry · 2026-12-14

The coverage page received 433 clicks on 13,320 impressions (3.25%, position 6.56) in worldwide web GSC from Nov 14 through Dec 11. The existing default presents three example defenders to visitors trying to choose moves. Show attacking types immediately, preserve explicit team links and let users request a labeled team example. Keep both panels mounted. Keep the main heading, search metadata, standalone team calculator, ad placement and consent configuration stable. Compare visible reports per eligible organic visit and the number of sessions with a valid edit in each mode, excluding sample interactions. Watch for loss of defensive checks and check mobile RPM. The standalone team tool is a directional comparison only. Log the PR and deployment in the maintenance record. Revert the release if preset links break.

### EXP-20261214-12 · Defensive summary · 2026-12-14

[Worldwide mobile web GSC](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F) Nov 15–Dec 12, /type-coverage-calculator, 187 clicks on 3,834 impressions at 5.6. Queries include pokemon team type coverage and pokemon type coverage calculator. In a 390×844 test, the number weak to Ground was below the first report screen. Show the highest unguarded count in the editor and keep it in view on phones. Keep entry choices, standalone team tool, titles, ads and consent stable. Record the summary separately from the report introduction. There is no prior same-event baseline. Compare complete weeks within mobile Google organic, excluding examples, and check refinements, report visits, focus and mobile RPM. This overlaps experiment 11. Use the standalone calculator for trend context only. Maintainer logs PR, production time and receipts in the release record. Revert to f122bbf7-ce6a-472c-a504-6a82886f85fc if editing or links regress.

### EXP-20261214-13 · One Roll and Picks · 2026-12-14

[Worldwide GSC Web](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F) Nov 14–Dec 11, /team-builder had 55 clicks on 1,284 impressions at 9.1. No equivalent baseline for friend actions on /picks. Player challenges on [Reddit](https://www.reddit.com/r/pokemon/comments/xxsq9s/) inspired a test of sharing a single favorite after a draw. On four phone widths, the ordinary team copy button was below the fold or clipped and a recipient had to clear the shared team to draw. Offer a separate roll, bring copy closer to the result and give Picks a ready-to-send invitation or reply. Preserve legacy fragments, fixed members, moves, titles, ads and consent. Compare complete weeks by source and device, excluding tests and examples. Watch report use, broken links, repeat sharing actions and mobile RPM. No assumed virality or causal SEO effect. Owner logs PR and rollout in release notes. Roll back to 7f8d73b5-af58-4697-93fb-ab48d9b906e7 if sharing or editing breaks.

## 2026-12-15 · roll-next-1215 · local preview

Owner request for post-result guidance. No SEO query or GSC baseline applies. GA4 12/14–15 showed ordinary team usage, no confirmed roll replies. After a deliberate pick, suggest inviting a regular opponent, or returning a pick to the challenger. Preserve ordinary squad links, sharing permissions, consent, titles, ads, Picks and the existing observation window. Compare same-device and source cohorts after release, looking for real recipient draws and replies, and watch for reduced pick completion. Copies alone cannot identify new friends. Approved for production after verification. No randomized split. Revert this scoped change to restore the previous prompt.

## 2026-12-15 · EXP-20261215-01 · Team Calculator 搜索标题

[Google Search Console 网页搜索对比](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&page=%21https%3A%2F%2Fwww.typematchup.org%2Fpokemon%2Fteam-calculator&start_date=20261205&end_date=20261211&compare_start_date=20261128&compare_end_date=20261204&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION)取 www 资源、所有国家和设备。两列依次为点击、展示、CTR、平均排名。查询行均限于[组队计算器](https://www.typematchup.org/pokemon/team-calculator)。

| 范围 | 11/28–12/04 | 12/05–12/11 |
|---|---|---|
| 页面合计 | 124 / 2230 / 5.6% / 6.6 | 60 / 1800 / 3.3% / 7.2 |
| pokemon team weakness calculator | 19 / 268 / 7.1% / 5.5 | 5 / 186 / 2.7% / 6.0 |
| pokemon team type calculator | 12 / 207 / 5.8% / 5.9 | 5 / 132 / 3.8% / 7.2 |

只将文档标题从「Pokemon Team Calculator - Check Team Weaknesses」改为「Pokemon Team Weakness Calculator – Check All 6 Pokémon」。假设提前点明弱点检查和六个位置能帮助搜索者识别用途。保留 H1、正文、描述、分享标题、canonical、广告、工具逻辑与其他页面。展示量和排名同时下降，且 12/14 有工具更新，不能单独归因。

Google 重抓后按相同查询、国家、设备和相近排名比较完整周的点击和 CTR。12/24 初查，积累 2–4 周再判断。关注 team type 查询损失，用未改标题的 /type-coverage-calculator 辅助观察趋势。若主要查询持续受损，复核实际搜索标题并用 PR 恢复旧标题。负责人为 TypeMatchup 维护者，PR、正式版本、发布时间及收录回执记入维护记录。效果待观察。

## 2026-12-15 · EXP-20261215-02 · 双属性表搜索标题分时对照

[双属性表](https://www.typematchup.org/dual-type-chart)使用同一规范网址。假设在标题中明确 4× 弱点筛选功能，可以帮助查询双属性表的玩家识别用途。只改文档标题，保留描述、分享卡片、H1、结构化数据、表格、广告和统计。所有访客与爬虫在同一阶段收到相同版本，无随机分流。

- A 版「Dual Type Chart — All 153 Pokémon Combinations」取 2026-11-15 至 12-12。
- B 版「Pokémon Dual Type Chart – 153 Combos & 4× Weaknesses」预留抓取间隔后，取 2026-12-20 至 2027-01-16。每次比较 A 末尾与 B 开始后相同数量的完整周，均为周日至周六。
- [Google Search Console 基线](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fwww.typematchup.org%2F&page=%21https%3A%2F%2Fwww.typematchup.org%2Fdual-type-chart&start_date=20261115&end_date=20261212&breakdown=query&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION)取 www 资源网页搜索、全部国家和设备。整页 260 次点击、约 1.77 万展示、CTR 1.5%、均排 6.4。两条固定查询分别为 dual type chart 27/1193、2.3%、均排 3.0 和 pokemon dual type chart 36/957、3.8%、均排 2.7。合计 63/2150，CTR 2.93%。弱点长尾 pokemon dual type weakness chart 8/60，仅辅助观察。
- 主指标为两条固定查询合计点击除以合计展示，同时查看每个词与整页的点击、排名、设备差异。/type-effectiveness-calculator 的标题稳定，用于参考同期趋势。页内功能在 12/14 更新，12/15 曾有缓存故障。假期、查询结构、Google 重写标题、重抓时间及排名都可能影响 CTR。
- 周报只用 GSC 终版数据。首周看趋势，满 28 天复核。检查 Google 抓取副本，若 B 未被抓取、排名差异明显或样本不足，保留待观察。仅在相近排名下两词点击和 CTR 持续改善且整页未受损时考虑保留，持续恶化则复核并通过 PR 恢复 A。维护者记录 PR 及发布时间，不自动切换或宣布胜者。

## 2026-12-16 · EXP-20261216-01 · 三个单属性页的搜索点击率

站长提供 2026-11-18 至 12-15 的 GSC 页面基线。按点击、展示、CTR、均排记录，Dark 为 21 / 88,526 / 0.02% / 6.8，Bug 为 18 / 65,124 / 0.03% / 6.9，Fighting 为 13 / 52,559 / 0.02% / 8.2。查询意图分别是 dark type weakness、bug type weakness、fighting type weakness。只改三页文档标题、搜索摘要和 H1，检验直接列出克制属性时的点击表现。保留社交分享文案、正文、链接及索引设置。此次结束 EXP-20261214-01 的 Dark 单标题观察，Bug 同时退出旧对照组。

12 月 30 日由站长及 Codex 复盘 www 的 GSC 网页搜索，默认全球、全部设备，记录实际筛选。按基线期单属性页展示量选除实验页外的前七页作固定对照。以 12 月 16–29 日为 14 天窗口，标记上线当日、重新抓取和数据延迟。以点击合计除以展示合计计算组别 CTR，并检查排名、点击和对照组同期变化。数据缺失时不判胜负。若相近排名下点击率和点击持续下降，通过 PR 回退本次改动并重新验证。

## 2026-12-17 · EXP-20261217-TOOLS · Three tool pages

Ad-supported product validation. Google Search Console www Web all countries and devices 2026-11-18 through 12-15. Homepage 62 clicks / 8741 impressions (0.71%, position 9.9), /calculator 35 / 2433 (1.44%, 8.7), /team-builder 53 / 1327 (3.99%, 9.6). Ship the three tool experiences from the isolated preview only. Test whether specific defensive options and visible Showdown import improve qualified clicks and mobile result visibility. These changes overlap prior team experiments. Record the change date and do not claim an isolated title effect.
Owner and Codex. Track the PR and deployment in the release log. Compare complete 14-day periods after recrawl by device, queries and rank, with unchanged coverage and team calculators as trend references. Check RPM separately. Revert via PR if results or comparable clicks fall persistently. Preserve ad settings and the Dec 30 single-type experiment.

## EXP-20261218-MOVES · December 18

Owner requested the combined copy and worked example on /type-coverage-calculator. Worldwide Web GSC for Dec 3–9 vs Dec 10–16 showed 143/4059 clicks/impressions at 6.4 vs 61/3110 at 6.3. Exact type coverage calculator fell from 17/395 at 4.1 to 1/345 at 4.8. Compare pokemon type coverage calculator (11/337 at 5.9) and pokemon coverage calculator (15/414 at 5.4) separately. Desktop snippets sampled Dec 18 emphasized team defense. Explain both intents and show how Ground and Grass solve different problems. Preserve titles, ads and real tool state. The example must never fire tool engagement events. Compare country and device cohorts after recrawl over 14 full days, watching CTR at similar rank and mobile result visibility. This is a bundled change. Check any decline in real move results before keeping it. Revert this PR if the tool regresses. Maintainer records PR, release and receipts in the workspace log.
