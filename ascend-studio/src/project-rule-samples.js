// Virtual project files shared by the picker, attachment preview and learning path.
export const sampleProjectRuleFiles = [
  {
    name: "AGENTS.md",
    folder: "ascend-inference-demo",
    size: "2.4 KB", modified: "11/12 15:32",
    content: "# Project instructions\n\n## Environment\nUse CANN 8.0.RC3 and Ascend 910B for this project. Check the installed toolkit version before building.\n\n## Model input\nDocument input shape, layout, dtype, normalization, and resize policy before changing inference code. Keep preprocessing consistent with the model export settings.\n\n## Validation\nRun the provided sample and compare output shape and numerical tolerance with the reference before considering the change complete.",
    rules: ["先核对 CANN 版本与目标环境", "明确输入 shape、layout、dtype 和预处理", "用样例及数值容差验证输出"],
  },
  {
    name: "CLAUDE.md",
    folder: "ascend-inference-demo",
    size: "1.8 KB", modified: "11/11 16:08",
    content: "# Claude project guide\n\n## Inference workflow\nStart by locating the model export configuration and its expected input contract. Explain every preprocessing step with its source.\n\n## Ascend compatibility\nCheck operator support and CANN version compatibility before suggesting code changes. Prefer the smallest reproducible example.\n\n## Verification\nShow the expected tensor shape and dtype at each boundary, then validate the final output against a known reference.",
    rules: ["从模型导出配置确认输入约定", "检查算子支持与 CANN 兼容性", "逐个边界核对张量 shape 和 dtype"],
  },
];
