import { useRef, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconArrowLeft,
  IconSend,
  IconArrowBackUp,
  IconArrowForwardUp,
  IconChevronRight,
  IconCheck,
} from "@tabler/icons-react";
import { compositionFields, initialCompositionIds, buildCompositionPrompt } from "./home-composition.js";
import { buildProjectRulesPlan } from "./project-rules-learning.js";
import { drawSky, seedStream } from "./exploration-sky.js";
import "./combination-task-home.css";
const fieldById = new Map(compositionFields.map((x) => [x.id, x]));
const start = initialCompositionIds[0];
const initialPositions = [
  [50, 45],
  [33, 19],
  [50, 12],
  [67, 19],
  [25, 40],
  [32, 64],
  [49, 72],
  [67, 64],
  [10, 28],
  [89, 29],
  [85, 55],
];
const branchPositions = {
  3: [
    [32, 24],
    [69, 25],
    [58, 70],
  ],
  4: [
    [31, 24],
    [68, 23],
    [70, 61],
    [34, 66],
  ],
  7: [
    [32, 20],
    [50, 13],
    [68, 22],
    [24, 43],
    [32, 65],
    [50, 72],
    [68, 65],
  ],
};
const blank = { trail: [], chosen: [], text: "", generated: "", editedIds: null };
function positionSet(state, viewWidth) {
  const { trail, chosen } = state,
    root = trail.at(-1) || start,
    active = fieldById.get(root),
    nodes = [];
  const add = (id, pos, role, source) => {
    if (!nodes.some((p) => p.id === id))
      nodes.push({ ...fieldById.get(id), id, x: pos[0], y: pos[1], kind: role, source });
  };
  const compact = viewWidth < 1000,
    limited = viewWidth < 680;
  if (!trail.length) {
    let preset = initialPositions;
    if (compact)
      preset = [
        [50, 45],
        [20, 23],
        [50, 12],
        [80, 23],
        [14, 44],
        [22, 63],
        [50, 72],
        [78, 63],
        [15, 10],
        [85, 10],
        [86, 44],
      ];
    if (limited)
      preset = [
        [50, 42],
        [23, 24],
        [50, 11],
        [77, 24],
        [18, 42],
        [19, 59],
        [50, 69],
        [81, 59],
        [13, 10],
        [87, 10],
        [83, 42],
      ];
    initialCompositionIds.forEach((id, i) =>
      add(id, preset[i], i === 0 ? "core" : i < 8 ? "direction" : "edge", i > 0 && i < 8 ? start : null),
    );
  } else {
    add(root, [50, 45], "core");
    trail
      // Earlier ancestors remain reachable from the breadcrumb.
      .slice(-3, -1)
      .reverse()
      .forEach((id, i) => {
        const pos =
          active.related.length === 7
            ? [compact ? 12 : 10, 32 - i * 15]
            : active.role === "topic"
              ? [compact ? 13 : 12, 45 - i * 21]
              : i === 0
                ? [compact ? 14 : 13, 46]
                : [compact ? 14 : 13, 65];
        add(id, pos, "parent", trail[trail.length - i - 1]);
      });
    const positions =
      active.related.length === 7 && compact
        ? [
            [22, 19],
            [50, 12],
            [78, 19],
            [17, 43],
            [22, 64],
            [50, 72],
            [78, 64],
          ]
        : limited && active.related.length === 4
          ? [
              [27, 24],
              [73, 23],
              [78, 65],
              [32, 67],
            ]
          : branchPositions[active.related.length];
    active.related.forEach((id, i) =>
      add(id, positions?.[i] || [70, 65], chosen.includes(id) ? "selected" : "direction", root),
    );
    if (active.role === "topic" && active.related.length < 7) {
      const others = initialCompositionIds.filter(
        (id) => fieldById.get(id).role === "topic" && !trail.includes(id),
      );
      others.forEach((id, i) =>
        add(
          id,
          (compact
            ? [
                [13, 47],
                [85, 47],
                [21, 71],
              ]
            : [
                [12, 45],
                [87, 45],
                [23, 69],
              ])[i + Math.min(1, trail.length - 1)],
          "edge",
        ),
      );
    }
  }
  return nodes;
}
function Sky() {
  const cv = useRef(null);
  useLayoutEffect(() => {
    const node = cv.current;
    let tid = 0,
      w = 0,
      h = 0;
    function resize() {
      if (!node || (w === node.clientWidth && h === node.clientHeight)) return;
      w = node.clientWidth;
      h = node.clientHeight;
      drawSky(node);
    }
    function notify() {
      clearTimeout(tid);
      tid = setTimeout(resize, 90);
    }
    resize();
    const obs = new ResizeObserver(notify);
    obs.observe(node);
    return () => {
      clearTimeout(tid);
      obs.disconnect();
    };
  }, []);
  return <canvas ref={cv} className="sky-dust" aria-hidden="true" />;
}
const sparkleRand = seedStream(97);
const glimmers = Array.from({ length: 54 }, () => ({
  left: sparkleRand() * 100 + "%",
  top: sparkleRand() * 99 + "%",
  width: 1 + sparkleRand() * 2 + "px",
  animationDelay: -9 * sparkleRand() + "s",
  animationDuration: 4 + 4 * sparkleRand() + "s",
}));
function Lines({ points, bright, drag }) {
  const edges = points.filter((x) => x.source);
  const ref = useRef(null);
  const key = points.map((p) => p.id + "-" + p.x + "-" + p.y + "-" + p.source).join("/");
  useLayoutEffect(() => {
    const layer = ref.current,
      board = layer?.parentElement;
    if (!board || !layer) return;
    let timer = 0;
    const begin = performance.now();
    function measure() {
      const rect = board.getBoundingClientRect(),
        coords = {};
      board.querySelectorAll(".sky-node").forEach((n) => {
        const loc = n.querySelector(".sky-sun").getBoundingClientRect(),
          label = n.querySelector(".sky-name").getBoundingClientRect(),
          hole = layer.querySelector('[data-hole="' + n.dataset.field + '"]');
        coords[n.dataset.field] = [loc.x + loc.width / 2 - rect.x, loc.y + loc.height / 2 - rect.y];
        if (hole) {
          const dims = [label.x - rect.x - 8, label.y - rect.y - 5, label.width + 16, label.height + 12];
          ["x", "y", "width", "height"].forEach((v, i) => hole.setAttribute(v, dims[i]));
        }
      });
      edges.forEach((p, i) => {
        const a = coords[p.source],
          b = coords[p.id];
        if (!a || !b) return;
        const dy = b[1] - a[1],
          dx = b[0] - a[0],
          curve = p.kind === "parent" ? 0.12 : i % 2 ? 0.064 : -0.065;
        const path =
          "M" +
          a.join(" ") +
          " Q " +
          ((a[0] + b[0]) / 2 - dy * curve) +
          " " +
          ((a[1] + b[1]) / 2 + dx * curve) +
          " " +
          b.join(" ");
        layer.querySelectorAll('[data-to="' + p.id + '"] path').forEach((l) => l.setAttribute("d", path));
      });
    }
    function animate() {
      measure();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && performance.now() - begin < 720)
        timer = requestAnimationFrame(animate);
    }
    animate();
    const obs = new ResizeObserver(measure);
    obs.observe(board);
    return () => {
      cancelAnimationFrame(timer);
      obs.disconnect();
    };
  }, [key]);
  return (
    <svg ref={ref} className="sky-lines" width="100%" height="100%" aria-hidden="true">
      <defs>
        <mask id="avoid-names" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect width="100%" height="100%" fill="white" />
          {points.map((p) => (
            <rect key={p.id} data-hole={p.id} fill="black" rx="10" />
          ))}
        </mask>
      </defs>
      <g mask="url(#avoid-names)">
        {edges.map((p) => (
          <g
            key={p.id}
            data-to={p.id}
            className={
              "sky-edge hue-" +
              p.tone +
              (p.kind === "parent" || p.kind === "selected" ? " made" : "") +
              (bright === p.id ? " lit" : "")
            }
          >
            <path className="ray" />
            <path className="ray-trace" pathLength="100" />
          </g>
        ))}
      </g>
      {drag && <path className="sky-drag" d={"M" + drag.a.join(" ") + " L" + drag.b.join(" ")} />}
    </svg>
  );
}
export function CombinationTaskHome({ onCreateTask, visible, homeText, attachments, projectRulesIntent, onClose }) {
  const [keyboardSource, setKeyboardSource] = useState(null);
  const [viewWidth, setViewWidth] = useState(innerWidth);
  const [state, setState] = useState(blank),
    [past, setPast] = useState([]),
    [next, setNext] = useState([]);
  const [hot, setHot] = useState(""),
    [drag, setDrag] = useState(null),
    [error, setError] = useState("");
  const field = useRef(null),
    box = useRef(null),
    back = useRef(null),
    area = useRef(null),
    from = useRef(null),
    skip = useRef(false),
    previous = useRef(""),
    timer = useRef(0),
    firstOpen = useRef(true);
  const { trail, chosen, text, generated } = state,
    root = trail.at(-1) || start,
    owner = fieldById.get(root),
    points = positionSet(state, viewWidth);
  const cancel = () => {
    setKeyboardSource(null);
    clearTimeout(timer.current);
    setHot("");
    from.current = null;
    setDrag(null);
  };
  const leave = () => {
    cancel();
    box.current?.close();
    onClose();
  };
  const init = () => {
    const startText = homeText.trim();
    if (firstOpen.current || startText !== previous.current) {
      const rest =
        previous.current && state.text.startsWith(previous.current)
          ? state.text.slice(previous.current.length).trim()
          : state.text.trim();
      setState({ ...state, text: [startText, rest].filter(Boolean).join("\n") });
      firstOpen.current = false;
    }
    previous.current = startText;
  };
  useLayoutEffect(() => {
    if (!visible) return;
    const el = box.current;
    el.showModal();
    back.current?.focus({ preventScroll: true });
    init();
    const resize = () => setViewWidth(innerWidth);
    resize();
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      clearTimeout(timer.current);
      if (el.open) el.close();
    };
  }, [visible]);
  useEffect(() => {
    if (!visible) return;
    const f = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.target.closest("textarea,input")) return;
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
      if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [visible, state, past, next]);
  useLayoutEffect(() => {
    if (!visible || !area.current) return;
    const el = area.current;
    el.style.height = "auto";
    el.style.height = Math.min(innerHeight * 0.1, Math.max(24, el.scrollHeight)) + "px";
  }, [state.text, visible, viewWidth]);
  if (!visible) return null;
  const focusButton = () =>
    requestAnimationFrame(() => field.current?.querySelector(".sky-node.core")?.focus({ preventScroll: true }));
  function apply(path, ids = [], keyboard = false) {
    cancel();
    setError("");
    const selected = [...path, ...ids];
    // Once the generated sentence is rewritten, the user's text owns those choices.
    // Only suggest additions made after that edit, including on subsequent clicks.
    let editedIds = state.editedIds;
    if (generated && !text.includes(generated)) editedIds = text.trim() ? [...trail, ...chosen] : null;
    if (!selected.length || !text.trim()) editedIds = null;
    const added = editedIds ? selected.filter((id) => !editedIds.includes(id)) : [];
    const nextPrompt = editedIds
      ? added.length
        ? "还想了解" + added.map((id) => fieldById.get(id).promptValue).join("、") + "。"
        : ""
      : buildCompositionPrompt(selected);
    // Keep user edits in place. Replace only the part generated by the last selection.
    const value =
      generated && text.includes(generated)
        ? text.replace(generated, nextPrompt).trim()
        : [text.trim(), nextPrompt].filter(Boolean).join("\n");
    setPast([...past, state].slice(-40));
    setNext([]);
    setState({ trail: path, chosen: ids, generated: nextPrompt, text: value, editedIds });
    if (keyboard && path.at(-1) !== root) focusButton();
  }
  function undo() {
    if (!past.length) return;
    cancel();
    setNext([state, ...next]);
    setState(past.at(-1));
    setPast(past.slice(0, -1));
  }
  function redo() {
    if (!next.length) return;
    cancel();
    setPast([...past, state]);
    setState(next[0]);
    setNext(next.slice(1));
  }
  function visit(id, source = null, kbd = false) {
    const node = fieldById.get(id);
    if (!node) return;
    if (node.role === "content") {
      const ids = chosen.includes(id) ? chosen.filter((n) => n !== id) : [...chosen, id];
      apply(trail, ids, kbd);
      return;
    }
    if (id === root && trail.length) {
      apply(trail.slice(0, -1), [], kbd);
      return;
    }
    if (trail.includes(id)) {
      apply(trail.slice(0, trail.indexOf(id) + 1), [], kbd);
      return;
    }
    if (node.role === "topic") {
      apply([id], [], kbd);
      return;
    }
    // Some directions lead into another topic. Follow the path actually taken.
    if (trail.length && owner.related.includes(id) && (!source || source === root)) {
      apply([...trail, id], [], kbd);
      return;
    }
    const context = source && fieldById.get(source)?.role === "topic" ? source : node.topicId || root;
    apply([context, id], [], kbd);
  }
  function onDown(e, p) {
    if (e.button !== 0) return;
    const b = e.currentTarget.querySelector(".sky-sun").getBoundingClientRect(),
      a = field.current.getBoundingClientRect();
    from.current = {
      id: p.id,
      x: e.clientX,
      y: e.clientY,
      a: [b.left + b.width / 2 - a.left, b.top + b.height / 2 - a.top],
      rect: a,
      active: false,
    };
    skip.current = false;
    // Only real pointers can be captured. The walkthrough dispatches its own drag events.
    if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && e.pointerType === "mouse") {
      const layer = box.current?.querySelector(".sky-specks");
      if (layer)
        layer.style.transform =
          "translate(" +
          (e.clientX / innerWidth - 0.5) * -20 +
          "px," +
          (e.clientY / innerHeight - 0.5) * -14 +
          "px)";
    }
    const f = from.current;
    if (!f || (Math.hypot(f.x - e.clientX, f.y - e.clientY) < 7 && !f.active)) return;
    clearTimeout(timer.current);
    f.active = true;
    const id = document.elementFromPoint(e.clientX, e.clientY)?.closest(".sky-node")?.dataset.field;
    setHot(id || "");
    setDrag({ a: f.a, b: [e.clientX - f.rect.x, e.clientY - f.rect.y] });
  }
  function release(e) {
    const f = from.current;
    if (!f) return;
    from.current = null;
    setDrag(null);
    if (!f.active) return;
    skip.current = true;
    const id = document.elementFromPoint(e.clientX, e.clientY)?.closest(".sky-node")?.dataset.field;
    if (id && id !== f.id) connect(f.id, id);
    else setHot("");
  }
  function keyboardLink(event, id) {
    if (!event.altKey || event.key !== "Enter") return;
    event.preventDefault();
    if (keyboardSource && keyboardSource !== id) {
      connect(keyboardSource, id);
      focusButton();
    } else setKeyboardSource(keyboardSource === id ? null : id);
  }
  function connect(source, id) {
    if (source === root && owner.related.includes(id)) visit(id, root);
    else if (fieldById.get(id)?.role === "topic" && fieldById.get(source)?.role === "topic") apply([source, id]);
    else if (fieldById.get(id)?.role === "goal" && fieldById.get(source)?.role === "goal") apply([source, id]);
    else if (id === root && source !== root) visit(source, root);
    else if (fieldById.get(id)?.role === "content" && fieldById.get(source)?.role === "content")
      apply(trail, [...new Set([...chosen, source, id])]);
    else visit(id, source);
  }
  function submit(e) {
    e.preventDefault();
    const goal = text.trim();
    if (!goal) return;
    const rules = projectRulesIntent ? buildProjectRulesPlan(attachments.filter(file => file.type === "file"), goal) : null;
    if (projectRulesIntent && !rules) { setError("没有读取到项目规则，请返回首页检查文件。"); return; }
    const action = onCreateTask?.({ goal, kind: "learning", attachments, compositionPlan: rules, fieldIds: [...trail, ...chosen] });
    if (!action) setError("请补充学习目标后重试。");
    else box.current?.close();
  }
  return createPortal(
    <dialog
      aria-label="关联探索星图"
      className="aw-universe"
      ref={box}
      onCancel={(e) => {
        e.preventDefault();
        if (keyboardSource) cancel();
        else leave();
      }}
    >
      <Sky />
      <div className="sky-specks" aria-hidden="true">
        {glimmers.map((item, i) => (
          <i key={i} style={item} />
        ))}
      </div>
      <header className="sky-nav">
        <button type="button" className="sky-back" ref={back} onClick={leave}>
          <IconArrowLeft size={18} />
          返回学习首页
        </button>
        {trail.length > 0 && (
          <nav aria-label="探索路径">
            <button onClick={() => apply([])}>全部主题</button>
            {trail.map((id, i) => (
              <span key={id}>
                <IconChevronRight size={13} />
                <button
                  onClick={() => {
                    if (i !== trail.length - 1 || chosen.length) apply(trail.slice(0, i + 1));
                  }}
                  aria-current={i === trail.length - 1 ? "step" : undefined}
                >
                  {fieldById.get(id).title}
                </button>
              </span>
            ))}
          </nav>
        )}
      </header>
      <section
        ref={field}
        className={"star-field " + (!trail.length ? "initial" : "focusing")}
        aria-label="选择想探索的方向"
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={cancel}
      >
        <Lines points={points} bright={hot} drag={drag} />
        {points.map((p, i) => {
          const active = p.kind === "parent" || p.kind === "selected" || (p.kind === "core" && trail.length > 0);
          return (
            <button
              key={p.id}
              type="button"
              data-field={p.id}
              className={
                "sky-node hue-" + p.tone + " " + p.kind + (hot === p.id || keyboardSource === p.id ? " hot" : "")
              }
              style={{ left: p.x + "%", top: p.y + "%", "--s": (i % 5) * 0.23 + "s" }}
              onPointerEnter={(e) => {
                if (!from.current && e.pointerType === "mouse") {
                  clearTimeout(timer.current);
                  timer.current = setTimeout(() => setHot(p.id), 125);
                }
              }}
              onPointerLeave={() => {
                if (!from.current) {
                  clearTimeout(timer.current);
                  setHot("");
                }
              }}
              onPointerDown={(e) => onDown(e, p)}
              onKeyDown={(e) => keyboardLink(e, p.id)}
              aria-keyshortcuts="Alt+Enter"
              onClick={(e) => {
                if (skip.current && e.detail !== 0) {
                  skip.current = false;
                  return;
                }
                visit(p.id, null, e.detail === 0);
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) setHot(p.id);
              }}
              onBlur={() => setHot("")}
              aria-pressed={active}
              aria-label={p.title + (p.kind === "core" && trail.length ? "，返回上一级" : "，" + p.hint)}
            >
              <span className="sky-sun" aria-hidden="true">
                <i className="sky-light" />
                <i className="sky-needle" />
                <i className="sky-cross" />
                <i className="sky-halo" />
                {p.kind === "selected" && <IconCheck size={13} stroke={2.4} />}
              </span>
              <span className="sky-name">
                <span className="sky-en">{p.english}</span>
                <span className="sky-zh">{p.title}</span>
              </span>
            </button>
          );
        })}
      </section>
      <footer className="sky-footer">
        <div aria-live="polite" className={"sky-hint" + (error || keyboardSource ? " is-important" : "")}>
          {error ||
            (keyboardSource &&
              "从「" + fieldById.get(keyboardSource).title + "」连线，再按 Alt + Enter 选择终点") ||
            (hot && fieldById.get(hot)?.hint) ||
            (!trail.length
              ? "点击星点，或在两颗星之间拖动连线"
              : owner.role === "goal"
                ? "点选感兴趣的内容，可多选"
                : "选择一个方向继续探索")}
        </div>
        <form onSubmit={submit} className="sky-composer">
          <svg className="trace-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2C13 10 14 11 22 12C14 13 13 14 12 22C11 14 10 13 2 12C10 11 11 10 12 2Z"
              fill="currentColor"
            />
            <path d="M19 1Q19.3 4.6 23 5Q19.3 5.4 19 9Q18.7 5.4 15 5Q18.7 4.6 19 1Z" fill="currentColor" />
          </svg>
          <textarea
            aria-label="学习目标"
            ref={area}
            placeholder="连接你感兴趣的主题，生成学习目标…"
            rows="1"
            value={text}
            onKeyDown={(e) => {
              if (!e.nativeEvent.isComposing && (e.metaKey || e.ctrlKey) && e.key === "Enter") submit(e);
            }}
            onChange={(e) => {
              setError("");
              setNext([]);
              setState({ ...state, text: e.target.value });
            }}
          />
          <div className="sky-actions">
            <button title="撤销" aria-label="撤销" disabled={!past.length} type="button" onClick={undo}>
              <IconArrowBackUp size={18} />
            </button>
            <button title="重做" aria-label="重做" disabled={!next.length} type="button" onClick={redo}>
              <IconArrowForwardUp size={18} />
            </button>
            <button
              className="sky-send"
              title="生成学习路径"
              aria-label="生成学习路径"
              disabled={!text.trim()}
              type="submit"
            >
              <IconSend size={20} aria-hidden="true" />
            </button>
          </div>
        </form>
      </footer>
    </dialog>,
    document.body,
  );
}
