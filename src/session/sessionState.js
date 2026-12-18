import { SESSION } from "../config.js";

const SECONDS_PER_MINUTE = 60;
const EMPTY_BUCKET = Object.freeze({ seconds: 0, steps: 0 });

export const initialSession = Object.freeze({
  phase: "home",
  goal: null,
  sceneId: null,
  startedAt: null,
  countdownLeft: 0,
  activeSeconds: 0,
  steps: 0,
  distance: 0,
  maxCadence: 0,
  idleSeconds: 0,
  autoPaused: false,
  bucket: EMPTY_BUCKET,
  series: Object.freeze([]),
  endReason: null,
});

export const begin = (goal, sceneId, startedAt) => ({
  ...initialSession,
  phase: "countdown",
  goal,
  sceneId,
  startedAt,
  countdownLeft: SESSION.countdownSeconds,
});

export const beginNow = (goal, sceneId, startedAt) => ({ ...initialSession, phase: "running", goal, sceneId, startedAt });

export const pause = (state) => (state.phase === "running" ? { ...state, phase: "paused", autoPaused: false } : state);
export const openMenu = (state) => (state.phase === "running" || (state.phase === "paused" && state.autoPaused) ? { ...state, phase: "paused", autoPaused: false } : state);
export const resume = (state) => (state.phase === "paused" ? { ...state, phase: "running", autoPaused: false, idleSeconds: 0 } : state);
export const goHome = () => initialSession;

const bucketCadence = (bucket) => (bucket.steps / bucket.seconds) * SECONDS_PER_MINUTE;

export function finish(state, reason) {
  if (state.phase !== "running" && state.phase !== "paused") return state;
  const series = state.bucket.seconds > 0 ? [...state.series, bucketCadence(state.bucket)] : state.series;
  return { ...state, phase: "summary", series, bucket: EMPTY_BUCKET, endReason: reason };
}

function goalReached({ goal, activeSeconds, distance }) {
  if (goal.kind === "time") return activeSeconds >= goal.seconds;
  if (goal.kind === "distance") return distance >= goal.meters;
  return false;
}

function tickRunning(state, { cadence, distanceDelta, dt, turning }) {
  const idleSeconds = cadence > 0 || turning ? 0 : state.idleSeconds + dt;
  if (idleSeconds >= SESSION.autoPauseSeconds) return { ...state, phase: "paused", autoPaused: true, idleSeconds };
  const stepsDelta = (cadence / SECONDS_PER_MINUTE) * dt;
  const filled = { seconds: state.bucket.seconds + dt, steps: state.bucket.steps + stepsDelta };
  const bucketDone = filled.seconds >= SESSION.seriesSeconds;
  const next = {
    ...state,
    idleSeconds,
    activeSeconds: state.activeSeconds + dt,
    steps: state.steps + stepsDelta,
    distance: state.distance + distanceDelta,
    maxCadence: Math.max(state.maxCadence, cadence),
    bucket: bucketDone ? EMPTY_BUCKET : filled,
    series: bucketDone ? [...state.series, bucketCadence(filled)] : state.series,
  };
  return goalReached(next) ? finish(next, "goal") : next;
}

function tickAutoPaused(state, { cadence, dt, turning }) {
  if (cadence > 0 || turning) return resume(state);
  const idleSeconds = state.idleSeconds + dt;
  return idleSeconds >= SESSION.autoEndSeconds ? finish(state, "idle") : { ...state, idleSeconds };
}

export function tick(state, input) {
  if (state.phase === "countdown") {
    const countdownLeft = state.countdownLeft - input.dt;
    return countdownLeft <= 0 ? { ...state, phase: "running", countdownLeft: 0 } : { ...state, countdownLeft };
  }
  if (state.phase === "running") return tickRunning(state, input);
  if (state.phase === "paused" && state.autoPaused) return tickAutoPaused(state, input);
  return state;
}

export function toRecord(state) {
  return {
    id: `${state.startedAt}`,
    startedAt: state.startedAt,
    sceneId: state.sceneId,
    goalId: state.goal.id,
    activeSeconds: Math.round(state.activeSeconds),
    steps: Math.round(state.steps),
    distanceMeters: Math.round(state.distance),
    averageCadence: state.activeSeconds > 0 ? Math.round((state.steps / state.activeSeconds) * SECONDS_PER_MINUTE) : 0,
    maxCadence: Math.round(state.maxCadence),
    cadenceSeries: state.series.map((value) => Math.round(value)),
  };
}
