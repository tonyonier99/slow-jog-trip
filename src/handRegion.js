import { visible } from "./bodyMeasure.js";
import { HANDS } from "./config.js";

export function handRegion(points, side, [width, height]) {
  const spec = HANDS.points[side];
  const [wrist, pinky, index] = [spec.wrist, spec.pinky, spec.index].map((at) => points[at]);
  if (!visible(wrist)) return null;
  const pixel = (point) => [point.x * width, point.y * height];
  const [wristAt, pinkyAt, indexAt] = [wrist, pinky, index].map(pixel);
  const knuckle = [(2 * indexAt[0] + pinkyAt[0]) / 3, (2 * indexAt[1] + pinkyAt[1]) / 3];
  const [left, right] = HANDS.shoulders.map((at) => pixel(points[at]));
  const shoulderWidth = Math.hypot(left[0] - right[0], left[1] - right[1]);
  const span = Math.max(HANDS.reach * Math.hypot(knuckle[0] - wristAt[0], knuckle[1] - wristAt[1]), HANDS.minShoulderShare * shoulderWidth);
  return { x: knuckle[0] - span / 2, y: knuckle[1] - span / 2, size: span };
}
