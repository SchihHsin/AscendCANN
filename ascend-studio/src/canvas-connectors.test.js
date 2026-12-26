import assert from "node:assert/strict";
import test from "node:test";
import { roundedPath, routeConnections } from "./shared/canvas/connectors.js";
import { canvasCardContentHeight, canvasCardProfile } from "./shared/canvas/canvas-sizing.js";

const card = (id, x, y, width, height) => ({ id, x, y, width, height });
const intersects = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

function assertClear(lines, cards) {
  for (const { segments, d, label } of lines) {
    assert.doesNotMatch(d, /NaN|undefined|Infinity/);
    for (const segment of segments) {
      assert.ok(!segment.width || !segment.height, "orthogonal segments");
      assert.ok(
        cards.every((box) => !intersects(segment, box)),
        d,
      );
    }
    if (label)
      assert.ok(
        cards.every((box) => !intersects(label, box)),
        "label in free space",
      );
  }
}

test("AddCustom evidence skips the code card without obscuring its labels", () => {
  const cards = [
    card(0, 32, 64, 700, 455),
    card(1, 32, 551, 760, 413),
    card(2, 32, 996, 700, 341),
    card(3, 840, 64, 700, 293),
  ];
  const links = [
    [1, 3, "解释代码"],
    [0, 1, "来源"],
    [2, 0, "已知现象"],
    [2, 3, "支持判断"],
  ].map(([from, to, label]) => ({ from, to, label }));
  const lines = routeConnections(cards, links);
  assert.equal(lines.length, links.length);
  assertClear(lines, cards);
  assert.match(lines[2].d, /Q/);
  const labels = lines.map((line) => line.label);
  labels.forEach((label, i) => {
    assert.ok(label && label.x >= 0 && label.y >= 0);
    assert.ok(labels.slice(0, i).every((other) => !intersects(label, other)));
  });
});

test("moving or collapsing a card recalculates the route, ignoring hidden endpoints and self-links", () => {
  const cards = [card("a", 20, 20, 200, 170), card("b", 280, 20, 220, 180), card("c", 540, 20, 220, 180)];
  const edges = [
    { from: "a", to: "c" },
    { from: "a", to: "missing" },
    { from: "b", to: "b" },
  ];
  const before = routeConnections(cards, edges);
  assert.equal(before.length, 1);
  assertClear(before, cards);
  assert.ok(before[0].segments.length > 1);
  cards[1].height = 44;
  cards[2].y = 90;
  const after = routeConnections(cards, edges);
  assertClear(after, cards);
  assert.equal(after[0].segments.length, 1);
  assert.notEqual(before[0].d, after[0].d);
});

test("a short bend is limited to half of each adjacent segment", () => {
  assert.equal(
    roundedPath([
      { x: 1, y: 1 },
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 5, y: 3 },
    ]),
    "M1,1 L4,1 Q5,1 5,2 L5,3",
  );
  assert.equal(roundedPath([]), "");
});

test("short material heights can shrink below the initial value independently", () => {
  const material = { id: "example", nodeType: "material", contentType: "code", baseHeight: 650 };
  const profile = canvasCardProfile(material);
  assert.equal(canvasCardContentHeight(material, 1), profile.minHeight);
  assert.equal(canvasCardContentHeight(material, 362.3), 363);
  assert.equal(canvasCardContentHeight(material, 987), 760);
  assert.equal(canvasCardContentHeight(material, NaN), profile.height);
});
