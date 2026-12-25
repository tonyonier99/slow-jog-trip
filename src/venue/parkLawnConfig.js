import { coastPoint } from "./coastLine.js";

const f = Object.freeze;
const list = (...items) => f(items);

export const PARK_LAWN_THIN = f({ keep: 0, ring: list(...[[-345, -23.5], [-271, -23.5], [-271, -16.5], [-268.3, -16.5], [-268.3, -23.5], [-195, -23.5], [-195, -3], [-345, -3]].map(([s, o]) => coastPoint(s, o))) });
export const PARK_LAWN_TREES = list(f({ at: list(61.7, 53), kit: "banyan", scale: 1.75, squash: 0.85, dim: 0.6, free: true, boxed: true }));

export const PARK_BOARD = f({
  at: list(28.4, 75),
  yaw: 2.39,
  post: f({ material: "kitCabinet", radius: 0.045, high: 1.2, sides: 8 }),
  face: f({ size: list(0.64, 1.2, 0.16), foot: 1.12, material: "kitBoardFace", cap: f({ high: 0.14, material: "kitBoardCap" }) }),
  cells: f({ cols: 3, rows: 4, size: list(0.14, 0.12), gap: 0.045, low: 0.12, material: "kitBoardCell" }),
  mark: f({ half: 0.17, high: 0.28, low: 0.82, bar: 0.03, material: "kitBoardMark" }),
  proud: 0.012,
  stop: 0.25,
});
