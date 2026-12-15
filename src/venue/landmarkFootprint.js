import { footprintBox } from "../city/landmarkPick.js";
import { GYM_DRUM, GYM_GREENS, GYM_STAIR } from "./campusLookConfig.js";
import { drumLocal } from "./gymDrum.js";
import { stairPlan } from "./gymStair.js";

// 規則見 docs/技術規範.md 第 9 節第 32 條。
export function landmarkFit(landmark) {
  const [cx, cz] = footprintBox(landmark, [0, 1]).center;
  const far = Math.hypot(cx, cz) || 1;
  return footprintBox(landmark, [-cx / far, -cz / far]);
}

export function toWorld(fit, [x, z]) {
  const [cos, sin] = [Math.cos(fit.yaw), Math.sin(fit.yaw)];
  return [x * cos + z * sin + fit.center[0], -x * sin + z * cos + fit.center[1]];
}

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const span = (side, a, b) => (side > 0 ? [a, b] : [-b, -a]);

export function circle([x, z], radius, sides) {
  return Array.from({ length: sides }, (_, index) => (index / sides) * 2 * Math.PI).map((angle) => [x + Math.sin(angle) * radius, z + Math.cos(angle) * radius]);
}

function gymRings(fit) {
  const at = drumLocal(fit);
  const plan = stairPlan(fit, at);
  const half = [fit.width / 2, fit.depth / 2];
  const reach = Math.abs(at[0]);
  return [
    rect(span(plan.side, -half[0], reach), [-half[1], half[1]]),
    circle(at, GYM_DRUM.radius, GYM_GREENS.drumSides),
    rect(span(plan.side, reach, half[0]), [-half[1], at[1]]),
    rect(span(plan.side, plan.start, plan.far), [at[1], plan.outer[1] + GYM_STAIR.rail.post]),
  ];
}

const MODELLED = Object.freeze({ gym: gymRings });

export function landmarkSolids(landmark) {
  const rings = MODELLED[landmark.kind];
  if (!rings) return [landmark.ring];
  const fit = landmarkFit(landmark);
  return rings(fit).map((ring) => ring.map((point) => toWorld(fit, point)));
}
