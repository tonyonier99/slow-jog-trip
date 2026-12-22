import { footprintBox } from "../city/landmarkPick.js";
import { TOWER_RING } from "./climbTowerConfig.js";
import { GYM_DRUM, GYM_SOLIDS } from "./gymHallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 32 條。
export function landmarkFit(landmark) {
  const [cx, cz] = footprintBox(landmark, [0, 1]).center;
  const far = Math.hypot(cx, cz) || 1;
  return footprintBox(landmark, [-cx / far, -cz / far]);
}

function circle([x, z], radius, sides) {
  return Array.from({ length: sides }, (_, index) => (index / sides) * 2 * Math.PI).map((angle) => [x + Math.sin(angle) * radius, z + Math.cos(angle) * radius]);
}

// 見 docs/技術規範.md 第 9 節第 192 條「碰撞」。
const gymRings = () => {
  const { plinth: { radius, steps, tread }, at } = GYM_DRUM;
  return [GYM_SOLIDS.body, circle(at, radius + steps * tread, GYM_SOLIDS.drumSides), ...GYM_SOLIDS.stairs];
};

const MODELLED = Object.freeze({ gym: gymRings, climbing: () => [TOWER_RING] });

export function landmarkSolids(landmark) {
  const rings = MODELLED[landmark.kind];
  return rings ? rings() : [landmark.ring];
}

const plantingRings = () => {
  const { rings, drum } = GYM_SOLIDS.planting;
  return [...rings, circle(drum.at, drum.radius, drum.sides)];
};
const CLEARINGS = Object.freeze({ gym: plantingRings, climbing: ({ ring }) => [ring] });

export function landmarkClearings(landmark) {
  return CLEARINGS[landmark.kind]?.(landmark) ?? landmarkSolids(landmark);
}
