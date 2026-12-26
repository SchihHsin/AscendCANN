import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import "./folder-inserts.css";

const lines = [24, 32, 23, 12, 36, 17, 23, 16, 32, 30, 12, 27, 45, 26, 12, 20, 33, 19, 20, 29, 43, 40, 22, 15];
function CodeLines({ pale = false }) {
  const ink = pale
    ? ["#adb2c7", "#c1c7d8", "#b3a3e2", "#ef987d", "#a0bee6"]
    : ["#f599ae", "#a69dfb", "#8cd9cd", "#ffc382", "#cdd0df"];
  return (
    <em className="code">
      {lines.map((width, i) => (
        <b key={i} style={{ width, background: ink[(i * 7 + Math.floor(i / 2)) % ink.length] }} />
      ))}
    </em>
  );
}

function Insert({ artwork, id }) {
  switch (artwork) {
    case "code":
      return (
        <>
          <i className="paper letter layer">
            <em className="traffic"></em>
            <CodeLines pale />
          </i>
          <i className="editor layer">
            <CodeLines />
          </i>
          <i className="clip">
            <svg width="33" height="57" viewBox="0 0 33 57">
              <path
                d="M7 30V14C7 1 26 1 26 14v26c0 12-13 12-13 1V17"
                stroke="#657186"
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M7 30V14C7 1 26 1 26 14v26c0 12-13 12-13 1V17"
                stroke={`url(#${id}-silver)`}
                fill="none"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M6 30V14q0-9 10-10M25 13v27q0 5-4 7M12 17v18"
                stroke="white"
                opacity=".72"
                fill="none"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </i>
        </>
      );
    case "questions":
      return (
        <>
          <i className="bubble l layer">
            <i></i>
          </i>
          <i className="bubble r layer">
            <i className="face">
              <i></i>
            </i>
          </i>
          <i className="bubble m layer">
            <i className="query">?</i>
          </i>
        </>
      );
    case "path":
      return (
        <>
          <i className="paper route layer">
            <svg viewBox="0 0 116 92">
              <path
                d="M12 18H87Q106 18 106 36T87 54H24"
                stroke="#a9b8ed"
                fill="none"
                strokeWidth="3"
                strokeDasharray="4 4"
                strokeLinecap="round"
              />
              <circle cx="82" cy="18" r="9" fill="#c8f4dc" />
              <circle cx="82" cy="18" r="5" fill="#42bd95" />
              <circle cx="49" cy="18" r="5" fill="#627bd3" />
              <path d="M28 76H99M28 85H64" fill="none" stroke="#dadfed" strokeWidth="5" strokeLinecap="round" />
            </svg>
          </i>
          <i className="photo layer">
            <svg viewBox="0 0 99 89">
              <rect width="99" height="89" fill={`url(#${id}-sky)`} />
              <circle cx="27" cy="21" r="11" fill="#ffe088" />
              <path d="M-6 70 40 29Q43 26 47 29L96 72v20H0" fill="#f5fbff" />
              <path d="m12 83 53-55q5-6 13 1l32 35v25H12" fill="#758bda" />
              <path d="M-10 46 22 37Q35 32 50 45L100 77V92H-8" fill="#57c8b1" />
              <path d="M12 93 49 55Q73 29 109 42V91" fill="#3ea59a" />
            </svg>
          </i>
          <i className="type-tab">
            <svg viewBox="0 0 38 68">
              <path
                d="M2 4Q2 2 6 2H32Q36 2 36 6V65L19 54 2 65Z"
                fill={`url(#${id}-ribbon)`}
                stroke="#f1b852"
                strokeWidth=".75"
              />
              <path
                d="M5 5H32M6 8v50l13-8 13 8V8"
                stroke="#fff4bb"
                fill="none"
                strokeWidth="1.3"
                strokeDasharray="2 2"
              />
              <circle cx="19" cy="17" r="5" fill="#bb7427" />
              <circle cx="19" cy="16" r="5" fill={`url(#${id}-silver)`} stroke="#fce5b4" />
            </svg>
          </i>
        </>
      );
    case "draft":
      return (
        <>
          <i className="paper letter layer">
            <em className="traffic"></em>
            <CodeLines pale />
          </i>
          <i className="paper layer checkpage">
            <svg viewBox="0 0 110 90">
              <path d="M19 36h75M19 56h55M19 76h36" stroke="#d8d8e7" strokeWidth="6" strokeLinecap="round" />
              <path d="M19 16h40" stroke="#8576d7" strokeWidth="7" strokeLinecap="round" />
            </svg>
          </i>
          <i className="layer glyph newpage">+</i>
        </>
      );
    case "flow":
      return (
        <>
          <i className="paper letter layer flowchart">
            <svg viewBox="0 0 130 95">
              <path d="M33 28h58v39H34V28" stroke="#7e8bb2" strokeWidth="4" fill="none" strokeDasharray="6 4" />
              <rect x="17" y="16" width="28" height="22" rx="6" fill="#b9c8f3" />
              <rect x="68" y="54" width="35" height="24" rx="7" fill="#96d9c2" />
            </svg>
          </i>
          <i className="paper layer checkpage">
            <em className="traffic"></em>
            <CodeLines pale />
          </i>
          <i className="layer taskmark"></i>
        </>
      );
    case "checks":
      return (
        <>
          <i className="paper letter layer">
            <em className="traffic"></em>
            <CodeLines pale />
          </i>
          <i className="paper layer checkpage">
            <svg viewBox="0 0 110 100">
              <path d="M44 24h45M44 49h39M44 74h33" stroke="#c9ccdb" strokeWidth="7" strokeLinecap="round" />
              <path
                d="m14 24 7 7 11 -14m-18 32 7 7 11 -14m-18 32 7 7 11 -14"
                stroke="#50bc9e"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </i>
          <i className="layer glyph done">✓</i>
        </>
      );

    default:
      return null;
  }
}

// Reuse the silhouette for the frosted face and its one-pixel highlight.
const outline =
  "M0 .096 Q0 0 .063 0 H.305 C.375 0 .365 .074 .436 .074 H.937 Q1 .074 1 .17 V.904 Q1 1 .937 1 H.063 Q0 1 0 .904Z";

// Measure the resting card, not the animated surfaces. This keeps the paper
// anchored when the project sidebar, composer or viewport changes size.
function positionFolder(card) {
  const row = card.parentElement;
  const home = row.closest(".new-task-home");
  const hero = home.querySelector(".new-task-home__hero");
  const composer = home.querySelector(".new-task-home__composer");
  const center = card.offsetLeft + card.offsetWidth / 2;
  const narrow = home.clientWidth <= 685;
  const width = Math.min(342, home.clientWidth - (narrow ? 50 : 84), Math.max(322, card.offsetWidth + 62));
  if (narrow) {
    // The fan changes scrollWidth while opening. Clamp to the resting row.
    const last = row.lastElementChild;
    const end = last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(row).paddingRight);
    row.scrollLeft = Math.min(center - row.clientWidth / 2, end - row.clientWidth);
  }
  const middle = row.offsetLeft + center - row.scrollLeft;
  const margin = narrow ? home.clientWidth / 2 : 42 + width / 2;
  const shift = Math.max(margin - middle, Math.min(home.clientWidth - margin - middle, 0));

  const bottom = row.offsetTop + card.offsetTop + card.offsetHeight;
  // Leave room for a code sample with guidance, or for all five stages.
  const height = card.classList.contains("is-error-learning") ? 334
    : card.classList.contains("is-learning-progress") ? 316
    : Math.max(264, Math.min(290, home.clientHeight - 332));
  const drop = Math.max(35, height + 112 - bottom);
  const top = bottom + drop - height;
  const titleBottom = hero.offsetTop + hero.offsetHeight;
  const lift = Math.min(titleBottom - 46, titleBottom - top + 60);
  const push = bottom + drop + 18 - composer.offsetTop;

  card.style.setProperty("--folder-width", width + "px");
  card.style.setProperty("--folder-height", height + "px");
  card.style.setProperty("--folder-shift", shift + "px");
  card.style.setProperty("--folder-drop", drop + "px");
  home.style.setProperty("--folder-lift", Math.max(0, lift) + "px");
  home.style.setProperty("--folder-push", Math.max(0, push) + "px");
  home.style.setProperty("--folder-space", Math.max(0, Math.min(40, (home.clientWidth - row.offsetWidth) / 2 - 13)) + "px");
}

export function FolderCardSurface({ artwork, title, label, caption, pages, expanded, preview, onToggle, children }) {
  const id = useId();
  const trigger = useRef(null);
  const closeButton = useRef(null);
  const paper = useRef(null);
  const touch = useRef(null);
  const flip = useRef(null);
  const nextPage = useRef(0);
  const [page, setPage] = useState(0);
  const canTurn = pages.length > 1;

  useLayoutEffect(() => {
    if (!expanded) return;
    const card = trigger.current.closest("article");
    const home = card.closest(".new-task-home");
    const measure = () => positionFolder(card);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(home);
    observer.observe(card);
    observer.observe(home.querySelector(".new-task-home__composer"));
    nextPage.current = 0;
    setPage(0);
    paper.current.querySelector(".folder-body").scrollTop = 0;
    if (!preview) {
      closeButton.current.focus({ preventScroll: true });
      if (home.scrollTop > 0) home.scrollTop = 0;
    }
    return () => {
      observer.disconnect();
      flip.current?.cancel();
    };
  }, [expanded, preview]);

  const close = () => {
    onToggle();
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  };
  const turn = (direction, target = (nextPage.current + direction + pages.length) % pages.length) => {
    if (!canTurn || target === nextPage.current) return;
    nextPage.current = target;
    flip.current?.cancel();
    const sheet = paper.current;
    const reveal = () => {
      sheet.querySelector(".folder-body").scrollTop = 0;
      setPage(target);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return reveal();
    // Change the text between the outgoing and incoming sheets.
    const resting = { transform: "translateY(-12px)", opacity: 1 };
    const outgoing = sheet.animate([
      resting,
      { transform: `translate(${-27 * direction}px,-16px) rotate(${-7 * direction}deg)`, opacity: .15 },
    ], { duration: 145, easing: "ease-in" });
    flip.current = outgoing;
    outgoing.onfinish = () => {
      if (flip.current !== outgoing || !paper.current) return;
      reveal();
      flip.current = sheet.animate([
        { transform: `translate(${20 * direction}px,-25px) rotate(${6 * direction}deg)`, opacity: .15 },
        resting,
      ], { duration: 210, easing: "ease-out" });
    };
  };
  const handleKey = event => {
    if (event.key === "Escape") close();
    else if (canTurn && event.key === "ArrowLeft") turn(-1);
    else if (canTurn && event.key === "ArrowRight") turn(1);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };
  useEffect(() => {
    if (!expanded) return;
    const card = trigger.current.closest("article");
    const dismiss = event => {
      if (!card.contains(event.target) && !event.target.closest(".new-task-home__card-toggle")) onToggle();
    };
    // Hover leaves focus where it was. Don't intercept cursor movement in the composer.
    const handlePreviewKey = event => {
      if (event.defaultPrevented || event.isComposing || card.contains(event.target)) return;
      if (event.key === "Escape") onToggle();
      else if (event.target === document.body) handleKey(event);
    };
    document.addEventListener("click", dismiss, true);
    if (preview) document.addEventListener("keydown", handlePreviewKey, true);
    return () => {
      document.removeEventListener("click", dismiss, true);
      document.removeEventListener("keydown", handlePreviewKey, true);
    };
  }, [expanded, preview, onToggle, handleKey]);
  const swipe = event => {
    const start = touch.current;
    touch.current = null;
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(34, Math.abs(end.clientY - start.clientY))) turn(dx < 0 ? 1 : -1);
  };

  return <>
    <button ref={trigger} type="button" className="new-task-home__card-toggle"
      aria-label={title + "，" + label} aria-controls={id} aria-expanded={expanded} onClick={onToggle}>
      {label}<IconChevronRight size={13} />
    </button>
    <div className="folder-surface" id={id} inert={!expanded} aria-hidden={!expanded}
      role="group" tabIndex={-1} aria-label={title + "，" + label} onKeyDown={handleKey}
      onBlur={event => {
        if (expanded && event.relatedTarget?.matches(":focus-visible") && !event.currentTarget.contains(event.relatedTarget)) onToggle();
      }}>
      <div className="folder-shadow" />
      <div className="folder-back" />
      <div className="folder-insert" aria-hidden="true">
        <div className="stuff"><Insert artwork={artwork} id={id} /></div>
      </div>
      {[-1, 1].map(direction => (
        <div key={direction} aria-hidden="true"
          className={"folder-spare " + (direction < 0 ? "is-left" : "is-right")}
          onClick={canTurn ? () => turn(direction) : undefined} />
      ))}
      <div className="folder-paper" ref={paper} onTouchStart={event => {
        touch.current = event.touches.length === 1 ? event.touches[0] : null;
      }} onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}>
        <header className="folder-header">
          <strong title={title}>{title}</strong><small>{caption}</small>
          <button ref={closeButton} type="button" className="folder-close" aria-label="收起文件夹" onClick={close}><IconX size={16} /></button>
        </header>
        <div className="folder-body" aria-live="polite" aria-atomic="true">
          {pages[page] || pages[0]}
        </div>
        {canTurn && <div className="folder-pages" role="group" aria-label="翻阅记录">
          <button type="button" aria-label="上一条" onClick={() => turn(-1)}><IconChevronLeft size={15} /></button>
          <div>{pages.map((entry, index) => (
            <button key={entry.key} type="button" aria-label={`第 ${index + 1} 条`} aria-pressed={page === index}
              onClick={() => turn(index > nextPage.current ? 1 : -1, index)}><i /></button>
          ))}</div>
          <button type="button" aria-label="下一条" onClick={() => turn(1)}><IconChevronRight size={15} /></button>
        </div>}
      </div>
      <div className="folder-hinge" aria-hidden="true">
        <span className="folder-glass" style={{ clipPath: `url(#${id}-face)` }} />
        <svg className="folder-rim" viewBox="0 0 1 1" preserveAspectRatio="none">
          <defs>
            <clipPath id={`${id}-face`} clipPathUnits="objectBoundingBox">
              <path d={outline} />
            </clipPath>
            <linearGradient id={`${id}-silver`} x2="1" y2=".13">
              <stop stopColor="#667288" />
              <stop offset=".1" stopColor="#e5e8ef" />
              <stop offset=".25" stopColor="#8790a4" />
              <stop offset=".53" stopColor="#f7fcff" />
              <stop offset=".8" stopColor="#919bad" />
              <stop offset=".92" stopColor="#eef1ff" />
              <stop offset="1" stopColor="#79849a" />
            </linearGradient>
            <linearGradient id={`${id}-ribbon`} x2=".98" y2=".1">
              <stop stopColor="#efa229" />
              <stop offset=".14" stopColor="#ffcf59" />
              <stop offset=".75" stopColor="#ffd978" />
              <stop offset="1" stopColor="#f0a42f" />
            </linearGradient>
            <linearGradient id={`${id}-sky`} x2="0" y2="1">
              <stop stopColor="#74b6f6" />
              <stop offset="1" stopColor="#f2f7fd" />
            </linearGradient>
          </defs>
          <path d={outline} fill="none" stroke="#ffffffed" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <footer className="folder-actions">{children}</footer>
    </div>
  </>;
}
