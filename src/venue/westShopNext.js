import { beam, box } from "../city/landmarkParts.js";
import { FINE, grille, lid, niche, onWall, sign, signBox, solid, wallWith, wide, windowIn } from "./cornerKit.js";
import { WEST_NEXT as N, WEST_SHOP_AFRAME } from "./westShopConfig.js";

// 見 docs/技術規範.md 第 9 節第 225 條「紅色鐵皮樓」。
const TIN = "cornerTin";
const fine = (make) => (FINE ? make() : []);
const part = ({ look, s, y, t }) => solid(look, s, y, t);

function bodyPieces() {
  const { x, y, z } = N.body;
  const middle = [(x[0] + x[1]) / 2, 0, (z[0] + z[1]) / 2];
  const shell = 0.3;
  return [
    box(TIN, [wide(x), wide(y), wide(z) - shell], [middle[0], y[0], middle[2] + shell]),
    box("cornerDim", [wide(x), y[0], wide(z) - N.dark.deep], [middle[0], 0, middle[2] + N.dark.deep / 2]),
  ];
}

function cagePieces() {
  const { out, y, levels, posts, thick, look } = N.cage;
  const uprights = posts.map((s) => solid(look, [s, s + thick], y, [out - thick, out]));
  const rails = levels.flatMap((level) => [solid(look, [posts[0], posts.at(-1) + thick], [level, level + thick], [out - thick, out]), ...posts.map((s) => solid(look, [s, s + thick], [level, level + thick], [0, out]))]);
  return [...uprights, ...rails];
}

function ladderPieces() {
  const { s, y, t, every, bar, look } = N.ladder;
  const rungs = Math.floor(wide(y) / every);
  return [...s.map((at) => solid(look, [at, at + bar], y, [t, t + bar])), ...Array.from({ length: rungs }, (_, index) => y[0] + index * every).map((level) => solid(look, s, [level, level + bar], [t, t + bar]))];
}

function stallPieces() {
  const { s, y, t, top, slot, low, base } = N.stall;
  const panel = { s, y };
  return [
    ...["menu"].map((name) => sign(name, panel.s, panel.y, t)),
    solid("cornerAlu", panel.s, panel.y, [t - 0.05, t - 0.012]),
    solid("cornerNight", slot.s, slot.y, [t, t + 0.004]),
    solid("cornerSteel", panel.s, [top.y, top.y + top.thick], top.t),
    solid("cornerDark", panel.s, base.y, base.t),
    sign("sky", panel.s, low.y, low.t, { crop: [0, 0.1, 1, 0.7] }),
    solid("cornerPale", panel.s, low.y, [0.1, low.t - 0.012]),
    solid("cornerAlu", panel.s, [y[1], y[1] + 0.05], [0, t + 0.04]),
  ];
}

function stallDetails() {
  const { hooks, steps, stall } = N;
  const count = Math.floor(wide(stall.s) / hooks.every);
  const looks = ["cornerRed", "cornerCream", "cornerOrange", "cornerGoods"];
  const legs = steps.s.flatMap((s) => steps.t.map((t, index) => beam(steps.look, [s, 0.07, t], [s, steps.y, steps.t[0] + 0.12 + index * 0.24], [0.035, 0.035])));
  return [
    solid("cornerIron", stall.s, [hooks.y[1] + 0.02, hooks.y[1] + 0.05], [hooks.t - 0.02, hooks.t + 0.02]),
    ...Array.from({ length: count }, (_, index) => stall.s[0] + (index + 0.2) * hooks.every).map((s, index) => solid(looks[index % looks.length], [s, s + 0.16], [hooks.y[0] + (index % 3) * 0.05, hooks.y[1]], [hooks.t - 0.01, hooks.t + 0.03])),
    ...legs,
    ...[0.35, 0.69].map((y) => solid(steps.look, steps.s, [y, y + 0.03], [steps.t[0] + 0.1, steps.t[1] - 0.12])),
  ];
}

export function aFramePieces() {
  const { from, to, y, lean, bar, look } = WEST_SHOP_AFRAME;
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const side = (s) => [beam(look, [s, 0.07, lean], [s, y[1] + 0.06, 0], [bar, bar]), beam(look, [s, 0.07, -lean], [s, y[1] + 0.06, 0], [bar, bar])];
  return onWall([sign("frame", [0.03, long - 0.03], y, lean - 0.02, { lean: -lean + 0.03 }), ...[0, long].flatMap(side), solid(look, [0, long], [y[1] + 0.04, y[1] + 0.09], [-0.02, 0.02])], from, to);
}

export function westNextPieces() {
  const { from, to } = N.frame;
  const { sign: board, dark, windows, patches, tall, body } = N;
  const face = [
    ...wallWith(TIN, [0, N.wide], body.y, windows),
    ...windows.flatMap((item) => windowIn(item, TIN)),
    ...niche(dark.s, dark.y, dark.deep, { back: "cornerNight" }),
    ...signBox("tea", board.s, board.y, board.t, { rim: "cornerCream", width: 0.04 }),
    lid("cornerSoffit", board.s, board.y[0] - 0.045, board.t, -1),
    part(tall),
    sign("frame", [tall.s[0] + 0.08, tall.s[1] - 0.08], [1.35, 1.95], tall.t[1] + 0.01),
    ...patches.map(part),
    ...stallPieces(),
    ...fine(() => [...cagePieces(), ...ladderPieces(), ...stallDetails(), ...grille({ s: windows[1].s, y: windows[1].y, out: 0.25 })]),
  ];
  return [...bodyPieces(), ...onWall(face, from, to), ...fine(aFramePieces)];
}
