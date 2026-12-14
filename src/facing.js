import { STEERING } from "./config.js";
import { spreadAround } from "./samples.js";

const SECOND_DIFFERENCE_GAIN = Math.sqrt(1.5);

const tapered = (spanMs) => (ageMs) => Math.max(0, 1 - Math.abs(ageMs - spanMs) / spanMs);
const level = (spanMs) => (ageMs) => (ageMs <= spanMs ? 1 : 0);

function windowFor(strideMs) {
  const { defaultMs, minMs, maxMs, taperUpToMs } = STEERING.average;
  const spanMs = strideMs === null ? defaultMs : Math.min(maxMs, Math.max(minMs, strideMs));
  return { spanMs, weightOf: spanMs <= taperUpToMs ? tapered(spanMs) : level(spanMs) };
}

export function readFacing(samples, timeMs, strideMs) {
  const { spanMs, weightOf } = windowFor(strideMs);
  const covered = (index) => (samples[index + 1] ?? samples[index]).timeMs - (samples[index - 1] ?? samples[index]).timeMs;
  const weights = samples.map((sample, index) => weightOf(timeMs - sample.timeMs) * covered(index));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total === 0) return { spanMs, deg: samples[samples.length - 1].value, share: 1 };
  const deg = samples.reduce((sum, sample, index) => sum + sample.value * weights[index], 0) / total;
  const share = Math.sqrt(weights.reduce((sum, weight) => sum + weight * weight, 0)) / total;
  return { spanMs, deg, share };
}

function valueAt(samples, timeMs) {
  const after = samples.findIndex((sample) => sample.timeMs >= timeMs);
  if (after === -1) return null;
  const newer = samples[after];
  if (newer.timeMs === timeMs) return newer.value;
  if (after === 0) return null;
  const older = samples[after - 1];
  return older.value + ((newer.value - older.value) * (timeMs - older.timeMs)) / (newer.timeMs - older.timeMs);
}

export function wobbleAt(samples, lagMs) {
  const newest = samples[samples.length - 1];
  const middle = valueAt(samples, newest.timeMs - lagMs);
  const oldest = valueAt(samples, newest.timeMs - 2 * lagMs);
  return middle === null || oldest === null ? null : middle - (newest.value + oldest) / 2;
}

export function frameNoiseOf(wobbles) {
  const { minWobbles, assumedFrameDeg } = STEERING.noise;
  if (wobbles.length < minWobbles) return assumedFrameDeg;
  return spreadAround(0, wobbles.map((wobble) => wobble.value)) / SECOND_DIFFERENCE_GAIN;
}
