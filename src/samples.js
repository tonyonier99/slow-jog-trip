export const NO_SAMPLES = Object.freeze([]);

export function extend(samples, value, timeMs, windowMs) {
  const kept = samples.filter((sample) => timeMs - sample.timeMs <= windowMs);
  return value === null || value === undefined ? kept : [...kept, { timeMs, value }];
}

const SPREAD_PER_MEDIAN_DEVIATION = 1.4826;

export const spreadAround = (middle, values) => SPREAD_PER_MEDIAN_DEVIATION * median(values.map((value) => Math.abs(value - middle)));

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
