import { POST } from "./streetConfig.js";
import { easeStrain, STRAIN_STEPS } from "./strain.js";

// 規則見 docs/技術規範.md 第 13 節第 10 條：先降解析度（level），再一階一階減負擔（load）；升回來順序相反。
const RULES = POST.adaptive;
const LAST_LEVEL = RULES.scales.length - 1;
const MS_PER_SECOND = 1000;

export const initialGovernor = Object.freeze({
  level: 0,
  load: 0,
  regrets: 0,
  raiseAfter: 0,
  lastFrame: null,
  windowStart: null,
  frames: 0,
  slow: 0,
  fast: 0,
  quietUntil: 0,
  holdUntil: 0,
  loadHoldUntil: 0,
  raisedAt: null,
  trial: null,
  loadFrom: null,
  futile: 0,
  loadFutile: 0,
  fps: null,
  struggling: false,
  why: "",
});

const restarted = (state, nowMs) => ({ ...state, lastFrame: nowMs, windowStart: nowMs, frames: 0 });
const settled = (state, nowMs) => ({ ...state, slow: 0, fast: 0, quietUntil: nowMs + RULES.settleMs });
const slowText = (fps) => `每秒 ${Math.round(fps)} 張`;

function regretted(state, nowMs) {
  if (state.raisedAt === null || nowMs - state.raisedAt >= RULES.regretMs) return {};
  return { regrets: state.regrets + 1, raiseAfter: nowMs + RULES.holdMs * 2 ** state.regrets };
}

function lowered(state, nowMs, fps) {
  return settled({ ...state, ...regretted(state, nowMs), level: state.level + 1, raisedAt: null, trial: { fps, from: state.level }, why: slowText(fps) }, nowMs);
}

function lightened(state, nowMs, fps) {
  return settled({ ...state, ...regretted(state, nowMs), load: state.load + 1, raisedAt: null, loadFrom: state.loadFrom ?? { fps }, why: slowText(fps) }, nowMs);
}

function unloaded(state, nowMs) {
  return settled({ ...state, load: 0, loadFrom: null, loadFutile: state.loadFutile + 1, loadHoldUntil: nowMs + RULES.holdMs * 2 ** state.loadFutile, why: "減了沒有變快" }, nowMs);
}

function judged(state, nowMs, fps) {
  if (fps >= state.trial.fps * (1 + RULES.gain)) return { ...state, trial: null, futile: 0 };
  return settled({ ...state, level: state.trial.from, trial: null, futile: state.futile + 1, holdUntil: nowMs + RULES.holdMs * 2 ** state.futile, why: "降解析度沒有變快" }, nowMs);
}

function eased(state, nowMs, fps) {
  if (state.level < LAST_LEVEL && nowMs >= state.holdUntil) return lowered(state, nowMs, fps);
  if (nowMs < state.loadHoldUntil) return state;
  if (state.load < STRAIN_STEPS.length - 1) return lightened(state, nowMs, fps);
  return state.loadFrom && fps < state.loadFrom.fps * (1 + RULES.gain) ? unloaded(state, nowMs) : state;
}

function raised(state, nowMs) {
  const step = state.load > 0 ? { load: state.load - 1, loadFrom: state.load > 1 ? state.loadFrom : null } : { level: state.level - 1 };
  return settled({ ...state, ...step, raisedAt: nowMs, why: "有餘裕，往回升" }, nowMs);
}

// 張數低但每張很快就畫完，是系統鎖住張數（例如低耗電模式），不是太慢。
const locked = (fps, costMs) => costMs !== null && costMs < (RULES.idleShare * MS_PER_SECOND) / fps;

function decided(before, nowMs, fps, costMs) {
  const state = { ...before, fps, struggling: fps < RULES.slowFps && !locked(fps, costMs) };
  if (state.trial) return judged(state, nowMs, fps);
  const slow = fps < RULES.slowFps ? state.slow + 1 : 0;
  const fast = fps >= RULES.fastFps ? state.fast + 1 : 0;
  if (slow >= RULES.slowWindows) return locked(fps, costMs) ? { ...state, slow, fast, why: "系統鎖住張數" } : eased({ ...state, slow, fast }, nowMs, fps);
  if (fast >= RULES.fastWindows && state.level + state.load > 0 && nowMs >= state.raiseAfter) return raised(state, nowMs);
  return { ...state, slow, fast };
}

export function stepGovernor(state, nowMs, costMs = null) {
  if (state.lastFrame === null) return restarted({ ...state, quietUntil: nowMs + RULES.warmupMs }, nowMs);
  if (nowMs - state.lastFrame > RULES.stallMs || nowMs < state.quietUntil) return restarted(state, nowMs);
  const counted = { ...state, lastFrame: nowMs, frames: state.frames + 1 };
  const elapsed = nowMs - state.windowStart;
  if (elapsed < RULES.windowMs) return counted;
  return restarted(decided(counted, nowMs, (counted.frames * MS_PER_SECOND) / elapsed, costMs), nowMs);
}

export function createResolutionGovernor(renderer, composer) {
  const base = renderer.getPixelRatio();
  let state = initialGovernor;
  return Object.freeze({
    step(dt, costMs) {
      const next = stepGovernor(state, performance.now(), costMs);
      if (next.level !== state.level) {
        const ratio = base * RULES.scales[next.level];
        renderer.setPixelRatio(ratio);
        composer.setPixelRatio(ratio);
      }
      easeStrain(next.load, dt);
      state = next;
    },
    slowing: () => state.slow > 0,
    now: () => Object.freeze({ level: state.level, load: state.load, scale: RULES.scales[state.level], step: STRAIN_STEPS[state.load].label, why: state.why, struggling: state.struggling }),
  });
}
