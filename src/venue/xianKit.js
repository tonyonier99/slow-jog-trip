import { hash } from "../city/planMath.js";
import { beam, box, disc, grid } from "../city/landmarkParts.js";
import { FINE, cheek, lid, niche, pane, rod, solid, wide, windowIn } from "./cornerKit.js";
import { northSignGrid } from "./northSigns.js";
import { PARTS_ON, partedCooler } from "./partedKit.js";
import { ROW_AWNING_STRIPE, ROW_BAY as B, ROW_SHOP } from "./xianRowConfig.js";

export const range = (count) => Array.from({ length: Math.max(0, count) }, (_, index) => index);
export const lerp = (a, b, share) => a + (b - a) * share;
const TUBE_CROP = Object.freeze([0.3, 0.63, 0.34, 0.7]);
export function tubeLight([a, b], [low, high], [back, front]) {
  const options = { crop: TUBE_CROP };
  return [northSignGrid("stripe", [[[a, low, back], [b, low, back]], [[a, low, front], [b, low, front]]], [0, -1, 0], options), northSignGrid("stripe", [[[a, low, front], [b, low, front]], [[a, high, front], [b, high, front]]], [0, 0, 1], options)];
}
export const thin = (look, s, y, t, size) => solid(look, [s - size / 2, s + size / 2], y, [t - size / 2, t + size / 2]);

const quad = (look, corners, uvs, facing) => grid(look, [[corners[0], corners[1]], [corners[3], corners[2]]], [[uvs[0], uvs[1]], [uvs[3], uvs[2]]], facing);

export function slope(look, [a, b], [y0, y1], [t0, t1], under = look) {
  const corners = [[a, y0, t0], [b, y0, t0], [b, y1, t1], [a, y1, t1]];
  const deep = Math.hypot(y1 - y0, t1 - t0);
  const uvs = [[a, 0], [b, 0], [b, deep], [a, deep]];
  const lower = corners.map(([s, y, t]) => [s, y - 0.03, t]);
  return [quad(look, corners, uvs, [0, 1, 0]), quad(under, lower, uvs, [0, -1, 0])];
}

const cheekOf = (look, s, [y0, y1], [t0, t1], side) => quad(look, [[s, y1, t0], [s, y1, t1], [s, y1, t1], [s, y0, t0]], [[t0, y1], [t1, y1], [t1, y1], [t0, y0]], [side, 0, 0]);

export function awning({ s, y, out, look, under, stripes, skirt }) {
  const [a, b] = s;
  const plain = [...slope(look, s, y, [0, out], under), solid("xianIronPale", s, [y[1] - 0.05, y[1]], [out - 0.04, out])];
  if (!stripes) return plain;
  const step = wide(s) / (stripes * 2);
  const marks = range(stripes).map((index) => [a + step * (index * 2 + 0.5), a + step * (index * 2 + 1.5)]);
  const drop = [y[1] - skirt, y[1]];
  return [
    ...plain, pane(look, s, drop, out + 0.004), cheekOf(ROW_AWNING_STRIPE, a, y, [0, out], -1), cheekOf(look, b, y, [0, out], 1),
    ...marks.flatMap((span) => [slope(ROW_AWNING_STRIPE, span, [y[0] + 0.012, y[1] + 0.012], [0, out])[0], pane(ROW_AWNING_STRIPE, span, drop, out + 0.012)]),
  ];
}

export function cooler([s, y], t = 0.1) {
  const [w, h, d] = B.cooler.size;
  const face = t + d;
  const body = solid("xianCool", [s, s + w], [y, y + h], [t, face]);
  if (!FINE) return [body];
  if (PARTS_ON) return [partedCooler([s, y, t], w)];
  const centre = [s + w * 0.38, y + h / 2, face];
  return [
    body, disc("xianFan", h * 0.4, 0.02, centre, 12), disc("xianCoolGrill", h * 0.13, 0.04, centre, 8),
    ...[0.25, 0.42, 0.59, 0.76].map((share) => pane("xianCoolGrill", [s + w * 0.79, s + w * 0.95], [y + h * share, y + h * share + 0.03], face + 0.005)),
    ...[0.12, w - 0.14].map((by) => beam("xianIronRust", [s + by, y - 0.36, 0.02], [s + by, y - 0.02, face - 0.04], [0.03, 0.03])),
    solid("xianPipe", [s + w * 0.96, s + w], [y - 0.7, y + h * 0.4], [0, 0.05]),
  ];
}

const goodsLook = (seed) => ROW_SHOP.goods[Math.floor(hash(seed, 71) * ROW_SHOP.goods.length)];

function shelfRow([a, b], level, t, seed) {
  const { item } = ROW_SHOP;
  const count = Math.floor((b - a) / item);
  return [
    solid("xianSteel", [a, b], [level - 0.03, level], [t, t + ROW_SHOP.shelf.deep]),
    ...range(count).map((index) => rod(goodsLook(seed + Math.floor(index / 3)), item * 0.42, 0.12 + hash(seed + Math.floor(index / 3), 72) * 0.16, [a + (index + 0.5) * item, level, t + 0.24], 5, item * (0.3 + hash(seed + Math.floor(index / 3), 73) * 0.12))),
  ];
}

export function glassFront({ s, y }) {
  const count = Math.max(2, Math.round(wide(s) / 1.15));
  const film = [y[0] + 0.05, y[0] + 0.42];
  const lamp = tubeLight([lerp(...s, 0.1), lerp(...s, 0.9)], [y[1] - 0.12, y[1] - 0.07], [-0.07, -0.03]);
  return [...windowIn({ s, y, sashes: count, transom: 0.74, deep: 0.14, frame: "xianAlu", glass: ["cornerGlass"] }, "xianPlaster"), pane("xianCardPale", s, film, -0.1), ...lamp];
}

export function shopFront({ s, y }, seed) {
  const { deep, counter, shelf } = ROW_SHOP;
  const inner = [s[0] + 0.15, s[1] - 0.15];
  const hole = niche(s, y, deep, { back: "xianDim", side: "xianDim", floor: "xianFloor", top: "xianSoffit" });
  const lamp = tubeLight([lerp(...s, 0.25), lerp(...s, 0.75)], [y[1] - 0.1, y[1] - 0.05], [-1.2, -1.1]);
  if (!FINE) return [...hole, ...lamp];
  const desk = [lerp(...s, seed % 2 ? 0.08 : 0.4), lerp(...s, seed % 2 ? 0.6 : 0.92)];
  return [
    ...hole, ...lamp, solid("xianAlu", s, [y[1], y[1] + 0.12], [-0.12, 0.05]),
    ...shelf.levels.flatMap((level, row) => shelfRow(inner, level, -deep + 0.05, seed * 131 + row * 17)),
    solid("xianSteel", desk, [y[0], counter.high], [-0.75, -0.75 + counter.deep]), solid("xianWhite", [desk[0] - 0.03, desk[1] + 0.03], [counter.high, counter.high + 0.05], [-0.8, -0.15]),
    ...shelfRow([desk[0] + 0.1, desk[1] - 0.1], counter.high + 0.08, -0.72, seed * 57).slice(1),
  ];
}

export function shutterFront({ s, y, look }) {
  const t = -ROW_SHOP.shutter;
  const frame = [
    pane(look, s, y, t), lid("xianSoffit", s, y[1], [t, 0], -1), cheek("xianPlaster", s[0], y, [t, 0], 1), cheek("xianPlaster", s[1], y, [t, 0], -1),
    solid("xianIron", s, [y[0], y[0] + 0.08], [t, t + 0.04]), solid("xianAlu", s, [y[1] - 0.02, y[1] + 0.32], [-0.05, 0.16]),
  ];
  if (!FINE) return frame;
  return [...frame, ...s.map((at) => solid("xianAlu", [at - 0.04, at + 0.04], y, [t, 0.03])), solid("xianDark", [lerp(...s, 0.5) - 0.12, lerp(...s, 0.5) + 0.12], [y[0] + 0.02, y[0] + 0.07], [t + 0.04, t + 0.08])];
}

export function doorFront({ s, y }) {
  return [pane("xianBrown", s, y, -0.12), lid("xianSoffit", s, y[1], [-0.12, 0], -1), cheek("xianPlaster", s[0], y, [-0.12, 0], 1), cheek("xianPlaster", s[1], y, [-0.12, 0], -1), solid("xianSteel", [s[0] + 0.1, s[0] + 0.16], [1, 1.12], [-0.12, -0.05])];
}

export function blade({ name, s, y, t }) {
  const [half, rim] = [0.09, 0.03];
  const face = (at, side) => northSignGrid(name, [y[0] + rim, y[1] - rim].map((level) => (side > 0 ? [t[1] - rim, t[0] + rim] : [t[0] + rim, t[1] - rim]).map((out) => [at, level, out])), [side, 0, 0]);
  return [box("xianIron", [half * 2, wide(y), wide(t)], [s, y[0], lerp(...t, 0.5)]), face(s - half - 0.006, -1), face(s + half + 0.006, 1), ...[0.12, 0.88].map((share) => beam("xianIron", [s, lerp(...y, share), 0], [s, lerp(...y, share), t[0]], [0.05, 0.05]))];
}

export function signBoard({ name, s, y, t }, sign) {
  const [back, face] = t;
  const body = solid("xianAlu", s, y, [back, face - 0.012]);
  if (!FINE) return [body, sign];
  const [edge, size] = [[face - 0.03, face + 0.025], 0.05];
  const rims = [[s, [y[0] - size, y[0]]], [s, [y[1], y[1] + size]], [[s[0] - size, s[0]], [y[0] - size, y[1] + size]], [[s[1], s[1] + size], [y[0] - size, y[1] + size]]];
  const arms = range(Math.max(2, Math.round(wide(s) / 1.6)) + 1).map((index, _, all) => lerp(s[0] + 0.1, s[1] - 0.1, index / (all.length - 1)));
  return [body, sign, ...rims.map(([across, up]) => solid("xianAlu", across, up, edge)), ...arms.flatMap((at) => [beam("xianIron", [at, y[1] - 0.15, 0], [at, y[1] - 0.15, back], [0.05, 0.05]), beam("xianIron", [at, y[0] + 0.05, 0], [at, y[0] + 0.05, back], [0.05, 0.05])])];
}

export const pipe = (s, y, t = 0.08, radius = 0.05) => rod("xianPipe", radius, y[1] - y[0], [s, y[0], t], 6);
