// 規則見 docs/技術規範.md 第 9 節第 52 條。
import { CITY } from "./cityConfig.js";
import { insideConvex } from "./convexClip.js";

const ORIGIN = Object.freeze([0, 0]);

export function frameOf(plan) {
  const side = plan.size + CITY.groundMargin * 2;
  if (!plan.frame) return Object.freeze({ centre: ORIGIN, side, ground: null, own: null, boxed: true });
  const { centre = ORIGIN, ground = null, own = null, boxed = false } = plan.frame;
  return Object.freeze({ centre, side: plan.frame.side ?? side, ground, own, boxed });
}

export const onGround = (frame, x, z) => !frame.ground || insideConvex(frame.ground, [x, z]);

export function withinLimit(plan, limit) {
  const frame = frameOf(plan);
  const boxed = (x, z) => !frame.boxed || (Math.abs(x) <= limit && Math.abs(z) <= limit);
  return (x, z) => boxed(x, z) && onGround(frame, x, z);
}
