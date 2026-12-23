import * as THREE from "three";
import { piece, post } from "../city/landmarkParts.js";
import { rod } from "./mosGateKit.js";
import { slab } from "./mosParts.js";
import { MOS_SHOP_KIT as K } from "./mosShopsConfig.js";
import { shopCell, toneCell } from "./mosShopArt.js";

// 規則見 docs/技術規範.md 第 9 節第 224 條「零件」。座標：x 沿牆、z 往街道，跟 mosNorthConfig.js 相同。
const ORDER = Object.freeze([0, 1, 2, 0, 2, 3]);
export const range = (count) => Array.from({ length: count }, (_, index) => index);
export const chance = (a, b = 0) => {
  const value = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453;
  return value - Math.floor(value);
};

const minus = (a, b) => a.map((value, axis) => value - b[axis]);
function normalOf([a, b, c]) {
  const [p, q] = [minus(b, a), minus(c, a)];
  const out = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const length = Math.hypot(...out) || 1;
  return out.map((value) => value / length);
}

// 四點順序：左下、右下、右上、左上（從看得到的那一面看）。
export const face = (points, cell, lit = 1) => ({ points, cell, lit });

export function artMesh(faces) {
  const geometry = new THREE.BufferGeometry();
  const set = (name, values, size) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size));
  set("position", faces.flatMap(({ points }) => points.flat()), 3);
  set("normal", faces.flatMap(({ points }) => { const normal = normalOf(points); return points.flatMap(() => normal); }), 3);
  set("uv", faces.flatMap(({ cell: { u0, u1, v0, v1 } }) => [u0, v0, u1, v0, u1, v1, u0, v1]), 2);
  set("shopLit", faces.flatMap(({ lit }) => [lit, lit, lit, lit]), 1);
  geometry.setIndex(faces.flatMap((_, index) => ORDER.map((corner) => index * 4 + corner)));
  return piece("mosShopArt", geometry);
}

export const frontFace = ([x0, x1], [y0, y1], z, cell, lit) => face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], cell, lit);
export const topFace = ([x0, x1], y, [z0, z1], cell, lit) => face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], cell, lit);
export const underFace = ([x0, x1], y, [z0, z1], cell, lit) => face([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], cell, lit);
export const southFace = (x, [y0, y1], [z0, z1], cell, lit) => face([[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]], cell, lit);
export const northFace = (x, [y0, y1], [z0, z1], cell, lit) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], cell, lit);

export function artBox([x0, x1], [y0, y1], [z0, z1], cell, side = cell, lit = 1) {
  return [frontFace([x0, x1], [y0, y1], z1, cell, lit), topFace([x0, x1], y1, [z0, z1], side, lit), northFace(x0, [y0, y1], [z0, z1], side, lit), southFace(x1, [y0, y1], [z0, z1], side, lit)];
}
export const toneBox = (x, y, z, key, lit = 1) => artBox(x, y, z, toneCell(key), toneCell(key), lit);

// 店內的盒子：後牆、兩側、天花、地板，開口朝街。
export function roomFaces({ x, y, z: [back, front], tones }) {
  const { wall, side = wall, ceiling, floor } = tones;
  return [
    frontFace(x, y, back, toneCell(wall)),
    southFace(x[0], y, [back, front], toneCell(side)),
    northFace(x[1], y, [back, front], toneCell(side)),
    underFace(x, y[1], [back, front], toneCell(ceiling)),
    topFace(x, y[0] + 0.004, [back, front], toneCell(floor)),
  ];
}

export function goodsRow({ x: [x0, x1], y, rise, z: [z0, z1], seed }) {
  const { wide, gap, tall, looks, skip } = K.goods;
  const place = (left, index, found) => {
    const width = wide[0] + (wide[1] - wide[0]) * chance(Math.floor(index / 3), seed);
    if (left + width > x1) return found;
    const next = left + width + gap;
    if (chance(index, seed + 9) < skip) return place(next, index + 1, found);
    const top = y + rise * (tall[0] + (tall[1] - tall[0]) * chance(Math.floor(index / 3), seed + 4));
    const cell = shopCell("goods", Math.floor(chance(Math.floor(index / 3), seed + 2) * looks));
    return place(next, index + 1, [...found, ...artBox([left, left + width], [y, top], [z0, z1], cell, toneCell(chance(index, seed) > 0.5 ? "pack" : "packDark"))]);
  };
  return place(x0 + gap, 0, []);
}

export function shelves({ x, y: [low, high], z: [z0, z1], levels, seed, board = "shelf" }) {
  const rise = (high - low) / levels;
  return range(levels).flatMap((level) => [
    ...toneBox(x, [low + rise * level - K.shelf.thick, low + rise * level], [z0, z1], board),
    ...goodsRow({ x, y: low + rise * level, rise: rise - K.shelf.thick, z: [z0 + 0.03, z1 - 0.03], seed: seed + level * 13 }),
  ]);
}

export const lampStrips = ({ x: [x0, x1], y, z, count, long }) => range(count).map((index) => {
  const middle = x0 + ((x1 - x0) * (index + 0.5)) / count;
  return underFace([middle - long / 2, middle + long / 2], y - 0.02, z, toneCell("lamp"));
});

export function boardSign({ x, y, z, thick, cell, trim, lamps = 0 }) {
  const rim = K.sign.rim;
  const every = (x[1] - x[0]) / Math.max(1, lamps);
  const arms = range(lamps).flatMap((index) => {
    const at = x[0] + every * (index + 0.5);
    return [rod(K.sign.arm, [at, y[1], z + thick], [at, y[1] + 0.1, z + thick + K.sign.reach], 0.012, 4), slab(K.sign.arm, [at - 0.09, at + 0.09], [y[1] + 0.06, y[1] + 0.13], [z + thick + K.sign.reach - 0.05, z + thick + K.sign.reach + 0.05])];
  });
  return [slab(trim, x, y, [z, z + thick]), artMesh([frontFace([x[0] + rim, x[1] - rim], [y[0] + rim, y[1] - rim], z + thick + 0.004, cell)]), ...arms];
}

export function spotlights({ x: [x0, x1], y, z, count }) {
  const { radius, long, look } = K.spot;
  return range(count).map((index) => x0 + ((x1 - x0) * (index + 0.5)) / count).flatMap((at) => [rod(look, [at, y, z], [at, y - 0.07, z + 0.05], 0.014, 4), rod(look, [at, y - 0.05, z + 0.03], [at + 0.03, y - 0.05 - long, z + 0.1], radius, 7)]);
}

function machineParts([x, y], z) {
  const { size: [w, h, d], frame, split, chute, dial, tray, looks } = K.machine;
  const front = z + d / 2;
  const cut = y + h * split;
  const bar = (span, level) => slab(looks.body, span, level, [front - 0.02, front + 0.018]);
  const [cx, cy] = [x + w * chute.at[0], y + h * chute.at[1]];
  return [
    slab(looks.body, [x, x + w], [y, y + h], [z - d / 2, front - 0.02]),
    bar([x, x + w], [y + h - frame, y + h]), bar([x, x + w], [cut - frame, cut]),
    bar([x, x + frame], [cut, y + h - frame]), bar([x + w - frame, x + w], [cut, y + h - frame]),
    slab(looks.panel, [x + w * 0.52, x + w - frame], [y + h * 0.07, cut - frame * 1.6], [front - 0.02, front + 0.008]),
    slab(looks.body, [cx - chute.size[0] / 2, cx + chute.size[0] / 2], [cy - chute.size[1] / 2, cy + chute.size[1] / 2], [front - 0.02, front + chute.out]),
    slab(looks.hole, [cx - chute.size[0] * 0.34, cx + chute.size[0] * 0.34], [cy - chute.size[1] * 0.3, cy + chute.size[1] * 0.24], [front, front + chute.out + 0.003]),
    slab(looks.flap, [cx - chute.size[0] * 0.3, cx + chute.size[0] * 0.3], [cy - chute.size[1] * 0.3, cy - chute.size[1] * 0.02], [front, front + chute.out + tray]),
    rod(looks.dial, [x + w * dial.at[0], y + h * dial.at[1], front], [x + w * dial.at[0], y + h * dial.at[1], front + dial.out], dial.radius, 10),
    slab(looks.knob, [x + w * dial.at[0] - 0.009, x + w * dial.at[0] + 0.009], [y + h * dial.at[1] - dial.radius * 0.8, y + h * dial.at[1] + dial.radius * 0.8], [front, front + dial.out + 0.014]),
  ];
}

export function capsuleWall({ x: [x0], z, floor, cols, rows, seed }) {
  const { size: [w, h, d], frame, split, gap, plinth, cards, looks } = K.machine;
  const spots = range(cols * rows).map((index) => [x0 + (index % cols) * (w + gap), floor + plinth + Math.floor(index / cols) * (h + gap)]);
  const windows = spots.map(([x, y], index) => frontFace([x + frame, x + w - frame], [y + h * split, y + h - frame], z + d / 2 - 0.012, shopCell("toy", (index * 3 + seed) % cards)));
  const span = [x0 - 0.02, x0 + cols * (w + gap) + 0.02];
  return [
    slab(looks.plinth, span, [floor, floor + plinth], [z - d / 2, z + d / 2 + K.machine.apron]),
    ...spots.flatMap((spot) => machineParts(spot, z)),
    slab(looks.lid, span, [spots.at(-1)[1] + h, spots.at(-1)[1] + h + 0.03], [z - d / 2 - 0.02, z + d / 2 + 0.02]),
    artMesh(windows),
  ];
}

export function aFrame({ at: [x, z], yaw, y, cells }) {
  const { width, height, spread, thick, look } = K.aFrame;
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  const place = (across, level, out) => [x + across * c + out * s, y + level, z - across * s + out * c];
  const half = width / 2;
  const leaf = (sign, inset, lift, foot = 0) => {
    const corner = (across, level) => place(across * sign, level, sign * (spread * (1 - level / height) + lift));
    return [corner(-half + inset, foot + inset), corner(half - inset, foot + inset), corner(half - inset, height - inset), corner(-half + inset, height - inset)];
  };
  const backs = [1, -1].flatMap((sign) => { const points = leaf(sign, 0, 0); return [face(points, toneCell(look)), face([points[1], points[0], points[3], points[2]], toneCell(look))]; });
  const prints = [1, -1].map((sign, index) => face(leaf(sign, 0.035, 0.006), cells[index]));
  const legs = [-half, half].map((across) => rod("mosSteel", place(across, 0.35, spread * 0.72), place(across, 0.35, -spread * 0.72), 0.01, 4));
  const feet = [1, -1].map((sign) => rod(K.aFrame.rail, place(-half, thick, sign * spread), place(half, thick, sign * spread), thick, 4));
  return [artMesh([...backs, ...prints]), ...legs, ...feet];
}

export function floorFan([x, z], y) {
  const { base, lift, cage, wires, look, tub } = K.fan;
  const hub = [x, y + lift, z];
  const spin = (radius, share) => [x + Math.cos(share * Math.PI * 2) * radius * K.fan.turn[0] , y + lift + Math.sin(share * Math.PI * 2) * radius, z + Math.cos(share * Math.PI * 2) * radius * K.fan.turn[1]];
  const ring = (radius, out) => range(16).map((index) => [spin(radius, index / 16), spin(radius, (index + 1) / 16)].map(([px, py, pz]) => [px - out * K.fan.turn[1], py, pz + out * K.fan.turn[0]])).map(([a, b]) => rod(look, a, b, 0.012, 4));
  const spokes = range(wires).map((index) => rod(look, hub, spin(cage, index / wires), 0.006, 3));
  const blades = range(K.fan.blades).map((index) => rod("mosPaveLight", hub, spin(cage * 0.8, index / K.fan.blades + 0.06), K.fan.blade, 4));
  return [post(tub, base[0], base[1], [x, y, z], 18, base[0] * 0.94), rod(look, [x, y + base[1], z], hub, 0.03, 8), ...ring(cage, 0.07), ...ring(cage, -0.07), ...spokes, ...blades];
}

export function totemPieces({ x, y, z, cells, side, lines }) {
  const mid = (z[0] + z[1]) / 2;
  return [artMesh([
    face([[x[0], y[0], z[0]], [x[0], y[0], z[1]], [x[0], y[1], z[1]], [x[0], y[1], z[0]]], cells[0]),
    face([[x[1], y[0], z[1]], [x[1], y[0], z[0]], [x[1], y[1], z[0]], [x[1], y[1], z[1]]], cells[1]),
    ...[[z[1], 1], [z[0], -1]].map(([at, sign]) => face((sign > 0 ? [x[0], x[1], x[1], x[0]] : [x[1], x[0], x[0], x[1]]).map((px, index) => [px, y[index < 2 ? 0 : 1], at]), toneCell(side))),
    topFace(x, y[1], z, toneCell(side)),
  ]), ...(lines ? [slab("mosSteel", [x[0] + 0.03, x[1] - 0.03], [y[0] - 0.4, y[0]], [mid - 0.05, mid + 0.05])] : [])];
}
