# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Serving Bench

- 2026-12-28 确认入口 A。在 CANNBench 一级导航「排行榜」标题下放「算子评测」和「推理服务评测」二级标签，默认算子评测，保持 #serving 旧链接可直达。两类结果共用官网排行榜的星形背景。暂不另设一级导航、模型任务或提交向导。
- 默认横轴为 P90 交互性，纵轴为输出吞吐/卡。比较视图、数据表与单次运行共用同一选中记录。模型、精度、型号、版本与 SoC 可筛选。
- 使用示例数据。真实接入要确认并发单位、卡数分母、P90 定义与辅助线含义。完成窗口与生成区间是两种独立统计方法。
- npm run dev 本地预览，npm run pages 生成 GitHub Pages 入口及资源，npm test 执行检查。仅提交源码和该命令生成的页面资源。不要提交 node_modules 或 dist。
- 2026-12-28 用户补充下拉截图。模型、X 轴、Y 轴和 SoC 版本选项的名称、顺序、单位以 src/metrics.js 和 tests/metrics.test.mjs 为准。默认 Ascend950DT 9591，选择其他 SoC 时保留 B300 作为对照，型号选 A5 可单看昇腾。示例数据的中位数和 P99 与时序使用同一批合成请求。
- 用户选定直接在线旁标注配置名称、自动避让，保留图例显隐开关。多个 SoC 版本并列时标出版本号，1/3 辅助线独立标注，隐藏的线不保留标签。
- 2026-12-28 用户选定运行环境 B 方案。型号、发布版本和 SoC 版本常驻顶部，窄屏换行，选择后即时生效。重置环境仅恢复三个字段，保留模型、坐标和曲线显隐。B300 的 SoC 显示不适用。
- 2026-12-28 用户希望按品牌配色，须支持同品牌多于两三种配置。昇腾红、NVIDIA 绿，同品牌保留色系、点形、文字与版本区分，辅助线用灰色。曲线、配置和表格共用品牌标志。全部类型下可单独开关各 SoC，悬停联动，不能靠色差辨认版本。
- 2026-12-28 依据用户提供的 InferenceX 截图，用户选择交互 A。悬停测点显示十字线、配置和两轴读数，用本次运行每卡输入、输出吞吐画比例条，辅助线只显示折算值。厂商和框架单选、并发可多选，快捷条件与显隐、最优、表格和 CSV 共用筛选结果。无 KV 命中率数据时不推测。
- 算子榜为导航演示用的示例数据，支持任务集、算子、硬件、版本、实现方式、搜索和排序。官网素材来自 https://cannbench.com/ui-v2/ 现有 leaderboard-hero.webp 和四个 leaderboard-*.png，源文件保存在 src，npm run pages 同步至 assets。不得将此演示描述为已修改生产站。
- 2026-12-29 用户要求把图例拥挤和筛选后右侧空白放在同一流程中处理。图表与表格占满对比区宽度。顶部集中数据条件与快捷筛选，两轴靠近「性能对比」。桌面图例横排，手机先看图再看图例。图例用品牌、线型、点形与版本识别。手动隐藏后才显示「全部显示」，恢复曲线时保留筛选条件。
- 用户选定 A 方案。点击测点或表格行后，图下显示配置、并发、两轴读数与「查看单次运行」。并发为横轴时摘要去重。默认分析样例不算已选测点，带 run 的链接可恢复选择。并发横轴跟随可见档位，保留线性间距，单档居中。

- 2026-12-29 用户反馈快捷筛选、图例、测点信息集中在右侧更清楚，看过精简与完整两版后确认 C 双核心指标。此项取代上面的全宽横排与图下单行摘要。桌面保留左图右栏，顶部为模型、精度、两轴及环境。右栏上方是快捷筛选和纵向图例，下方随选点显示芯片、框架、版本、并发和指标。手机先显示图与选中读数，再显示图例。正式页仅保留 C，不保留方案切换器。
- 摘要中两列依次跟随 Y、X 轴，数字与单位分行。下方常驻 P90 首 Token 延迟与请求成功率。并发数作为 X 轴时，仅在主指标显示一次并发值，下面补充 P90 端到端延迟。无测点选中时不把单次分析的默认示例当成用户选择。手动隐藏全部曲线后可恢复曲线并保留筛选条件。
