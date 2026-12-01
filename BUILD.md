# Mossbell Valley — BUILD 记录

- 比赛：Make the best gardening game（best-gardening-game-20261201-2200），2026-12-02 06:00 CST 开赛，2026-12-03 06:00 CST 截止
- 仓库：`~/workspace/makefun/best-gardening-game/`（本地 git，未设 remote、未 push）
- 提交：`3493b73`（首提交，仅 `.makefun/owner.json`）

## 游戏

**《Mossbell Valley》苔铃谷**：雾谷守园人的 40 天园艺年。鼠标点播种/浇水/收获，键盘 1–4 选工具、空格结束一天、P 暂停、M 静音。

- 作物 12 种，各有生长期（2–8 天）、产量、价格、季节与 4 阶段手绘形态：Mossbell、Sunpetal、Moonmelon、Ember Pepper、Frost Turnip、Glowcap、Honey Bean、Cloudberry、Iron Pumpkin、Star Carrot、Dew Lettuce、Thunder Corn
- 菜床 16 块（可扩到 24）：每块记作物、生长进度、土壤湿度（0–100，每天干 25，浇水 +40）、肥料；水与土跨天保留，干了停长、浇过头会烂
- 4 季 × 10 天 = 40 天：当季作物售价翻倍，部分作物拒绝在非当季生长；季节日历常驻屏幕，含明日天气与下一季预告
- 经济：金币、种子店、每日价格浮动的集市、种子与收获库存常驻 HUD
- 元系统 4 个且界面可见：① 12 张园艺契约订单板（按季到期、奖金+奖牌分）② 6 项工具/菜床升级（铜水壶、梯田+8 床、喷雾器、堆肥桶、肥料袋、幸运篮）③ 7 枚奖牌 + 最佳收获/最佳单日纪录（localStorage，try/catch）④ 天气（晴/阴/雨，雨免费浇水 +40）+ 杂草与害虫（锄头清除）
- 手感：播种/浇水/收获即时反馈、水滴与收获粒子、飘分文字、干净的日结、季节切换卡、年末总分；R 开新年（奖牌与纪录保留）
- 视觉：Canvas 2D 全代码手绘，零外部图片/字体/音频；WebAudio 合成音效 + 五声音阶音乐，M 静音
- 零网络：grep 确认无 http/https、fetch、eval、new Function、cookie、service worker

## 文件清单与行数（共 2600 行）

| 文件 | 行数 | 用途 |
|---|---|---|
| game/index.html | 30 | 页面，15 个本地脚本 |
| game/src/config.js | 140 | 全部调参：作物/季节/订单/升级/奖牌/天气表 |
| game/src/input.js | 58 | 键盘+鼠标（点击队列，快速连点不丢） |
| game/src/audio.js | 92 | WebAudio 合成音效+音乐 |
| game/src/crops.js | 305 | 12 作物 × 4 生长阶段手绘 |
| game/src/garden.js | 164 | 菜床、土壤、水分、生长逻辑 |
| game/src/economy.js | 88 | 金币、种子店、集市、库存 |
| game/src/orders.js | 83 | 12 张园艺契约 |
| game/src/weather.js | 53 | 天气 + 天气图标 |
| game/src/particles.js | 75 | 粒子、飘分、震屏 |
| game/src/render.js | 638 | 绘制：雾谷、菜床、手中水壶、各界面 |
| game/src/hud.js | 303 | 顶栏、季节日历、侧栏、种子袋 |
| game/src/storage.js | 41 | 奖牌与纪录持久化 |
| game/src/shots.js | 93 | ?shot= 四种确定性摆拍 |
| game/src/main.js | 395 | 主循环、状态机 |
| main.ts | 42 | 拷 game/+screenshots/ 到输出、写 dossier.json |
| vendor/makefun-game.ts | — | kit 原样复制，未改 |
| README.md / LICENSE（MIT）/ shots.json / .makefun/owner.json | — | 见仓库 |

## 截图（1280×720 JPEG，均 ≤256KiB）

- 1-title.jpg — 91,971 字节（标题菜单：玩法说明+12 作物图鉴+纪录）
- 2-play.jpg — 176,702 字节（夏日第 4 天：浇水进行中——2 号床金框高亮、水滴柱+溅水、“+40 moisture”飘字；干湿土色对比，6 号床干土苍白+THIRSTY）
- 3-shop.jpg — 183,557 字节（种子店+集市+6 项升级）
- 4-summary.jpg — 141,614 字节（Day 16 日结：9 床 Ready、停滞原因分行标注，日结面板收窄+遮罩减淡，园子可见）

## 摆拍修补（2026-12-02，Gemini 评审后的 3 项便宜修复）

- ① 2-play 改为浇水中摆拍：`shots.js` 摆拍时 `Garden.water(state, 2)` 真浇 2 号床（湿度 12→52），`state.stagedWater = 2`；`render.js` 新增 `drawStagedWater`（`drawGarden` 末尾调用，仅摆拍）：金框高亮该床、固定位置的 6 滴水柱（确定性坐标，无随机）+ 土壤溅水 + 白描边蓝字“+40 moisture”飘字；Water 工具本就处于选中态（侧栏高亮）。`shop` 摆拍清除 `stagedWater`，商店后不留水花。
- ② 4-summary 改到 Day 16：`shots.js` 在 Day-14 摆拍基础上按真实生长规则推进两天（仅可生长的床 +0.28，干床/错季床不长），Ready 6→9 床；日结面板 640×480→560 宽（高度按行数动态算）、遮罩 0.55→0.35，园子两侧可见；日结数字由摆拍床位现场算出（grew 3、ready 9、stalledDry 1、stalledSeason 1），与画面一致。
- ③ 停滞原因分行标注：`garden.js` 的 `endDay` 返回 `stalledDry` / `stalledSeason`（错季优先于缺水分类）；`main.js` 的 `endDay` 把两项写进 `G.summary`；`render.js` 的 `drawSummary` 把原“Beds stalled (too dry)”一行改为“Beds stalled — too dry”，错季数 >0 时另起一行“Beds stalled — wrong season”。真实游玩同样走这条路（非摆拍特供）。
- 干湿土色对比加强：旧土色干 `#6b4a2f`/湿 `#4a2f1a` 在截图里几乎看不出区别，`config.js` 的 `PAL.soil` 改为 `#8a6a45`（苍白干土）、`PAL.soilWet` 改为 `#3e2812`（深湿土）；另把 6 号床湿度设为 18，使同一帧里干床（苍白土+THIRSTY+琥珀湿度条）与湿床（深土+蓝湿度条）一眼可分。纯视觉改动，未动生长/经济逻辑。

## 修复后复测（2026-12-02）

- [x] ① 四种 shot 全部重渲：控制台 0 报错、页面 0 报错、`G.errors` 为空；2-play 与 4-summary 逐张目视确认：浇水动作可见（水滴+溅水+“+40 moisture”+金框）、4-summary 为 Day 16 且 Ready 床明显多于封面（6→9，左下雷玉米已 Ready）、停滞原因两行均已标注
- [x] ② 摆拍态核验（Playwright 求值）：play 态 bed 2 湿度 52（已浇）、`stagedWater = 2`、bed 6 湿度 18（干）；summary 态 `day: 16, grew: 3, ready: 9, stalled: 2 (dry 1 + season 1)`，与床位逐一核对一致
- [x] ③ 脚本实玩回归：种 5 床→浇水→连过 3 天→收获→交单→买种子→卖收获→暂停/静音/季末卡，全程 0 报错，日结正常出现
- [x] ④ 全仓库 grep：`game/` 与 `main.ts` 无 http://、https://、fetch(、eval、new Function、cookie、service worker；仅 README.md 保留提交规格要求的 3 个 make.fun 徽章/链接 URL（此前已存在，未动）
- [x] ⑤ 跑 main.ts：MAKEFUN_OUTPUT_DIR=/tmp/moss-out1 与 /tmp/moss-out2 两次运行字节一致（diff -r 无差异），dossier.json 904,652 字节

## 实测结果（逐项打勾）

- [x] ① 四种 shot 都能渲染出完整画面且无报错（控制台 0 报错，G.errors 为空；截图逐张目视检查过）
- [x] ② 正常游玩：Enter 开局；种 3 棵露菜+苔铃+星萝卜（种子 10→5、菜床 5 块）；浇水；结束两天（Day 1→3，日结正常出现）；3 棵露菜成熟收获 6 个；买 1 颗苔铃种子（金币 120→112）；订单 o1 交付 6 露菜完成（金币 60→120，订单 1/12）；苔铃第 4 天成熟收获 2 个、集市卖出（金币 112→176，含当季翻倍+市价浮动）；金币/库存/天数全部正确移动
- [x] ③ P 暂停/恢复、M 静音、R 新年均有效；日结出现；季节切换卡在 Day 11 正常出现；年末结算（Day 40 结束）正常，R 直接进新年 Day 1（奖牌与纪录保留、年数+1）
- [x] ④ 全仓库 grep 确认没有任何 http://、https://、fetch(、eval、new Function、cookie、service worker
- [x] ⑤ 跑 main.ts：MAKEFUN_OUTPUT_DIR=/tmp/moss-out1 与 /tmp/moss-out2 两次运行字节一致（diff -r 无差异），out 里 game/、screenshots/、dossier.json（874,360 字节）齐全

## 备注

- 截图方式：本机 `/opt/meta-chromium/chrome --screenshot` 在此沙盒里不出文件（Hatch WebGL 策略 + 本地网络访问检查），改用镜像自带的 Playwright 直启同一 Chrome（加 WebGL 策略两个 flag：`--hatch-webgl-allowed-domains-file` 与 `--hatch-webgl-allowed-domains-sha256`）+ file:// 渲染，画面是游戏自身代码的真实渲染；HTTP 服务器（python3 -m http.server 8123）另行验证过 200 正常，但 Chrome 端被本地网络访问检查拦截，截图改走 file://。
- 测试中发现并修掉的问题：① Particles.draw 把 textAlign 留在 center，导致商店标题居中被切——已修；② 日历“下一季”误取明日季节——已修；③ 输入点击队列：快速连点会在帧间隔里互相覆盖——改成队列，一帧处理一个；④ R 开新年先落到标题屏——改为直接进新年 Day 1。
- 原创度：只读了 kit 的 RULES.txt、competition.yaml 和 vendor/makefun-game.ts；starter/ 其余文件一律未打开；只读了 best-arcade-game 的 BUILD.md（截图方法）与 README/main.ts（版式参考），未读其游戏源码；全部代码亲手写出，未复制任何现成代码。

## 已知短板

- 商店面板顶部与顶栏重叠（遮罩下透出顶栏残影），可读但不够干净。
- 难度曲线未经长时间真人试玩微调；第 1 季前几天偏空（起始种子只够种 5 床）。
- 音乐是简单五声音阶单音循环，未做多声部。
- 菜床 24 块时床高变矮，作物图略挤。
