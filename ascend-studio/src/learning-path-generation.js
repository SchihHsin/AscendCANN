import { LEARNING_NODES } from "./learning-data.js";
import { proposeLearningPathChanges, proposeTopicChecks } from "./learning-path-collaboration.js";

export function createPathGenerationDemoDraft() {
  const path = LEARNING_NODES.map(node => ({ id: node.id, skipped: false }));
  return createLearningPathDraft(path, "demo-image-preprocessing-path");
}

export function createLearningPathDraft(path, proposalId = crypto.randomUUID()) {
  const proposal = path[0]?.title
    ? proposeTopicChecks(path, proposalId)
    : proposeLearningPathChanges(path, "请补充图像推理前处理重点：图像尺寸调整、归一化，以及 NCHW 输入形状检查。", proposalId);
  return {
    draftPath: proposal.path,
    draftSource: "goal",
    pathChanges: proposal.changes,
    pathProposalId: proposalId,
    notice: "你可以逐项采纳或删除建议节点，确认路径后开始学习。",
  };
}
