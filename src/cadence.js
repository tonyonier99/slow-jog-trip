import { CADENCE } from "./config.js";

const MS_PER_MINUTE = 60000;
const HALVES_PER_CYCLE = 2;

export function unbroken(samples) {
  const breakAt = samples.findLastIndex((sample, index) => index > 0 && sample.timeMs - samples[index - 1].timeMs > CADENCE.maxGapMs);
  return breakAt === -1 ? samples : samples.slice(breakAt);
}

export function cyclesPerMinute(history, band, unit = 1) {
  const samples = unbroken(history);
  if (samples.length < 2) return 0;
  if (samples[samples.length - 1].timeMs - samples[0].timeMs < band.minWindowMs) return 0;
  const signal = detrend(resample(samples));
  const lag = band.alternating ? alternatingLag(signal, band) : dominantLag(signal, band);
  if (lag === null) return 0;
  const lastCycle = spread(signal.slice(-Math.round(lag)));
  if (lastCycle < band.minRms * unit || lastCycle < CADENCE.fadeShare * rootMeanSquare(signal)) return 0;
  return MS_PER_MINUTE / (lag * CADENCE.sampleMs);
}

function spread(values) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
}

function resample(samples) {
  const end = samples[samples.length - 1].timeMs;
  const values = [];
  let index = 0;
  for (let time = samples[0].timeMs; time <= end; time += CADENCE.sampleMs) {
    while (samples[index + 1].timeMs < time) index += 1;
    const from = samples[index];
    const to = samples[index + 1];
    const span = to.timeMs - from.timeMs;
    values.push(span === 0 ? from.value : from.value + ((to.value - from.value) * (time - from.timeMs)) / span);
  }
  return values;
}

export function correlation(first, second) {
  const [a, b] = [detrend(first), detrend(second)];
  const energy = Math.sqrt(sumOfSquares(a) * sumOfSquares(b));
  return energy === 0 ? 0 : a.reduce((sum, value, i) => sum + value * b[i], 0) / energy;
}

const sumOfSquares = (values) => values.reduce((sum, value) => sum + value * value, 0);

function detrend(values) {
  const count = values.length;
  const meanIndex = (count - 1) / 2;
  const meanValue = values.reduce((sum, value) => sum + value, 0) / count;
  const covariance = values.reduce((sum, value, i) => sum + (i - meanIndex) * (value - meanValue), 0);
  const variance = values.reduce((sum, _, i) => sum + (i - meanIndex) ** 2, 0);
  const slope = variance === 0 ? 0 : covariance / variance;
  return values.map((value, i) => value - meanValue - slope * (i - meanIndex));
}

const rootMeanSquare = (values) => Math.sqrt(sumOfSquares(values) / values.length);

function correlationAt(signal, lag, energy) {
  const pairs = signal.length - lag;
  let sum = 0;
  for (let i = 0; i < pairs; i += 1) sum += signal[i] * signal[i + lag];
  return sum / pairs / energy;
}

function scoresBetween(signal, shortestMs, longestMs, sign) {
  const energy = signal.reduce((sum, value) => sum + value * value, 0) / signal.length;
  const minLag = Math.floor(shortestMs / CADENCE.sampleMs);
  const maxLag = Math.min(Math.ceil(longestMs / CADENCE.sampleMs), signal.length - Math.round(CADENCE.minOverlapMs / CADENCE.sampleMs) - 1);
  const scores = new Map();
  if (energy === 0) return { scores, peaks: [] };
  for (let lag = minLag - 1; lag <= maxLag + 1; lag += 1) scores.set(lag, sign * correlationAt(signal, lag, energy));
  const peaks = [...scores.keys()].filter((lag) => lag >= minLag && lag <= maxLag && scores.get(lag) > scores.get(lag - 1) && scores.get(lag) >= scores.get(lag + 1));
  return { scores, peaks };
}

function sharpened(scores, lag) {
  const [before, at, after] = [scores.get(lag - 1), scores.get(lag), scores.get(lag + 1)];
  const curvature = before - 2 * at + after;
  return curvature === 0 ? lag : lag + (0.5 * (before - after)) / curvature;
}

function firstStrong(scores, peaks, band) {
  if (peaks.length === 0) return null;
  const best = Math.max(...peaks.map((lag) => scores.get(lag)));
  return best < band.minPeriodicity ? null : { best, lag: peaks.find((candidate) => scores.get(candidate) >= best * CADENCE.peakTolerance) };
}

function dominantLag(signal, band) {
  const { scores, peaks } = scoresBetween(signal, MS_PER_MINUTE / band.maxPerMinute, MS_PER_MINUTE / band.minPerMinute, 1);
  const strong = firstStrong(scores, peaks, band);
  if (strong === null) return null;
  const half = peaks.find((candidate) => Math.abs(candidate * 2 - strong.lag) <= 1 && scores.get(candidate) >= Math.max(band.minPeriodicity, strong.best * CADENCE.halfPeriodShare));
  return sharpened(scores, half ?? strong.lag);
}

function alternatingLag(signal, band) {
  const { scores, peaks } = scoresBetween(signal, MS_PER_MINUTE / band.maxPerMinute / HALVES_PER_CYCLE, MS_PER_MINUTE / band.minPerMinute / HALVES_PER_CYCLE, -1);
  const strong = firstStrong(scores, peaks, band);
  return strong === null ? null : HALVES_PER_CYCLE * sharpened(scores, strong.lag);
}
