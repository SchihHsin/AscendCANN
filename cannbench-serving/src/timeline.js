const RUN_SECONDS = 300;
const REQUEST_COUNT = 310;

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function hashString(value) {
  let hash = 2166136261;
  for (const character of String(value)) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFor(seed) {
  let state = seed || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function loadShape(time) {
  const ramp = clamp(time / 32, 0.28, 1);
  const dip = time >= 132 && time <= 166
    ? 0.58
    : time > 166 && time < 194
      ? 0.58 + ((time - 166) / 28) * 0.42
      : 1;
  const drain = time >= 252 ? clamp((300 - time) / 48, 0, 1) : 1;
  return ramp * dip * drain * (0.91 + 0.09 * Math.sin(time / 11) + 0.045 * Math.sin(time / 3.7));
}

function nearestRankP90(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.9) - 1];
}

function scaleToP90(values, target) {
  if (target === 0) return values.map(() => 0);
  const observedP90 = nearestRankP90(values);
  const factor = observedP90 > 0 ? target / observedP90 : 0;
  return values.map((value) => value * factor);
}

/** Build a deterministic demo request group for a 300-second serving run. */
export function makeTimeline(run) {
  const { id, throughput, ttft, tpot, duration } = run;
  if (typeof id !== "string" || ![throughput, ttft, tpot, duration].every(Number.isFinite) || throughput < 0 || ttft < 0 || tpot < 0) {
    throw new TypeError("run requires a string id and finite non-negative throughput, ttft, and tpot values");
  }
  if (duration !== RUN_SECONDS) throw new RangeError("duration must be 300 seconds");

  const random = randomFor(hashString(id));
  const starts = [];
  const rawTtft = [];
  const rawTpot = [];
  const rawSpans = [];
  const rawRates = [];
  for (let index = 0; index < REQUEST_COUNT; index += 1) {
    starts.push(1 + index * 0.89);
    rawTtft.push(ttft * (0.72 + random() * 0.56));
    rawTpot.push(tpot * (0.78 + 0.34 * random() + 0.08 * Math.sin(index / 5)));
    rawSpans.push(4.2 + random() * 2.6);
    rawRates.push(loadShape(starts[index]) * (0.84 + random() * 0.32));
  }
  const ttftValues = scaleToP90(rawTtft, ttft);
  const tpotValues = scaleToP90(rawTpot, tpot);
  const rawEvents = starts.map((start, index) => {
    const first = start + ttftValues[index];
    const end = Math.min(299.5, first + rawSpans[index]);
    return { start, first, end, span: end - first, rate: rawRates[index] };
  });

  const rawTokens = rawEvents.reduce((sum, event) => sum + event.rate * event.span, 0);
  const scale = rawTokens > 0 ? (throughput * RUN_SECONDS) / rawTokens : 0;
  const events = rawEvents.map((event) => ({
    start: event.start,
    first: event.first,
    end: event.end,
    tokens: event.rate * scale * event.span,
  }));

  const dispersed = dispersedThroughput(events);
  const buckets = Array.from({ length: 5 }, (_, bucket) => {
    const start = bucket * 60;
    const tokens = events.reduce((sum, event) => event.end > start && event.end <= start + 60 ? sum + event.tokens : sum, 0);
    return { x: start, y: tokens / 60 };
  });

  return {
    events,
    dispersed,
    buckets,
    ttft: starts.map((x, index) => ({ x, y: ttftValues[index] })),
    tpot: starts.map((x, index) => ({ x, y: tpotValues[index] })),
  };
}

/** Return exact step-function intervals where active request output rates are summed. */
export function dispersedThroughput(events) {
  const changes = new Map();
  for (const event of events) {
    const rate = event.end > event.first ? event.tokens / (event.end - event.first) : 0;
    changes.set(event.first, (changes.get(event.first) ?? 0) + rate);
    changes.set(event.end, (changes.get(event.end) ?? 0) - rate);
  }
  let activeRate = 0;
  return [...changes.entries()]
    .sort(([a], [b]) => a - b)
    .map(([x, delta]) => {
      activeRate += delta;
      return { x, y: Math.max(0, activeRate) };
    });
}
