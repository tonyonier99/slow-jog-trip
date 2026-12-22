// 規則見 docs/技術規範.md 第 9 節第 184 條「第二輪：開洞牆」（商學大樓零件的共用寫法：世界座標換成沿牆距離）。
import { BUSINESS_HALL } from "./businessHallConfig.js";

const H = BUSINESS_HALL;
const C = H.colors;
const FRAME_BAR = 0.07;
const NORTHERN = Object.freeze(["north", "northEast"]);
const shaded = (face, lit, north) => (NORTHERN.includes(face) ? north : lit);
export const wallOf = (face) => shaded(face, C.wall, C.wallNorth);
export const ledgeOf = (face) => shaded(face, C.ledge, C.ledgeNorth);
export const railOf = (face) => shaded(face, C.rail, C.railNorth);
export const balconyOf = (face) => shaded(face, C.balcony, C.balconyNorth);
export const pair = (a, b) => Object.freeze([a, b]);
export const fixed = (spec) => Object.freeze({ ...spec, fixed: true });

const spanOn = (face, [w0, w1]) => {
  const { near, axis, sign } = H.faces[face];
  const [a, b] = [sign * (w0 - near[axis]), sign * (w1 - near[axis])];
  return pair(Math.min(a, b), Math.max(a, b));
};

export const part = (face, span, spec) => fixed({ near: H.faces[face].near, span: spanOn(face, span), ...spec });
export const panel = (face, span, y, out, color, extra = {}) => part(face, span, { kind: "panel", y, out, color, ...extra });
export const panes = (face, span, y, t, cols, rows, barColor, bar = FRAME_BAR) => part(face, span, { kind: "panes", y, t, cols, rows, bar, barColor });
export const ledges = (face, span, levels, thick, out, color) => part(face, span, { kind: "ledges", levels, thick, out, color });
export const cooler = (face, at, y, { size, t, fan }) => part(face, pair(at, at), { kind: "coolers", at: [[0, y]], size, t, color: shaded(face, C.cooler, C.coolerNorth), fan });

export function cutWall(face, span, y, depth, rows) {
  const [start] = spanOn(face, span);
  const local = (hole) => spanOn(face, hole).map((s) => s - start);
  return part(face, span, { kind: "cutWall", y, out: pair(-depth, 0), color: wallOf(face), rows: rows.map((row) => ({ y: row.y, holes: row.holes.map(local) })) });
}
