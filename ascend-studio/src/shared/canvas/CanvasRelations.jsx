import { useId, useMemo } from "react";
import { roundedPath, routeConnections, routeCards } from "./connectors.js";

export function TaskRelations({ cards, connections }) {
  const marker = useId();
  const lines = useMemo(() => routeConnections(cards, connections), [cards, connections]);
  return (
    <svg className="tc-connections" aria-hidden="true">
      <defs>
        <marker id={marker} viewBox="0 0 8 8" markerWidth="6" markerHeight="6" refX="7" refY="4" orient="auto">
          <path d="M0 0 L8 4 L0 8Z" />
        </marker>
      </defs>
      {lines.map(({ edge, d, label }, i) => {
        const type = edge.relationType || "related-to";
        return (
          <g
            key={edge.id || i}
            className={`tc-connection is-${type}`}
            data-relation-type={type}
            aria-label={edge.label || type}
          >
            <title>{edge.label || type}</title>
            <path d={d} markerEnd={`url(#${marker})`} />
            {label && (
              <g transform={`translate(${label.x} ${label.y})`}>
                <rect width={label.width} height={label.height} rx="6" />
                <text x={label.width / 2} y="13">
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// Both learning canvases use local coordinates for the tree and world
// coordinates for materials. Include the entire tree when routing a moved card.
function treeBoxes(stages, origin = { x: 0, y: 0 }) {
  return stages
    .flatMap((stage) => [stage, ...(stage.steps || stage.children)])
    .map(({ rect }) => ({
      ...rect,
      x: rect.x + origin.x,
      y: rect.y + origin.y,
    }));
}

export function TreeRelations({ stages, columns, currentStage, currentStep, width, height }) {
  const marker = useId();
  const boxes = treeBoxes(stages);
  return (
    <svg className="lh-tree-lines" width={width + 20} height={height + 20} aria-hidden="true">
      <defs>
        <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0L8 4L0 8Z" />
        </marker>
      </defs>
      {stages.map(({ id, rect, steps, children }, index) => {
        const items = steps || children;
        const next = stages[index + 1]?.rect;
        // A shared line fits in the indent. Reroute individual branches if
        // moving a node blocks that line or puts the node outside its column.
        const indent = Math.min(32, ...items.map((item) => item.rect.x - rect.x).filter((dx) => dx >= 12));
        const parent = { x: rect.x + indent / 2, y: rect.y + rect.height };
        let stagePath;
        let shared = false;
        if (next) {
          const midX = (rect.x + rect.width + next.x) / 2;
          const y = rect.y + rect.height / 2,
            nextY = next.y + next.height / 2;
          const link = columns
            ? [
                { x: rect.x + rect.width, y },
                { x: midX, y },
                { x: midX, y: nextY },
                { x: next.x, y: nextY },
              ]
            : [parent, { x: parent.x, y: next.y }];
          const aligned = columns ? rect.x + rect.width < next.x : rect.x === next.x && parent.y < next.y;
          const direct = aligned && !crossesCard(link, boxes);
          stagePath = direct ? link : routeCards(rect, next, boxes, [], 6);
          shared = direct && !columns;
        }
        const branches = items.map((item) => {
          const y = item.rect.y + item.rect.height / 2;
          const end = { x: item.rect.x, y };
          const via = { x: parent.x, y };
          const outside = item.rect.x <= parent.x || item.rect.x >= rect.x + rect.width || y <= parent.y;
          const detour = outside || crossesCard([parent, via, end], boxes);
          return { item, via, end, points: detour ? routeCards(rect, item.rect, boxes, [], 6) : null };
        });
        const bottom = Math.max(parent.y, ...branches.filter((branch) => !branch.points).map((branch) => branch.end.y));
        return (
          <g key={id}>
            {stagePath?.length > 0 && (
              <path
                className="lh-stage-line"
                data-relation-type="precedes"
                markerEnd={`url(#${marker})`}
                d={roundedPath(stagePath, 6)}
              />
            )}
            {!shared && bottom > parent.y && (
              <path className="lh-stage-spine" d={`M${parent.x},${parent.y} V${bottom - 8}`} />
            )}
            {branches.map(({ item, via, end, points }) => {
              if (points && !points.length) return null;
              const last = end.y === bottom && !shared;
              const current = currentStage === id && item.id === currentStep;
              return (
                <path
                  key={item.id}
                  data-relation-type="contains"
                  className={`lh-child-line${current ? " is-current" : ""}`}
                  d={roundedPath(points || [{ x: parent.x, y: end.y - (last ? 8 : 0) }, via, end], 6)}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

// All-expanded mode pairs one step with one reading card. The default
// connection is a short straight line aligned to the middle of the step.
export function ExpandedRelations({ cards, currentStep, width, stages, origin, world, obstacles }) {
  const targets = cards.map((card) => ({ ...card.point, width, height: card.height }));
  const boxes = [...treeBoxes(stages, origin), ...targets, ...obstacles];
  return (
    <svg
      className="lh-material-lines og-all-material-lines"
      width={world.width}
      height={world.height}
      aria-label="学习动作与其材料的包含关系"
    >
      {cards.map(({ child }, index) => {
        const source = { ...child.rect, x: origin.x + child.rect.x, y: origin.y + child.rect.y };
        const target = targets[index];
        const y = source.y + Math.min(source.height / 2, target.height / 2);
        const straight = [
          { x: source.x + source.width, y },
          { x: target.x, y },
        ];
        const direct =
          target.x > straight[0].x &&
          y >= target.y + 8 &&
          y <= target.y + target.height - 8 &&
          !crossesCard(straight, boxes);
        const points = direct ? straight : routeCards(source, target, boxes, [], 8);
        return points.length ? (
          <path
            key={child.id}
            className={child.id === currentStep ? "is-current" : undefined}
            data-relation-type="contains"
            d={roundedPath(points, 7)}
          />
        ) : null;
      })}
    </svg>
  );
}

// Fan out from one exit beside the selected step. For a row with multiple
// cards the branches run above the row, never through the preceding card.
export function LearningRelations({ source, cards, below, world, stages, origin, obstacles = [] }) {
  if (!source || !cards.length) return null;
  const start = { x: source.x + source.width, y: source.y + source.height / 2 };
  const lane = start.x + 18;
  const targets = cards.map(({ point, ...card }) => ({ ...card, ...point }));
  const boxes = [...treeBoxes(stages, origin), ...targets, ...obstacles];
  const left = Math.min(...targets.map((c) => c.x)),
    top = Math.min(...targets.map((c) => c.y));
  const upperRow = targets.filter((c) => c.y === top).sort((a, b) => a.x - b.x);
  const gapX = upperRow.length > 1 ? (upperRow[0].x + upperRow[0].width + upperRow[1].x) / 2 : left - 16;
  const exits = new Map();
  return (
    <svg
      className="lh-material-lines"
      width={world.width}
      height={world.height}
      aria-label="当前学习步骤与关联材料及操作"
    >
      {targets.map((card) => {
        const side = !below && card.x === left;
        const y = card.y + Math.min(card.height / 2, Math.max(22, Math.min(56, start.y - card.y)));
        const end = side ? { x: card.x, y } : { x: card.x + Math.min(72, card.width / 2), y: card.y };
        const rail = card.y - (below && card.y === top ? 36 : 16);
        const lowerRow = below && card.y > top && rail > top + upperRow[0].height;
        const via = lowerRow
          ? [
              { x: lane, y: top - 36 },
              { x: gapX, y: top - 36 },
              { x: gapX, y: rail },
            ]
          : [{ x: lane, y: rail }];
        const path = side
          ? [start, { x: lane, y: start.y }, { x: lane, y: end.y }, end]
          : [start, { x: lane, y: start.y }, ...via, { x: end.x, y: rail }, end];
        const moved = (side && card.x <= lane) || (below && rail <= start.y) || crossesCard(path, boxes);
        const points = moved ? routeCards(source, card, boxes) : path;
        if (!points.length) return null;
        const tip = points.at(-1);
        const exit = points[0];
        exits.set([exit.x, exit.y].join(","), exit);
        return (
          <g key={card.id} data-relation-type="contains">
            <path d={roundedPath(points)} />
            <circle cx={tip.x} cy={tip.y} r="3.5" />
          </g>
        );
      })}
      {Array.from(exits, ([key, exit]) => (
        <circle key={key} cx={exit.x} cy={exit.y} r="4" />
      ))}
    </svg>
  );
}

function crossesCard(points, boxes) {
  return points.slice(1).some((p, i) => {
    const prev = points[i];
    return boxes.some(
      (box) =>
        Math.min(p.x, prev.x) < box.x + box.width &&
        Math.max(p.x, prev.x) > box.x &&
        Math.min(p.y, prev.y) < box.y + box.height &&
        Math.max(p.y, prev.y) > box.y,
    );
  });
}
