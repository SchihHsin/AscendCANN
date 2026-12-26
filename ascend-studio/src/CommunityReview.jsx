import { useState, useRef, useEffect } from "react";
import {
  IconMaximize,
  IconMinimize,
  IconX,
  IconChevronRight,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconEdit,
  IconSend,
  IconRefresh,
  IconSparkles,
  IconPencil,
  IconAlertTriangle,
  IconChevronDown,
  IconArrowUpRight,
  IconCircleCheck,
  IconCode,
  IconChevronLeft,
} from "@tabler/icons-react";
import cube from "./assets/channel-marks/tensor-cubes.png";
import { getCommunityDraftTopic } from "./ChannelDraftContent.jsx";
import { ENVIRONMENT_FIELDS as envNames } from "./community-draft-data.js";
import { LOG_DIAGNOSTIC_TASK } from "./prototype-data.js";
import "./community-review.css";

const format = { community: "社区经验帖", gitcode: "Issue / PR", csdn: "技术博客", tiktok: "知识图文" };
const actTitle = { problem: "问题现象", approach: "排查过程", verification: "验证状态", environment: "复现环境" };
const sections = ["problem", "approach", "environment", "verification"];

// Only show the 17 × 33 demonstration when the task actually contains this example.
function draftContext(draft) {
  const topic = getCommunityDraftTopic(draft);
  const add = topic === "AddCustom 精度异常" || topic === LOG_DIAGNOSTIC_TASK;
  const example =
    add &&
    /\[16,\s*32\][^。]*通过/.test(draft.problem) &&
    /\[17,\s*33\][^。]*(precision mismatch|失败|异常)/i.test(draft.problem);
  const image = topic === "图像输入形状";
  const title = draft.title || (add ? "AddCustom 精度异常排查记录" : topic + "经验记录");
  const category = add ? "CANN 自定义算子" : image ? "图像推理" : draft.taskId || topic;
  return { topic, example, image, title, category };
}
// Older drafts have a free-form environment field. Keep additional lines
// in the dependencies field when migrating them to the five inputs.
function envValues(text = "") {
  const fields = envNames.map(() => "");
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const separator = line.search(/[：:]/);
    const index = separator < 0 ? -1 : envNames.indexOf(line.slice(0, separator).trim());
    const field = index < 0 ? fields.length - 1 : index;
    const value = (index < 0 ? line : line.slice(separator + 1)).trim();
    if (value && value !== "未提供") fields[field] = [fields[field], value].filter(Boolean).join(" · ");
  }
  return fields;
}
function environmentSummary(draft) {
  return (
    envValues(draft.environment)
      .map((v, i) => v && envNames[i] + " " + v)
      .filter(Boolean)
      .join(" · ") || "待补充操作系统、CANN、Python、设备与依赖。"
  );
}
function rich(text) {
  return text
    .split(/(\[\d+,\s?\d+\]|precision mismatch|custom_op\.cpp:128)/g)
    .map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x));
}
function Mark({ id, marks }) {
  return (
    <span className={"rv-mark rv-" + id}>
      <img alt="" src={marks[id]} />
    </span>
  );
}
function Award({ channel }) {
  return (
    <span className="rv-award" title={channel.reward}>
      <IconSparkles size={15} />
      {channel.rewardShort}
    </span>
  );
}
function Waves() {
  return (
    <svg aria-hidden="true" viewBox="0 0 510 142" className="rv-waves" preserveAspectRatio="none">
      {Array.from({ length: 19 }, (_, i) => (
        <path
          key={i}
          d={`M-28 ${153 + i} C140 ${130 - i * 2},185 ${16 + i * 9},309 ${39 + i * 4} S430 ${49 - i * 2},545 ${-25 + i * 5}`}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.84 - i * 0.019}
          strokeWidth=".85"
        />
      ))}
    </svg>
  );
}
function Sheets({ blog = false }) {
  return (
    <div className={"rv-sheets" + (blog ? " rv-blog" : "")} aria-hidden="true">
      <i />
      <i />
      <div>
        <b />
        <b />
        <b />
        <b />
      </div>
      <strong>{blog ? <IconCode size={31} stroke={2.5} /> : <IconPencil size={32} stroke={2.1} />}</strong>
    </div>
  );
}
function Tail() {
  return (
    <div className="rv-tail" aria-label="按 32 个元素一块划分，尾块包含 17 个有效元素">
      <div className="rv-tail-numbers">
        <strong>
          17 <i>×</i> 33
        </strong>
        <span>561 个元素</span>
      </div>
      <IconArrowRight size={16} />
      <div className="rv-blocks" title="共 18 块">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <IconChevronRight size={15} />
      <div className="rv-last">
        <div>
          {Array.from({ length: 32 }, (_, i) => (
            <i key={i} className={i < 17 ? "full" : ""} />
          ))}
        </div>
        <span>
          尾块 <b>17</b> / 32
        </span>
      </div>
    </div>
  );
}
function Environment({ draft, save, editing, start, close, submitted }) {
  const parsed = envValues(draft.environment);
  const [fields, setFields] = useState(parsed);
  const missing = parsed.filter((v) => !v).length;
  const [expanded, setExpanded] = useState(false);
  const open = editing || (submitted && expanded);
  const toggle = () => {
    if (submitted) {
      setExpanded(!expanded);
      return;
    }
    if (!editing) {
      setFields(parsed);
      start();
    }
  };
  return (
    <section className={"rv-env " + (open ? "editing" : "")}>
      <button className="rv-env-top" aria-expanded={open} onClick={toggle} disabled={editing}>
        <span className="rv-num">03</span>
        <span className="rv-env-name">
          <b>复现环境</b>
          <small>{parsed.some(Boolean) ? environmentSummary(draft) : "操作系统、CANN、Python、设备与依赖"}</small>
        </span>
        <em>{missing ? missing + " 项待补充" : "已补齐"}</em>
        <IconChevronDown size={15} />
      </button>
      {open && (
        <form
          className="rv-env-fields"
          onSubmit={(e) => {
            e.preventDefault();
            if (!submitted) save(envNames.map((k, i) => k + "：" + (fields[i].trim() || "未提供")).join("\n"));
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
            }
          }}
        >
          {envNames.map((name, i) => (
            <label key={name}>
              {name}
              <input
                readOnly={submitted}
                autoFocus={i === 0 && !submitted}
                value={fields[i]}
                placeholder={submitted ? "未提供" : "请输入"}
                onChange={(e) => {
                  const next = [...fields];
                  next[i] = e.target.value;
                  setFields(next);
                }}
              />
            </label>
          ))}
          {!submitted && (
            <div className="rv-edits">
              <button type="button" onClick={close}>
                取消
              </button>
              <button className="solid">保存</button>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
function Edit({ init, send, cancel, id }) {
  const [text, setText] = useState(init);
  return (
    <div className="rv-editor">
      <textarea
        rows={id === "title" ? 2 : 4}
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label={"编辑" + (actTitle[id] || "标题")}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            e.stopPropagation();
            cancel();
          }
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && text.trim()) send(text.trim());
        }}
      />
      <div className="rv-edits">
        <button onClick={cancel}>取消</button>
        <button className="solid" disabled={!text.trim()} onClick={() => send(text.trim())}>
          保存
        </button>
      </div>
    </div>
  );
}
function Paragraph({ id, idx, review }) {
  const { draft, edit, show, save, submitted, context } = review;
  return (
    <section id={"review-" + id} className={"rv-part rv-" + id}>
      <div className="rv-part-label">
        <span className="rv-num">0{idx}</span>
        <h3>{actTitle[id]}</h3>
        {id === "verification" && (
          <span className={"rv-wait" + (draft.retested ? " complete" : "")}>
            {draft.retested ? "用户已确认复测" : "待实机复测"}
          </span>
        )}
        {!submitted && edit !== id && (
          <button className="rv-edit" aria-label={"编辑" + actTitle[id]} onClick={() => show(id)}>
            <IconEdit size={15} />
            编辑
          </button>
        )}
      </div>
      {edit === id ? (
        <Edit id={id} init={draft[id]} cancel={() => show(null)} send={(v) => save(id, v)} />
      ) : (
        <p>{rich(draft[id])}</p>
      )}
      {id === "approach" && edit !== id && context.example && (
        <details className="rv-figure">
          <summary>
            尾块示意 <span>每块 32 个元素</span>
            <IconChevronDown size={14} />
          </summary>
          <Tail />
        </details>
      )}
    </section>
  );
}
function ReviewBody(review) {
  const { draft, context, save, edit, show, submitted } = review;
  const ready = [!!draft.problem, !!draft.approach, envValues(draft.environment).every(Boolean), draft.retested];
  return (
    <div className="rv-scroll">
      <div className="rv-page">
        <div className="rv-banner">
          <Waves />
          <div className="rv-intro">
            <div className="rv-byline">
              <IconSparkles size={15} />
              根据任务对话整理
              <i />
              {context.category}
            </div>
            {edit === "title" ? (
              <Edit id="title" init={context.title} cancel={() => show(null)} send={(v) => save("title", v)} />
            ) : (
              <h1>
                {context.title}
                {!submitted && (
                  <button aria-label="编辑标题" onClick={() => show("title")}>
                    <IconEdit size={17} />
                  </button>
                )}
              </h1>
            )}
            <div className="rv-steps">
              {["现象", "排查", "环境", "验证"].map((label, i) => (
                <button
                  className={ready[i] ? "done" : ""}
                  title={"前往" + actTitle[sections[i]]}
                  key={label}
                  onClick={() => {
                    if (submitted) document.getElementById("review-" + sections[i])?.scrollIntoView({ block: "nearest" });
                    else show(sections[i]);
                  }}
                >
                  <i>{ready[i] ? <IconCheck size={12} /> : i + 1}</i>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <Sheets />
        </div>
        <div className="rv-stack">
          <div className="rv-leaf">
            <Paragraph review={review} id="problem" idx={1} />
            {context.example && (
              <div className="rv-cases">
                <div>
                  <IconCircleCheck size={17} />
                  <b>[16, 32]</b>
                  <span>精度通过</span>
                </div>
                <div>
                  <IconAlertTriangle size={17} />
                  <b>[17, 33]</b>
                  <span>精度异常</span>
                </div>
              </div>
            )}
            <Paragraph review={review} id="approach" idx={2} />
          </div>
          <div className="rv-leaf supplement" id="review-environment">
            <Environment
              draft={draft}
              editing={edit === "environment"}
              start={() => show("environment")}
              close={() => show(null)}
              submitted={submitted}
              save={(v) => save("environment", v)}
            />
          </div>
          <div className="rv-leaf verify">
            <Paragraph review={review} id="verification" idx={4} />
          </div>
        </div>
      </div>
    </div>
  );
}
function ChannelContent({ id, draft, context }) {
  const [slide, setSlide] = useState(0);
  const { category, title, topic, image, example } = context;
  const environment = environmentSummary(draft);
  if (id === "community")
    return (
      <div className="rv-mock rv-comm">
        <div className="rv-poster">
          <Waves />
          <div>
            <small>{category}　/　经验分享</small>
            <strong>{title}</strong>
          </div>
          <img src={cube} alt="" />
        </div>
        <div className="rv-reading">
          {sections.map((section) => (
            <div key={section}>
              <b>{actTitle[section]}</b>
              <p>{section === "environment" ? environment : rich(draft[section])}</p>
              {section === "approach" && example && <Tail />}
            </div>
          ))}
        </div>
      </div>
    );
  if (id === "gitcode")
    return (
      <div className="rv-mock rv-git">
        <strong>{example ? "[Bug] AddCustom 在 [17,33] 下精度异常" : topic + "复现记录与排查线索"}</strong>
        {example && draft.problem.includes("custom_op.cpp:128") && draft.problem.includes("precision mismatch") && (
          <div className="rv-console">
            <div>
              <span />
              <span />
              <span />
              <b>custom_op.cpp:128</b>
              <em>日志</em>
            </div>
            <code>
              <i>input</i> <b>[17, 33]</b>
            </code>
            <code>
              <i>error</i> <em>precision mismatch</em>
            </code>
          </div>
        )}
        <div className="rv-reading">
          <b>复现步骤</b>
          <p>{rich(draft.problem)}</p>
          <b>排查线索</b>
          <p>{rich(draft.approach)}</p>
          {example && <Tail />}
          <b>验证范围</b>
          <p>{rich(draft.verification)}</p>
          <b>复现环境</b>
          <p>{environment}</p>
        </div>
      </div>
    );
  if (id === "csdn")
    return (
      <div className="rv-mock rv-csdn-post">
        <div className="rv-poster">
          <Waves />
          <div>
            <small>{category}　/　技术笔记</small>
            <strong>{example ? "从两组输入看 AddCustom 的尾块处理" : title}</strong>
          </div>
          <Sheets blog />
        </div>
        <div className="rv-reading">
          <b>01　{example ? "从报错位置开始" : "问题背景"}</b>
          <p>{rich(draft.problem)}</p>
          <b>02　{example ? "拆开最后一个数据块" : "排查记录"}</b>
          {example && <Tail />}
          <p>{rich(draft.approach)}</p>
          <b>03　复现与验证</b>
          <p>{environment}</p>
          <p>{draft.verification}</p>
        </div>
      </div>
    );
  const pages = example
    ? [
        ["换个形状，\n精度就变了？"],
        ["通过与异常，\n差在哪？", "[16,32]  通过\n[17,33]  异常"],
        ["最后一块，\n还剩多少？", "17 / 32\n有效元素"],
        ["复测需要\n哪些记录？", "环境版本\n输入与误差"],
      ]
    : image
      ? [
          ["图像输入\n怎么对齐？"],
          ["先看输入布局", "HWC\n高度、宽度、通道"],
          ["调整维度顺序", "CHW\n增加 batch 维"],
          ["核对模型约定", "NCHW\n模型签名"],
        ]
      : [["开发任务\n排查笔记"], ["问题现象", "输入与预期"], ["排查过程", "尝试与结果"], ["复测记录", "环境与验证"]];
  return (
    <div className="rv-mock rv-reel">
      <div className="rv-poster" aria-live="polite">
        <div className="rv-slide">
          <small>
            {category}　 /　0{slide + 1}
          </small>
          <strong>{pages[slide][0]}</strong>
        </div>
        {slide === 0 ? (
          <div className="rv-prism" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <i key={i} style={{ "--i": i }} />
            ))}
          </div>
        ) : (
          <div className="rv-slide-info">{pages[slide][1]}</div>
        )}
      </div>
      <div className="rv-move">
        <span>
          图文 {slide + 1} / {pages.length}
        </span>
        <div>
          {pages.map(([label], i) => (
            <button
              key={label}
              aria-label={"图文第" + (i + 1) + "页"}
              aria-pressed={slide === i}
              onClick={() => setSlide(i)}
            >
              <i />
            </button>
          ))}
        </div>
        <button aria-label="上一张" onClick={() => setSlide((slide + pages.length - 1) % pages.length)}>
          <IconChevronLeft size={14} />
        </button>
        <button aria-label="下一张" onClick={() => setSlide((slide + 1) % pages.length)}>
          <IconChevronRight size={14} />
        </button>
      </div>
      <div className="rv-reading">
        <b>{example ? "同一个算子，换个形状就报错？" : title}</b>
        <p>{draft.problem}</p>
        <p>{draft.approach}</p>
        <p>{draft.verification}</p>
      </div>
    </div>
  );
}
function ChannelOverview({
  channels,
  channelStates,
  marks,
  openChannel,
  selectedChannels,
  toggleSelectedChannel,
  draft,
  focus,
  focused,
  context,
}) {
  const channel = channels.find((c) => c.id === focused);
  return (
    <div className="rv-scroll rv-hub">
      <div className="rv-options" role="group" aria-label="预览与选择发布渠道">
        {channels.map(({ id, name }) => {
          const sent = channelStates[id].published;
          const selected = selectedChannels.includes(id) && !sent;
          return (
            <div key={id} className={"rv-option" + (id === focused ? " focused" : "")}>
              <button
                className="rv-platform"
                aria-pressed={focused === id}
                aria-label={"预览" + name}
                onClick={() => focus(id)}
              >
                <Mark id={id} marks={marks} />
                <span>
                  <strong>{name}</strong>
                  <small>{format[id]}</small>
                </span>
              </button>
              {sent ? (
                <span className="rv-sent" title="已发布" aria-label="已发布">
                  <IconCircleCheck size={17} />
                </span>
              ) : (
                <button
                  className="rv-choose"
                  aria-pressed={selected}
                  title={(selected ? "取消选择" : "选择") + name}
                  aria-label={(selected ? "取消选择" : "选择") + name}
                  onClick={() => toggleSelectedChannel(id)}
                >
                  {selected && <IconCheck size={14} stroke={2.6} />}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <article className="rv-expanded" key={focused} aria-label={channel.name + "草稿预览"}>
        <div className="rv-card-foot">
          <strong>
            {channel.name} · {format[focused]}
          </strong>
          <Award channel={channel} />
          <button className="rv-more" onClick={() => openChannel(focused)}>
            {channelStates[focused].published ? "查看发布效果" : "查看详情"}
            <IconArrowUpRight size={15} />
          </button>
        </div>
        <ChannelContent id={focused} draft={draft} context={context} />
      </article>
    </div>
  );
}
export function CommunityReview(props) {
  const {
    draft,
    onUpdate,
    onClose,
    expanded,
    setExpanded,
    overview,
    channelStates,
    selectedChannels,
    channels,
    marks,
    showChannelOverview,
    publishChannel,
    publishSelectedChannels,
    onBack,
    openSelectedPublishedPreviews,
    openChannel,
  } = props;
  const [edit, setEdit] = useState(null);
  const [notice, setNotice] = useState("");
  const bar = useRef(null);
  const submitted = draft.status === "submitted";
  const context = draftContext(draft);
  const [revision, setRevision] = useState(0);
  const show = (id) => {
    if (submitted) return;
    if (edit && id && edit !== id) {
      setNotice("请先保存或取消当前编辑");
      return;
    }
    setEdit(id);
  };
  const close = () => {
    if (edit) {
      setNotice("请先保存或取消当前编辑");
      return;
    }
    onClose();
  };

  const selected = selectedChannels.filter((i) => !channelStates[i].published);
  const already = Object.values(channelStates).some((c) => c.published);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2100);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    if (edit) bar.current?.querySelector(".rv-env.editing,.rv-editor")?.scrollIntoView({ block: "nearest" });
  }, [edit]);
  const save = (id, value) => {
    onUpdate({ ...draft, [id]: value });
    setEdit(null);
    setNotice("草稿已更新");
  };
  return (
    <section
      className={"rv community-draft-panel " + (expanded ? "is-expanded " : "") + (overview ? "is-channel-overview " : "")}
      role={expanded ? "dialog" : undefined}
      aria-modal={expanded || undefined}
      ref={bar}
      aria-label={overview ? "多渠道草稿预览" : "昇腾社区发布草稿"}
    >
      <header className="rv-header">
        {overview ? (
          <>
            <button className="rv-tool community-overview-back" onClick={onBack} title="返回草稿" aria-label="返回草稿">
              <IconArrowLeft size={18} />
            </button>
            <h2>多渠道草稿预览</h2>
          </>
        ) : (
          <>
            <Mark id="community" marks={marks} />
            <h2>昇腾社区</h2>
            <i />
            <h2>经验草稿</h2>
            <span className={"rv-status" + (submitted ? " complete" : "")}>{submitted ? "已提交" : "待审阅"}</span>
          </>
        )}
        <div className="rv-spacer" />
        {overview ? (
          <button
            className="rv-regen"
            onClick={() => {
              setRevision((v) => v + 1);
              setNotice("已根据当前草稿重新整理，保留渠道选择");
            }}
          >
            <IconRefresh size={15} />
            重新生成
          </button>
        ) : null}
        <button
          className="rv-tool"
          aria-label={expanded ? "还原预览" : "放大预览"}
          title={expanded ? "还原预览" : "放大预览"}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <IconMinimize size={17} /> : <IconMaximize size={17} />}
        </button>
        <button className="rv-tool" aria-label="关闭社区经验草稿" onClick={close}>
          <IconX size={18} />
        </button>
      </header>
      {overview ? (
        <ChannelOverview key={revision} {...props} context={context} />
      ) : (
        <ReviewBody draft={draft} context={context} submitted={submitted} edit={edit} show={show} save={save} />
      )}
      {notice && (
        <div className="rv-notice" role="status">
          {notice}
        </div>
      )}
      <footer className="rv-foot">
        {overview ? <strong>已选 {selected.length} 个渠道</strong> : <Award channel={channels[0]} />}
        <span className="rv-demo">{overview ? "仅演示，不会对外发送" : "本地演示"}</span>
        <div className="rv-spacer" />
        {overview ? (
          <button
            className="solid"
            disabled={!selected.length && !already}
            onClick={selected.length ? publishSelectedChannels : openSelectedPublishedPreviews}
          >
            {selected.length ? (
              <>
                <IconSend size={16} />
                {selected.length === 1
                  ? "发布到 " + channels.find((c) => c.id === selected[0]).name
                  : "批量发布（" + selected.length + "）"}
              </>
            ) : already ? (
              "查看发布预览"
            ) : (
              "选择发布渠道"
            )}
          </button>
        ) : (
          <>
            <button className="rv-soft community-channel-back" disabled={!!edit} onClick={showChannelOverview}>
              <span className="rv-marks">
                {["gitcode", "csdn", "tiktok"].map((id) => (
                  <Mark key={id} id={id} marks={marks} />
                ))}
              </span>
              多渠道预览
            </button>
            <button
              className="solid"
              disabled={!!edit}
              onClick={() => (submitted ? openChannel("community") : publishChannel("community"))}
            >
              <IconSend size={16} />
              {submitted ? "查看发布效果" : "提交到社区"}
            </button>
          </>
        )}
      </footer>
    </section>
  );
}
