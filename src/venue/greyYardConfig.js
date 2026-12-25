import { spot } from "../city/minquanFrame.js";

const list = (...items) => Object.freeze(items);

export const HALL_TREES = list(list(10.5, -12.9, 1.35), list(18.6, -13.1, 1.4), list(28.6, -13, 1.35));
const LOT_WALL = Object.freeze({ line: list(spot(8.2, -18.2), spot(16.7, -18.2)), kind: "lotWhite", fullOnly: true });
const bench = (from, to) => Object.freeze({ line: list(spot(from, -14.3), spot(to, -14.3)), kind: "darkBench", fullOnly: true });
export const HALL_YARD = list(LOT_WALL, bench(11.9, 13.7), bench(15, 16.8));
export const HALL_YARD_KINDS = Object.freeze({
  lotWhite: Object.freeze({ size: Object.freeze([0.18, 1.5]), cap: Object.freeze([0.22, 0.05]), body: "white", top: "concrete", radius: 0.3, stopEvery: 0.6 }),
  darkBench: Object.freeze({ size: Object.freeze([0.3, 0.38]), cap: Object.freeze([0.55, 0.12]), body: "concrete", top: "wood", radius: 0.35, stopEvery: 0.6 }),
});
