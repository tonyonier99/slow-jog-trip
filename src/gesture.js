import { GESTURE } from "./config.js";

export const initialGesture = Object.freeze({ sinceMs: null, spent: false });

export function updateGesture(state, handsUp, timeMs) {
  if (!handsUp) return { state: initialGesture, fired: false };
  if (state.spent) return { state, fired: false };
  const sinceMs = state.sinceMs ?? timeMs;
  const fired = timeMs - sinceMs >= GESTURE.handsUpHoldMs;
  return { state: { sinceMs, spent: fired }, fired };
}
