import { correlation, cyclesPerMinute, unbroken } from "./cadence.js";
import { ACTIVITY, CADENCE } from "./config.js";
import { extend, NO_SAMPLES } from "./samples.js";

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60000;
const STEPS_PER_STRIDE = 2;
const IDLE = Object.freeze({ family: "idle", stepsPerMinute: 0 });
const NO_RHYTHM = Object.freeze({ steps: 0, sure: false });
const STILL_HANDS = Object.freeze({ handSpeed: 0, raisedSpeed: 0, raisedShare: 0, steadySpeed: 0 });
const HAND_RATES = Object.freeze({ handSpeed: "smoothingPerSecond", raisedSpeed: "smoothingPerSecond", raisedShare: "smoothingPerSecond", steadySpeed: "steadyPerSecond" });
const NOT_BUSY = Object.freeze({ raised: null, low: null });
const WRIST_DOWN = 1;

export const initialActivity = Object.freeze({
  samples: Object.freeze(Object.fromEntries(Object.keys(ACTIVITY.channels).map((name) => [name, NO_SAMPLES]))),
  hands: NO_SAMPLES,
  ...STILL_HANDS,
  busySinceMs: NOT_BUSY,
  family: "idle",
  stepsPerMinute: 0,
  mode: "idle",
  movedAtMs: null,
  adoptedAtMs: null,
  candidate: Object.freeze({ family: "idle", sinceMs: null }),
  timeMs: null,
});

const within = (samples, timeMs, windowMs) => samples.filter((sample) => timeMs - sample.timeMs <= windowMs);

function handSpeeds(hands, timeMs) {
  const history = within(hands, timeMs, ACTIVITY.hands.spanMs);
  if (history.length < 2) return [0, 0];
  const [first, last] = [history[0], history[history.length - 1]];
  const seconds = (last.timeMs - first.timeMs) / MS_PER_SECOND;
  if (seconds <= 0) return [0, 0];
  return last.value.map(([x, y], hand) => Math.hypot(x - first.value[hand][0], y - first.value[hand][1]) / seconds);
}

function handsNow(hands, timeMs) {
  const speeds = handSpeeds(hands, timeMs);
  const raised = hands[hands.length - 1].value.map((hand) => hand[WRIST_DOWN] < ACTIVITY.hands.raisedBelow);
  return {
    handSpeed: Math.max(...speeds),
    raisedSpeed: Math.max(0, ...speeds.filter((_, hand) => raised[hand])),
    raisedShare: raised.some(Boolean) ? 1 : 0,
    steadySpeed: Math.max(...speeds),
  };
}

function followHands(state, now, seconds) {
  const blend = (name) => Math.min(1, ACTIVITY.hands[HAND_RATES[name]] * seconds);
  return Object.fromEntries(Object.keys(STILL_HANDS).map((name) => [name, state[name] + (now[name] - state[name]) * blend(name)]));
}

function motionOf(state, hands, seenNow, timeMs, seconds) {
  if (seenNow) return followHands(state, handsNow(hands, timeMs), seconds);
  const last = hands[hands.length - 1];
  const briefly = last !== undefined && timeMs - last.timeMs <= CADENCE.maxGapMs;
  return briefly ? Object.fromEntries(Object.keys(STILL_HANDS).map((name) => [name, state[name]])) : STILL_HANDS;
}

const raisedBusy = (motion) => motion.raisedShare >= ACTIVITY.hands.raisedShare && motion.raisedSpeed >= ACTIVITY.hands.raisedSpeed;
const lowBusy = (motion) => motion.steadySpeed >= ACTIVITY.hands.lowSpeed && motion.handSpeed >= ACTIVITY.hands.lowFloorSpeed;
const since = (previous, busy, timeMs) => (busy ? previous ?? timeMs : null);
const sustained = (sinceMs, timeMs, holdMs = ACTIVITY.hands.holdMs) => sinceMs !== null && timeMs - sinceMs >= holdMs;
const handSteps = (speed) => Math.min(ACTIVITY.hands.maxSteps, speed * ACTIVITY.hands.stepsPerSpeed);

function wristsTogether(history) {
  const hands = unbroken(history);
  return correlation(hands.map((sample) => sample.value[0][WRIST_DOWN]), hands.map((sample) => sample.value[1][WRIST_DOWN]));
}

const alternates = (band, hands) => band.wristsTogetherBelow === undefined || wristsTogether(hands) < band.wristsTogetherBelow;
const clearlySeen = (history, band, scale) => band.sureRms === undefined || cyclesPerMinute(history, { ...band, minRms: band.sureRms }, scale) > 0;

function rhythmOf({ samples, hands, scale }) {
  for (const name of ACTIVITY.priority) {
    const band = ACTIVITY.channels[name];
    const cycles = cyclesPerMinute(samples[name], band, scale);
    if (cycles > 0 && alternates(band, hands)) return { steps: cycles * band.stepsPerCycle, sure: clearlySeen(samples[name], band, scale) };
  }
  return NO_RHYTHM;
}

function strongest(seen, timeMs) {
  if (sustained(seen.busySinceMs.raised, timeMs)) return { family: "punch", stepsPerMinute: handSteps(seen.motion.raisedSpeed) };
  const rhythm = rhythmOf(seen);
  const swinging = sustained(seen.busySinceMs.low, timeMs, ACTIVITY.hands.lowHoldMs);
  const together = swinging && wristsTogether(seen.hands) >= ACTIVITY.hands.togetherFrom;
  if (rhythm.steps > 0 && (rhythm.sure || !(together || seen.sideways))) return { family: "step", stepsPerMinute: rhythm.steps, unsure: !rhythm.sure };
  if (swinging) return { family: "hands", stepsPerMinute: handSteps(seen.motion.handSpeed) };
  return IDLE;
}

function absenceNeededMs(current, found) {
  if (current === "idle" || found === "punch") return 0;
  if (current === "hands") return found === "idle" ? ACTIVITY.steady.holdMs : 0;
  return found === "hands" ? ACTIVITY.steady.coastMs : ACTIVITY.steady.holdMs;
}

function confirmNeededMs(found) {
  if (found.family === "step") return found.unsure ? ACTIVITY.steady.unsureConfirmMs : ACTIVITY.steady.confirmMs;
  return found.family === "idle" ? ACTIVITY.steady.confirmMs : 0;
}

function settled(state, found, timeMs, seconds) {
  const candidate = found.family === state.candidate.family ? state.candidate : { family: found.family, sinceMs: timeMs };
  if (found.family === state.family) {
    const blend = Math.min(1, ACTIVITY.steady.smoothingPerSecond * seconds);
    const stepsPerMinute = state.stepsPerMinute + (found.stepsPerMinute - state.stepsPerMinute) * blend;
    return { family: state.family, stepsPerMinute, movedAtMs: found.family === "idle" ? null : timeMs, adoptedAtMs: state.adoptedAtMs, candidate };
  }
  const absentMs = state.movedAtMs === null ? Infinity : timeMs - state.movedAtMs;
  const ready = absentMs >= absenceNeededMs(state.family, found.family) && timeMs - candidate.sinceMs >= confirmNeededMs(found);
  if (!ready) return { family: state.family, stepsPerMinute: state.stepsPerMinute, movedAtMs: state.movedAtMs, adoptedAtMs: state.adoptedAtMs, candidate };
  return { family: found.family, stepsPerMinute: found.stepsPerMinute, movedAtMs: found.family === "idle" ? null : timeMs, adoptedAtMs: timeMs, candidate };
}

function modeFor({ family, stepsPerMinute, adoptedAtMs }, previous, timeMs) {
  if (family === "step") return stepsPerMinute >= ACTIVITY.pace.jogFrom + (previous === "jog" ? -ACTIVITY.pace.slack : ACTIVITY.pace.slack) ? "jog" : "walk";
  if (family === "hands") return timeMs - adoptedAtMs >= ACTIVITY.hands.nameAfterMs ? "swing" : "move";
  return family;
}

export function updateActivity(state, signals, timeMs) {
  const seconds = state.timeMs === null ? 0 : (timeMs - state.timeMs) / MS_PER_SECOND;
  const samples = Object.fromEntries(Object.keys(ACTIVITY.channels).map((name) => [name, extend(state.samples[name], signals[name], timeMs, ACTIVITY.channels[name].windowMs)]));
  const hands = extend(state.hands, signals.hands, timeMs, ACTIVITY.hands.windowMs);
  const motion = motionOf(state, hands, Boolean(signals.hands), timeMs, seconds);
  const busySinceMs = {
    raised: since(state.busySinceMs.raised, raisedBusy(motion), timeMs),
    low: since(state.busySinceMs.low, lowBusy(motion), timeMs),
  };
  const now = settled(state, strongest({ samples, hands, scale: signals.scale, motion, busySinceMs, sideways: signals.sideways }, timeMs), timeMs, seconds);
  return { samples, hands, ...motion, busySinceMs, ...now, mode: modeFor(now, state.mode, timeMs), timeMs };
}

const fresh = (state, timeMs) => state.timeMs !== null && timeMs - state.timeMs <= CADENCE.staleMs;
export const stepsPerMinute = (state, timeMs) => (fresh(state, timeMs) ? state.stepsPerMinute : 0);
export const handsBusy = (state) => state.handSpeed >= ACTIVITY.hands.raisedSpeed;
export const handsRaised = (state) => state.raisedShare >= ACTIVITY.hands.raisedShare;
export const seenMoving = (state) => state.movedAtMs !== null && state.movedAtMs === state.timeMs;
export const strideMs = (state) => (state.family === "step" && state.stepsPerMinute > 0 ? (STEPS_PER_STRIDE * MS_PER_MINUTE) / state.stepsPerMinute : null);
export const modeOf = (state, timeMs) => (fresh(state, timeMs) ? state.mode : "idle");
