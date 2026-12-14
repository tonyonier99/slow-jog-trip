import { POST } from "./streetConfig.js";

const RULES = POST.adaptive;
const LAST_LEVEL = RULES.scales.length - 1;

export const initialGovernor = Object.freeze({
  level: 0,
  regrets: 0,
  raiseAfter: 0,
  lastFrame: null,
  windowStart: null,
  frames: 0,
  slow: 0,
  fast: 0,
  quietUntil: 0,
  holdUntil: 0,
  raisedAt: null,
  trial: null,
  futile: 0,
});

const restarted = (state, nowMs) => ({ ...state, lastFrame: nowMs, windowStart: nowMs, frames: 0 });
const settled = (state, nowMs) => ({ ...state, slow: 0, fast: 0, quietUntil: nowMs + RULES.settleMs });

function lowered(state, nowMs, fps) {
  const regretted = state.raisedAt !== null && nowMs - state.raisedAt < RULES.regretMs;
  const waits = regretted ? { regrets: state.regrets + 1, raiseAfter: nowMs + RULES.holdMs * 2 ** state.regrets } : {};
  return settled({ ...state, ...waits, level: state.level + 1, raisedAt: null, trial: { fps, from: state.level } }, nowMs);
}

function judged(state, nowMs, fps) {
  if (fps >= state.trial.fps * (1 + RULES.gain)) return { ...state, trial: null, futile: 0 };
  return settled({ ...state, level: state.trial.from, trial: null, futile: state.futile + 1, holdUntil: nowMs + RULES.holdMs * 2 ** state.futile }, nowMs);
}

function decided(state, nowMs, fps) {
  if (state.trial) return judged(state, nowMs, fps);
  const slow = fps < RULES.slowFps ? state.slow + 1 : 0;
  const fast = fps >= RULES.fastFps ? state.fast + 1 : 0;
  if (slow >= RULES.slowWindows && state.level < LAST_LEVEL && nowMs >= state.holdUntil) return lowered(state, nowMs, fps);
  if (fast >= RULES.fastWindows && state.level > 0 && nowMs >= state.raiseAfter) return settled({ ...state, level: state.level - 1, raisedAt: nowMs }, nowMs);
  return { ...state, slow, fast };
}

export function stepGovernor(state, nowMs) {
  if (state.lastFrame === null) return restarted({ ...state, quietUntil: nowMs + RULES.warmupMs }, nowMs);
  if (nowMs - state.lastFrame > RULES.stallMs || nowMs < state.quietUntil) return restarted(state, nowMs);
  const counted = { ...state, lastFrame: nowMs, frames: state.frames + 1 };
  const elapsed = nowMs - state.windowStart;
  if (elapsed < RULES.windowMs) return counted;
  return restarted(decided(counted, nowMs, (counted.frames * 1000) / elapsed), nowMs);
}

export function createResolutionGovernor(renderer, composer) {
  const base = renderer.getPixelRatio();
  let state = initialGovernor;
  return () => {
    const next = stepGovernor(state, performance.now());
    if (next.level !== state.level) {
      const ratio = base * RULES.scales[next.level];
      renderer.setPixelRatio(ratio);
      composer.setPixelRatio(ratio);
    }
    state = next;
  };
}
