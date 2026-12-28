import assert from "node:assert/strict";
import test from "node:test";
import { dispersedThroughput, makeTimeline } from "../src/timeline.js";
import { makeRuns, models, versions } from "../src/metrics.js";

const sampleRun = { id: "demo-run", throughput: 720, ttft: 0.42, tpot: 31, duration: 300 };

function integrateStepSeries(points) {
  return points.slice(0, -1).reduce((sum, point, index) => sum + point.y * (points[index + 1].x - point.x), 0);
}

test("dispersed throughput sums overlapping request rates and integrates to token total", () => {
  const events = [
    { start: 0, first: 1, end: 5, tokens: 40 },
    { start: 2, first: 3, end: 7, tokens: 80 },
  ];
  const points = dispersedThroughput(events);
  assert.deepEqual(points, [
    { x: 1, y: 10 },
    { x: 3, y: 30 },
    { x: 5, y: 20 },
    { x: 7, y: 0 },
  ]);
  assert.equal(integrateStepSeries(points), 120);
});

test("official completion buckets use 60-second windows and completion time", () => {
  const timeline = makeTimeline(sampleRun);
  assert.equal(timeline.buckets.length, 5);
  assert.deepEqual(timeline.buckets.map(({ x }) => x), [0, 60, 120, 180, 240]);
  for (const bucket of timeline.buckets) {
    const completedTokens = timeline.events
      .filter((event) => event.end > bucket.x && event.end <= bucket.x + 60)
      .reduce((sum, event) => sum + event.tokens, 0);
    assert.ok(Math.abs(bucket.y - completedTokens / 60) < 1e-9);
  }
});

test("synthetic request output has requested mean throughput and visible overlap", () => {
  const timeline = makeTimeline(sampleRun);
  const tokenTotal = timeline.events.reduce((sum, event) => sum + event.tokens, 0);
  assert.ok(Math.abs(tokenTotal / sampleRun.duration - sampleRun.throughput) < 1e-9);
  assert.ok(timeline.events.some((event, index) => index > 0 && timeline.events[index - 1].end > event.first));
  assert.ok(timeline.dispersed.some((point) => point.y > sampleRun.throughput * 1.08));
  assert.ok(timeline.events.every((event) => event.first < event.end));
});

test("timeline is deterministic for the same run and changes with its id", () => {
  assert.deepEqual(makeTimeline(sampleRun), makeTimeline(sampleRun));
  assert.notDeepEqual(makeTimeline(sampleRun).events, makeTimeline({ ...sampleRun, id: "another-run" }).events);
});

test("latency observations track request start time and match supplied nearest-rank P90", () => {
  const timeline = makeTimeline(sampleRun);
  assert.equal(timeline.ttft.length, timeline.events.length);
  assert.equal(timeline.tpot.length, timeline.events.length);
  assert.deepEqual(timeline.ttft.map(({ x }) => x), timeline.events.map(({ start }) => start));
  assert.deepEqual(timeline.tpot.map(({ x }) => x), timeline.events.map(({ start }) => start));
  const p90 = (points) => [...points].map(({ y }) => y).sort((a, b) => a - b)[Math.ceil(points.length * 0.9) - 1];
  assert.ok(Math.abs(p90(timeline.ttft) - sampleRun.ttft) < 1e-10);
  assert.ok(Math.abs(p90(timeline.tpot) - sampleRun.tpot) < 1e-10);
});

test("every model and release example preserves throughput integral, P90, and valid event bounds", () => {
  for (const model of models) {
    for (const version of versions) {
      for (const run of makeRuns(model, version)) {
        const timeline = makeTimeline({ id: `${run.id}-${model}-${version}`, throughput: run.throughput, ttft: run.ttft, tpot: run.tpot, duration: run.duration });
        const tokenTotal = timeline.events.reduce((sum, event) => sum + event.tokens, 0);
        const nearestP90 = (points) => [...points].map(({ y }) => y).sort((a, b) => a - b)[Math.ceil(points.length * 0.9) - 1];
        assert.ok(Math.abs(tokenTotal / run.duration - run.throughput) < 1e-8);
        assert.ok(Math.abs(nearestP90(timeline.ttft) - run.ttft) < 1e-9);
        assert.ok(Math.abs(nearestP90(timeline.tpot) - run.tpot) < 1e-9);
        assert.ok(timeline.events.every((event) => event.start < event.first && event.first < event.end && event.end <= run.duration));
      }
    }
  }
});

test("timeline shows ramp-up, middle dip and recovery, then output drain", () => {
  const { dispersed } = makeTimeline(sampleRun);
  const rateAt = (time) => [...dispersed].reverse().find((point) => point.x <= time)?.y ?? 0;
  assert.ok(rateAt(28) < rateAt(85));
  assert.ok(rateAt(145) < rateAt(110) * 0.82);
  assert.ok(rateAt(220) > rateAt(145) * 1.25);
  assert.ok(rateAt(290) < rateAt(220) * 0.25);
});
