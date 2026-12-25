import { useId } from "react";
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
export function FolderCardSurface({ artwork }) {
  const id = useId();
  return (
    <span aria-hidden="true" className="folder-surface">
      <span className="folder-back" />
      <span className="folder-insert">
        <span className="stuff">
          <Insert artwork={artwork} id={id} />
        </span>
      </span>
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
    </span>
  );
}
