import { posed } from "../city/landmarkParts.js";
import { towerPieces } from "./climbTower.js";
import { gymPieces } from "./gymHall.js";
import { landmarkFit } from "./landmarkFootprint.js";
import { renyanTower } from "./renyanTower.js";

// 體育館與攀岩塔的零件直接用世界座標，見 docs/技術規範.md 第 9 節第 192 條。
const WORLD_MODELS = Object.freeze({ gym: gymPieces, climbing: towerPieces });
const FITTED_MODELS = Object.freeze({ tower: renyanTower });

export function landmarkPieces(landmark) {
  const world = WORLD_MODELS[landmark.kind];
  if (world) return world();
  const fit = landmarkFit(landmark);
  return FITTED_MODELS[landmark.kind](fit, landmark).map((item) => posed(item, { yaw: fit.yaw, at: [fit.center[0], 0, fit.center[1]] }));
}
