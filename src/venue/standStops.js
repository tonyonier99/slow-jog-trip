import { FCU_STAND } from "./fcuStandConfig.js";
import { porchFlights, sideStairSpans } from "./standPorchPlan.js";

const rect = (left, right, near, far) => [[left, near], [right, near], [right, far], [left, far]];

// 見 docs/技術規範.md 第 9 節第 198 條「看台碰撞」：平台、外樓梯、大廳台階與屋後那一塊。
function campus() {
  const { balcony, frontStairs, endStairs, house, roof, depth } = FCU_STAND;
  const flights = frontStairs.x.map(([top, foot]) => rect(Math.min(top, foot), Math.max(top, foot), ...frontStairs.z));
  return [rect(...balcony.x, -balcony.out, 0), ...flights, rect(...endStairs.x, endStairs.z[1], 0), rect(-house.half, house.half, depth, roof.back)];
}

function county(spec) {
  const { flights } = porchFlights(spec);
  const sides = sideStairSpans(spec).map(({ inner, outer, near, far }) => rect(Math.min(inner, outer), Math.max(inner, outer), near, far));
  return [...flights.map(({ top, bottom, near, far }) => rect(Math.min(top, bottom), Math.max(top, bottom), near, far)), ...sides];
}

const STYLES = Object.freeze({ campus, county });

export function standStops(stand) {
  if (!Object.hasOwn(STYLES, stand.style)) return [];
  const [cos, sin] = [Math.cos(stand.yaw), Math.sin(stand.yaw)];
  const spot = ([lx, lz]) => [stand.x + lx * cos + lz * sin, stand.z - lx * sin + lz * cos];
  return STYLES[stand.style](stand).map((ring) => ring.map(spot));
}
