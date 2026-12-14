import { handsBusy, handsRaised, initialActivity, modeOf as activityMode, seenMoving, stepsPerMinute as activitySteps, strideMs, updateActivity } from "./activity.js";
import { SMOOTHING, STEERING } from "./config.js";
import { follow } from "./filter.js";
import { initialGesture, updateGesture } from "./gesture.js";
import { adopting, deadZoneOf, initialSteering, lostSight, relearn, updateSteering, userOffset } from "./steering.js";

const MS_PER_SECOND = 1000;

export const initialTracking = Object.freeze({
  seen: false,
  seenSinceMs: null,
  lastSeenMs: null,
  centerY: null,
  scale: null,
  hands: null,
  timeMs: null,
  activity: initialActivity,
  steering: initialSteering,
  stance: initialSteering,
  pivoting: false,
  leaningSinceMs: null,
  gesture: initialGesture,
  pauseAsked: false,
});

const stepping = (activity) => STEERING.modes.includes(activity.mode) && seenMoving(activity) && !handsRaised(activity);
const standing = (activity) => activity.mode === "idle" && !handsBusy(activity) && !handsRaised(activity);

const UPRIGHT = Object.freeze({ pivoting: false, leaningSinceMs: null });

function pivotAfter(state, activity, stance, timeMs) {
  if (!standing(activity)) return UPRIGHT;
  const leanDeg = Math.abs(userOffset(stance));
  if (state.pivoting) return leanDeg > STEERING.deadZoneDeg ? { pivoting: true, leaningSinceMs: null } : UPRIGHT;
  if (leanDeg < Math.max(STEERING.standing.engageDeg, deadZoneOf(stance) * STEERING.standing.engageGuard)) return UPRIGHT;
  const leaningSinceMs = state.leaningSinceMs ?? timeMs;
  return { pivoting: timeMs - leaningSinceMs >= STEERING.standing.engageMs, leaningSinceMs };
}

const unseen = (state) => ({
  ...state,
  seen: false,
  seenSinceMs: null,
  lastSeenMs: null,
  centerY: null,
  scale: null,
  hands: null,
  steering: lostSight(state.steering),
  stance: lostSight(state.stance),
  ...UPRIGHT,
  gesture: initialGesture,
  pauseAsked: false,
});

const brieflyGone = (state, timeMs) => state.lastSeenMs !== null && timeMs - state.lastSeenMs <= SMOOTHING.lostGraceMs;

export function trackBody(state, body, timeMs) {
  if (!body?.tracked) return brieflyGone(state, timeMs) ? { ...state, pauseAsked: false } : unseen(state);
  const seenSinceMs = state.seenSinceMs ?? timeMs;
  if (timeMs - seenSinceMs < SMOOTHING.settleMs) return { ...unseen(state), seen: true, seenSinceMs, lastSeenMs: timeMs };
  const seconds = state.timeMs === null ? 0 : (timeMs - state.timeMs) / MS_PER_SECOND;
  const centerY = follow(state.centerY, body.centerY, SMOOTHING.centerYPerSecond, seconds);
  const scale = follow(state.scale, body.shoulderWidth, SMOOTHING.scalePerSecond, seconds);
  const hands = body.limbs.hands ? body.limbs.hands.map(([across, down]) => [across / scale, down / scale]) : null;
  const sideways = state.pivoting || state.leaningSinceMs !== null;
  const activity = updateActivity(state.activity, { bounce: centerY, tilt: body.tilt, legs: body.limbs.legs, arms: body.limbs.arms, hands, scale, sideways }, timeMs);
  const steering = updateSteering(state.steering, { turnDeg: body.turnDeg, learning: stepping(activity), strideMs: strideMs(activity) }, timeMs);
  const stance = updateSteering(adopting(state.stance, steering), { turnDeg: body.turnDeg, learning: standing(activity), strideMs: null }, timeMs);
  const gesture = updateGesture(state.gesture, body.handsUp && !handsBusy(activity), timeMs);
  const pivot = pivotAfter(state, activity, stance, timeMs);
  return { seen: true, seenSinceMs, lastSeenMs: timeMs, centerY, scale, hands, timeMs, activity, steering, stance, ...pivot, gesture: gesture.state, pauseAsked: gesture.fired };
}

export const stepsPerMinute = (state, timeMs) => activitySteps(state.activity, timeMs);
export const modeOf = (state, timeMs) => activityMode(state.activity, timeMs);
export function turnOffset(state, timeMs) {
  if (!state.seen) return 0;
  if (modeOf(state, timeMs) !== "idle") return stepping(state.activity) ? userOffset(state.steering) : 0;
  return state.pivoting ? (userOffset(state.stance) * STEERING.fullTurnDeg) / STEERING.standing.fullTurnDeg : 0;
}
export const relearnFacing = (state) => ({ ...state, steering: relearn(state.steering), stance: relearn(state.stance), ...UPRIGHT });
