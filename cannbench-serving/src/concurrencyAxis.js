/** Build a concurrency axis from the actual positive concurrency values. */
export function concurrencyAxis(values, width) {
  const numbers = [...new Set((Array.isArray(values) ? values : [])
    .filter((value) => Number.isFinite(value) && value > 0))].sort((a, b) => a - b);
  if (!numbers.length) return null;

  const first = numbers[0];
  const last = numbers[numbers.length - 1];
  if (numbers.length === 1) {
    const padding = Math.max(first * 0.1, 1);
    return { min: Math.max(0, first - padding), max: first + padding, ticks: [first] };
  }

  const padding = (last - first) * 0.1;
  const min = Math.max(0, first - padding);
  const max = last + padding;
  const usableWidth = Number.isFinite(width) ? Math.max(0, width) : 0;
  const ticks = [first];
  const minGap = 36 * (max - min) / Math.max(1, usableWidth);
  for (const value of numbers.slice(1, -1)) {
    const previous = ticks[ticks.length - 1];
    if (value - previous >= minGap && last - value >= minGap) ticks.push(value);
  }
  ticks.push(last);
  return { min, max, ticks };
}
