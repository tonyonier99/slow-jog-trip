import { QUALITY } from "../quality.js";
import { beam, box, disc, grid, posed, post } from "../city/landmarkParts.js";
import { signGrid } from "./cornerSigns.js";
import { PARTS_ON, hasPartedFrame, partedCooler, partedGrille, partedWindow } from "./partedKit.js";

export const FINE = QUALITY.id !== "low";
const OUT = Object.freeze([0, 0, 1]);
const mid = ([low, high]) => (low + high) / 2;
export const wide = ([low, high]) => high - low;

export const lengthOf = ([ax, az], [bx, bz]) => Math.hypot(bx - ax, bz - az);

export function onWall(pieces, from, to) {
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  return pieces.map((item) => posed(item, { yaw, at: [from[0], 0, from[1]] }));
}

export const solid = (look, s, y, t) => box(look, [wide(s), wide(y), wide(t)], [mid(s), y[0], mid(t)]);

function flat(look, corners, uvs, facing) {
  return grid(look, [[corners[0], corners[1]], [corners[3], corners[2]]], [[uvs[0], uvs[1]], [uvs[3], uvs[2]]], facing);
}

export function pane(look, [a, b], [low, high], t = 0) {
  return flat(look, [[a, low, t], [b, low, t], [b, high, t], [a, high, t]], [[a, low], [b, low], [b, high], [a, high]], OUT);
}

export function lid(look, [a, b], y, [t0, t1], up) {
  return flat(look, [[a, y, t0], [b, y, t0], [b, y, t1], [a, y, t1]], [[a, t0], [b, t0], [b, t1], [a, t1]], [0, up, 0]);
}

export function cheek(look, s, [low, high], [t0, t1], side) {
  return flat(look, [[s, low, t0], [s, low, t1], [s, high, t1], [s, high, t0]], [[t0, low], [t1, low], [t1, high], [t0, high]], [side, 0, 0]);
}

export function sign(name, [a, b], [low, high], t, { crop, lean = 0 } = {}) {
  return signGrid(name, [[[a, low, t], [b, low, t]], [[a, high, t + lean], [b, high, t + lean]]], OUT, crop);
}

export function signBox(name, s, y, [back, front], { rim = "cornerAlu", width = 0.05, crop } = {}) {
  const face = sign(name, s, y, front, { crop });
  const body = solid(rim, s, y, [back, front - 0.012]);
  if (!FINE) return [body, face];
  const edge = [front - 0.03, front + 0.025];
  const [a, b] = s;
  const [low, high] = y;
  return [body, face, solid(rim, s, [low - width, low], edge), solid(rim, s, [high, high + width], edge), solid(rim, [a - width, a], [low - width, high + width], edge), solid(rim, [b, b + width], [low - width, high + width], edge)];
}

function gapsOf([a, b], holes) {
  const sorted = [...holes].sort((m, n) => m[0] - n[0]);
  const from = [a, ...sorted.map(([, end]) => end)];
  const to = [...sorted.map(([start]) => start), b];
  return from.map((start, index) => [start, to[index]]).filter(([start, end]) => end - start > 0.01);
}

export function wallWith(look, s, y, holes) {
  const cuts = [...new Set([...y, ...holes.flatMap((hole) => hole.y)])].filter((level) => level >= y[0] && level <= y[1]).sort((m, n) => m - n);
  return cuts.slice(1).flatMap((high, index) => {
    const low = cuts[index];
    const open = holes.filter((hole) => hole.y[0] < high - 0.001 && hole.y[1] > low + 0.001).map((hole) => hole.s);
    return gapsOf(s, open).map((part) => pane(look, part, [low, high]));
  });
}

const reveal = (look, s, y, reach) => [lid(look, s, y[0], reach, 1), lid(look, s, y[1], reach, -1), cheek(look, s[0], y, reach, 1), cheek(look, s[1], y, reach, -1)];

function sashOf([a, b], [low, high], { sashes, transom, bar, look, flat: plain = false }, t) {
  const strip = plain ? (key, s, y, reach) => pane(key, s, y, reach[1]) : solid;
  const step = (b - a) / sashes;
  const uprights = Array.from({ length: sashes + 1 }, (_, index) => Math.min(b - bar, Math.max(a, a + step * index - bar / 2)));
  const levels = [low, high - bar, ...(transom ? [low + (high - low) * transom] : [])];
  return [
    ...uprights.map((from, index) => strip(look, [from, from + bar], [low, high], [t, t + (index % 2 ? 0.05 : 0.07)])),
    ...levels.map((level) => strip(look, [a, b], [level, level + bar], [t, t + 0.06])),
  ];
}

export function windowIn({ s, y, sashes = 4, transom = 0, glass = ["cornerGlass"], frame = "cornerAlu", deep = 0.16, bar = 0.05, flat = false, bare = false }, wall) {
  const step = wide(s) / sashes;
  const panes = Array.from({ length: sashes }, (_, index) => pane(glass[index % glass.length], [s[0] + step * index, s[0] + step * (index + 1)], y, FINE ? -deep : 0.02));
  if (!FINE) return panes;
  if (bare) return [...panes, ...reveal(wall, s, y, [-deep, 0])];
  if (hasPartedFrame(frame)) return [pane(glass[0], s, y, -deep), ...reveal(wall, s, y, [-deep, 0]), partedWindow(s, y, transom)];
  return [...panes, ...reveal(wall, s, y, [-deep, 0]), ...sashOf(s, y, { sashes, transom, bar, look: frame, flat }, -deep), solid(frame, [s[0] - 0.04, s[1] + 0.04], [y[0] - 0.05, y[0]], [0, 0.07])];
}

export function grille({ s, y, every = 0.13, out = 0.32, look = "cornerIron", flat = false }) {
  if (!FINE) return [];
  if (PARTS_ON) return [partedGrille(s, y, out, look)];
  const strip = flat ? (key, at, level, reach) => pane(key, at, level, reach[1]) : solid;
  const count = Math.round(wide(s) / every);
  const rod = 0.014;
  const posts = Array.from({ length: count + 1 }, (_, index) => s[0] + (wide(s) * index) / count).map((at) => strip(look, [at - rod / 2, at + rod / 2], y, [out - rod, out]));
  const rails = [y[0], mid(y), y[1]].flatMap((level) => [strip(look, [s[0], s[1]], [level - 0.012, level + 0.012], [out - 0.02, out + 0.004]), ...s.map((at) => solid(look, [at - 0.012, at + 0.012], [level - 0.012, level + 0.012], [0, out]))]);
  return [...posts, ...rails];
}

function plainFan([s, y, t], [w, h, d]) {
  const centre = [s + w * 0.38, y + h / 2, t + d + 0.006];
  const rings = [["cornerDark", 1], ["cornerGrey", 0.86]].map(([look, share], index) => disc(look, h * 0.4 * share, 0.01, [centre[0], centre[1], centre[2] + index * 0.006], 8));
  return [...rings, pane("cornerGrey", [s + w * 0.8, s + w * 0.95], [y + h * 0.24, y + h * 0.76], t + d + 0.004), solid("cornerIron", [s + 0.05, s + w - 0.05], [y - 0.05, y], [0, t + d])];
}

export function cooler([s, y, t], { size = [0.84, 0.58, 0.34], grey = "cornerPale", plain = false } = {}) {
  const [w, h, d] = size;
  const body = solid(grey, [s, s + w], [y, y + h], [t, t + d]);
  if (!FINE) return [body];
  if (PARTS_ON) return [partedCooler([s, y, t], w)];
  if (plain) return [body, ...plainFan([s, y, t], size)];
  const centre = [s + w * 0.38, y + h / 2, t + d + 0.006];
  const radius = h * 0.4;
  const rings = [["cornerDark", 1], ["cornerGrey", 0.93], ["cornerSteel", 0.66], ["cornerGrey", 0.6]].map(([look, share], index) => disc(look, radius * share, 0.02, [centre[0], centre[1], centre[2] + index * 0.003], 16));
  const slats = [0.24, 0.4, 0.56, 0.72].map((share) => solid("cornerGrey", [s + w * 0.8, s + w * 0.95], [y + h * share, y + h * share + 0.02], [t + d, t + d + 0.01]));
  const legs = [s + 0.08, s + w - 0.12].flatMap((at) => [solid("cornerIron", [at, at + 0.04], [y - 0.05, y], [0, t + d]), beam("cornerIron", [at + 0.02, y - 0.4, 0.02], [at + 0.02, y - 0.04, t + d - 0.04], [0.03, 0.03])]);
  return [body, ...rings, disc("cornerDark", radius * 0.2, 0.05, centre, 10), ...slats, ...legs, beam("cornerPale", [s + w * 0.9, y + h * 0.3, 0.1], [s + w * 0.94, y + h + 0.5, 0.05], [0.05, 0.05])];
}

export function niche(s, y, deep, { back = "cornerDim", side = "cornerDim", floor = "cornerFloor", top = "cornerSoffit" } = {}) {
  const reach = [-deep, 0];
  return [pane(back, s, y, -deep), lid(floor, s, y[0], reach, 1), lid(top, s, y[1], reach, -1), cheek(side, s[0], y, reach, 1), cheek(side, s[1], y, reach, -1)];
}

export const tube = (look, points, thick) => points.slice(1).map((to, index) => beam(look, points[index], to, [thick, thick]));
export const rod = (look, radius, high, at, sides = 8, top = radius) => post(look, radius, high, at, sides, top);
