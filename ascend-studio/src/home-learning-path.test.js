import test from "node:test";
import assert from "node:assert/strict";
import { buildHomeSuggestions } from "./home-recommendations.js";
import { buildHomeLearningPlan } from "./composition-learning-path.js";
import { compositionFields } from "./home-composition.js";
import { createLearningPathDraft, createPathGenerationDemoDraft } from "./learning-path-generation.js";
import { stagesForPlan } from "./learning-topic-stages.js";
import { buildProjectRulesPlan } from "./project-rules-learning.js";
import { sampleProjectRuleFiles } from "./project-rule-samples.js";
import { commitLearningPath, moveLearningPathStep, proposeLearningPathChanges, resolveLearningPathChange, stepsForStage } from "./learning-path-collaboration.js";

test("新任务卡只预填目标，已有课程只恢复进度", () => {
  const tasks = [{ name: "学会图像输入预处理", kind: "learning" }, { name: "ResNet50", kind: "official-learning" }];
  const [op, model, course] = buildHomeSuggestions({ tasks });
  for (const card of [op, model]) {
    assert.equal(card.action.type, "fill-learning-goal");
    assert.equal(card.actionLabel, "填入目标");
    assert.ok(card.prompt.includes(card.title));
  }
  assert.equal(course.action.type, "continue-task");
  assert.equal(course.actionLabel, "打开已有路径");
  tasks[1].officialLearningState = { started: ["learning-official-step-acl-position"] };
  assert.equal(buildHomeSuggestions({ tasks })[2].actionLabel, "继续学习");
  assert.equal(stagesForPlan(buildHomeLearningPlan({ prompt: op.prompt }))[0].id, "launch-contract");
  assert.equal(stagesForPlan(buildHomeLearningPlan({ prompt: model.prompt }))[1].id, "channels");
});

test("直接输入和未连线的星图生成同一份非空草案", () => {
  for (const prompt of ["我想学习多卡训练的并行策略", "学习算子开发", "看懂自己的第一个项目"]) {
    const plan = buildHomeLearningPlan({ prompt });
    assert.deepEqual(plan, buildHomeLearningPlan({ prompt, fieldIds: [] }));
    const stages = stagesForPlan(plan);
    assert.ok(stages.length && stages.every(stage => stage.title && stepsForStage(stage).length));
  }
  assert.equal(stagesForPlan({ steps: [], prompt: "学习多卡训练" })[0].id, "data-parallel");
});

test("每个星图方向都有可编辑的阶段和具体子步骤", () => {
  for (const field of compositionFields) {
    const plan = buildHomeLearningPlan({ prompt: field.title, fieldIds: [field.id] });
    const path = stagesForPlan(plan);
    assert.ok(path.length, field.id);
    assert.equal(path.length, new Set(path.map(s => s.id)).size);
    assert.ok(path.every(s => s.title && s.description && s.steps.length > 1 && s.steps[0].title !== "提取关键条件"), field.id);
    const [first, second] = path[0].steps;
    const moved = moveLearningPathStep(path, path[0].id, first.id, second.id);
    assert.equal(commitLearningPath(moved.path)[0].steps[0].id, second.id);
    assert.equal(path[0].steps[0].id, first.id);
  }
});

test("显式选点顺序、跨主题方向、编辑后的目标和项目规则同时保留", () => {
  const prompt = "先看 Tiling 再看算子接口。每天 15 分钟。";
  const fieldIds = ["operator-topic", "operator-development", "tiling-strategy", "operator-interface", "performance-topic"];
  const rules = buildProjectRulesPlan([{ name: "AGENTS.md", content: "# 环境\n先检查 CANN 版本。" }], prompt);
  const plan = buildHomeLearningPlan({ prompt, fieldIds, rules });
  assert.deepEqual(plan.connectionPath, fieldIds);
  assert.equal(plan.prompt, prompt);
  const path = stagesForPlan(plan);
  assert.deepEqual(path.slice(0, 2).map(stage => stage.id), ["tiling-strategy", "operator-interface"]);
  assert.ok(path.some(stage => stage.id === "performance-baseline"));
  assert.match(path.at(-1).source, /AGENTS.md/);
  assert.match(path.at(-1).description, /CANN/);
  assert.equal(path.at(-1).steps[0].title, "确认目标环境");
});

test("多选项目规则在学习草稿中保留两份来源，移除文件后只使用保留的规则", () => {
  const prompt = "核对模型输入";
  for (const files of [sampleProjectRuleFiles, ...sampleProjectRuleFiles.map(file => [file])]) {
    const rules = buildProjectRulesPlan(files, prompt);
    const plan = buildHomeLearningPlan({ prompt, rules });
    const { draftPath } = createLearningPathDraft(stagesForPlan(plan), "multi");
    assert.equal(plan.sourceFieldCount, files.length);
    assert.equal(draftPath.length, 3 * files.length);
    assert.equal(new Set(draftPath.map(stage => stage.id)).size, draftPath.length);
    for (const file of sampleProjectRuleFiles) {
      const stages = draftPath.filter(stage => stage.source.startsWith(file.name));
      assert.equal(stages.length, files.includes(file) ? 3 : 0);
    }
  }
});

test("较长的普通附件不会挤掉已选的项目规则", () => {
  const notes = { name: "notes.md", content: Array.from({ length: 8 }, (_, i) => "# CANN " + i + "\n核对环境").join("\n") };
  const plan = buildProjectRulesPlan([notes, ...sampleProjectRuleFiles]);
  assert.equal(plan.steps.length, 6);
  const stages = stagesForPlan(plan);
  for (const file of sampleProjectRuleFiles) assert.ok(stages.some(stage => stage.source.startsWith(file.name)));
});

test("算子路径可以在对话中补充、采纳或忽略步骤", () => {
  const path = stagesForPlan(buildHomeLearningPlan({ prompt: "算子启动流程" }));
  const suggestion = proposeLearningPathChanges(path, "增加尾块检查练习", "change");
  const change = suggestion.changes[0];
  assert.equal(change.kind, "add");
  const accept = resolveLearningPathChange(suggestion.path, suggestion.changes, change.id, true);
  assert.equal(commitLearningPath(accept.path)[0].steps.at(-1).title, "尾块检查练习");
  const reject = resolveLearningPathChange(suggestion.path, suggestion.changes, change.id, false);
  assert.deepEqual(reject.path, path);
});

test("首页生成的图像路径复用共创示例中的三项提议", () => {
  const path = stagesForPlan(buildHomeLearningPlan({ prompt: "学习模型输入约定" }));
  const draft = createLearningPathDraft(path, "home");
  const demo = createPathGenerationDemoDraft();
  assert.deepEqual(draft.pathChanges.map(change => change.stepId), ["resize", "normalize", "shape-check"]);
  assert.deepEqual(commitLearningPath(draft.draftPath), commitLearningPath(demo.draftPath));
  assert.equal(path[2].steps, undefined);
});

test("首页和星图的建议可逐项采纳或删除，始终保留所选阶段、来源和基础步骤", () => {
  const rules = buildProjectRulesPlan([{ name: "AGENTS.md", content: "# 环境\n检查 CANN 版本。" }], "了解项目");
  const plans = [
    buildHomeLearningPlan({ prompt: "算子启动流程" }),
    buildHomeLearningPlan({ prompt: "了解项目", rules }),
    buildHomeLearningPlan({ prompt: "学习多卡训练" }),
    ...compositionFields.map(field => buildHomeLearningPlan({ prompt: field.title, fieldIds: [field.id] })),
  ];
  for (const plan of plans) {
    const path = stagesForPlan(plan);
    const original = structuredClone(path);
    const { draftPath, pathChanges } = createLearningPathDraft(path, "home");
    assert.deepEqual(path, original);
    assert.equal(pathChanges.length, Math.min(path.length, 3));
    for (const change of pathChanges) {
      const stage = draftPath.find(entry => entry.id === change.stageId);
      assert.equal(stage.steps[0].suggestion, undefined);
      assert.equal(stage.steps[1].suggestion.id, change.id);
      assert.equal(change.status, "pending");
      assert.equal(change.kind, "add");
    }
    for (const accept of [true, false]) {
      const result = pathChanges.reduce((draft, change) =>
        resolveLearningPathChange(draft.path, draft.changes, change.id, accept), { path: draftPath, changes: pathChanges });
      const committed = commitLearningPath(result.path);
      assert.deepEqual(committed, original.map((stage, index) => ({
        ...stage, steps: accept || index >= pathChanges.length ? stage.steps : stage.steps.slice(0, 1),
      })));
      assert.ok(result.changes.every(change => change.status === (accept ? "accepted" : "rejected")));
    }
  }
});
