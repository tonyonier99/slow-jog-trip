import { FIRST_PERSON } from "./config.js";

const clamp01 = (value) => Math.max(0, Math.min(1, value));

export function lowHands(drop) {
  const { lowDrop, highDrop } = FIRST_PERSON.swing;
  return clamp01((drop - highDrop) / (lowDrop - highDrop));
}

export function eased(share, target, dt) {
  return share + (target - share) * Math.min(1, FIRST_PERSON.swing.perSecond * dt);
}
