/* global window, document, history, location, navigator, CustomEvent */
(function () {
  "use strict";

  const D = window.CANN_HUB_DATA;
  const main = document.getElementById("view-root");
  const header = document.getElementById("siteHeader");
  const modalRoot = document.getElementById("modal-root");
  const searchRoot = document.getElementById("search-root");
  const mobileNav = document.getElementById("mobileNav");
  const footerSource = document.getElementById("footerSource");
  const footerLinks = document.getElementById("footerLinks");
  const toastEl = document.getElementById("toast");

  if (!D) {
    main.innerHTML = '<div class="boot-state"><p>课程数据尚未载入，请刷新页面或检查 data/site-data.js。</p></div>';
    return;
  }

  const VIEWS = ["overview", "learn", "teach", "contribute", "materials"];
  const TEACH_TABS = [
    ["bootcamp", "起航营通识类", "#5b6df5"],
    ["topics", "起航营专题", "#1399b5"],
    ["traditional", "CANN接入传统课程案例", "#6e59e7"],
    ["brand-general", "CANN通识品牌课", "#b98127"],
    ["brand-professional", "CANN专业品牌课", "#c15a7a"],
  ];
  const MATERIAL_TABS = [
    ["research", "科研案例"],
    ["blogs", "技术博客"],
  ];
  const state = {
    view: "overview",
    learnTrack: (D.tracks && D.tracks[0] && D.tracks[0].id) || "training",
    teachTab: "bootcamp",
    materialsTab: "research",
    blogCat: "all",
    blogLimit: 8,
    mobileOpen: false,
    searchResults: [],
    lastTrigger: null,
  };
  let searchItems = [];
  let toastTimer = null;
  let lastHash = "";

  /* ------------------------------------------------------------------ */
  /* Tiny helpers and icon set                                           */
  /* ------------------------------------------------------------------ */

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"></path>',
    close: '<path d="M6 6l12 12M18 6 6 18"></path>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"></path>',
    "arrow-up-right": '<path d="M7 17 17 7M7 7h10v10"></path>',
    chevron: '<path d="m9 18 6-6-6-6"></path>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"></path><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"></path>',
    "book-open": '<path d="M2 4.5h6a4 4 0 0 1 4 4V21a4 4 0 0 0-4-4H2V4.5ZM22 4.5h-6a4 4 0 0 0-4 4V21a4 4 0 0 1 4-4h6V4.5Z"></path>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"></path><path d="m3 12 9 5 9-5M3 17l9 5 9-5"></path>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"></path><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"></path>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="2"></rect><rect x="9" y="9" width="6" height="6" rx="1"></rect><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"></path>',
    phone: '<rect x="6" y="2.5" width="12" height="19" rx="3"></rect><path d="M10 18.5h4"></path>',
    bars: '<path d="M5 20V11M12 20V5M19 20v-8"></path>',
    clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
    users: '<path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="8" r="3"></circle><path d="M22 20v-2a4 4 0 0 0-3-3.87M16 4.13a3 3 0 0 1 0 7.74"></path>',
    flag: '<path d="M5 21V4M5 4c4-2 7 2 12 0v10c-5 2-8-2-12 0"></path>',
    graduation: '<path d="m2 9 10-5 10 5-10 5L2 9Z"></path><path d="M6 11.5V16c3 2 9 2 12 0v-4.5M22 9v5"></path>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"></path>',
    message: '<path d="M21 12a8 8 0 0 1-8 8H5l-3 2 1.4-5.2A8 8 0 1 1 21 12Z"></path>',
    bug: '<rect x="8" y="7" width="8" height="13" rx="4"></rect><path d="M9 5.5 7.5 3M15 5.5 16.5 3M3 11h5M16 11h5M3 17h5M16 17h5M12 8v10"></path>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path><path d="M14 2v6h6M8 13h8M8 17h6"></path>',
    terminal: '<path d="m4 17 6-5-6-5M12 19h8"></path>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"></path>',
    link: '<path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.4 4.5"></path><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07l1.43-1.43"></path>',
    target: '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1"></circle>',
    certificate: '<circle cx="12" cy="8" r="5"></circle><path d="m8.5 12.5-1 9 4.5-2 4.5 2-1-9"></path>',
    play: '<path d="m8 5 11 7-11 7V5Z"></path>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect>',
    bulb: '<path d="M9 18h6M10 22h4M8 14a6 6 0 1 1 8 0c-1 .8-1.3 1.6-1.3 2.5H9.3c0-.9-.3-1.7-1.3-2.5Z"></path>',
    dot: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"></circle>',
  };

  function icon(name, size) {
    const n = size || 18;
    return (
      '<span class="icon" aria-hidden="true"><svg width="' + n + '" height="' + n +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || ICONS.dot) + "</svg></span>"
    );
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function safeUrl(url) {
    const u = String(url || "");
    if (/^(https?:\/\/(?!javascript:)|mailto:|#|\/|\.\.?\/)/i.test(u)) return u;
    return "#";
  }

  function extAttrs(url) {
    return /^https?:\/\//i.test(String(url || "")) ? ' target="_blank" rel="noopener noreferrer"' : "";
  }

  function linkHtml(url, label, className) {
    const u = safeUrl(url);
    const cls = className ? ' class="' + className + '"' : "";
    return '<a' + cls + ' href="' + esc(u) + '"' + extAttrs(u) + ">" + label + "</a>";
  }

  function formatDuration(value) {
    return String(value || "")
      .replace(/^~/, "约 ")
      .replace(/h\b/gi, " 小时")
      .replace(/\s+/g, " ")
      .trim();
  }

  function starText(n) {
    const count = Math.max(0, Math.min(3, Number(n) || 2));
    return "★".repeat(count) + "☆".repeat(3 - count);
  }

  function syncStamp() {
    try {
      const d = new Date(D.meta.generatedAt);
      return new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(d);
    } catch (e) {
      return "";
    }
  }

  function sourceLink(path) {
    const branch = encodeURIComponent(D.meta.source.branch || "master");
    return D.meta.source.url + "/blob/" + branch + "/" + String(path || "").split("/").map(encodeURIComponent).join("/");
  }

  function tagPills(tags) {
    const styles = ["amber", "green", "purple"];
    return (tags || []).map(function (tag, index) {
      return '<span class="pill pill-' + styles[index % styles.length] + '">' + esc(tag) + "</span>";
    }).join("");
  }

  function levelBadge(level) {
    const safe = ["初阶", "进阶", "高阶"].indexOf(level) >= 0 ? level : "进阶";
    return '<span class="pill level level-' + safe + '">' + esc(safe) + "</span>";
  }

  function pageHero(title, subtitle) {
    return (
      '<header class="hero-band page-hero"><div class="container hero-center">' +
      '<h1 class="hero-title">' + esc(title) + "</h1>" +
      '<p class="hero-lead">' + esc(subtitle) + "</p>" +
      "</div></header>"
    );
  }

  function sectionHead(title, desc) {
    return (
      '<div class="section-head">' +
      "<h2>" + esc(title) + "</h2>" +
      (desc ? "<p>" + esc(desc) + "</p>" : "") +
      "</div>"
    );
  }

  function findTrack(id) {
    return (D.tracks || []).find(function (t) { return t.id === id; }) || D.tracks[0];
  }

  function totalStagesText() {
    const n = D.meta.stageTotal || 17;
    return n + " 个学习阶段";
  }

  /* ------------------------------------------------------------------ */
  /* Overview                                                            */
  /* ------------------------------------------------------------------ */

  function renderOverview() {
    const first = D.firstCourse || {};
    const news = (D.news || []).slice(0, 3);
    const tracks = D.tracks || [];
    const source = D.meta.source || {};
    const teaching = D.teaching || {};
    const atomic = teaching.atomic || { total: 135, levels: [] };
    const collab = teaching.collaboration || [];
    const stats = D.meta.stats || {};

    const newsHtml = news.length
      ? news.map(function (n, i) {
          return (
            '<button class="news-item" type="button" data-action="open-news" data-index="' + i + '">' +
            '<span class="news-main">' +
            '<span class="news-title-row"><span class="news-title">' + esc(n.title) + "</span>" +
            '<span class="news-tag ' + esc(String(n.tag || "NEW").toLowerCase()) + '">' + esc(n.tag || "NEW") + "</span></span>" +
            '<span class="news-desc">' + esc(n.desc || n.text || "") + "</span></span>" +
            '<time class="news-date">' + esc(n.date) + "</time></button>"
          );
        }).join("")
      : '<p class="empty-note">源仓库暂无最新动态。</p>';

    const scenarioHtml = tracks.map(function (t) {
      return (
        '<button class="scenario-card" type="button" style="--track-color:' + esc(t.color) + '" ' +
        'data-action="open-track" data-track="' + esc(t.id) + '" aria-label="查看' + esc(t.name) + '学习路线">' +
        "<h3>" + esc(t.name) + "</h3>" +
        '<p class="scenario-audience">' + esc(t.audience) + "</p>" +
        '<p class="scenario-output"><span>核心产出：</span>' + esc(t.output) + "</p>" +
        '<p class="scenario-duration">学习时长：<b>' + esc(formatDuration(t.duration)) + "</b></p>" +
        "</button>"
      );
    }).join("");

    const teachingTiles = [
      {
        cls: "teach-bg-1", title: "启航营",
        desc: "短期集训：从一天营到四周营，理论与实践 1:1 配对，快速入门与实战。",
        role: "零基础学生", color: "#1689e8", action: "go-teach-tab", tab: "bootcamp", iconName: "flag",
      },
      {
        cls: "teach-bg-2", title: "传统学科教程",
        desc: "学科融入：CANN 知识融入大学传统学分课程，换芯不换课。",
        role: "高校教师", color: "#1e9e86", action: "go-teach-tab", tab: "traditional", iconName: "graduation",
      },
      {
        cls: "teach-bg-3", title: "学分课",
        desc: "把 CANN 与昇腾技术体系融入本科及研究生培养链路。",
        role: "学生开发者", color: "#c88812", action: "go-teach-tab", tab: "brand-general", iconName: "certificate",
      },
      {
        cls: "teach-bg-4", title: "教材区",
        desc: "双教材支撑课程体系，将原子课程按教材体例系统化组织。",
        role: "高校学生 / 教师", color: "#7e50ce", action: "open-books", iconName: "book-open",
      },
      {
        cls: "teach-bg-5", title: "原子课程",
        desc: "135 门原子课，技术栈四层 × 难度三级的可组合教学积木。",
        role: "高校学生 / 教师", color: "#d16b2e", action: "open-atomic", iconName: "layers",
      },
      {
        cls: "teach-bg-6", title: "课程共建专区",
        desc: "高校教师与 CANN 社区共建的计算机系统核心课程系列。",
        role: "高校教师 / 社区", color: "#2876cf", action: "go-collab", iconName: "users",
      },
    ];

    const tileHtml = teachingTiles.map(function (tile) {
      const attrs = ' data-action="' + tile.action + '"' +
        (tile.tab ? ' data-tab="' + tile.tab + '"' : "");
      return (
        '<button class="teach-tile ' + tile.cls + '" type="button" style="--role-color:' + tile.color + '"' + attrs + ">" +
        '<span class="tile-arrow">' + icon("arrow-up-right", 16) + "</span>" +
        "<h3>" + tile.title + "</h3><p>" + tile.desc + "</p>" +
        '<span class="role-tag">' + tile.role + "</span></button>"
      );
    }).join("");

    const kmRows = (D.knowledgeMap || []).map(function (lane, laneIndex) {
      return (
        '<div class="km-lane">' + esc(lane.name) + "</div>" +
        (lane.levels || [[], [], []]).map(function (links, levelIndex) {
          const visible = (links || []).slice(0, 3);
          let inner = visible.length
            ? visible.map(function (l) {
                return '<a class="km-link" href="' + esc(safeUrl(l.path)) + '"' + extAttrs(l.path) + ">" + esc(l.title) + "</a>";
              }).join("")
            : '<span class="km-empty">正在补充</span>';
          if ((links || []).length > 3) {
            inner += '<button class="km-more" type="button" data-action="open-km" data-lane="' + laneIndex +
              '" data-level="' + levelIndex + '">查看全部 ' + links.length + " 门 →</button>";
          }
          return '<div class="km-cell">' + inner + "</div>";
        }).join("")
      );
    }).join("");

    const ecosystem = D.ecosystem || [];
    const practice = ecosystem.filter(function (x) { return /CANNJudge|CANNLab|大赛/.test(x.title || ""); }).slice(0, 3);
    const practiceHtml = practice.map(function (x, i) {
      const badge = /大赛/.test(x.title) ? "比赛" : "练习";
      return (
        '<a class="learning-card" href="' + esc(safeUrl(x.url)) + '"' + extAttrs(x.url) + ">" +
        '<span class="resource-top"><span class="resource-tag">' + badge + "</span></span>" +
        "<h3>" + esc(x.title) + "</h3>" +
        "<p>" + esc(x.desc) + "</p>" +
        '<span class="go-arrow">' + icon("arrow-up-right", 18) + "</span></a>"
      );
    }).join("");

    const pathSkill = (D.links && D.links.pathSkill) || "downloads/cann-learning-journey-gitcode.zip";

    return (
      '<section class="view view-overview" aria-labelledby="overviewTitle">' +
      '<div class="hero-band overview-hero">' +
      '<span class="hero-dots" aria-hidden="true"></span>' +
      '<div class="container hero-center">' +
      '<h1 class="hero-title" id="overviewTitle">CANN Learning Hub</h1>' +
      '<p class="hero-lead">' + esc(D.intro) + "</p>" +
      '<div class="hero-actions">' +
      '<button class="btn btn-lg" type="button" data-action="scroll-map">浏览完整课程体系</button>' +
      '<button class="btn btn-lg btn-outline" type="button" data-action="open-prereqs">前置基础清单</button>' +
      "</div></div>" +
      '<div class="container overview-lead-grid">' +
      '<article class="feature-card">' +
      '<span class="feature-kicker">' + esc(first.eyebrow || "CANN 第一课") + "</span>" +
      '<h2 class="feature-title">' + esc(first.title || "CANN 基础（第一课）") + "</h2>" +
      '<p class="feature-meta"><span>难度：<b>' + esc(first.level || "入门级") + "</b></span>" +
      "<span>预计时长：<b>" + esc(first.duration || "约 2 小时") + "</b></span></p>" +
      '<p class="feature-desc">' + esc(first.desc || "") + "</p>" +
      '<div class="feature-actions">' +
      '<a class="btn" href="' + esc(safeUrl(first.online || first.path)) + '"' + extAttrs(first.online || first.path) + '>' +
      "开始学习" + icon("arrow", 14) + "</a>" +
      '<button class="detail-link" type="button" data-action="open-first">查看课程目录</button>' +
      "</div></article>" +
      '<aside class="news-panel" aria-label="课程动态">' +
      '<div class="news-head"><h2>课程动态</h2>' +
      '<button class="news-all" type="button" data-action="open-news-all">全部动态 &gt;</button></div>' +
      '<div class="news-list">' + newsHtml + "</div></aside></div>" +
      '<div class="container source-note"><span class="status-dot"></span>同步源：GitCode <b>' + esc(source.display || source.name || "") +
      "</b><span>·</span>master <b>" + esc(source.commit || "") + "</b><span>·</span>同步于 " + esc(syncStamp()) + "</div>" +
      "</div>" +
      '<div class="container overview-main">' +
      '<section class="ov-section" aria-labelledby="scenarioTitle">' +
      '<div class="section-head"><h2 id="scenarioTitle">应用场景来学习</h2>' +
      "<p>按你关心的场景选一个方向深入，五条主线互不冲突，可以都学，也可以只学一条</p></div>" +
      '<div class="scenarios-panel">' +
      '<div class="scenarios-intro"><h3>挑一条技术主线</h3>' +
      "<p>" + esc((D.tracks || []).length + " 条主线、" + totalStagesText() + "，都从「CANN 基础」起步") + "</p>" +
      '<button class="btn" type="button" data-action="open-track" data-track="' + esc(state.learnTrack) + '">查看完整课程路线</button></div>' +
      '<div class="scenario-grid">' + scenarioHtml + "</div></div></section>" +
      '<section class="ov-section" aria-labelledby="teachPreviewTitle">' +
      '<div class="section-head"><h2 id="teachPreviewTitle">教学专区</h2>' +
      "<p>从原子课程到学分课与教材，支持组课、排课和实验教学。以 " + esc(atomic.total || 135) +
      " 门原子课程为基础积木，覆盖从短期集训到高校学分课的完整学习路径。</p></div>" +
      '<div class="teaching-grid">' + tileHtml + "</div>" +
      '<div class="section-foot-link"><a href="#teach">前往教学专区 ' + icon("chevron", 14) + "</a></div></section>" +
      '<section class="ov-section" id="overviewMapSection" aria-labelledby="mapTitle">' +
      sectionHead("基于 CANN 组织的可教学知识地图", "三级难度梯度，从入门到精通：初级 → 中级 → 高级") +
      '<div class="knowledge-wrap"><div class="km-grid">' +
      '<div class="km-head"></div><div class="km-head">初级</div><div class="km-head">中级</div><div class="km-head">高级</div>' +
      kmRows + "</div></div>" +
      '<div class="km-legend"><span><b>初级</b> · 认知入门</span><span><b>中级</b> · 系统实践</span><span><b>高级</b> · 深度优化</span></div>' +
      "</section>" +
      '<section class="ov-section" aria-labelledby="practiceTitle">' +
      '<div class="section-head"><h2 id="practiceTitle">学练赛资源</h2>' +
      "<p>学完就能上手练：开放题库、云端 NPU 环境与官方赛事入口，覆盖练习、实验到比赛。</p></div>" +
      '<div class="resource-strip">' + practiceHtml + "</div></section>" +
      '<section class="ov-section" aria-labelledby="relatedTitle">' +
      '<div class="section-head"><h2 id="relatedTitle">其他相关开发资源</h2>' +
      "<p>行业与科研实战案例，持续收录 CANN 实践与科研成果</p></div>" +
      '<div class="related-grid">' +
      '<a class="related-card research" href="#materials">' +
      "<h3>资料案例</h3><p>" + esc(D.sections.materialsIntro) + "</p>" +
      '<span class="related-link">查看详情 ' + icon("arrow", 14) + "</span></a>" +
      '<a class="related-card contribute" href="#contribute">' +
      "<h3>参与贡献</h3><p>欢迎贡献教程、文档与案例，共建开放共享的 CANN 开发者生态。</p>" +
      '<span class="related-link">查看详情 ' + icon("arrow", 14) + "</span></a>" +
      '<a class="related-card skill" href="' + esc(safeUrl(pathSkill)) + '" download>' +
      "<h3>下载路径 Skill</h3>" +
      '<span class="related-meta">ZIP · 3.0MB</span>' +
      "<p>输入学习方向，生成分阶段 CANN 学习路径图 · 含 Skill 指令、目录抓取脚本与配套资源</p>" +
      '<span class="related-link">查看详情 ' + icon("arrow", 14) + "</span></a>" +
      "</div></section>" +
      '</div></section>'
    );
  }

  /* ------------------------------------------------------------------ */
  /* Self study                                                          */
  /* ------------------------------------------------------------------ */

  function renderLearnView() {
    const first = D.firstCourse || {};
    const track = findTrack(state.learnTrack);
    if (track && state.learnTrack !== track.id) state.learnTrack = track.id;
    const lessonIcons = ["book", "cpu", "layers", "terminal", "spark"];
    const firstLessons = first.lessons || [];
    const lessonHtml = firstLessons.map(function (lesson, i) {
      const url = lesson.online || lesson.path;
      return (
        '<li class="first-course-item">' +
        '<span class="first-course-icon">' + icon(lessonIcons[i % lessonIcons.length] || "book", 20) + "</span>" +
        '<span class="first-course-copy">' +
        '<a href="' + esc(safeUrl(url)) + '"' + extAttrs(url) + ">" + esc(lesson.title) + "</a>" +
        "<small>" + esc(lesson.desc || "") + "</small></span>" +
        '<span class="course-go">' + icon("chevron", 16) + "</span></li>"
      );
    }).join("");

    const tabs = (D.tracks || []).map(function (t) {
      const active = t.id === state.learnTrack;
      return (
        '<button type="button" role="tab" aria-selected="' + active + '" ' +
        'class="' + (active ? "active" : "") + '" style="--track-color:' + esc(t.color) + '" ' +
        'data-action="set-track" data-track="' + esc(t.id) + '">' + esc(t.name) + "</button>"
      );
    }).join("");

    const stages = (track && track.stages) || [];
    const stageHtml = stages.length ? stages.map(function (stage, index) {
      const courses = stage.courses || [];
      const firstCourse = courses[0] || {};
      const startUrl = firstCourse.online || firstCourse.path || track.readme || D.meta.source.readme;
      const desc = stage.goal || "按课程顺序完成本阶段学习与实践，完整清单见阶段详情。";
      const visibleCourses = courses.slice(0, 4);
      const lessons = visibleCourses.map(function (course) {
        const title = esc(course.title || "");
        const body = course.path
          ? '<a href="' + esc(safeUrl(course.path)) + '"' + extAttrs(course.path) + ">" + title + "</a>"
          : "<span>" + title + "</span>";
        return '<li><span class="lesson-bullet"></span>' + body + "</li>";
      }).join("");
      const more = courses.length > visibleCourses.length
        ? '<li><button class="stage-more lesson-more" type="button" data-action="open-stage" data-track="' +
          esc(track.id) + '" data-stage="' + index + '">另有 ' + (courses.length - visibleCourses.length) + " 节 · 查看全部</button></li>"
        : "";
      return (
        '<article class="stage-card">' +
        '<div class="stage-head"><h3>' + esc(stage.title) + "</h3>" + levelBadge(stage.level) + "</div>" +
        '<p class="stage-meta"><span>预计时长<b>' + esc(stage.duration || "按阶段学习") + "</b></span>" +
        "<span>课程数<b>" + courses.length + " 节</b></span></p>" +
        '<p class="stage-desc' + (desc ? "" : " is-empty") + '">' + esc(desc || "按阶段循序学习。") + "</p>" +
        '<div class="stage-actions">' +
        '<a class="btn" href="' + esc(safeUrl(startUrl)) + '"' + extAttrs(startUrl) + ">开始学习" + icon("arrow", 14) + "</a>" +
        '<button class="stage-more" type="button" data-action="open-stage" data-track="' + esc(track.id) +
        '" data-stage="' + index + '">查看阶段详情</button></div>' +
        '<ul class="stage-lessons">' + lessons + more + "</ul></article>"
      );
    }).join("") : '<div class="stage-empty">该主线暂时还没有可显示的学习阶段。</div>';

    const trackNote = track && track.summary
      ? '<div class="track-note"><span>' + esc(track.summary) + "</span>" +
        '<span class="dot-sep">·</span><b>' + esc(formatDuration(track.duration)) + "</b>" +
        '<span class="dot-sep">·</span><span>' + esc(track.output) + "</span></div>"
      : "";

    return (
      '<section class="view view-learn" aria-labelledby="learnTitle">' +
      pageHero("自主学习", "根据你的角色和技术目标，选择最合适的学习路线。每条路线包含分阶段的课程序列，帮助你从基础到进阶，系统化掌握 CANN 全栈开发能力。") +
      '<div class="container learn-main">' +
      '<article class="learn-hero-card">' +
      '<div class="learn-hero-main">' +
      '<span class="feature-kicker">' + esc(first.eyebrow || "CANN 第一课") + "</span>" +
      '<h2 class="feature-title" id="learnTitle">' + esc(first.title || "CANN 基础（第一课）") + "</h2>" +
      '<p class="feature-meta"><span>难度：<b>' + esc(first.level || "入门级") + "</b></span>" +
      "<span>预计时长：<b>" + esc(first.duration || "约 2 小时") + "</b></span>" +
      "<span>课程数：<b>" + (first.count || firstLessons.length) + " 节课</b></span></p>" +
      '<p class="feature-desc">' + esc(first.desc || "") + "</p>" +
      '<div class="feature-actions">' +
      '<a class="btn" href="' + esc(safeUrl(first.online || first.path)) + '"' + extAttrs(first.online || first.path) + ">开始学习" + icon("arrow", 14) + "</a>" +
      '<button class="detail-link" type="button" data-action="open-first">查看课程目录</button></div></div>' +
      '<div class="course-list-panel"><h3>课程列表</h3><ol class="first-course-list">' + lessonHtml + "</ol>" +
      '<button class="first-course-more" type="button" data-action="open-first">查看完整课程目录 ' + icon("arrow", 13) + "</button></div>" +
      "</article>" +
      '<div class="track-switch-wrap">' +
      '<div class="switcher" role="tablist" aria-label="选择技术主线">' + tabs + "</div>" +
      trackNote +
      '<div class="stage-grid" role="tabpanel">' + stageHtml + "</div></div>" +
      "</div></section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Teaching                                                            */
  /* ------------------------------------------------------------------ */

  function renderPlanCard(plan) {
    const outline = plan.outline
      ? '<a class="plan-link" href="' + esc(safeUrl(plan.outline)) + '"' + extAttrs(plan.outline) + ">查看详细大纲 " + icon("arrow-up-right", 12) + "</a>"
      : "";
    function fact(label, value, cls) {
      if (!value) return "";
      return '<div class="plan-fact"><span class="fact-label ' + cls + '">' + label + "</span><span>" + esc(value) + "</span></div>";
    }
    return (
      '<article class="plan-card">' +
      '<div class="plan-top"><h4>' + esc(plan.name) + "</h4><span>" + esc(formatDuration(plan.duration)) + "</span></div>" +
      '<p class="plan-allocation">' + esc(plan.allocation || "") + "</p>" +
      '<p class="plan-mainline">' + esc(plan.mainline || "") + "</p>" +
      '<div class="plan-facts">' +
      fact("目标学员", plan.audience, "blue") +
      fact("前置要求", plan.prerequisites, "purple") +
      fact("结业标准", plan.outcome, "amber") +
      "</div>" + outline + "</article>"
    );
  }

  function renderTeachTabContent(tab) {
    const T = D.teaching || {};
    if (tab === "bootcamp") {
      const plans = T.general || [];
      return (
        '<div class="training-wrap">' +
        '<section class="training-block">' +
        '<div class="training-label tone-blue"><h3>通识培训</h3><p>全链路认知 + 算子开发入门，按学习周期分档。</p></div>' +
        '<div class="training-body" style="--plan-count:' + Math.max(1, plans.length) + '">' +
        plans.map(renderPlanCard).join("") + "</div></section>" +
        '<button class="training-topic-note" type="button" data-action="set-teach-tab" data-tab="topics" style="text-align:left;border:0">' +
        "专题类培训 · " + (T.topics || []).length + " 个专业方向，从模型部署与优化到 Ascend C 算子开发，选择专题查看大纲 →</button>" +
        "</div>"
      );
    }
    if (tab === "topics") {
      const topics = T.topics || [];
      return '<div class="topic-grid">' + topics.map(function (topic) {
        const ready = topic.ready || /已就绪/.test(topic.status || "");
        return (
          '<article class="topic-card"><h3>' + esc(topic.title) + "</h3>" +
          '<p>' + esc(topic.status) + "</p>" +
          '<span class="topic-status pill ' + (ready ? "pill-green" : "pill-grey") + '">' + (ready ? "大纲已就绪" : "待规划") + "</span>" +
          (topic.link ? '<a class="topic-link" href="' + esc(safeUrl(topic.link)) + '"' + extAttrs(topic.link) + ">查看专题大纲 " + icon("arrow-up-right", 12) + "</a>" : "") +
          "</article>"
        );
      }).join("") + "</div>";
    }
    if (tab === "traditional") {
      const courses = T.traditional || [];
      return '<div class="course-tile-grid">' + courses.map(function (course, i) {
        return (
          '<article class="course-tile"><span class="tile-code">' + esc(course.mode || "课程融入") + "</span>" +
          "<h3>" + esc(course.title) + "</h3>" +
          (course.subtitle ? '<p class="brand-level">' + esc(course.subtitle) + "</p>" : "") +
          "<p>" + esc(course.delivery || "") + "</p>" +
          '<div class="tile-foot"><span class="mode">' + String(i + 1).padStart(2, "0") + " / " + String(courses.length).padStart(2, "0") + "</span>" +
          (course.path ? '<a href="' + esc(safeUrl(course.path)) + '"' + extAttrs(course.path) + ">查看课程方案 " + icon("arrow-up-right", 12) + "</a>" : "") +
          "</div></article>"
        );
      }).join("") + "</div>";
    }
    const key = tab === "brand-general" ? "brandGeneral" : "brandProfessional";
    const courses = T[key] || [];
    const link = (T.links && T.links.brand) || D.meta.source.readme;
    return '<div class="course-tile-grid">' + courses.map(function (course) {
      return (
        '<article class="course-tile brand-card">' +
        '<span class="brand-year">' + esc(course.year || "") + "</span>" +
        "<h3>" + esc(course.title) + "</h3>" +
        '<p class="brand-hours">理论 ' + esc(course.theory || "—") + " 学时 · 实践 " + esc(course.practice || "—") + " 学时</p>" +
        '<p class="brand-stack">' + esc(course.stack || "") + "</p>" +
        '<p class="brand-level">知识地图层级：' + esc(course.level || "—") + "</p>" +
        '<div class="tile-foot"><span class="pill ' + (course.status === "已排课" ? "pill-green" : "pill-grey") + '">' +
        esc(course.status || "规划中") + "</span>" +
        '<a href="' + esc(safeUrl(link)) + '"' + extAttrs(link) + ">课程总表 " + icon("arrow-up-right", 12) + "</a></div></article>"
      );
    }).join("") + "</div>";
  }

  function renderTeachView() {
    const T = D.teaching || {};
    const tabs = TEACH_TABS.map(function (entry) {
      const active = entry[0] === state.teachTab;
      return (
        '<button type="button" role="tab" aria-selected="' + active + '" class="' + (active ? "active" : "") +
        '" style="--track-color:' + entry[2] + '" data-action="set-teach-tab" data-tab="' + entry[0] + '">' +
        esc(entry[1]) + "</button>"
      );
    }).join("");
    const collab = T.collaboration || [];
    const atomic = T.atomic || { total: 135, levels: [] };
    const collabCards = collab.map(function (c, i) {
      return (
        '<article class="collab-card">' +
        "<h3>" + esc(c.title) + "</h3>" +
        '<p class="collab-school">' + esc(c.school) + "</p>" +
        '<div class="collab-foot"><span class="pill ' + (/已发布|已迁移/.test(c.status) ? "pill-green" : "pill-grey") + '">' + esc(c.status || "开放中") + "</span>" +
        '<span class="collab-cat">' + esc(c.category) + "</span></div>" +
        (c.path ? '<a class="collab-link" href="' + esc(safeUrl(c.path)) + '"' + extAttrs(c.path) + ">查看课程 " + icon("arrow-up-right", 12) + "</a>" : "") +
        "</article>"
      );
    }).join("");

    const atomicFacts = (atomic.levels || []).map(function (lv) {
      return '<span class="atomic-fact"><b>' + esc(lv.total) + "</b>" + esc(lv.name) + "</span>";
    }).join("");

    return (
      '<section class="view view-teach" aria-labelledby="teachTitle">' +
      pageHero("教学专区", "从原子课程到学分课与教材，支持组课、排课和实验教学") +
      '<div class="container teach-main">' +
      '<div class="teach-tabs-wrap"><div class="switcher teach-tabs" role="tablist" aria-label="教学专区课程分区">' + tabs + "</div></div>" +
      '<div class="teach-tab-panel" role="tabpanel">' + renderTeachTabContent(state.teachTab) + "</div>" +
      '<section class="teaching-section" id="collabSection">' +
      '<div class="section-head"><h2>课程共建专区</h2><p>' + collab.length +
      " 门高校共建课程与课程接入指南 · 含新课提交与 SIG 评审流程</p></div>" +
      '<div class="collab-grid">' + collabCards +
      '<article class="collab-card collab-guide"><h3>共建课程接入指南</h3>' +
      '<p class="collab-school">SIG 评审 · 新课提交 · 贡献模板</p>' +
      '<div class="collab-foot"><span class="pill pill-blue">开放共建</span></div>' +
      (T.links && T.links.guide
        ? '<a class="guide-arrow" href="' + esc(safeUrl(T.links.guide)) + '"' + extAttrs(T.links.guide) + ">查看接入指南 " + icon("arrow-up-right", 12) + "</a>"
        : "") +
      "</article></div></section>" +
      '<div class="atomic-strip"><p><strong>原子课程 · 灵活组合的教学积木</strong>' +
      "按技术栈四层 × 难度三级组织，每门课 45–90 分钟，可作为启航营、传统课堂、学分课与教材的共同内容来源。</p>" +
      '<div class="atomic-facts">' + atomicFacts + "</div></div>" +
      '<div class="section-foot-link"><a href="' + esc(safeUrl(T.links && T.links.atomic)) + '"' + extAttrs(T.links && T.links.atomic) + ">查看原子课程总纲 " + icon("arrow-up-right", 14) + "</a></div>" +
      "</div></section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Materials                                                           */
  /* ------------------------------------------------------------------ */

  function renderResearch() {
    const items = (D.materials && D.materials.research) || [];
    const cards = items.map(function (item) {
      return (
        '<a class="material-card" href="' + esc(safeUrl(item.path)) + '"' + extAttrs(item.path) + ">" +
        "<h3>" + esc(item.title) + "</h3><p>" + esc(item.desc) + "</p>" +
        '<p class="material-author">' + esc(item.author || "") + "</p>" +
        '<div class="material-meta">' + tagPills(item.tags) + '<time class="date">' + esc(item.date) + "</time></div></a>"
      );
    }).join("");
    const cta = (
      '<div class="material-card research-cta">' +
      "<h3>科研案例持续征集中</h3>" +
      "<p>高校教师与科研团队的真实 CANN 实践，正在这里被更多人看到。欢迎投稿你的案例、模型与实验记录。</p>" +
      '<a class="related-link" href="' + esc(sourceLink("contrib/blogs/research_cases/README.md")) + '" target="_blank" rel="noopener noreferrer">查看投稿指南 ' +
      icon("arrow-up-right", 13) + "</a></div>"
    );
    return '<div class="material-grid">' + (cards || "") + cta + "</div>";
  }

  function renderBlogs() {
    const all = (D.materials && D.materials.blogs) || [];
    const categories = D.meta.stats.blogCategories || {};
    const cats = [["all", "全部", all.length]].concat(Object.keys(categories).map(function (k) { return [k, k, categories[k]]; }));
    const activeCat = cats.some(function (c) { return c[0] === state.blogCat; }) ? state.blogCat : "all";
    if (activeCat !== state.blogCat) state.blogCat = activeCat;
    const filtered = activeCat === "all" ? all : all.filter(function (b) { return b.category === activeCat; });
    const shown = filtered.slice(0, state.blogLimit);
    const chips = cats.map(function (c) {
      return '<button type="button" class="filter-chip ' + (c[0] === activeCat ? "active" : "") +
        '" data-action="set-blog-cat" data-cat="' + esc(c[0]) + '">' + esc(c[1]) + " " + c[2] + "</button>";
    }).join("");
    const cards = shown.map(function (b) {
      return (
        '<a class="material-card" href="' + esc(safeUrl(b.path)) + '"' + extAttrs(b.path) + ">" +
        "<h3>" + esc(b.title) + "</h3><p>" + esc(b.desc) + "</p>" +
        '<div class="material-meta">' + tagPills(b.tags) + '<time class="date">' + esc(b.date) + "</time></div></a>"
      );
    }).join("");
    const empty = '<div class="empty-state"><h3>这里还没有匹配的博客</h3><p>换一个分类看看，或者直接在 GitCode 的 blogs 目录中搜索。</p></div>';
    const load = filtered.length > state.blogLimit
      ? '<div class="material-load"><button type="button" data-action="load-blogs">加载更多（剩余 ' +
        (filtered.length - shown.length) + " 篇）</button></div>"
      : "";
    return (
      '<div class="material-toolbar"><div class="blog-filter" role="group" aria-label="按博客分类筛选">' + chips + "</div>" +
      '<span class="material-count">显示 ' + shown.length + " / " + filtered.length + " 篇</span></div>" +
      '<div class="material-grid">' + (cards || empty) + "</div>" + load +
      '<div class="material-note">' + icon("link", 13) + "点击卡片前往 GitCode 阅读原文 · 共收录 " + all.length + " 篇技术博客</div>"
    );
  }

  function renderMaterialsView() {
    const tabs = MATERIAL_TABS.map(function (entry) {
      const active = state.materialsTab === entry[0];
      return '<button type="button" role="tab" aria-selected="' + active + '" class="' + (active ? "active" : "") +
        '" data-action="set-material-tab" data-tab="' + entry[0] + '">' + entry[1] + "</button>";
    }).join("");
    return (
      '<section class="view view-materials" aria-labelledby="materialsTitle">' +
      pageHero("资料案例", (D.sections && D.sections.materialsIntro) || "行业与科研实战案例，持续收录 CANN 实践与科研成果") +
      '<div class="container materials-main">' +
      '<div class="switcher materials-tabs" role="tablist" aria-label="资料分类">' + tabs + "</div>" +
      (state.materialsTab === "blogs" ? renderBlogs() : renderResearch()) +
      "</div></section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Contribution                                                        */
  /* ------------------------------------------------------------------ */

  function renderContributeView() {
    const C = D.contribution || {};
    const channels = [
      { title: "开放讨论", desc: "和开发者一起聊聊 CANN 学习与实践", iconName: "message", url: "https://gitcode.com/cann/cann-learning-hub/discussions" },
      { title: "公告", desc: "获取版本更新与社区活动信息", iconName: "flag", url: D.meta.source.url },
      { title: "问答求助", desc: "提问、反馈 Bug，获取技术支持", iconName: "bulb", url: C.issues || (D.links && D.links.issues) },
      { title: "分享展示", desc: "分享你的教程、案例与项目", iconName: "grid", url: "https://gitcode.com/cann/cann-learning-hub/discussions" },
      { title: "投票讨论", desc: "对课程与社区内容提出建议", iconName: "bars", url: "https://gitcode.com/cann/cann-learning-hub/discussions" },
      { title: "想法或创意", desc: "提交新课程或新功能的想法", iconName: "bulb", url: C.issues || (D.links && D.links.issues) },
    ];
    const channelHtml = channels.map(function (c) {
      return (
        '<a class="channel" href="' + esc(safeUrl(c.url)) + '"' + extAttrs(c.url) + ">" +
        '<span class="channel-title">' + icon(c.iconName, 19) + esc(c.title) + "</span>" +
        "<p>" + esc(c.desc) + "</p></a>"
      );
    }).join("");

    const tech = (C.channels || []).find(function (x) { return /技术专栏/.test(x.title || ""); }) || { url: C.wiki || D.links.wiki, title: "技术专栏" };
    const bug = (C.channels || []).find(function (x) { return /提问|反馈|Bug/i.test(x.title || ""); }) || { url: C.issues || D.links.issues, title: "提问 / 反馈 Bug" };

    const steps = [
      ["阅读贡献指南", "了解目录结构与提交要求"],
      ["先用 Issue / RFC 讨论", "达成方案共识再动手"],
      ["提交教程或案例", "内容放在 contrib/ 对应目录"],
      ["发起 PR 并等待评审", "按模板补充说明，关联 RFC"],
    ];
    const stepHtml = steps.map(function (step, i) {
      return "<li><b>" + String(i + 1).padStart(2, "0") + "</b><span><strong>" + step[0] + "</strong><br>" + step[1] + "</span></li>";
    }).join("");

    return (
      '<section class="view view-contribute" aria-labelledby="contributeTitle">' +
      pageHero("贡献专区", C.intro || "欢迎贡献教程、文档与案例，一起建设开放的 CANN 学习社区。") +
      '<div class="container contribute-main">' +
      '<section class="community-card" aria-labelledby="communityTitle">' +
      '<div class="community-top">' +
      '<div class="community-copy"><p class="community-eyebrow">JOIN THE COMMUNITY</p>' +
      '<h2 id="communityTitle">交流论坛</h2>' +
      "<p>" + esc(C.intro || "欢迎贡献教程、文档与案例，一起建设开放的学习社区。") + "</p>" +
      '<div class="community-actions"><a class="btn" href="' + esc(safeUrl(C.discussions || D.links.discussions)) + '"' +
      extAttrs(C.discussions || D.links.discussions) + ">前往 Discussions " + icon("arrow-up-right", 14) + "</a>" +
      '<a class="text-link" href="' + esc(safeUrl(C.community)) + '"' + extAttrs(C.community) + ">了解社区行为准则与 CLA →</a></div></div>" +
      '<div class="community-art" aria-hidden="true">' +
      '<span class="art-bubble one"><span class="art-icon">' + icon("book-open", 18) + '</span><span><b>贡献指南</b><small>从 RFC 到 PR</small></span></span>' +
      '<span class="art-bubble two"><span class="art-icon">' + icon("file", 18) + '</span><span><b>CLA 签署流程</b><small>cann/community</small></span></span>' +
      '<span class="art-bubble three"><span class="art-icon">' + icon("message", 18) + '</span><span><b>交流讨论</b><small>Discussions</small></span></span>' +
      "</div></div>" +
      '<div class="community-channels">' + channelHtml + "</div></section>" +
      '<section class="contribute-participate" aria-labelledby="participateTitle">' +
      '<div class="section-head"><h2 id="participateTitle">参与贡献</h2>' +
      "<p>从反馈、讨论到教程与案例，4 步完成一次贡献；也可以直接选择下面的入口。</p></div>" +
      '<ol class="contribute-timeline">' + stepHtml + "</ol>" +
      '<div class="contribute-resource-grid">' +
      '<a class="contribute-resource tech" href="' + esc(safeUrl(tech.url)) + '"' + extAttrs(tech.url) + ">" +
      "<h3>技术专栏</h3><p>汇集 CANN 相关的技术专栏与实践文章，持续沉淀工程经验。</p>" +
      '<span class="resource-link">前往 Wiki ' + icon("arrow", 14) + "</span></a>" +
      '<a class="contribute-resource ask" href="' + esc(safeUrl(bug.url)) + '"' + extAttrs(bug.url) + ">" +
      "<h3>提问 / 反馈 Bug</h3><p>在 GitCode Issues 提交问题、反馈缺陷，与社区一起把课程和工具打磨得更好。</p>" +
      '<span class="resource-link">前往 Issues ' + icon("arrow", 14) + "</span></a>" +
      "</div>" +
      '<div class="contribute-bottom-note"><span>开始之前：</span>' +
      linkHtml(C.guide || D.links.guide, "阅读贡献指南 ↗", "link-blue") +
      "<span>·</span>" + linkHtml(C.community || D.links.community, "了解行为准则与 CLA ↗", "link-blue") +
      "<span>·</span>" + linkHtml(D.teaching.links.guide, "查看课程接入指南 ↗", "link-blue") +
      "</div></section></div></section>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* Chrome, render and router                                           */
  /* ------------------------------------------------------------------ */

  function injectStaticIcons() {
    document.querySelectorAll("[data-icon]").forEach(function (el) {
      el.innerHTML = icon(el.getAttribute("data-icon"), 18);
    });
  }

  function updateChrome() {
    const s = D.meta.source || {};
    const link = s.readme || s.url;
    footerSource.innerHTML =
      '<span class="status-dot"></span><span>内容自动同步自 GitCode ' +
      '<a href="' + esc(safeUrl(link)) + '" target="_blank" rel="noopener noreferrer">' + esc(s.display || s.name || "") + "</a>" +
      " · " + esc(s.branch || "master") + " <b>" + esc(s.commit || "") + "</b>" +
      " · 同步于 " + esc(syncStamp()) + "</span>";
    footerLinks.innerHTML =
      '<a href="' + esc(safeUrl(D.links.gitcode || s.url)) + '" target="_blank" rel="noopener noreferrer">GitCode 仓库 ↗</a>' +
      '<a href="' + esc(safeUrl(D.links.issues)) + '" target="_blank" rel="noopener noreferrer">反馈问题 ↗</a>' +
      '<a href="' + esc(safeUrl(D.links.guide)) + '" target="_blank" rel="noopener noreferrer">贡献指南 ↗</a>';
  }

  function updateNav() {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      const active = a.getAttribute("data-nav") === state.view;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const titles = {
      overview: "CANN Learning Hub · 官方开源学习中心",
      learn: "自主学习 · CANN Learning Hub",
      teach: "教学专区 · CANN Learning Hub",
      contribute: "贡献专区 · CANN Learning Hub",
      materials: "资料案例 · CANN Learning Hub",
    };
    document.title = titles[state.view] || titles.overview;
  }

  function render() {
    const markup = state.view === "learn" ? renderLearnView()
      : state.view === "teach" ? renderTeachView()
      : state.view === "materials" ? renderMaterialsView()
      : state.view === "contribute" ? renderContributeView()
      : renderOverview();
    main.innerHTML = markup;
    updateNav();
  }

  function closeMobileNav() {
    state.mobileOpen = false;
    mobileNav.hidden = true;
    const btn = header.querySelector(".mobile-menu-trigger");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function routerFromHash() {
    const raw = window.location.hash.replace(/^#\/?/, "");
    const parts = raw.split("/").filter(Boolean);
    let view = VIEWS.indexOf(parts[0]) >= 0 ? parts[0] : "overview";
    state.view = view;
    if (view === "learn" && parts[1]) {
      const found = (D.tracks || []).find(function (t) { return t.id === parts[1]; });
      if (found) state.learnTrack = found.id;
    }
    if (view === "teach" && parts[1] && TEACH_TABS.some(function (x) { return x[0] === parts[1]; })) {
      state.teachTab = parts[1];
    }
    if (view === "materials" && parts[1] && MATERIAL_TABS.some(function (x) { return x[0] === parts[1]; })) {
      state.materialsTab = parts[1];
    }
    if (view !== "materials") {
      state.materialsTab = state.materialsTab || "research";
    }
    closeMobileNav();
    render();
  }

  function applyHash(hash, options) {
    const opts = options || {};
    const normalized = hash.replace(/^#/, "") ? "#" + hash.replace(/^#/, "") : "";
    if (opts.push && window.location.hash !== normalized) {
      history.pushState({}, "", normalized);
    } else if (opts.replace && window.location.hash !== normalized) {
      history.replaceState({}, "", normalized);
    }
    lastHash = window.location.hash;
    routerFromHash();
    if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function trackHref(trackId) {
    return "#learn/" + encodeURIComponent(trackId);
  }

  function goToView(view, extra) {
    closeModal();
    closeSearch();
    const hash = "#" + [view].concat(extra || []).join("/");
    history.pushState({}, "", hash);
    lastHash = window.location.hash;
    routerFromHash();
    window.scrollTo(0, 0);
  }

  function reopenStageFromRoute(trackId, stageIndex) {
    closeModal();
    closeSearch();
    state.view = "learn";
    state.learnTrack = trackId;
    history.pushState({}, "", trackHref(trackId));
    lastHash = window.location.hash;
    render();
    window.scrollTo(0, 0);
    openStageModal(trackId, stageIndex);
  }

  /* ------------------------------------------------------------------ */
  /* Modals                                                              */
  /* ------------------------------------------------------------------ */

  function lockBody() {
    const hasLayer = modalRoot.children.length || searchRoot.children.length;
    document.body.classList.toggle("modal-open", Boolean(hasLayer));
  }

  function closeModal() {
    if (!modalRoot.children.length) return;
    modalRoot.innerHTML = "";
    lockBody();
    if (state.lastTrigger && typeof state.lastTrigger.focus === "function") {
      try { state.lastTrigger.focus(); } catch (e) {}
    }
    state.lastTrigger = null;
  }

  function openModal(html, trigger) {
    state.lastTrigger = trigger || document.activeElement;
    modalRoot.innerHTML =
      '<div class="modal-layer" data-action="close-modal" data-overlay="true">' +
      '<div class="modal-panel" role="dialog" aria-modal="true">' + html + "</div></div>";
    lockBody();
    const close = modalRoot.querySelector(".modal-close");
    if (close) close.focus({ preventScroll: true });
  }

  function modalShell(eyebrow, title, body, footer) {
    return (
      '<div class="modal-head"><div><span class="eyebrow">' + esc(eyebrow) + '</span>' +
      '<h2 id="modalTitle">' + esc(title) + '</h2></div>' +
      '<button class="modal-close" type="button" data-action="close-modal" aria-label="关闭">' +
      icon("close", 18) + "</button></div>" +
      '<div class="modal-body">' + body + "</div>" +
      (footer ? '<div class="modal-footer">' + footer + "</div>" : "")
    );
  }

  function courseRow(course, index) {
    const url = course.path;
    const title = course.path
      ? '<a class="modal-course-title" href="' + esc(safeUrl(url)) + '"' + extAttrs(url) + ">" + esc(course.title) + "</a>"
      : '<span class="modal-course-title">' + esc(course.title) + "</span>";
    return (
      '<li class="modal-course-row">' +
      '<span class="modal-course-num">' + String(index + 1).padStart(2, "0") + "</span>" +
      '<span class="modal-course-main">' + title +
      (course.desc ? '<span class="modal-course-desc">' + esc(course.desc) + "</span>" : "") +
      "</span>" +
      (course.online ? '<a class="modal-course-run" href="' + esc(safeUrl(course.online)) + '" target="_blank" rel="noopener noreferrer">在线运行 ↗</a>' : "") +
      "</li>"
    );
  }

  function openFirstModal(trigger) {
    const first = D.firstCourse || {};
    const lessons = first.lessons || [];
    const body =
      '<div class="modal-meta"><span>难度<b>' + esc(first.level || "入门级") + "</b></span>" +
      "<span>预计时长<b>" + esc(first.duration || "约 2 小时") + "</b></span>" +
      "<span>课程数<b>" + lessons.length + " 节课</b></span></div>" +
      '<p class="modal-lead">' + esc(first.desc || "") + "</p>" +
      '<span class="modal-section-label">课程目录</span>' +
      '<ul class="modal-course-list">' + lessons.map(courseRow).join("") + "</ul>";
    const footer =
      '<span class="source-time">' + esc(first.eyebrow || "CANN 第一课") + " · 所有路径的公共基础</span>" +
      '<a class="footer-action" href="' + esc(safeUrl(first.path)) + '"' + extAttrs(first.path) + ">打开课程目录 " + icon("arrow-up-right", 13) + "</a>";
    openModal(modalShell("START HERE", first.title || "CANN 基础（第一课）", body, footer), trigger);
  }

  function openStageModal(trackId, stageIndex, trigger) {
    const t = findTrack(trackId);
    if (!t) return;
    const stage = (t.stages || [])[Number(stageIndex)];
    if (!stage) return;
    const body =
      '<div class="modal-tags">' + levelBadge(stage.level) +
      '<span class="pill pill-grey">' + esc(stage.duration || "按阶段学习") + "</span>" +
      '<span class="pill pill-blue">' + (stage.courses || []).length + " 节课程</span></div>" +
      (stage.goal ? '<p class="modal-lead">' + esc(stage.goal) + "</p>" : "") +
      '<span class="modal-section-label">' + esc(t.name) + " · 阶段课程</span>" +
      '<ul class="modal-course-list">' + (stage.courses || []).map(courseRow).join("") + "</ul>";
    const footer =
      '<span class="source-time">' + esc(t.name) + " · 来自 GitCode 源仓库</span>" +
      '<a class="footer-action" href="' + esc(safeUrl(D.meta.source.readme)) + '" target="_blank" rel="noopener noreferrer">查看课程源文件 ' + icon("arrow-up-right", 13) + "</a>";
    openModal(modalShell("LEARNING STAGE", stage.title, body, footer), trigger);
  }

  function openNewsModal(index, trigger) {
    const item = (D.news || [])[Number(index)];
    if (!item) return;
    const body =
      '<p class="news-detail-date">' + esc(item.date) + ' · 来自 GitCode 最新动态</p>' +
      '<p class="modal-lead">' + esc(item.text || item.desc || "") + "</p>" +
      '<a class="news-detail-link" href="' + esc(safeUrl(item.url)) + '"' + extAttrs(item.url) + ">查看源仓库更新 " + icon("arrow-up-right", 13) + "</a>";
    openModal(modalShell("WHAT'S NEW", item.title, body, ""), trigger);
  }

  function openAllNewsModal(trigger) {
    const news = D.news || [];
    const body =
      '<ul class="modal-course-list">' + news.map(function (n) {
        return (
          '<li class="modal-course-row"><span class="modal-course-num">' + esc(String(n.date || "").slice(-2)) + "</span>" +
          '<span class="modal-course-main"><a class="modal-course-title" href="' + esc(safeUrl(n.url)) + '"' + extAttrs(n.url) + ">" + esc(n.title) + "</a>" +
          '<span class="modal-course-desc">' + esc(n.text || n.desc || "") + "</span></span>" +
          '<span class="modal-course-run">' + esc(n.date || "") + "</span></li>"
        );
      }).join("") + "</ul>";
    openModal(modalShell("LATEST NEWS", "课程动态", body, '<span class="source-time">全部 ' + news.length + " 条更新 · 来自 GitCode 源仓库</span>"), trigger);
  }

  function openPrereqModal(trigger) {
    const items = D.prerequisites || [];
    const body =
      '<p class="modal-lead">入门只需要 Python + NumPy / PyTorch 就能开始第一课，其他基础可以边学边补。</p>' +
      '<ul class="prereq-list">' + items.map(function (p) {
        return (
          "<li class=\"prereq-row\"><strong>" + esc(p.name) + "</strong><div><p>" + esc(p.need) + "</p>" +
          (p.resource ? "<small>推荐资源：" + esc(p.resource) + "</small>" : "") +
          (p.related ? "<small>对应课程：" + esc(p.related) + "</small>" : "") + "</div></li>"
        );
      }).join("") + "</ul>";
    openModal(modalShell("PREREQUISITES", "前置基础清单", body, '<span class="source-time">按需补，不用先全学完</span>'), trigger);
  }

  function openAtomicModal(trigger) {
    const a = (D.teaching && D.teaching.atomic) || { total: 135, levels: [] };
    const body =
      '<p class="modal-lead">按技术栈四层 × 难度三级组织的原子课程体系，每门课可单独支撑一节课（45–90 分钟），是启航营、传统学科课程、新增课程和教材的共同内容来源。</p>' +
      '<div class="atomic-modal-grid">' + (a.levels || []).map(function (lv) {
        return '<div class="atomic-modal-card"><strong>' + esc(lv.total) + '</strong><span>' + esc(lv.name) + "</span></div>";
      }).join("") + "</div>" +
      '<ul class="km-modal-list">' + (a.levels || []).map(function (lv) {
        return "<li class=\"km-modal-link\"><span>" + esc(lv.name) + " · " + esc(lv.directions) + '</span><small>' +
          "初 " + lv.beginner + " · 中 " + lv.intermediate + " · 高 " + lv.advanced + "</small></li>";
      }).join("") + "</ul>";
    const url = D.teaching && D.teaching.links ? D.teaching.links.atomic : D.meta.source.readme;
    openModal(modalShell("ATOMIC COURSES", "原子课程体系", body,
      '<span class="source-time">合计 ' + (a.total || 135) + ' 门原子课程</span><a class="footer-action" href="' + esc(safeUrl(url)) + '" target="_blank" rel="noopener noreferrer">查看原子课程总纲 ' + icon("arrow-up-right", 13) + "</a>"), trigger);
  }

  function openKMLinksModal(laneIndex, levelIndex, trigger) {
    const lane = (D.knowledgeMap || [])[Number(laneIndex)];
    if (!lane) return;
    const links = (lane.levels || [])[Number(levelIndex)] || [];
    const names = ["初级", "中级", "高级"];
    const body = '<ul class="km-modal-list">' + links.map(function (l) {
      return '<li><a class="km-modal-link" href="' + esc(safeUrl(l.path)) + '"' + extAttrs(l.path) + "><span>" + esc(l.title) + '</span><small>' + esc(lane.name) + " · " + names[levelIndex] + " ↗</small></a></li>";
    }).join("") + "</ul>";
    openModal(modalShell("KNOWLEDGE MAP", lane.name + " · " + names[levelIndex], body, ""), trigger);
  }

  function openSupportModal(trigger) {
    const links = [
      ["GitCode 源仓库", "查看完整课程、更新与版本记录", D.meta.source.url],
      ["贡献指南", "CONTRIBUTING：从 RFC 到 PR", D.links.guide],
      ["课程接入指南", "高校共建课程与 SIG 评审流程", D.teaching && D.teaching.links && D.teaching.links.guide],
      ["Issues 反馈", "报告问题、提出建议", D.links.issues],
      ["GitCode Discussions", "和开发者一起讨论", D.links.discussions],
      ["Wiki 技术专栏", "阅读更多技术实践", D.links.wiki],
      ["CANN 社区", "行为准则与 CLA 签署流程", D.links.community],
      ["CANNJudge", "开放题库与在线评测", D.links.judge],
    ];
    const body =
      '<div class="support-grid">' + links.filter(function (x) { return x[2]; }).map(function (x) {
        return '<a class="support-link" href="' + esc(safeUrl(x[2])) + '"' + extAttrs(x[2]) + "><strong>" + esc(x[0]) + "</strong><span>" + esc(x[1]) + "</span></a>";
      }).join("") + "</div>" +
      '<p class="modal-lead" style="margin-top:20px;font-size:13px;line-height:22px;color:#777">本页内容会在 GitHub Actions 中自动读取 GitCode 的 cann/cann-learning-hub 仓库并重新生成，页面显示的提交号与同步时间可帮助你确认数据版本。</p>';
    openModal(modalShell("SUPPORT", "支持与帮助", body, '<a class="footer-action" href="' + esc(safeUrl(D.meta.source.readme)) + '" target="_blank" rel="noopener noreferrer">打开源仓库 README ' + icon("arrow-up-right", 13) + "</a>"), trigger);
  }

  /* ------------------------------------------------------------------ */
  /* Search                                                              */
  /* ------------------------------------------------------------------ */

  function searchIndex() {
    const items = [];
    const first = D.firstCourse || {};
    if (first.title) {
      items.push({
        type: "课程", title: first.title, desc: first.desc || "CANN 入门第一课",
        kind: "first", hay: [first.title, first.desc, "CANN 第一课 入门"].join(" "),
      });
    }
    (D.tracks || []).forEach(function (t) {
      items.push({
        type: "路线", title: t.name, desc: (t.output || "") + " · " + formatDuration(t.duration),
        kind: "track", trackId: t.id, hay: [t.name, t.audience, t.output, t.summary].join(" "),
      });
      (t.stages || []).forEach(function (s, i) {
        items.push({
          type: "阶段", title: s.title, desc: t.name + " · " + (s.goal || s.duration || ""),
          kind: "stage", trackId: t.id, stage: i, hay: [s.title, s.goal, t.name, s.level].join(" "),
        });
        (s.courses || []).forEach(function (c) {
          items.push({
            type: "课程", title: c.title, desc: (c.desc || "") + " · " + t.name,
            kind: "stage", trackId: t.id, stage: i, hay: [c.title, c.desc, t.name, s.title].join(" "),
          });
        });
      });
    });
    (D.teaching && D.teaching.general || []).forEach(function (p) {
      items.push({ type: "教学", title: p.name + " · 通识培训", desc: p.audience || p.duration || "", kind: "teach", tab: "bootcamp", hay: [p.name, p.audience, p.mainline, p.outcome].join(" ") });
    });
    (D.teaching && D.teaching.topics || []).forEach(function (p) {
      items.push({ type: "教学", title: p.title, desc: p.status || "", kind: "teach", tab: "topics", hay: [p.title, p.status].join(" ") });
    });
    (D.teaching && D.teaching.traditional || []).forEach(function (p) {
      items.push({ type: "教学", title: p.title, desc: p.mode || p.delivery || "", kind: "teach", tab: "traditional", hay: [p.title, p.mode, p.delivery, p.subtitle].join(" ") });
    });
    ["brandGeneral", "brandProfessional"].forEach(function (key) {
      (D.teaching && D.teaching[key] || []).forEach(function (p) {
        items.push({ type: "教学", title: p.title, desc: (p.year || "") + " · " + (p.level || ""), kind: "teach", tab: key === "brandGeneral" ? "brand-general" : "brand-professional", hay: [p.title, p.year, p.stack, p.level].join(" ") });
      });
    });
    (D.teaching && D.teaching.collaboration || []).forEach(function (p) {
      items.push({ type: "共建课", title: p.title, desc: p.school + " · " + p.category, kind: "teach", tab: "bootcamp", hay: [p.title, p.school, p.category].join(" ") });
    });
    (D.materials && D.materials.research || []).forEach(function (p) {
      items.push({ type: "案例", title: p.title, desc: p.desc || "", kind: "external", url: p.path, hay: [p.title, p.desc, p.author].join(" ") });
    });
    (D.materials && D.materials.blogs || []).forEach(function (p) {
      items.push({ type: "博客", title: p.title, desc: (p.date || "") + " · " + (p.desc || ""), kind: "external", url: p.path, hay: [p.title, p.desc, p.category, (p.tags || []).join(" ")].join(" ") });
    });
    return items;
  }

  function highlightMatch(text, query) {
    const raw = String(text || "");
    const q = String(query || "").trim();
    if (!q) return esc(raw);
    const index = raw.toLowerCase().indexOf(q.toLowerCase());
    if (index < 0) return esc(raw);
    return esc(raw.slice(0, index)) + "<mark>" + esc(raw.slice(index, index + q.length)) + "</mark>" + esc(raw.slice(index + q.length));
  }

  function computeSearch(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    return searchItems
      .filter(function (item) {
        const hay = item.hay.toLowerCase();
        return terms.every(function (term) { return hay.indexOf(term) >= 0; });
      })
      .map(function (item) {
        let score = 0;
        const title = item.title.toLowerCase();
        if (title === q) score += 100;
        if (title.startsWith(q)) score += 40;
        if (title.indexOf(q) >= 0) score += 25;
        if (item.type === "路线") score += 6;
        return [score, item];
      })
      .sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, 18)
      .map(function (x) { return x[1]; });
  }

  function searchResultHtml(item, index, query) {
    return (
      '<button type="button" class="search-result" data-action="activate-search" data-index="' + index + '">' +
      '<span class="sr-type">' + esc(item.type) + "</span>" +
      '<span class="sr-main"><span class="sr-title">' + highlightMatch(item.title, query) + "</span>" +
      '<span class="sr-desc">' + esc(item.desc || "") + "</span></span>" +
      '<span class="sr-arrow">' + icon("chevron", 15) + "</span></button>"
    );
  }

  function updateSearchResults() {
    const input = document.getElementById("searchInput");
    const out = document.getElementById("searchResults");
    if (!input || !out) return;
    const q = input.value.trim();
    const results = computeSearch(q);
    state.searchResults = results;
    if (!q) {
      out.innerHTML =
        '<div class="search-hint">输入关键词，搜索课程、学习路线、教学方案、科研案例与技术博客。</div>' +
        '<div class="search-group-label">快捷搜索</div>' +
        ["大模型推理", "启航营", "算子开发", "技术博客", "科研案例"].map(function (word) {
          return '<button type="button" class="search-result" data-action="fill-search" data-query="' + esc(word) + '">' +
            '<span class="sr-type">试试</span><span class="sr-main"><span class="sr-title">' + esc(word) + '</span><span class="sr-desc">点击填入搜索</span></span><span class="sr-arrow">' +
            icon("chevron", 15) + "</span></button>";
        }).join("");
      return;
    }
    out.innerHTML = results.length
      ? '<div class="search-group-label">找到 ' + results.length + ' 条相关结果</div>' + results.map(function (r, i) { return searchResultHtml(r, i, q); }).join("")
      : '<div class="search-empty"><strong>没有找到相关结果</strong>换个关键词试试，或直接访问 GitCode 源仓库。</div>';
  }

  function openSearch(trigger, prefill) {
    closeModal();
    state.lastTrigger = trigger || document.activeElement;
    searchRoot.innerHTML =
      '<div class="search-layer" data-action="close-search" data-overlay="true">' +
      '<div class="search-panel" role="dialog" aria-modal="true" aria-label="全站搜索">' +
      '<div class="search-field">' + icon("search", 20) +
      '<input id="searchInput" type="search" autocomplete="off" spellcheck="false" placeholder="搜索课程、学习阶段、教学方案、博客…" aria-label="搜索全站内容">' +
      "<kbd>ESC</kbd></div>" +
      '<div class="search-results" id="searchResults"></div></div></div>';
    lockBody();
    const input = document.getElementById("searchInput");
    const layer = searchRoot.querySelector(".search-layer");
    if (layer) {
      layer.addEventListener("click", function (event) {
        if (event.target === layer) closeSearch();
      });
    }
    input.addEventListener("input", updateSearchResults);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && state.searchResults.length) {
        event.preventDefault();
        activateSearchResult(0);
      }
    });
    input.value = prefill || "";
    updateSearchResults();
    input.focus({ preventScroll: true });
  }

  function closeSearch() {
    if (!searchRoot.children.length) return;
    searchRoot.innerHTML = "";
    lockBody();
    if (state.lastTrigger && typeof state.lastTrigger.focus === "function") {
      try { state.lastTrigger.focus(); } catch (e) {}
    }
    state.lastTrigger = null;
  }

  function activateSearchResult(index) {
    const item = state.searchResults[Number(index)];
    if (!item) return;
    closeSearch();
    if (item.kind === "external") {
      if (item.url) window.open(item.url, "_blank", "noopener,noreferrer");
      return;
    }
    if (item.kind === "first") {
      goToView("learn");
      openFirstModal();
      return;
    }
    if (item.kind === "track") {
      goToView("learn", [item.trackId]);
      return;
    }
    if (item.kind === "stage") {
      reopenStageFromRoute(item.trackId, item.stage);
      return;
    }
    if (item.kind === "teach") {
      state.teachTab = item.tab || "bootcamp";
      goToView("teach", [state.teachTab]);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */

  function activateTeachTab(tab, push) {
    if (!TEACH_TABS.some(function (x) { return x[0] === tab; })) return;
    state.teachTab = tab;
    if (push !== false) history.pushState({}, "", "#teach/" + tab);
    lastHash = window.location.hash;
    state.view = "teach";
    render();
  }

  function activateMaterialTab(tab, push) {
    if (!MATERIAL_TABS.some(function (x) { return x[0] === tab; })) return;
    state.materialsTab = tab;
    state.blogLimit = 8;
    if (push !== false) history.pushState({}, "", "#materials/" + tab);
    lastHash = window.location.hash;
    state.view = "materials";
    render();
  }

  function handleAction(action, el, event) {
    switch (action) {
      case "open-search":
        openSearch(el);
        break;
      case "close-search":
        closeSearch();
        break;
      case "open-support":
        closeSearch();
        openSupportModal(el);
        break;
      case "close-modal":
        closeModal();
        break;
      case "toggle-mobile-nav": {
        state.mobileOpen = !state.mobileOpen;
        mobileNav.hidden = !state.mobileOpen;
        el.setAttribute("aria-expanded", String(state.mobileOpen));
        break;
      }
      case "open-news":
        openNewsModal(el.getAttribute("data-index"), el);
        break;
      case "open-news-all":
        openAllNewsModal(el);
        break;
      case "open-first":
        closeSearch();
        openFirstModal(el);
        break;
      case "open-prereqs":
        openPrereqModal(el);
        break;
      case "scroll-map": {
        if (state.view !== "overview") {
          goToView("overview");
          setTimeout(function () {
            const target = document.getElementById("overviewMapSection");
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 30);
        } else {
          const target = document.getElementById("overviewMapSection");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        break;
      }
      case "open-track":
        closeSearch();
        goToView("learn", [el.getAttribute("data-track") || state.learnTrack]);
        break;
      case "set-track": {
        const id = el.getAttribute("data-track");
        if (!findTrack(id)) break;
        state.view = "learn";
        state.learnTrack = id;
        history.pushState({}, "", trackHref(id));
        lastHash = window.location.hash;
        render();
        break;
      }
      case "open-stage":
        openStageModal(el.getAttribute("data-track"), el.getAttribute("data-stage"), el);
        break;
      case "set-teach-tab":
        activateTeachTab(el.getAttribute("data-tab"), true);
        break;
      case "go-teach-tab":
        activateTeachTab(el.getAttribute("data-tab"), true);
        window.scrollTo({ top: 0, behavior: "auto" });
        break;
      case "go-collab": {
        activateTeachTab("bootcamp", true);
        setTimeout(function () {
          const target = document.getElementById("collabSection");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 30);
        break;
      }
      case "open-books":
        if (D.teaching.links && D.teaching.links.newBooks) {
          window.open(D.teaching.links.newBooks, "_blank", "noopener,noreferrer");
        }
        break;
      case "open-atomic":
        openAtomicModal(el);
        break;
      case "open-km":
        openKMLinksModal(el.getAttribute("data-lane"), el.getAttribute("data-level"), el);
        break;
      case "set-material-tab":
        activateMaterialTab(el.getAttribute("data-tab"), true);
        window.scrollTo({ top: 0, behavior: "auto" });
        break;
      case "set-blog-cat":
        state.blogCat = el.getAttribute("data-cat") || "all";
        state.blogLimit = 8;
        render();
        break;
      case "load-blogs":
        state.blogLimit += 8;
        render();
        break;
      case "fill-search": {
        const input = document.getElementById("searchInput");
        if (input) {
          input.value = el.getAttribute("data-query") || "";
          updateSearchResults();
          input.focus();
        }
        break;
      }
      case "activate-search":
        activateSearchResult(el.getAttribute("data-index"));
        break;
      default:
        break;
    }
  }

  document.addEventListener("click", function (event) {
    const actionEl = event.target.closest ? event.target.closest("[data-action]") : null;
    if (actionEl) {
      const action = actionEl.getAttribute("data-action");
      const isOverlay = actionEl.getAttribute("data-overlay") === "true";
      if (isOverlay && event.target !== actionEl) {
        // Click inside a panel should never be treated as a click on its backdrop.
      } else {
        if (action === "close-modal" || action === "close-search" || action === "open-search" ||
            action === "open-support" || action === "open-first" || action === "open-prereqs" ||
            action === "open-news" || action === "open-news-all" || action === "open-stage" ||
            action === "open-atomic" || action === "open-km" || action === "activate-search" ||
            action === "fill-search" || action === "toggle-mobile-nav" || action === "scroll-map" ||
            action === "load-blogs" || action === "set-blog-cat") {
          event.preventDefault();
        }
        handleAction(action, actionEl, event);
      }
    }
    const navEl = event.target.closest ? event.target.closest("a[data-nav]") : null;
    if (navEl) {
      closeMobileNav();
      closeModal();
      closeSearch();
    }
  });

  document.addEventListener("keydown", function (event) {
    const key = String(event.key || "").toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === "k") {
      event.preventDefault();
      openSearch(document.activeElement);
      return;
    }
    if (event.key === "Escape") {
      if (searchRoot.children.length) {
        event.preventDefault();
        closeSearch();
        return;
      }
      if (modalRoot.children.length) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (state.mobileOpen) {
        closeMobileNav();
      }
      return;
    }
    if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const t = event.target;
      const tag = (t && t.tagName) || "";
      if (tag !== "INPUT" && tag !== "TEXTAREA" && !(t && t.isContentEditable)) {
        event.preventDefault();
        openSearch(t);
      }
    }
    if (event.key === "Tab") {
      const panel = modalRoot.querySelector(".modal-panel") || searchRoot.querySelector(".search-panel");
      if (!panel) return;
      const focusable = Array.prototype.slice.call(panel.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(function (el) { return el.offsetParent !== null; });
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("popstate", function () {
    if (window.location.hash !== lastHash) {
      closeModal();
      closeSearch();
      routerFromHash();
      window.scrollTo(0, 0);
      lastHash = window.location.hash;
    }
  });
  window.addEventListener("hashchange", function () {
    if (window.location.hash !== lastHash) {
      closeModal();
      closeSearch();
      routerFromHash();
      window.scrollTo(0, 0);
      lastHash = window.location.hash;
    }
  });

  function init() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    injectStaticIcons();
    updateChrome();
    searchItems = searchIndex();
    const initialHash = window.location.hash;
    if (initialHash) {
      lastHash = "";
      routerFromHash();
      lastHash = window.location.hash;
    } else {
      history.replaceState({}, "", "#overview");
      lastHash = "#overview";
      routerFromHash();
    }
    // Browsers may restore scroll after the inline/deferred script has run.
    // The hub is a single-page view switch, so every fresh load starts at the
    // top instead of inheriting the previous page's scroll offset.
    requestAnimationFrame(function () { window.scrollTo(0, 0); });
    window.addEventListener("load", function () { window.scrollTo(0, 0); }, { once: true });
  }

  init();
})();
