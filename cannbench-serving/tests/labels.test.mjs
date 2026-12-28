import assert from "node:assert/strict";
import test from "node:test";
import { layoutLabels } from "../src/labels.js";

const desktopArea = { left: 0, top: 0, right: 720, bottom: 340 };
const phoneArea = { left: 0, top: 0, right: 250, bottom: 216 };

function assertValidLayout(items, area, labels) {
  assert.equal(labels.length, items.length, "one label should be returned for every curve");

  for (const [index, label] of labels.entries()) {
    assert.ok(Number.isFinite(label.x) && Number.isFinite(label.y), `label ${index} needs finite coordinates`);
    assert.equal(label.width, items[index].width);
    assert.equal(label.height, items[index].height);
    assert.ok(label.x >= area.left - 1e-9, `label ${index} extends past the left edge`);
    assert.ok(label.y >= area.top - 1e-9, `label ${index} extends past the top edge`);
    assert.ok(label.x + label.width <= area.right + 1e-9, `label ${index} extends past the right edge`);
    assert.ok(label.y + label.height <= area.bottom + 1e-9, `label ${index} extends past the bottom edge`);
  }

  for (let first = 0; first < labels.length; first += 1) {
    for (let second = first + 1; second < labels.length; second += 1) {
      const a = labels[first];
      const b = labels[second];
      const overlaps = a.x < b.x + b.width && a.x + a.width > b.x
        && a.y < b.y + b.height && a.y + a.height > b.y;
      assert.equal(overlaps, false, `labels ${first} and ${second} overlap`);
    }
  }
}

test("places labels for three dense neighboring curves without overlap", () => {
  const items = [
    { points: [{ x: 516, y: 112 }, { x: 588, y: 124 }, { x: 650, y: 120 }], width: 84, height: 22 },
    { points: [{ x: 518, y: 118 }, { x: 590, y: 130 }, { x: 650, y: 126 }], width: 96, height: 22 },
    { points: [{ x: 514, y: 124 }, { x: 586, y: 136 }, { x: 650, y: 132 }], width: 78, height: 22 },
  ];

  const labels = layoutLabels(items, desktopArea);
  assertValidLayout(items, desktopArea, labels);
  assert.deepEqual(layoutLabels(items, desktopArea), labels);
});

test("fits eight labels crowded into the lower-right of a phone-sized chart", () => {
  const items = Array.from({ length: 8 }, (_, index) => ({
    points: [
      { x: 197 + (index % 2) * 4, y: 166 + index * 3 },
      { x: 222, y: 184 + index * 2 },
      { x: 241, y: 202 - (index % 3) * 2 },
    ],
    width: [66, 72, 78, 84, 90, 96, 102, 108][index],
    height: 18,
  }));

  const labels = layoutLabels(items, phoneArea);
  assertValidLayout(items, phoneArea, labels);
  assert.deepEqual(layoutLabels(items, phoneArea), labels);
});

test("places a label for a curve containing only one point", () => {
  const items = [{ points: [{ x: 710, y: 332 }], width: 96, height: 22 }];
  const labels = layoutLabels(items, desktopArea);

  assertValidLayout(items, desktopArea, labels);
  assert.deepEqual(layoutLabels(items, desktopArea), labels);
});

test("returns an empty layout for no curves", () => {
  assert.deepEqual(layoutLabels([], desktopArea), []);
});
