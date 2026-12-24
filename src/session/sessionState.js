import { SESSION } from "../config.js";

const SECONDS_PER_MINUTE = 60;
const EMPTY_BUCKET = Object.freeze({ seconds: 0, steps: 0 });

export const initialSession = Object.freeze({
  phase: "home",
  goal: null,
  sceneId: null,
  startedAt: null,
  countdownLeft: 0,
  awaySeconds: 0,
  unwatched: false,
  activeSeconds: 0,
  steps: 0,
  distance: 0,
  idleSeconds: 0,
  autoPaused: false,
  goalAt: null,
  bucket: EMPTY_BUCKET,
  series: Object.freeze([]),
  endReason: null,
});

export const begin = (goal, sceneId, startedAt) => ({ ...initialSession, phase: "waiting", goal, sceneId, startedAt });
export const beginNow = (goal, sceneId, startedAt) => ({ ...initialSession, phase: "running", goal, sceneId, startedAt });

export const countDown = (state, unwatched) => (state.phase === "waiting" ? { ...state, phase: "countdown", countdownLeft: SESSION.countdownSeconds, awaySeconds: 0, unwatched } : state);

export const pause = (state) => (state.phase === "running" ? { ...state, phase: "paused", autoPaused: false } : state);
export const openMenu = (state) => (state.phase === "running" || (state.phase === "paused" && state.autoPaused) ? { ...state, phase: "paused", autoPaused: false } : state);
export const resume = (state) => (state.phase === "paused" ? { ...state, phase: "running", autoPaused: false, idleSeconds: 0 } : state);
export const goHome = () => initialSession;

const bucketCadence = (bucket) => (bucket.steps / bucket.seconds) * SECONDS_PER_MINUTE;

export function finish(state, reason) {
  if (state.phase !== "running" && state.phase !== "paused") return state;
  const series = state.bucket.seconds > 0 ? [...state.series, bucketCadence(state.bucket)] : state.series;
  return { ...state, phase: "summary", series, bucket: EMPTY_BUCKET, endReason: state.goalAt === null ? reason : "goal" };
}

function goalReached({ goal, activeSeconds, distance }) {
  if (goal.kind === "time") return activeSeconds >= goal.seconds;
  if (goal.kind === "distance") return distance >= goal.meters;
  return false;
}

export const cheering = ({ phase, goalAt, activeSeconds }) => phase === "running" && goalAt !== null && activeSeconds - goalAt < SESSION.cheerSeconds;

function tickCountdown(state, { seen, dt }) {
  const awaySeconds = seen || state.unwatched ? 0 : state.awaySeconds + dt;
  if (awaySeconds >= SESSION.awaySeconds) return { ...state, phase: "waiting", countdownLeft: 0, awaySeconds: 0 };
  const countdownLeft = state.countdownLeft - dt;
  return countdownLeft <= 0 ? { ...state, phase: "running", countdownLeft: 0 } : { ...state, countdownLeft, awaySeconds };
}

function tickRunning(state, { cadence, moving, distanceDelta, dt }) {
  const idleSeconds = moving ? 0 : state.idleSeconds + dt;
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
    bucket: bucketDone ? EMPTY_BUCKET : filled,
    series: bucketDone ? [...state.series, bucketCadence(filled)] : state.series,
  };
  return next.goalAt === null && goalReached(next) ? { ...next, goalAt: next.activeSeconds } : next;
}

function tickAutoPaused(state, { moving, dt }) {
  if (moving) return resume(state);
  const idleSeconds = state.idleSeconds + dt;
  return idleSeconds >= SESSION.autoEndSeconds ? finish(state, "idle") : { ...state, idleSeconds };
}

export function tick(state, input) {
  if (state.phase === "waiting") return input.stance === "ready" ? countDown(state, input.unwatched) : state;
  if (state.phase === "countdown") return tickCountdown(state, input);
  if (state.phase === "running") return tickRunning(state, input);
  if (state.phase === "paused" && state.autoPaused) return tickAutoPaused(state, input);
  return state;
}

export const countsAsRun = ({ activeSeconds, steps }) => activeSeconds >= SESSION.minSavedSeconds && steps >= 1;

export function toRecord(state) {
  const averageCadence = state.activeSeconds > 0 ? Math.round((state.steps / state.activeSeconds) * SECONDS_PER_MINUTE) : 0;
  const cadenceSeries = state.series.map((value) => Math.round(value));
  return {
    version: SESSION.recordVersion,
    id: `${state.startedAt}`,
    startedAt: state.startedAt,
    sceneId: state.sceneId,
    goalId: state.goal.id,
    activeSeconds: Math.round(state.activeSeconds),
    steps: Math.round(state.steps),
    distanceMeters: Math.round(state.distance),
    averageCadence,
    maxCadence: Math.max(averageCadence, ...cadenceSeries),
    cadenceSeries,
  };
}
