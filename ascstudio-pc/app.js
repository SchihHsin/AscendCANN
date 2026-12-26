import { walkthrough } from "./walkthrough.js?rev=20261226-progress-ring";

const APP_URL = "./studio/";
const MINI_URL = "../ascstudio-mini/";
const ROUTE_REV = "20261227-demo-pager";
const LEARNING_PATH_PROMPT = "我会 Python，也理解 HWC 到 CHW。每天只有 15 分钟，我想从理解概念转为能核对模型的图像输入。请把熟悉的部分改成快速回顾，增加预处理顺序判断和模型输入签名核对，并把 NCHW 检查放到练习之后。";
const chapters = [
  {
    id: "learning", title: "让学习贴合当前需要与现有基础", cover: "从一张建议卡开始", summary: "从学习建议和关联探索出发，结合个人基础共创路径，再进入内容学习与实践。", art: "./assets/cover-learning.png", artAlt: "从学习建议出发，经过路径共创进入分步学习与实践的二维线描插画",
    voices: [
      { quote: "我觉得这个在主动学习过程是比较有帮助。", source: "王伟 · 昇腾计算基础软件开发部工程师 · 02:32" },
      { quote: "截图可以直接去那个对话框里搜索。我感觉这个功能挺实用。", source: "郑雨豪 · 02:29" },
      { quote: "这也挺好。嗯，这个认可。", source: "王伟 · 昇腾计算基础软件开发部工程师 · 02:34" },
    ],
    points: [
      { id: "recommend", title: "基于当前进度推荐下一步", note: "基于用户当前进度与开发问题，推荐下一步学习。", emphasis: "推荐下一步学习", description: "基于用户当前进度与开发问题，推荐下一步学习。", entry: "学习首页 · 主动建议卡", home: "classic", startView: "new-task", stage: "recommend" },
      { id: "related-exploration", title: "围绕关注主题，探索相关问题与路径", note: "通过可视化连线代替手动输入，自动生成学习 Prompt。", emphasis: "可视化连线", description: "通过可视化连线代替手动输入，自动生成学习 Prompt。", entry: "学习首页 · 关联探索", home: "combine" },
      { id: "co-create", title: "和 AI 一起调整学习路径", note: "结合个人基础和目标，和 AI 一起调整路径。", emphasis: "和 AI 一起调整路径", description: "结合个人基础和目标，和 AI 一起调整路径。", entry: "路径共创任务 · 发送调整需求并采纳建议", task: "图像输入预处理路径共创", group: "模型推理", stage: "path-prompt", prefill: LEARNING_PATH_PROMPT },
      { id: "resnet-path", title: "共创路径连接理解与实践", note: "让共创路径贯通理解、练习与结果核验。", emphasis: "理解、练习与结果核验", description: "让共创路径贯通理解、练习与结果核验。", entry: "ResNet50 离线推理初体验 · 追踪样例预处理实践节点", task: "ResNet50 离线推理初体验", group: "模型推理", stage: "resnet-practice" },
      { id: "composer-layout", title: "拖动输入框，调整对话位置", note: "通过拖动输入框切换对话布局，在保留 AI 陪伴的同时，获得更沉浸的学习体验。", emphasis: "更沉浸的学习体验", description: "通过拖动输入框切换对话布局，在保留 AI 陪伴的同时，获得更沉浸的学习体验。", entry: "ResNet50 离线推理初体验 · 学习任务对话", task: "ResNet50 离线推理初体验", group: "模型推理", stage: "resnet-entry" },
      { id: "point-and-say", title: "框选内容，直接指着说", note: "框选学习画布里的疑问区域，再通过文字或语音直接提问。", emphasis: "框选学习画布里的疑问区域", description: "框选学习画布里的疑问区域，再通过文字或语音直接提问。", entry: "ResNet50 学习画布 · 图解节点", task: "ResNet50 离线推理初体验", group: "模型推理", stage: "resnet-entry" },
    ],
  },
  {
    id: "development", title: "在开发过程中掌握知识", cover: "从图解理解到经验回流", summary: "围绕开发问题查看图解、动手处理，并把经验整理分享出去。", art: "./assets/cover-development.png", artAlt: "开发者围绕当前问题整理上下文、对比结果并理解原因的二维线描插画",
    voices: [
      { quote: "就比较方便，就比较直观……我看到这个地方为什么要这么做。", source: "王伟 · 昇腾计算基础软件开发部工程师 · 02:36–02:37" },
      { quote: "这个画布效果还是很不错的，且还能交互。", source: "王鹤锦 · 杭电研三学生 · 02:52" },
    ],
    points: [
      { id: "diagram", title: "打开图解看懂判断依据", note: "从关联图解看清排查线索与处理思路。", emphasis: "关联图解", description: "从关联图解看清排查线索与处理思路。", entry: "任务对话 · 定位尾块图解", task: "Add 算子精度差异排查", taskRoute: "AddCustom 精度异常", group: "CANN 自定义算子", stage: "diagram" },
      { id: "edit", title: "在示例副本里动手修改", note: "在可编辑的示例副本中尝试修改，原始材料继续保留，方便对照和回看。", emphasis: "可编辑的示例副本", description: "在可编辑的示例副本中尝试修改，原始材料继续保留，方便对照和回看。", entry: "任务内容 · 示例工作副本", task: "Add 算子精度差异排查", taskRoute: "AddCustom 精度异常", group: "CANN 自定义算子", stage: "draft" },
      { id: "return", title: "处理完成后回流经验", note: "完成处理后出现经验整理入口，让只留在个人对话中的经验有机会回到社区。", emphasis: "回到社区", description: "完成处理后出现经验整理入口，让只留在个人对话中的经验有机会回到社区。", entry: "任务完成 · 社区经验邀请", task: "Add 算子精度差异排查", taskRoute: "AddCustom 精度异常", group: "CANN 自定义算子", stage: "invite" },
      { id: "community", title: "把处理过程整理成社区经验", note: "将问题、尝试和验证情况整理为草稿，补充后再决定是否提交。", emphasis: "整理为草稿", description: "将问题、尝试和验证情况整理为草稿，补充后再决定是否提交。", entry: "社区经验 · 草稿审阅", task: "Add 算子精度差异排查", taskRoute: "AddCustom 精度异常", group: "CANN 自定义算子", stage: "community" },
      { id: "channels", title: "把经验带到更多平台", note: "同一份经验可按不同平台的表达方式整理，并提供 GitCode、CSDN 和抖音等分享入口。", emphasis: "GitCode、CSDN 和抖音", description: "同一份经验可按不同平台的表达方式整理，并提供 GitCode、CSDN 和抖音等分享入口。", entry: "社区经验 · 多渠道预览", task: "Add 算子精度差异排查", taskRoute: "AddCustom 精度异常", group: "CANN 自定义算子", stage: "channels" },
    ],
  },
  {
    id: "mobile", title: "让学习随时继续", cover: "把学习延伸到日常间隙", summary: "从电脑端收下知识，在手机上完成短读、安排定期回访，并主动发现新知。", art: "./assets/cover-mobile.png", artAlt: "在手机上查看学习内容、保存线索并继续学习的二维线描插画",
    voices: [
      { quote: "那挺不错的，因为有时候检索这些知识其实还是要花一些时间。", source: "王伟 · 昇腾计算基础软件开发部工程师 · 02:39" },
    ],
    points: [
      { id: "desktop-handoff", title: "从电脑端的一条回答，接上手机里的下一步", note: "入口就在正在处理的任务里", emphasis: "正在处理的任务里", description: "在 Agent 回答或学习内容里收下一条知识，标记感兴趣或还没弄懂，再选择即时送达或加入定期速览。", entry: "小程序 · 电脑端入口", route: "review-pending", mobile: true },
      { id: "instant-delivery", title: "电脑端选「现在看」，微信列表收到同一条知识", note: "让用户看清消息从哪里来", emphasis: "看清消息从哪里来", description: "发送后，手机微信会话列表出现带有知识标题的服务通知；手机样机与电脑端共用这一条内容。", entry: "小程序 · 即时学习", route: "review-instant", mobile: true },
      { id: "mobile-short-read", title: "手机短读卡，把一个知识点拆成几分钟", note: "把电脑上的内容整理成适合手机读的形式", emphasis: "适合手机读的形式", description: "从通知打开知识卡，用简明解释、重点和理解小题完成一次轻量学习；感兴趣或存疑也能继续保留。", entry: "小程序 · 知识短读卡", route: "wechat-notification/review", mobile: true },
      { id: "weekly-review", title: "把关注或存疑的内容，放进每周回访", note: "由用户选择主题、时间和授权", emphasis: "用户选择主题、时间和授权", description: "电脑端可将知识加入定期速览；手机端再选择主题、接收时间并确认订阅。", entry: "小程序 · 定期回访设置", route: "review-weekly-settings", mobile: true },
      { id: "weekly-briefing", title: "每周一条重点资讯，再补两张个性化卡片", note: "资讯与个人学习线索放在同一份速览里", emphasis: "同一份速览里", description: "速览用一条重点资讯开场，再优先带上电脑端安排的内容，并参考感兴趣或还没弄懂的信号。", entry: "小程序 · 每周速览", route: "review-briefing", mobile: true },
      { id: "discover", title: "没有当前任务，也能主动发现下一点新知", note: "知识推荐与主动探索互相补充", emphasis: "主动探索互相补充", description: "用户可以搜索、浏览分类或从推荐知识卡继续探索；发现的兴趣与问题还能成为之后回访的线索。", entry: "小程序 · 自主探索", route: "discover", mobile: true },
    ],
  },
];

const $ = selector => document.querySelector(selector);
const showcase = $("#showcase");
let frame = $("#demo-frame");
const params = new URLSearchParams(location.search);
const standalone = window.parent === window;
const pager = $("#point-pager");
pager.hidden = !standalone;
const inReport = window.parent !== window && params.get("report") === "1";
let currentChapter = Math.min(chapters.length - 1, Math.max(0, Number(params.get("chapter") || 1) - 1));
let currentPoint = Math.min(chapters[currentChapter].points.length - 1, Math.max(0, Number(params.get("pointIndex") || 0)));
let activePoint = null, menuOpen = false, loadingRevision = 0;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function updateCoverArt(chapter) {
  const image = $("#cover-art");
  image.src = chapter.art;
  image.alt = chapter.artAlt;
}

function updateAddress(view) {
  const url = new URL(location.href);
  url.searchParams.set("rev", ROUTE_REV);
  url.searchParams.set("chapter", String(currentChapter + 1));
  url.searchParams.set("pointIndex", String(currentPoint));
  if (view === "point" && handoff) url.searchParams.set("handoff", "1");
  else url.searchParams.delete("handoff");
  url.hash = view === "closing" ? "closing" : view === "cover" ? `chapter-${currentChapter + 1}` : `chapter-${currentChapter + 1}-${chapters[currentChapter].points[currentPoint].id}`;
  history.replaceState(null, "", url);
}

function buildCover() {
  const chapter = chapters[currentChapter];
  $("#cover-kicker").textContent = `用户旅程 · 章节 ${String(currentChapter + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}`;
  $("#cover-number").textContent = String(currentChapter + 1).padStart(2, "0");
  $("#cover-title").textContent = chapter.title;
  $("#cover-description").textContent = chapter.summary;
  const voices = $("#cover-voices");
  voices.replaceChildren();
  for (const voice of chapter.voices || []) {
    const item = document.createElement("figure");
    item.className = "cover-voice";
    const quote = document.createElement("blockquote");
    quote.textContent = `“${voice.quote}”`;
    const source = document.createElement("figcaption");
    source.textContent = voice.source;
    item.append(quote, source);
    voices.append(item);
  }
  voices.hidden = voices.childElementCount === 0;
  updateCoverArt(chapter);
  $("#cover-enter").textContent = currentChapter === chapters.length - 1 ? "进入小程序演示" : "进入本章";
  showcase.dataset.view = "cover";
  showcase.classList.remove("is-mobile");
  $("#mobile-return").hidden = true;
  $("#design-note").hidden = true;
  $("#chapter-menu").hidden = !menuOpen;
  $("#loading-state").hidden = true;
  updateAddress("cover");
  prepare(chapter.points[0]);
}

function renderPointMenu() {
  $("#menu-content").innerHTML = chapters.map((chapter, chapterIndex) => `
    <section class="menu-chapter">
      <button class="menu-chapter-title" type="button" data-chapter-cover="${chapterIndex}"><span>${String(chapterIndex + 1).padStart(2, "0")}</span><span>${escapeHTML(chapter.title)}</span></button>
      ${chapter.points.map((point, pointIndex) => `<button class="menu-point ${chapterIndex === currentChapter && pointIndex === currentPoint ? "is-current" : ""}" type="button" data-point="${chapterIndex}:${pointIndex}"><span>${chapterIndex + 1}.${pointIndex + 1}</span><span>${escapeHTML(point.title)}</span></button>`).join("")}
    </section>`).join("") + `<button class="menu-point menu-closing-item ${showcase.dataset.view === "closing" ? "is-current" : ""}" type="button" data-closing><span>✦</span><span>整体体验反馈</span></button>`;
  $("#chapter-menu").hidden = !menuOpen;
  $("#note-position").setAttribute("aria-expanded", String(menuOpen));
  $("#point-overview").setAttribute("aria-expanded", String(menuOpen));
}

function renderPointNote() {
  designNote.dataset.point = activePoint.id;
  designNote.dataset.chapter = chapters[currentChapter].id;
  for (const edge of ["left", "right", "top", "bottom"]) designNote.style.removeProperty(edge);
  const position = $("#note-position");
  if (handoff) position.textContent = "3.3 · 接续";
  else {
    const prefix = document.createElement("span");
    prefix.className = "note-sr";
    prefix.textContent = "设计点 ";
    position.replaceChildren(prefix, (currentChapter + 1) + "." + (currentPoint + 1));
  }
  position.setAttribute("aria-label", position.textContent + "，打开设计点目录");
  const noteText = $("#note-text");
  // The return to the desktop shares the phone chapter's 3.3 route.
  const { note, emphasis } = handoff
    ? { note: "内容和理解状态跨设备接续", emphasis: "跨设备接续" }
    : activePoint;
  $("#note-key").textContent = emphasis || activePoint.title;
  const emphasisStart = note.indexOf(emphasis);
  if (!emphasis || emphasisStart < 0) noteText.textContent = note;
  else {
    const emphasisEnd = emphasisStart + emphasis.length;
    const emphasized = document.createElement("strong");
    emphasized.textContent = emphasis;
    noteText.replaceChildren(
      document.createTextNode(note.slice(0, emphasisStart)),
      emphasized,
      document.createTextNode(note.slice(emphasisEnd)),
    );
  }
  foldNote(false);
  const points = chapters.flatMap(chapter => chapter.points);
  const page = points.indexOf(activePoint) + 1;
  $("#point-counter").textContent = String(page).padStart(2, "0") + " / " + points.length;
  const previousLabel = handoff ? "返回手机短读" : currentPoint === 0 ? "返回本章封面" : "上一个设计点";
  $("#note-prev").disabled = false;
  $("#note-prev").setAttribute("aria-label", previousLabel);
  $("#note-prev").title = previousLabel;
  const nextLabel = activePoint.id === "mobile-short-read" && !handoff ? "查看电脑端理解状态" : currentPoint < chapters[currentChapter].points.length - 1 ? "下一个设计点" : currentChapter < chapters.length - 1 ? "进入下一章封面" : "整体体验反馈";
  $("#note-next").setAttribute("aria-label", nextLabel);
  $("#note-next").title = nextLabel;
}

function styleStage(doc) {
  if (!doc?.head || doc.getElementById("pc-demo-stage")) return;
  const style = doc.createElement("style");
  style.id = "pc-demo-stage";
  style.textContent = `
    .tw-stage .composer.tw-area-composer { width:min(420px,calc(100% - 24px)); margin:0; right:auto; box-shadow:0 5px 20px #23294114; }
    .preview-foot .review-help { visibility:hidden; }
    .preview-foot { padding-bottom:42px; }
    .rv .rv-foot { margin-bottom:var(--deck-footer, 56px); }
  `;
  if (activePoint.id === "resnet-path") {
    style.textContent += `
      .app-frame .canvas-minimap.lh-minimap { top:66px; bottom:auto; width:90px; padding:4px; }
      .app-frame .lh-minimap .canvas-minimap-svg { height:42px; padding:2px; }
    `;
  }
  if (standalone && !activePoint.mobile) {
    style.textContent += `
      .workspace-grid.is-task-workspace.is-conversation-floating > .conversation-panel.is-composer-only {
        margin-bottom: var(--deck-footer);
      }
      .aw-universe .sky-footer,.lh-draft-controls { bottom:var(--deck-footer); }
    `;
  }
  if (designNote.dataset.chapter === "development") {
    // Reserve a stable space below the chat, including the invitation to share.
    // Keep it inside the guided frame so ordinary workspaces are unaffected.
    style.textContent += `
      .app-frame .workspace-grid:not(.is-conversation-floating) .conversation-panel > .composer-stack {
        margin-bottom: max(var(--deck-footer, 0px), var(--note-space));
      }
    `;
    fitNoteSpace(doc);
  }
  doc.head.append(style);
}

function isVisible(element) {
  return Boolean(element && element.getClientRects().length && !element.closest("[hidden]"));
}

function visibleButton(doc, selector, text) {
  return [...doc.querySelectorAll(selector)].find(button => isVisible(button) && (!text || button.textContent.replace(/\s+/g, " ").trim().includes(text))) || null;
}

function applyPcStage(point, doc) {
  if (point.id === "related-exploration") {
    return isVisible(doc.querySelector('.sky-node[data-field="training-topic"]')) && isVisible(doc.querySelector(".sky-composer textarea"));
  }
  if (point.id === "point-and-say" && !doc.querySelector(".is-conversation-floating")) {
    visibleButton(doc, '[aria-label="对话显示为底部浮窗"]')?.click();
    return false;
  }
  if (!point.stage) return true;
  const draftPanel = doc.querySelector(".community-draft-panel");
  if (point.stage !== "community" && point.stage !== "channels" && isVisible(draftPanel)) {
    const close = visibleButton(doc, 'button[aria-label="关闭社区经验草稿"]');
    if (close) { close.click(); return false; }
  }

  const ensureInvite = () => {
    if (isVisible(doc.querySelector('[aria-label="任务完成后的社区经验邀请"]')) || isVisible(doc.querySelector(".community-draft-card"))) return true;
    const complete = visibleButton(doc, ".cm-completion-trigger", "标记为已解决");
    if (complete) { complete.click(); return false; }
    const reopen = visibleButton(doc, "button.reopen-content");
    if (reopen) { reopen.click(); return false; }
    const allContents = visibleButton(doc, 'button[aria-label="查看本任务全部内容"]');
    if (allContents) { allContents.click(); return false; }
    const resolve = visibleButton(doc, "button", "标记为已解决");
    if (resolve) { resolve.click(); return false; }
    return false;
  };

  if (point.stage === "recommend") {
    // Let the walkthrough hover a card once the suggestions are ready.
    return [...doc.querySelectorAll(".new-task-home__card, .new-task-home__empty")].some(isVisible);
  }

  if (point.stage === "path-prompt") {
    const input = doc.querySelector('textarea[aria-label="继续提问"]');
    if (!isVisible(input)) return false;
    if (input.value.trim() === point.prefill) {
      input.blur();
      return isVisible(input.form.querySelector('button[type="submit"][aria-label="发送消息"]:enabled'));
    }
    const fillButton = visibleButton(doc, "button", "填入共创演示需求");
    if (fillButton) { fillButton.click(); return false; }
    return false;
  }

  if (point.stage === "resnet-entry") {
    const firstStepNode = visibleButton(doc, '[data-official-step="learning-official-step-image-classification"]');
    if (!visibleButton(doc, ".og-score-output") && firstStepNode?.getAttribute("aria-pressed") !== "true") {
      const firstStep = visibleButton(doc, ".task-suggestion-actions button", "从图像推理链路开始");
      if (firstStep) { firstStep.click(); return false; }
      return false;
    }
    if (!visibleButton(doc, ".og-score-output")) return false;
    const pointMode = doc.querySelector(".tw-point-mode");
    if (pointMode?.getAttribute("aria-pressed") === "true") {
      pointMode.click();
      return false;
    }
    return true;
  }

  if (point.stage === "resnet-practice") {
    const practiceNode = visibleButton(doc, '[data-official-step="learning-official-step-preprocess"]');
    if (practiceNode) {
      if (practiceNode.getAttribute("aria-pressed") !== "true") { practiceNode.click(); return false; }
      return Boolean(visibleButton(doc, "button", "运行形状检查"));
    }
    const pathButton = visibleButton(doc, ".task-suggestion-actions button", "查看目标学习路径");
    if (pathButton) { pathButton.click(); return false; }
    return false;
  }

  if (point.stage === "diagram") {
    const collapseWorkspace = visibleButton(doc, 'button[aria-label="收起任务内容工作区"]');
    if (collapseWorkspace) { collapseWorkspace.click(); return false; }
    return Boolean(isVisible(doc.querySelector(".conversation-panel")) && isVisible(doc.querySelector(".assistant-response")));
  }

  if (point.stage === "draft") return Boolean(visibleButton(doc, ".cm-code-editor"));

  if (point.stage === "invite") {
    if (visibleButton(doc, ".cm-completion-trigger")) return true;
    const allContents = doc.querySelector('button[aria-label="查看本任务全部内容"]');
    if (allContents) allContents.click();
    else visibleButton(doc, "button.reopen-content")?.click();
    return false;
  }

  if (point.stage === "community") {
    const overviewBack = visibleButton(doc, ".community-overview-back");
    if (overviewBack) { overviewBack.click(); return false; }
    if (isVisible(doc.querySelector('.community-draft-panel[aria-label="昇腾社区发布草稿"]')) || isVisible(doc.querySelector('.community-draft-panel[aria-label="社区经验草稿"]'))) return true;
    const generate = visibleButton(doc, ".community-entry-button", "生成草稿");
    if (generate) { generate.click(); return false; }
    const draftCard = visibleButton(doc, ".community-draft-card", "社区经验草稿已生成");
    if (draftCard) { draftCard.click(); return false; }
    if (!ensureInvite()) return false;
    return false;
  }

  if (point.stage === "channels") {
    if (isVisible(doc.querySelector(".community-draft-panel.is-channel-overview"))) return true;
    const channelLink = visibleButton(doc, ".community-channel-back");
    if (channelLink) { channelLink.click(); return false; }
    const generate = visibleButton(doc, ".community-entry-button", "生成草稿");
    if (generate) { generate.click(); return false; }
    const draftCard = visibleButton(doc, ".community-draft-card", "社区经验草稿已生成");
    if (draftCard) { draftCard.click(); return false; }
    if (!ensureInvite()) return false;
    return false;
  }

  return true;
}

const viewport = $("#demo-viewport");
const progress = $("#guide-progress");
function setProgress(fraction) {
  progress.style.setProperty("--progress", fraction);
}
let player, standby, guardTimer, handoff = false;
const mobilePoints = [0, 1, 2, 2, 3, 4, 5];
let expandedHeight = 0;

function fitNoteSpace(doc) {
  if (!doc?.documentElement || designNote.hidden) return;
  const scale = innerWidth / viewport.offsetWidth;
  const gap = parseFloat(getComputedStyle(designNote).getPropertyValue("--note-footer"));
  if (!designNote.classList.contains("is-folded")) expandedHeight = designNote.offsetHeight;
  doc.documentElement.style.setProperty("--note-space", Math.ceil((gap + expandedHeight + 10) / scale) + "px");
}

function sizeViewport() {
  // Keep the desktop drag targets available even in a narrow presentation panel.
  const scale = Math.min(1, innerWidth / 1180, innerHeight / 680);
  viewport.style.width = innerWidth / scale + "px";
  viewport.style.height = innerHeight / scale + "px";
  viewport.style.transform = "scale(" + scale + ")";
  if (standalone && activePoint && !activePoint.mobile && frame.contentDocument) {
    frame.contentDocument.documentElement.style.setProperty("--deck-footer", Math.ceil((matchMedia("(hover:none), (pointer:coarse), (max-width:640px)").matches ? 70 : 56) / scale) + "px");
  }
  if (activePoint && designNote.dataset.chapter === "development" && frame.contentDocument) fitNoteSpace(frame.contentDocument);
}
window.addEventListener("resize", sizeViewport);
sizeViewport();

function playbackState(status) {
  cancelAutoFold();
  showcase.dataset.playback = status;
  if (status === "loading" || status === "running") pager.classList.remove("show");
  $("#play-state").textContent = ({
    loading: "准备中", ready: "准备就绪", running: "演示中", paused: "已暂停",
    manual: "自由操作", done: "演示结束", retry: "可重试",
  })[status];
  const play = $("#note-play");
  const label = ({
    loading: "播放", ready: "播放", running: "暂停", paused: "继续", retry: "重试",
  })[status] || "重播";
  play.disabled = status === "loading";
  play.title = label + "（空格键）";
  play.setAttribute("aria-label", label);
  play.querySelector("path").setAttribute("d", status === "running" ? "M7 4v12M13 4v12"
    : ["loading", "ready", "paused", "done", "manual"].includes(status) ? "M6 4 16 10 6 16Z"
    : "M3.4 4v4.7h4.7M4 8a6.4 6.4 0 1 1 .5 5.2");
  if (status === "retry" || (status === "paused" && !menuOpen)) foldNote(false);
  if (status === "done" || status === "manual") {
    foldTimer = setTimeout(autoFold, status === "done" ? 1600 : 0);
  }
}

function cancelPoint() {
  cancelAutoFold();
  clearTimeout(guardTimer);
  player?.stop();
  player = null;
  setProgress(0);
  loadingRevision++;
}

function togglePlayback() {
  if (["paused", "running", "ready"].includes(showcase.dataset.playback)) player?.toggle();
  else loadPoint(currentChapter, currentPoint, handoff);
}

function demoUrl(point, returning = false) {
  const url = new URL(point.mobile ? MINI_URL : APP_URL, location.href);
  if (point.mobile) {
    url.searchParams.set("guided", ROUTE_REV);
    // The outer showcase or report owns paging, including the phone handoff.
    if (inReport || standalone) url.searchParams.set("report", "1");
    url.hash = returning ? "review-handoff/review" : point.route;
  } else {
    url.searchParams.set("showcaseRev", ROUTE_REV);
    url.searchParams.set("showcasePoint", point.id);
    if (point.task) url.searchParams.set("task", point.taskRoute || point.task);
    else url.searchParams.set("home", point.home || "classic");
  }
  return url.href;
}

// Only one upcoming desktop page is prepared. It never plays, receives focus
// or writes to the user's workspace while it waits.
function prepare(point) {
  standby?.remove();
  standby = null;
  if (!point || point.mobile || navigator.connection?.saveData) return;
  if (document.readyState !== "complete") {
    const revision = loadingRevision;
    window.addEventListener("load", () => {
      if (revision === loadingRevision) prepare(point);
    }, { once: true });
    return;
  }
  const next = document.createElement("iframe");
  next.className = "demo-frame is-warming";
  next.inert = true;
  next.setAttribute("aria-hidden", "true");
  next.tabIndex = -1;
  next.src = demoUrl(point);
  standby = next;
  viewport.append(next);
}

function retry(revision) {
  if (revision !== loadingRevision) return;
  cancelPoint();
  $("#loading-state").hidden = true;
  showcase.dataset.view = "stage";
  playbackState("retry");
}

function begin(point, revision) {
  if (revision !== loadingRevision || player) return;
  clearTimeout(guardTimer);
  $("#loading-state").hidden = true;
  showcase.dataset.view = "stage";
  bindFrameKeyboard(frame.contentDocument);
  const nested = frame.contentDocument.querySelector("#desktop-demo-frame");
  if (nested) {
    bindFrameKeyboard(nested.contentDocument);
    nested.onload = () => bindFrameKeyboard(nested.contentDocument);
  }
  player = walkthrough({
    frame, id: handoff ? "understanding-handoff" : point.id, cursor: $("#guide-cursor"),
    onProgress: setProgress,
    onState: playbackState,
  });
  if (menuOpen) player.pause();
  prepare(chapters[currentChapter].points[currentPoint + 1]);
}

function stagePoint(point, revision, attempt = 0) {
  if (revision !== loadingRevision) return;
  const doc = frame.contentDocument;
  if (!doc || attempt >= 65) return retry(revision);
  if (!attempt) {
    sizeViewport();
    styleStage(doc);
    bindFrameKeyboard(doc);
  }
  if (point.mobile ? doc.querySelector("#screen") : doc.querySelector(".app-frame") && applyPcStage(point, doc)) {
    begin(point, revision);
    return;
  }
  setTimeout(() => stagePoint(point, revision, attempt + 1), 85);
}

function loadPoint(chapterIndex = currentChapter, pointIndex = currentPoint, returning = false) {
  cancelPoint();
  const revision = loadingRevision;
  currentChapter = chapterIndex;
  currentPoint = pointIndex;
  handoff = returning;
  activePoint = chapters[currentChapter].points[currentPoint];
  menuOpen = false;
  renderPointMenu();
  showcase.dataset.view = "loading";
  showcase.classList.toggle("is-mobile", Boolean(activePoint.mobile));
  $("#design-note").hidden = false;
  $("#mobile-return").hidden = !activePoint.mobile;
  $("#loading-state").hidden = false;
  playbackState("loading");
  renderPointNote();
  updateAddress("point");
  const target = demoUrl(activePoint, returning);
  const next = standby?.src === target ? standby : document.createElement("iframe");
  const prepared = next === standby;
  if (!prepared) standby?.remove();
  standby = null;
  const start = () => {
    if (revision !== loadingRevision || next !== frame) return;
    next.onload = null;
    stagePoint(activePoint, revision);
  };
  guardTimer = setTimeout(() => retry(revision), 9500);
  next.id = "demo-frame";
  next.className = "demo-frame";
  next.title = frame.title;
  next.allow = frame.allow;
  next.inert = false;
  next.removeAttribute("aria-hidden");
  next.removeAttribute("tabindex");
  const previous = frame;
  frame = next;
  next.onload = start;
  next.onerror = () => retry(revision);
  if (prepared) {
    previous.remove();
    if (next.contentDocument?.querySelector(".app-frame")) start();
  } else {
    next.src = target;
    previous.replaceWith(next);
  }
}

// Only the current phone frame may request navigation in the enclosing presentation.
window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow || !activePoint?.mobile) return;
  if (event.data?.type === "ascstudio-mini-overview") return requestOverview();
  if (event.data?.type !== "ascstudio-mini-review-step" || showcase.dataset.view !== "stage") return;
  const index = event.data.index;
  const point = mobilePoints[index];
  if (point == null || (point === currentPoint && handoff === (index === 3))) return;
  cancelPoint();
  currentPoint = point;
  handoff = index === 3;
  activePoint = chapters[currentChapter].points[currentPoint];
  renderPointMenu();
  renderPointNote();
  updateAddress("point");
  begin(activePoint, loadingRevision);
});

function showChapterCover(index) {
  cancelPoint();
  standby?.remove();
  standby = null;
  activePoint = null;
  currentChapter = Math.max(0, Math.min(chapters.length - 1, index));
  currentPoint = 0;
  menuOpen = false;
  buildCover();
}

function showClosingPage() {
  cancelPoint();
  standby?.remove();
  standby = null;
  activePoint = null;
  currentChapter = chapters.length - 1;
  currentPoint = chapters[currentChapter].points.length - 1;
  menuOpen = false;
  showcase.dataset.view = "closing";
  showcase.classList.remove("is-mobile");
  $("#mobile-return").hidden = true;
  $("#design-note").hidden = true;
  $("#loading-state").hidden = true;
  renderPointMenu();
  updateAddress("closing");
}

function nextPoint() {
  if (activePoint?.id === "mobile-short-read" && !handoff) return loadPoint(currentChapter, currentPoint, true);
  if (currentPoint < chapters[currentChapter].points.length - 1) loadPoint(currentChapter, currentPoint + 1);
  else if (currentChapter < chapters.length - 1) showChapterCover(currentChapter + 1);
  else showClosingPage();
}

function previousPoint() {
  if (handoff) return loadPoint(currentChapter, currentPoint);
  if (activePoint?.id === "weekly-review") return loadPoint(currentChapter, currentPoint - 1, true);
  if (currentPoint > 0) loadPoint(currentChapter, currentPoint - 1);
  else showChapterCover(currentChapter);
}

function handleShowcaseKeydown(event) {
  if (event.key === "Escape" && menuOpen) { closePointMenu(); return; }
  if (menuOpen || event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Escape" && designNote.contains(event.target)) { foldNote(true); return; }
  const pageKey = ["PageUp", "PageDown"].includes(event.key);
  if (!pageKey && (event.target.closest?.("input,textarea,select,[contenteditable=true],[role=textbox],[role=slider],[role=spinbutton],[role=menu],[role=listbox],[role=tree]") ||
      event.target.ownerDocument?.getSelection()?.isCollapsed === false)) return;
  if (event.key.toLowerCase() === "o") {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!event.repeat) requestOverview();
    return;
  }
  if (event.shiftKey) return;
  const view = showcase.dataset.view;
  const stage = view === "stage" || view === "loading";
  if (event.key === " " && stage && !event.target.closest?.("button,[role=button]")) {
    event.preventDefault();
    if (!event.repeat && player) togglePlayback();
    return;
  }
  const forward = ["PageDown", "ArrowRight", "ArrowDown"].includes(event.key);
  const backward = ["PageUp", "ArrowLeft", "ArrowUp"].includes(event.key);
  if (!forward && !backward && !(view === "cover" && event.key === "Enter" && !event.target.closest?.("button"))) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.repeat) return;
  if (stage) { $(forward ? "#note-next" : "#note-prev").click(); return; }
  if (view === "closing") {
    if (backward) $("#closing-back").click();
    else showChapterCover(0);
  } else if (backward) {
    const previous = (currentChapter + chapters.length - 1) % chapters.length;
    loadPoint(previous, chapters[previous].points.length - 1);
  } else loadPoint(currentChapter, 0);
}

// Pointer coordinates can originate in the scaled workspace or its nested phone demo.
function revealPager(event) {
  if (!event.isTrusted || event.pointerType !== "mouse" || event.buttons) return;
  let y = event.clientY, view = event.view;
  while (view && view !== window) {
    const rect = view.frameElement?.getBoundingClientRect();
    if (!rect || !view.innerHeight) return;
    y = rect.top + y * rect.height / view.innerHeight;
    view = view.parent;
  }
  pager.classList.toggle("show", y >= innerHeight - 96 && !designNote.contains(event.target));
}

function bindFrameKeyboard(doc) {
  if (standalone) doc?.addEventListener("pointermove", revealPager, true);
  doc?.addEventListener("keydown", handleShowcaseKeydown, true);
}

let menuTrigger = null;
function openPointMenu(event) {
  cancelAutoFold();
  menuTrigger = event?.currentTarget || document.activeElement;
  menuOpen = true;
  player?.pause();
  renderPointMenu();
  $("#menu-close").focus({ preventScroll: true });
}

function closePointMenu() {
  menuOpen = false;
  renderPointMenu();
  menuTrigger?.focus({ preventScroll: true });
  menuTrigger = null;
}

function requestOverview() {
  if (inReport) {
    // Local-file reports have an opaque origin. Send only a navigation request.
    window.parent.postMessage({ type: "ascstudio-report-overview" }, document.referrer ? new URL(document.referrer).origin : "*");
    return;
  }
  openPointMenu();
}

const designNote = $("#design-note");
const noteCard = $("#note-card");
let noteDrag = null, foldTimer, suppressClick = false;

function cancelAutoFold() {
  clearTimeout(foldTimer);
  designNote.removeEventListener("pointerleave", autoFold);
}

function autoFold() {
  if (menuOpen || noteDrag || designNote.querySelector(":focus-visible")) return;
  if (matchMedia("(hover: hover)").matches && designNote.matches(":hover")) {
    designNote.addEventListener("pointerleave", autoFold, { once: true });
    return;
  }
  foldNote(true);
}

function keepNoteInView() {
  if (designNote.hidden || !designNote.style.left) return;
  const box = designNote.getBoundingClientRect();
  designNote.style.left = Math.max(0, Math.min(box.left, innerWidth - box.width)) + "px";
  designNote.style.top = Math.max(0, Math.min(box.top, innerHeight - box.height)) + "px";
}

function foldNote(folded) {
  cancelAutoFold();
  const restoreFocus = !folded && document.activeElement === $("#note-position");
  designNote.classList.toggle("is-folded", folded);
  noteCard.setAttribute("aria-expanded", String(!folded));
  const action = folded ? "展开讲解" : "收起讲解";
  noteCard.title = action + "，可拖动";
  noteCard.setAttribute("aria-label", [
    $("#note-position").textContent, $(folded ? "#note-key" : "#note-text").textContent, action,
  ].join("，"));
  keepNoteInView();
  if (!folded && showcase.dataset.view === "stage" && designNote.dataset.chapter === "development") fitNoteSpace(frame.contentDocument);
  if (restoreFocus) noteCard.focus({ preventScroll: true });
}

window.addEventListener("resize", keepNoteInView);
$("#note-position").addEventListener("click", event => {
  if (menuOpen) closePointMenu();
  else openPointMenu(event);
});
noteCard.addEventListener("click", event => {
  if (suppressClick && event.detail) return;
  if (menuOpen) closePointMenu();
  foldNote(!designNote.classList.contains("is-folded"));
});

noteCard.addEventListener("pointerdown", event => {
  if (event.button !== 0 || designNote.hidden || !event.isPrimary) return;
  cancelAutoFold();
  suppressClick = false;
  const rect = designNote.getBoundingClientRect();
  noteDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top, moved: false, rect };
  noteCard.setPointerCapture(event.pointerId);
});

noteCard.addEventListener("pointermove", event => {
  if (!noteDrag || event.pointerId !== noteDrag.pointerId) return;
  if (!noteDrag.moved && Math.hypot(event.clientX - noteDrag.startX, event.clientY - noteDrag.startY) < 5) return;
  if (!noteDrag.moved) {
    noteDrag.moved = true;
    designNote.style.left = `${noteDrag.rect.left}px`;
    designNote.style.top = `${noteDrag.rect.top}px`;
    designNote.style.right = "auto";
    designNote.style.bottom = "auto";
    designNote.classList.add("is-dragging");
  }
  event.preventDefault();
  const rect = designNote.getBoundingClientRect();
  const left = Math.min(Math.max(0, event.clientX - noteDrag.offsetX), Math.max(0, window.innerWidth - rect.width));
  const top = Math.min(Math.max(0, event.clientY - noteDrag.offsetY), Math.max(0, window.innerHeight - rect.height));
  designNote.style.left = `${left}px`;
  designNote.style.top = `${top}px`;
});

function finishNoteDrag(event) {
  if (!noteDrag || event.pointerId !== noteDrag.pointerId) return;
  suppressClick = noteDrag.moved;
  noteDrag = null;
  designNote.classList.remove("is-dragging");
  if (noteCard.hasPointerCapture(event.pointerId)) noteCard.releasePointerCapture(event.pointerId);
}

noteCard.addEventListener("pointerup", finishNoteDrag);
noteCard.addEventListener("pointercancel", finishNoteDrag);
noteCard.addEventListener("lostpointercapture", finishNoteDrag);

$("#cover-enter").addEventListener("click", () => loadPoint(currentChapter, 0));
$("#cover-index").addEventListener("click", openPointMenu);
$("#closing-back").addEventListener("click", () => loadPoint(chapters.length - 1, chapters[chapters.length - 1].points.length - 1));
$("#closing-index").addEventListener("click", openPointMenu);
$("#closing-home").addEventListener("click", () => showChapterCover(0));
if (standalone) {
  document.addEventListener("pointermove", revealPager, true);
  document.addEventListener("pointerleave", () => pager.classList.remove("show"));
  $("#point-overview").addEventListener("click", event => menuOpen ? closePointMenu() : openPointMenu(event));
  $("#point-fullscreen").addEventListener("click", () => $("#fullscreen-button").click());
}
$("#note-play").addEventListener("click", togglePlayback);
$("#note-next").addEventListener("click", nextPoint);
$("#note-prev").addEventListener("click", previousPoint);
$("#menu-close").addEventListener("click", closePointMenu);
$("#mobile-return").addEventListener("click", () => showChapterCover(2));
$("#fullscreen-button").addEventListener("click", async () => {
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); } catch { /* Fullscreen may be unavailable in the embedded preview. */ }
});
$("#menu-content").addEventListener("click", event => {
  const pointButton = event.target.closest("[data-point]");
  const chapterButton = event.target.closest("[data-chapter-cover]");
  const closingButton = event.target.closest("[data-closing]");
  if (pointButton) { const [chapterIndex, pointIndex] = pointButton.dataset.point.split(":").map(Number); loadPoint(chapterIndex, pointIndex); }
  else if (chapterButton) showChapterCover(Number(chapterButton.dataset.chapterCover));
  else if (closingButton) showClosingPage();
});
document.addEventListener("keydown", handleShowcaseKeydown);

renderPointMenu();
const deepLink = location.hash.match(/^#chapter-(\d+)-([a-z0-9-]+)$/i);
if (location.hash === "#closing") showClosingPage();
else if (deepLink) {
  const pointId = deepLink[2] === "understanding-handoff" ? "weekly-review" : deepLink[2];
  const chapterIndex = chapters.findIndex(chapter => chapter.points.some(point => point.id === pointId));
  const pointIndex = chapterIndex >= 0 ? chapters[chapterIndex].points.findIndex(point => point.id === pointId) : -1;
  if (pointIndex >= 0) loadPoint(chapterIndex, pointIndex, pointId === "mobile-short-read" && (params.has("handoff") || deepLink[2] === "understanding-handoff"));
  else buildCover();
} else buildCover();
