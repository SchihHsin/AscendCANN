export const isProjectRuleFile = file => Boolean(file.sampleRules) || /^(agents|claude)\.md$/i.test(file.name);

// Prepare a reviewable learning outline from the user's actual project documents.
export function buildProjectRulesPlan(files, prompt = "", topic = "") {
  const sections = [];
  const firstRules = [];
  for (const file of files) {
    const start = sections.length;
    const lines = String(file.content || "").split(/\r?\n/);
    let section = { title: file.name, lines: [], file: file.name };
    const push = () => {
      const excerpt = section.lines.join(" ").replace(/\s+/g, " ").trim();
      if (excerpt) sections.push({ ...section, excerpt: excerpt.slice(0, 240) });
    };
    for (const line of lines) {
      const match = line.match(/^#{1,4}\s+(.+)/);
      if (match) { push(); section = { title: match[1].trim(), lines: [], file: file.name }; }
      else if (line.trim() && !/^\s*(```|\|[- :|]+\|)/.test(line)) section.lines.push(line.trim());
    }
    push();
    if (isProjectRuleFile(file) && sections[start]) firstRules.push(sections[start]);
  }
  const matching = sections.filter(section => /昇腾|ascend|cann|训练|推理|模型|算子|环境|部署|项目|规则|架构|构建|测试|开发/i.test(`${section.title} ${section.excerpt}`));
  // Reserve a place for each rule file before filling the six-stage outline.
  const ranked = [...new Set([...matching, ...sections])];
  const chosen = ranked.length <= 6 ? ranked : [...new Set([...firstRules, ...ranked])].slice(0, 6);
  if (!chosen.length) return null;
  const goalTitle = topic || (/模型输入|张量预处理/i.test(prompt) ? "模型输入约定" : "项目规则学习");
  return {
    sourceKind: "project-rules", title: `${goalTitle} · 项目规则学习路径`, goalTitle,
    description: "从项目文件中提取约束，并结合当前学习主题组织内容。",
    prompt: prompt.trim() || "请结合我近期的昇腾开发问题和上传的项目文件，整理需要学习的内容。",
    sourceFieldCount: files.length, connectionPath: [],
    steps: chosen.map((section, index) => ({ id: `rule-${index}`, number: index + 1, title: section.title, description: section.excerpt, tone: "blue", fields: [{ id: `source-${index}`, title: `${section.file} · 文件原文`, tone: "blue" }] })),
  };
}
