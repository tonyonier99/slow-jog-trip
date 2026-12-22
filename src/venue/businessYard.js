// 規則見 docs/技術規範.md 第 9 節第 184 條「第二輪：東面前庭」（商學大樓東面樓前矮牆與雕像基座；數字在 city/businessHallConfig.js）。
import { BUSINESS_YARD } from "../city/businessHallConfig.js";

const { wall, statue, view } = BUSINESS_YARD;
const cube = (material, size, from) => Object.freeze({ material, size, from: Object.freeze(from) });
const block = (at, parts) => Object.freeze({ at, yaw: 0, parts: Object.freeze(parts) });

function edgeOf({ centre: [x, z], size: [width, , depth] }) {
  const [x0, x1, z0, z1] = [x - width / 2, x + width / 2, z - depth / 2, z + depth / 2];
  return Object.freeze([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]].map((point) => Object.freeze(point)));
}

export const BUSINESS_SITES = Object.freeze([Object.freeze({
  view,
  cubes: Object.freeze([
    block(wall.centre, [cube(wall.look, wall.size, [0, 0, 0])]),
    block(statue.centre, [cube(statue.look, statue.step, [0, 0, 0]), cube(statue.look, statue.size, [0, statue.step[1], 0])]),
  ]),
  edgeStops: Object.freeze([edgeOf(wall), edgeOf(statue)]),
})]);
