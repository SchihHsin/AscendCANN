# `cann/cannbot-skills` 仓库质量专项扫描报告

> **扫描对象**：`https://gitcode.com/cann/cannbot-skills`（`master` 分支，共 **7,644 个文件**、**3,577 份 Markdown**、**237 个 `SKILL.md`**）  
> **扫描结论**：在南大调研中，选手吐槽 CANNBot Skills **“过时、杂乱、相互矛盾、费 Token、未真实测试”**。经对仓库源码全量静态扫描，**上述问题均有明确实证**。

---

## 一、体量膨胀与入口重叠（极度消耗 Token）

* **全仓共 237 个 `SKILL.md`（仅入口文件合计 2,011,301 字符，未计入 3,340 份 `references/` 文档）**：
  * `ops/` 108 个、`community/` 51 个（其中 `community/ops/` 34 个）、`model/` 20 个、`infra/` 18 个、`graph/` 17 个、`tools/` 11 个、`communication/` 9 个、`runtime/` 3 个。
* **单个入口文件过重**：前 10 大 `SKILL.md` 均超过 2.7 万字符，最大的 `ops/pypto-op-perf-tune/tune-frontend/SKILL.md` 达 **53,270 字符**。
* **同主题平行/重叠入口多**：例如性能调优与 Profiling 同时存在 `ops/ascendc-perf-optimize`、`ops/ascendc-performance-best-practices`、`ops/ops-profiling`、`community/ops/ops-perf-routing-plan`、`community/ops/ops-profile-pipeline`、`community/ops/msprof-op-simulator-pipeline-analysis`、`ops/torch-ops-profiler` 等多套平行 Skill。

---

## 二、规则相互冲突（不同 Skill 甚至同文件内部“打架”）

### 1. Ascend C 核心缓冲机制规定互相禁止
* `ops/ascendc-api-best-practices/SKILL.md` 将 `TPipe / TQue / TBuf / EnQue / DeQue` 作为标准缓冲与同步范式；
* `ops/ops-design-paradigms/references/paradigms/broadcast/adapters/ascendc/capability-mapping.md` 与 `ops/ascendc-regbase-best-practice/references/paradigms/broadcast/patterns.md` 明文 **“⛔ Broadcast 算子一律用 TBuf 管理 UB 内存，禁止 TQue”**；
* `ops/ascendc-tensor-api-best-practice/references/vector-performance-patterns.md` 又明文 **“禁止 `TPipe / TQue / TQueBind / TBufPool / InitBuffer`”**。
* *影响*：当外部 Agent 或模型同时检索到不同文档片段时，规则直接冲突，导致无所适从或写错模板。

### 2. 同文件内部规则自相矛盾（实证样例）
* `infra/docs-common-review/docs-api-review/SKILL.md`：
  * 第 142 行规定：**“文件名链接直接使用相对项目根目录的路径……不使用 `vscode://` 协议、不使用绝对路径”**；
  * 第 160 行同一份文档却规定：**“目标为该文件的 `vscode://file/<绝对路径>` 链接”**。

---

## 三、过时版本与旧工具硬编码残余

全仓多个核心算子/搜索/Profiling Skill 仍硬编码了 **CANN 8.0–8.5** 或已废弃工具名，与当前大赛使用的 **CANN 9.0** 脱节：
* `ops/ascendc-docs-search/SKILL.md`（L42, L87, L138）：硬编码 **`推荐版本：8.5.0（与当前环境一致）`**、`**当前环境**：A3 服务器，CANN 8.5.0`、`--version "8.5.0"`。
* `ops/ops-profiling/SKILL.md`（L196）：外链仍指向 **`CANNCommunityEdition/800alpha...`**（CANN 8.0.0 alpha 文档）。
* `ops/ascendc-api-best-practices/SKILL.md`（L55）：仍包含旧接口名 `MultiCopy` 说明；另有 `graph/ge-fusion-pass-skill/SKILL.md`、`ops/triton-op-verifier/SKILL.md`、`tools/tool-atc/SKILL.md` 仍带 `8.0–8.5` 版本字样。

---

## 四、断链、未完成项与代际失衡（“未经实测”实证）

1. **真实死链（10 处）**：
   * `community/ops/tilelang2ascend-tilelang-designer/SKILL.md` 引用 `../tilelang-api-best-practices/SKILL.md` 与 `../tilelang-programming-model-guide/SKILL.md`（实际在 `ops/` 下，相对路径直接失效）。
   * `infra/docs-translation/SKILL.md` 存在 `target`、`src`、`../../en/principles/x.md` 等未替换为真实路径的示例链接。
2. **未完成标记与编辑器占位符残留**：
   * `graph/ge-dynamic-shape-diagnose/SKILL.md`（L56）：正文直接留着 **`纯常量无输入子图（待补充）`**；
   * `ops/ascendc-docs-review/aclnn-api-docs-review/SKILL.md`（L292）：残留 **`vscode://file/{文档绝对路径}:10`** 占位符。
3. **重度偏向 A5（950 / `arch35`），910C（`arch22`）覆盖不足**：
   * `ops/ascendc-performance-best-practices/SKILL.md` 的 16 个算子族索引表中，超过 12 个算子族仅标明适用 **`arch35（DAV_3510 / A5）`**；高校和社区当前主力卡是 910B/910C（`arch22`），加载后不仅无效且易被 A5 专属 API（`RegBase / NDDMA / Blaze`）误导。

---

## 五、脚本开箱即用性与内部环境假设泄漏

1. **脚本存在隐性第三方依赖与外部子模块门槛**：
   * 仓库自带的质检脚本 `infra/cannbot-skill-reviewer/scripts/review_skill.py` 强依赖第三方 `PyYAML`，在标准 Python 环境下直接运行报错退出（`No module named 'yaml'`）；
   * `ops/ascendc-sync-audit` 的回归评测语料挂在外部独立子模块 `ascendc-sync-audit-tests` 上，默认拉仓库无法直接运行回归验证。
2. **内部流程与内网环境假设泄漏到开源仓**：
   * 仓内混杂了面向内部流程的工具 Skill（如 `community/ops/openlibing-ssh-bug-reporter` 等），以及写死内部特定机器环境（`A3 服务器、CANN 8.5.0`）的说明，外部纯社区开发者和 Agent 加载后不仅水土不服，还会干扰检索触发。

> **客观基线补充**：全仓全部 **237 个 `SKILL.md` 的 YAML Frontmatter 基础格式均规范**（元数据完整且 `name` 与目录名 100% 一致），说明仓库的格式规范基础是过关的，核心问题集中在**内容维护、版本同步、内部假设隔离与上线门禁验收**。

---

## 六、立即可落地的清理建议

1. **建立“最小可用准入 + 死链/占位符 CI 门禁”**：禁止含 `待补充`、`vscode://file/{...}`、失效相对路径的 `SKILL.md` 合入主干。
2. **瘦身合并重叠 Skill，按芯片代际与内外场景强隔离**：清理 `community/ops/` 与 `ops/` 的重复入口，剥离内部流程 Skill，按 `arch22 (910B/C)` vs `arch35 (950)` 严格分仓/打标，消除跨代误导与 Token 浪费。
3. **解除写死的 CANN 8.x 版本号并收敛脚本依赖**：把 `ascendc-docs-search` 等硬编码 `8.5.0` 的默认参数改为动态读取当前环境或默认最新稳定版，并确保核心工具脚本不依赖未声明的外部环境即可运行。
