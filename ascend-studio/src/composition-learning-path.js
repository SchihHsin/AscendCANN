import { compositionFields } from "./home-composition.js";

const fieldById = new Map(compositionFields.map(field => [field.id, field]));

function unique(items) {
  return [...new Set(items)];
}

function fallbackStep(field, index) {
  return {
    id: field.id,
    title: field.pathTitle || field.title,
    description: field.pathDescription || field.hint,
    tone: field.tone,
    order: index,
  };
}

export function buildCompositionLearningPlan({ fieldIds = [], connectionPath = [], prompt = "" } = {}) {
  const orderedIds = unique([...connectionPath, ...fieldIds]);
  const fields = orderedIds.map(id => fieldById.get(id)).filter(Boolean);
  const topics = fields.filter(field => field.role === "topic");
  const goals = fields.filter(field => field.role === "goal");
  const selectedContent = new Set(fields.filter(field => field.role === "content").map(field => field.id));
  const inferredTopicId = goals[0]?.topicId || fields.find(field => field.role === "content")?.topicId;
  const firstField = fields[0];
  const mainTopic = firstField?.role === "topic"
    ? firstField
    : fieldById.get(firstField?.topicId || inferredTopicId) || topics[0];

  const pathOwners = goals.length
    ? [...goals]
    : topics.length
      ? topics
      : [fields.find(field => field.goalId && fieldById.has(field.goalId))]
        .map(field => field ? fieldById.get(field.goalId) : null)
        .filter(Boolean);

  // Keep cross-topic links even when a more specific goal owns the first topic.
  if (goals.length) {
    const extraTopics = topics.filter(topic => !goals.some(goal => goal.topicId === topic.id));
    pathOwners.push(...extraTopics);
    pathOwners.sort((a, b) => fields.indexOf(a) - fields.indexOf(b));
  }
  const defaultSteps = [];
  const seenStepIds = new Set();
  pathOwners.forEach(owner => {
    (owner.defaultSteps || []).forEach(step => {
      const stepId = step.id || `${owner.id}-${defaultSteps.length}`;
      if (seenStepIds.has(stepId)) return;
      seenStepIds.add(stepId);
      defaultSteps.push(step);
    });
  });
  const pathSteps = defaultSteps.length
    ? defaultSteps
    : fields.filter(field => field.role === "content").map((field, index) => fallbackStep(field, index));

  // Explicitly connected content comes first in the order chosen on the map.
  const selectedSteps = fields.filter(field => field.role === "content")
    .map(field => pathSteps.find(item => item.id === field.id) || fallbackStep(field));
  const orderedSteps = [...selectedSteps, ...pathSteps.filter(step => !selectedContent.has(step.id))];
  const steps = orderedSteps.map((stepDefinition, index) => {
    const source = fieldById.get(stepDefinition.id);
    const selectedSource = source && selectedContent.has(source.id) ? source : null;
    return {
      id: stepDefinition.id || `learning-step-${index + 1}`,
      title: stepDefinition.title || source?.title || "继续学习",
      description: stepDefinition.description || source?.hint || "沿着当前方向继续探索，并通过实践核对结果。",
      tone: stepDefinition.tone || source?.tone || "blue",
      fields: selectedSource
        ? [{ id: selectedSource.id, title: selectedSource.title, tone: selectedSource.tone }]
        : [],
    };
  });

  const goalTitle = goals.length
    ? unique(goals.map(field => field.title)).join(" · ")
    : mainTopic?.title || fields[0]?.title || "学习方向";
  const linkedTopics = topics
    .filter(field => field.id !== mainTopic?.id)
    .map(field => field.title);
  const description = linkedTopics.length
    ? `从${mainTopic?.title || goalTitle}开始，继续连接${linkedTopics.join("、")}，形成一条跨主题学习路径。`
    : `沿着${goalTitle}展开，从核心概念逐步走向实践与验证。`;

  return {
    title: `${goalTitle} · 学习路径`,
    goalTitle,
    description,
    prompt: String(prompt || "").trim(),
    sourceFieldCount: fields.length,
    connectionPath: orderedIds,
    steps: steps.map(({ order, ...step }, index) => ({ ...step, number: index + 1 })),
  };
}

// Text typed on either home uses the same curated directions as a map selection.
const directions = [
  [/多卡|分布式|并行策略|数据并行|张量并行|集合通信|HCCL/i, "parallel-strategy"],
  [/混合精度|FP16|BF16|loss scaling/i, "mixed-precision"],
  [/算子.{0,6}(?:调优|性能|优化)/, "operator-optimization"],
  [/算子.{0,6}(?:适配|迁移)/, "operator-porting"],
  [/算子.{0,6}(?:精度|正确性|验证)/, "operator-validation"],
  [/算子.{0,6}(?:原理|语义)/, "operator-principles"],
  [/框架.{0,6}算子|算子.{0,6}框架/, "operator-framework-integration"],
  [/算子|tiling|kernel|blockDim/i, "operator-development"],
  [/Ascend\s*C\b/i, "operator-ascendc-model"],
  [/性能|调优|瓶颈|吞吐|profiler/i, "performance-topic"],
  [/训练|梯度|优化器/, "training-topic"],
  [/模型转换|ATC\b/i, "inference-conversion"],
  [/推理|模型部署|ResNet/i, "inference-topic"],
];

function textPlan(prompt) {
  if (/算子启动|核函数参数|启动参数/.test(prompt)) {
    const steps = [
      ["launch-contract", "核对启动参数", "对照 Host 端调用和 Kernel 声明，检查参数顺序、指针类型和长度。"],
      ["tiling-strategy", "对齐 Tiling 与核数", "检查分块数与 blockDim 是否一致，确认每个核负责的输入区间。"],
      ["launch-boundary", "检查尾块边界", "用不能整除分块长度的输入，检查最后一次读写是否超出有效范围。"],
      ["compile-validation", "回归验证", "分别验证整块和带尾块的输入，并逐项比较结果。"],
    ].map(([id, title, description]) => ({ id, title, description }));
    return { goalTitle: "算子启动流程", steps, groupId: "operator" };
  }
  if (/模型输入|图像.{0,5}预处理|张量预处理|NCHW|HWC|RGB/i.test(prompt)) {
    return { goalTitle: /模型输入/.test(prompt) ? "模型输入约定" : "图像输入预处理", template: "image-input", groupId: "inference" };
  }
  const id = directions.find(([pattern]) => pattern.test(prompt))?.[1];
  if (id) {
    const { goalTitle, steps } = buildCompositionLearningPlan({ fieldIds: [id], prompt });
    const topic = fieldById.get(id).topicId || id;
    return { goalTitle, steps, groupId: topic.split("-")[0] };
  }
  const goalTitle = prompt.replace(/^(?:我想|我要|请帮我)?(?:学习|了解|掌握|学会)\s*/, "").split(/[。！？\n]/)[0].trim().slice(0, 36) || prompt.slice(0, 36);
  return { goalTitle, steps: [
    { id: "scope", title: "明确学习范围", description: `围绕「${goalTitle}」，选一个完成后能展示结果的小任务。` },
    { id: "example", title: "拆解一个示例", description: "标出示例的前提、关键步骤和预期结果，再独立复述一次。" },
    { id: "review", title: "练习与复盘", description: "更换一个条件，比较预期与实际差异，记录还需补充的知识。" },
  ] };
}

export function buildHomeLearningPlan({ prompt, fieldIds = [], rules = null }) {
  const text = prompt.trim();
  const map = fieldIds.length ? buildCompositionLearningPlan({ fieldIds, prompt: text }) : null;
  const selected = map?.steps.length ? map : null;
  const base = selected || rules || textPlan(text);
  const steps = selected && rules ? [...selected.steps, ...rules.steps] : base.steps;
  const topic = fieldById.get(selected?.connectionPath[0]);
  const groupId = base.groupId || (topic?.topicId || topic?.id)?.split("-")[0] || (rules ? "inference" : "other");
  return {
    ...base, prompt: text, groupId, title: base.title || `${base.goalTitle} · 学习路径`,
    sourceKind: rules ? "project-rules" : selected ? "map" : "prompt",
    sourceFieldCount: (selected?.sourceFieldCount || 0) + (rules?.sourceFieldCount || 0),
    connectionPath: selected?.connectionPath || [],
    steps: (steps || []).map((step, index) => ({ ...step, number: index + 1 })),
  };
}
