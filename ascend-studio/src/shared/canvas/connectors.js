// All distances are in canvas coordinates. Reserve space for both the bend and
// the card shadow; at the boundary the line must leave the card perpendicularly.
const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const mid = (a, b) => (a + b) / 2;
const towards = (a, b, d) => [a.x + Math.sign(b.x - a.x) * d, a.y + Math.sign(b.y - a.y) * d];

function corners(points) {
  const result = [];
  for (const p of points) {
    const a = result.at(-2),
      b = result.at(-1);
    if (b && !distance(p, b)) continue;
    if (a && ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y))) result.pop();
    result.push(p);
  }
  return result;
}

export function roundedPath(points, radius = 9) {
  const line = corners(points);
  if (line.length < 2) return "";
  let path = `M${line[0].x},${line[0].y}`;
  for (let i = 1; i < line.length - 1; i++) {
    const a = line[i - 1],
      b = line[i],
      c = line[i + 1];
    const r = Math.min(radius, distance(a, b) / 2, distance(b, c) / 2);
    path += ` L${towards(b, a, r)} Q${b.x},${b.y} ${towards(b, c, r)}`;
  }
  return path + ` L${line.at(-1).x},${line.at(-1).y}`;
}

function overlaps(box, other, gap = 0) {
  return (
    box.x < other.x + other.width + gap &&
    box.x + box.width > other.x - gap &&
    box.y < other.y + other.height + gap &&
    box.y + box.height > other.y - gap
  );
}
function segment(a, b) {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
}

// Try facing edges first. An aligned track is preferable to a tiny S-bend
// between two differently sized neighbours.
function ports(rect, other) {
  function anchor(start, size, next, extent) {
    const low = Math.max(start, next),
      high = Math.min(start + size, next + extent);
    return high - low >= 48 ? mid(low, high) : start + size / 2;
  }
  const x = anchor(rect.x, rect.width, other.x, other.width);
  const y = anchor(rect.y, rect.height, other.y, other.height);
  return [
    { x: rect.x + rect.width, y, dx: 1, dy: 0 },
    { x: rect.x, y, dx: -1, dy: 0 },
    { x, y: rect.y + rect.height, dx: 0, dy: 1 },
    { x, y: rect.y, dx: 0, dy: -1 },
  ];
}

// Generate tracks in the gaps beside obstacles, including the outside of a
// whole row. This also handles a connection that skips a card in the same column.
export function routeCards(from, to, boxes, occupied = [], gap = 14) {
  const outer = (p) => ({ x: p.x + p.dx * gap, y: p.y + p.dy * gap });
  const clear = (a, b) => !boxes.some((box) => overlaps(segment(a, b), box, Math.min(6, gap - 1)));
  let best = null,
    bestCost = Infinity;
  function consider(points) {
    const line = corners(points);
    let cost = (line.length - 2) * 32;
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i];
      cost += distance(a, b);
      if (cost >= bestCost) return;
      const edge = segment(a, b);
      if (boxes.some((box) => overlaps(edge, box))) return;
      for (const used of occupied) {
        if (overlaps(edge, used, 3)) cost += Boolean(edge.width) === Boolean(used.width) ? 160 : 35;
      }
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = line;
    }
  }
  const xs = new Set(boxes.flatMap((r) => [r.x - gap, r.x + r.width + gap]));
  const ys = new Set(boxes.flatMap((r) => [r.y - gap, r.y + r.height + gap]));
  for (const start of ports(from, to)) {
    const a = outer(start);
    if (!clear(a, a)) continue;
    for (const end of ports(to, from)) {
      const b = outer(end);
      if (distance(a, b) + gap * 2 >= bestCost || !clear(b, b)) continue;
      const via = (...turns) => {
        const path = [a, ...turns, b];
        if (path.slice(1).every((p, i) => clear(path[i], p))) consider([start, ...path, end]);
      };
      if (a.x === b.x || a.y === b.y) via();
      else {
        via({ x: a.x, y: b.y });
        via({ x: b.x, y: a.y });
      }
      if (distance(a, b) + gap * 2 + 64 >= bestCost) continue;
      for (const x of [mid(a.x, b.x), ...xs]) via({ x, y: a.y }, { x, y: b.y });
      for (const y of [mid(a.y, b.y), ...ys]) via({ x: a.x, y }, { x: b.x, y });
    }
  }
  // Overlapping manually positioned cards may have no exposed pair of ports.
  return best || [];
}

function relationLabel(text, segments, boxes) {
  const width = Array.from(text).reduce((w, c) => w + (c.charCodeAt(0) > 127 ? 11 : 7), 14);
  const byLength = [...segments].sort((a, b) => b.width + b.height - a.width - a.height);
  for (const edge of byLength) {
    // If the inner lane is tight, try the spaces between adjacent rows.
    const gaps = edge.height
      ? boxes
          .flatMap((r) => [(r.y - 15 - edge.y) / edge.height, (r.y + r.height + 15 - edge.y) / edge.height])
          .filter((f) => f > 0 && f < 1)
      : [];
    for (const f of [0.5, 0.32, 0.68, 0.15, 0.85, ...gaps]) {
      const x = edge.x + edge.width * f,
        y = edge.y + edge.height * f;
      const options = edge.width
        ? [
            [0, -14],
            [0, 14],
            [0, 0],
          ]
        : [
            [width / 2 + 6, 0],
            [-width / 2 - 6, 0],
            [0, 0],
          ];
      for (const [dx, dy] of options) {
        const rect = { x: x + dx - width / 2, y: y + dy - 9, width, height: 18 };
        if (!boxes.some((box) => overlaps(rect, box, 3)) && rect.x >= 0 && rect.y >= 0) return rect;
      }
    }
  }
  return null;
}

export function routeConnections(cards, links, gap = 14) {
  const byId = new Map(cards.map((r) => [r.id, r]));
  const occupied = [],
    labels = [];
  const lines = [];
  for (const edge of links) {
    const from = byId.get(edge.from),
      to = byId.get(edge.to);
    if (!from || !to || from === to) continue;
    const points = routeCards(from, to, cards, occupied, gap);
    if (!points.length) continue;
    const segments = points.slice(1).map((b, i) => segment(points[i], b));
    occupied.push(...segments);
    lines.push({ edge, points, segments, d: roundedPath(points, Math.min(gap - 1, 9)) });
  }
  for (const line of lines) {
    if (!line.edge.label) continue;
    const obstacles = [...cards, ...labels, ...occupied.filter((s) => !line.segments.includes(s))];
    line.label = relationLabel(line.edge.label, line.segments, obstacles);
    if (line.label) labels.push(line.label);
  }
  return lines;
}
