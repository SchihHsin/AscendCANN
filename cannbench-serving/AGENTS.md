# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Serving Bench

- 首期只展示推理服务结果。独立页面沿用 CANNBench 现有风格，暂不新增官网导航、模型任务或提交向导。
- 默认横轴为 P90 交互性，纵轴为输出吞吐/卡。比较视图、数据表与单次运行共用同一选中记录。模型、精度、型号、版本与 SoC 可筛选。
- 使用示例数据。真实接入要确认并发单位、卡数分母、P90 定义与辅助线含义。完成窗口与生成区间是两种独立统计方法。
- npm run dev 本地预览，npm run pages 生成 GitHub Pages 入口及资源，npm test 执行检查。仅提交源码和该命令生成的页面资源。不要提交 node_modules 或 dist。
- 2026-12-28 用户补充下拉截图。模型、X 轴、Y 轴和 SoC 版本选项的名称、顺序、单位以 src/metrics.js 和 tests/metrics.test.mjs 为准。默认 Ascend950DT 9591，选择其他 SoC 时保留 B300 作为对照，型号选 A5 可单看昇腾。示例数据的中位数和 P99 与时序使用同一批合成请求。
- 用户选定直接在线旁标注配置名称、自动避让，保留右侧显隐开关。多个 SoC 版本并列时标出版本号，1/3 辅助线独立标注，隐藏的线不保留标签。
- 2026-12-28 用户选定运行环境 B 方案。型号、发布版本和 SoC 版本常驻顶部，窄屏换行，选择后即时生效。重置环境仅恢复三个字段，保留模型、坐标和曲线显隐。B300 的 SoC 显示不适用。
- 2026-12-28 用户希望按品牌配色，须支持同品牌多于两三种配置。昇腾红、NVIDIA 绿，同品牌保留色系、点形、文字与版本区分，辅助线用灰色。曲线、配置和表格共用品牌标志。全部类型下可单独开关各 SoC，悬停联动，不能靠色差辨认版本。
