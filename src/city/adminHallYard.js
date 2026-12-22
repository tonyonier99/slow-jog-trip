// 規則見 docs/技術規範.md 第 9 節第 189 條「樓前」：花缽與大葉植栽（併進大樓網格，不多一次繪製）。
import { ADMIN_GROUNDS } from "./adminGroundsConfig.js";
import { ANNEX_COLORS } from "./adminHallConfig.js";
import { boxQuads, faceOf, pickFrom, postQuads, quad, range } from "./adminHallParts.js";
import { ANNEX_PLACE } from "./annexHallFaces.js";

const SIDES = 10;
const RIM = 0.88;
const LEAVES = Object.freeze([0x5c7d35, 0x4a6a2c, 0x6f9140, 0x3f5a26]);

const pot = ({ at, radius, height, leaf }) => [
  ...postQuads(ANNEX_PLACE, at, [0, height], radius, SIDES, ANNEX_COLORS.pot),
  ...postQuads(ANNEX_PLACE, at, [height, height + 0.28], radius * RIM, SIDES, leaf),
];

// 一片葉：由根部往外斜伸、末端下垂的兩段四邊形，朝上的法線。
function blade({ at: [x, z], radius, height }, index, count) {
  const turn = (index / count) * Math.PI * 2 + (index % 3) * 0.2;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const long = radius * (0.7 + 0.3 * ((index * 7) % 5) / 4);
  const wide = 0.05 + long * 0.08;
  const spot = (reach, y, side) => [x + c * reach - s * side, y, z + s * reach + c * side];
  const color = pickFrom(LEAVES, index, radius);
  const top = height * (0.65 + 0.35 * ((index * 3) % 4) / 3);
  const normal = [c * -0.3, 0.95, s * -0.3];
  return [
    { points: [spot(0.1, 0.05, -0.05), spot(0.1, 0.05, 0.05), spot(long * 0.6, top, wide), spot(long * 0.6, top, -wide)], normal, color },
    { points: [spot(long * 0.6, top, -wide), spot(long * 0.6, top, wide), spot(long, top * 0.6, 0.04), spot(long, top * 0.6, -0.04)], normal, color },
    { points: [spot(0.1, 0.05, -0.05), spot(0.1, 0.05, 0.05), spot(long * 0.6, top - 0.01, wide), spot(long * 0.6, top - 0.01, -wide)], normal: [c, 0.1, s], color },
  ];
}
const fern = (spec) => range(spec.blades).flatMap((index) => blade(spec, index, spec.blades));

// 藍框停車格、格間白斜紋、身障牌（牌面只畫藍底白框，不畫圖案）。
function stalls() {
  const { u: [u0, u1], marks, hatch, line, lift, blue, white, stripes, signs, post, plate } = ADMIN_GROUNDS.stalls;
  const paint = ([a, b], [c, d], color) => quad(ANNEX_PLACE, [[a, lift, c], [b, lift, c], [b, lift, d], [a, lift, d]], [0, 1, 0], color);
  const across = marks.map((v) => paint([u0, u1], [v - line / 2, v + line / 2], blue));
  const [h0, h1] = [marks[hatch], marks[hatch + 1]];
  const step = (u1 - u0) / stripes;
  const slants = range(stripes).map((index) => { const u = u0 + step * index; return quad(ANNEX_PLACE, [[u, lift, h0], [u + line * 1.5, lift, h0], [u + step * 0.7 + line * 1.5, lift, h1], [u + step * 0.7, lift, h1]], [0, 1, 0], white); });
  const west = { ...post, face: faceOf(ANNEX_PLACE, "west", [post.u, 0]) };
  const boards = signs.flatMap((v) => [
    ...boxQuads(ANNEX_PLACE, [post.u, post.u + post.size], [0, post.high], [v - post.size / 2, v + post.size / 2], ANNEX_COLORS.frame),
    west.face.pane([v - plate.wide / 2, v + plate.wide / 2], plate.y, 0.02, white),
    west.face.pane([v - plate.wide / 2 + 0.04, v + plate.wide / 2 - 0.04], [plate.y[0] + 0.25, plate.y[1] - 0.04], 0.03, plate.blue),
  ]);
  return [paint([u0 - line, u0], [marks[0], marks[marks.length - 1]], blue), paint([u1, u1 + line], [marks[0], marks[marks.length - 1]], blue), ...across, ...slants, ...boards];
}

export const yardQuads = () => [...stalls(), ...ADMIN_GROUNDS.pots.flatMap(pot), ...ADMIN_GROUNDS.ferns.flatMap(fern)];
