import { STEERING } from "./config.js";
import { frameNoiseOf, readFacing, wobbleAt } from "./facing.js";
import { extend, median, NO_SAMPLES, spreadAround } from "./samples.js";

const NOTHING_LEARNED = Object.freeze([]);

export const initialSteering = Object.freeze({
  samples: NO_SAMPLES,
  wobbles: NO_SAMPLES,
  facingDeg: null,
  blurDeg: null,
  learnedAtMs: null,
  centreDeg: 0,
  recent: NOTHING_LEARNED,
  neutral: NOTHING_LEARNED,
  neutralDeg: null,
  scatterDeg: 0,
  strayed: 0,
  aside: NOTHING_LEARNED,
  asideFor: 0,
});

function spreadOf(state) {
  const { priorWeight } = STEERING.noise;
  const count = state.neutral.length;
  return Math.sqrt((priorWeight * state.blurDeg ** 2 + count * state.scatterDeg ** 2) / (priorWeight + count));
}

export function deadZoneOf(state) {
  const { guard, neutralDoubt } = STEERING.noise;
  const doubt = Math.sqrt(1 + neutralDoubt / Math.max(1, state.neutral.length));
  return Math.max(STEERING.deadZoneDeg, guard * spreadOf(state) * doubt);
}

function absorb(state, values) {
  const { minSamples, capacity } = STEERING.neutral;
  const neutral = [...state.neutral, ...values].slice(-capacity);
  if (neutral.length < minSamples) return { ...state, neutral };
  const neutralDeg = median(neutral);
  return { ...state, neutral, neutralDeg, scatterDeg: spreadAround(neutralDeg, neutral) };
}

const forgiven = (state) => Math.max(0, state.strayed - STEERING.neutral.strayForgiveness);

function accept(state) {
  return absorb({ ...state, strayed: forgiven(state), aside: NOTHING_LEARNED, asideFor: 0 }, [...state.aside, state.facingDeg]);
}

function hold(state) {
  const { briefSamples, turningEvery } = STEERING.neutral;
  const asideFor = state.asideFor + 1;
  if (asideFor <= briefSamples) return { ...state, strayed: forgiven(state), asideFor, aside: [...state.aside, state.facingDeg] };
  const turned = { ...state, strayed: forgiven(state), asideFor, aside: NOTHING_LEARNED };
  return (asideFor - briefSamples) % turningEvery === 0 ? absorb(turned, [state.facingDeg]) : turned;
}

function stray(state, patience) {
  const asideFor = state.asideFor + 1;
  const aside = asideFor <= STEERING.neutral.briefSamples ? state.aside : NOTHING_LEARNED;
  if (state.strayed + 1 < patience) return { ...state, strayed: state.strayed + 1, asideFor, aside };
  const fresh = { ...state, centreDeg: median(state.recent), neutral: NOTHING_LEARNED, neutralDeg: null, strayed: 0, aside: NOTHING_LEARNED, asideFor: 0 };
  return absorb(fresh, state.recent);
}

function learnTurned(state) {
  const { withinDeg, deliberateDeg, restandAfter } = STEERING.neutral;
  const offDeg = Math.abs(state.facingDeg - state.neutralDeg);
  if (offDeg <= deadZoneOf(state)) return accept(state);
  const deliberate = offDeg >= deliberateDeg || Math.abs(state.facingDeg - state.centreDeg) > withinDeg;
  return deliberate ? stray(state, restandAfter) : hold(state);
}

function learn(state, timeMs) {
  const { sampleMs, minSamples, withinDeg, recentreAfter } = STEERING.neutral;
  if (state.learnedAtMs !== null && timeMs - state.learnedAtMs < sampleMs) return state;
  const seen = { ...state, recent: [...state.recent, state.facingDeg].slice(-minSamples), learnedAtMs: timeMs };
  if (state.neutralDeg !== null) return learnTurned(seen);
  return Math.abs(state.facingDeg - state.centreDeg) > withinDeg ? stray(seen, recentreAfter) : accept(seen);
}

export function updateSteering(state, { turnDeg, learning, strideMs }, timeMs) {
  const samples = extend(state.samples, turnDeg, timeMs, STEERING.average.historyMs);
  const facing = readFacing(samples, timeMs, strideMs);
  const wobbles = extend(state.wobbles, wobbleAt(samples, facing.spanMs), timeMs, STEERING.noise.windowMs);
  const blurDeg = frameNoiseOf(wobbles) * facing.share * Math.sqrt(STEERING.noise.colour);
  const seen = { ...state, samples, wobbles, facingDeg: facing.deg, blurDeg };
  return learning ? learn(seen, timeMs) : seen;
}

export function adopting(state, other) {
  if (state.neutralDeg !== null || other.neutralDeg === null) return state;
  return { ...state, centreDeg: other.centreDeg, neutral: other.neutral, neutralDeg: other.neutralDeg, scatterDeg: other.scatterDeg };
}

export const lostSight = (state) => ({ ...state, samples: NO_SAMPLES, wobbles: NO_SAMPLES, facingDeg: null });
export const relearn = (state) => ({ ...initialSteering, samples: state.samples, wobbles: state.wobbles, facingDeg: state.facingDeg, blurDeg: state.blurDeg });

export function userOffset(state) {
  if (state.facingDeg === null || state.neutralDeg === null) return 0;
  const offset = state.facingDeg - state.neutralDeg;
  const widened = deadZoneOf(state) - STEERING.deadZoneDeg;
  return Math.sign(offset) * Math.max(0, Math.abs(offset) - widened);
}

export function turnRateFor(offsetDeg) {
  const magnitude = Math.abs(offsetDeg);
  if (magnitude <= STEERING.deadZoneDeg) return 0;
  const span = STEERING.fullTurnDeg - STEERING.deadZoneDeg;
  const strength = Math.min(1, (magnitude - STEERING.deadZoneDeg) / span) ** STEERING.responsePower;
  return Math.sign(offsetDeg) * strength * STEERING.maxTurnDegPerSecond;
}
