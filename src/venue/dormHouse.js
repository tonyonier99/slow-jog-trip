import * as THREE from "three";
import { beam, box, disc, metricGrid, piece } from "../city/landmarkParts.js";
import { hash, pointsAlong } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { DORM_HOUSE as HOUSE, DORM_RAIL, DORM_WALL_STAIN as STAIN } from "./dormHouseConfig.js";
import { BLOCK_STAIN } from "./hlhsTouchConfig.js";
import { paintKey } from "./venueMaterials.js";

const LOW = QUALITY.id === "low";
const ORIGIN_A = 205;
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const solid = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const block = ({ x, y, z, material }) => solid(material, x, y, z);

function paneRow([a0, a1, count], y, plane) {
  const { rim, glass, frame } = HOUSE.window;
  const x = [ORIGIN_A - a1, ORIGIN_A - a0];
  const wide = size(x) / count;
  const panes = Array.from({ length: count }, (_, index) => solid(glass[(index * 2 + count) % glass.length], [x[0] + wide * index + rim / 2, x[0] + wide * (index + 1) - rim / 2], [y[0] + rim, y[1] - rim], [plane - 0.045, plane]));
  return [solid(frame, [x[0] - rim, x[1] + rim], [y[0] - rim, y[1] + rim], [plane - 0.03, plane]), ...panes];
}

function windowPieces() {
  const { windows, lower, window: look2, bay, endWindow, face } = HOUSE;
  const end = HOUSE.volumes[0].x[0];
  const { rim, frame } = look2;
  return [
    ...windows.flatMap((row) => paneRow(row, look2.upper, face)),
    ...lower.flatMap((row) => paneRow(row, look2.low, face)),
    solid(frame, [bay.u[0] - rim, bay.u[1] + rim], [bay.y[0] - rim, bay.y[1] + rim], [bay.plane - 0.03, bay.plane]),
    solid(bay.glass, bay.u, bay.y, [bay.plane - 0.05, bay.plane]),
    solid(endWindow.glass, [end - 0.04, end], endWindow.y, endWindow.z),
  ];
}

function cooler(a, y) {
  const { size: [w, h, d], body, grill, fan, bracket, stain } = HOUSE.coolers;
  const x = ORIGIN_A - a;
  const front = HOUSE.face - 0.12 - d;
  return [
    box(body, [w, h, d], [x, y, front + d / 2]),
    disc(grill, fan, 0.02, [x + w * 0.14, y + h / 2, front - 0.01], 16),
    disc(body, fan * 0.3, 0.02, [x + w * 0.14, y + h / 2, front - 0.02], 10),
    ...[-1, 1].map((side) => box("mqSteel", [bracket, bracket, d + 0.12], [x + side * w * 0.36, y - bracket, front + (d + 0.12) / 2])),
    box(stain.color, [stain.width, stain.drop, 0.012], [x - w * 0.3, y - stain.drop - 0.06, HOUSE.face - 0.006]),
  ];
}

const between = ([from, to], share) => from + (to - from) * share;

function peelPiece({ size: reach, sides, color, y }, x, seed) {
  const wide = between(reach, hash(seed, 3));
  const corners = Array.from({ length: sides }, (_, index) => {
    const turn = (2 * Math.PI * index) / sides;
    const far = wide * (0.55 + 0.45 * hash(seed * 17 + index, 5));
    return new THREE.Vector2(Math.cos(turn) * far, Math.sin(turn) * far * 0.7);
  });
  return piece(color, new THREE.ShapeGeometry(new THREE.Shape(corners)).rotateY(Math.PI).translate(x, between(y, hash(seed, 7)), HOUSE.face - 0.004));
}

function weatherPieces() {
  const { x, every, width, rows, color, peel } = HOUSE.weather;
  const count = Math.floor(size(x) / every);
  const streaks = rows.flatMap(([top, short, long], row) => Array.from({ length: count }, (_, index) => {
    const seed = row * 131 + index;
    const drop = between([short, long], hash(seed, 11) ** 2);
    return box(color, [between(width, hash(seed, 13)), drop, 0.006], [x[0] + every * (index + hash(seed, 17)), top - drop, HOUSE.face - 0.003]);
  }));
  const peels = Array.from({ length: Math.floor(size(x) / peel.every) * 2 }, (_, index) => peelPiece(peel, x[0] + (peel.every / 2) * (index + hash(index, 19)), index + 1));
  return [...streaks, ...peels];
}

const coolerPieces = () => ["upper", "low"].flatMap((row, index) => HOUSE.coolers[row].flatMap((a) => cooler(a, HOUSE.coolers.lifts[index])));

function postPieces() {
  const { spots, out, size: wide, top, color, brace } = HOUSE.posts;
  const z = HOUSE.face - out - 0.55;
  return spots.flatMap((a) => [
    box(color, [wide, top, wide], [ORIGIN_A - a, 0, z]),
    beam(color, [ORIGIN_A - a, brace.from, z], [ORIGIN_A - a, top, z + brace.reach], [brace.thick, brace.thick]),
    beam(color, [ORIGIN_A - a, brace.from, z], [ORIGIN_A - a + brace.reach, top - 0.1, z], [brace.thick, brace.thick]),
  ]);
}

function shedPieces() {
  const { x, front, ridge, back, low, high, thick, soffit, top, trim, edge, purlins, purlin } = HOUSE.shed;
  const row = (y, z) => [[x[0], y, z], [x[1], y, z]];
  const plane = (material, lift, facing) => [[front, ridge], [back, ridge]].map(([from, to]) => metricGrid(material, [row(low + lift, from), row(high + lift, to)], facing));
  const ends = x.flatMap((at) => [front, back].map((z) => beam(trim, [at, low + thick / 2, z], [at, high + thick / 2, ridge], [0.1, 0.2])));
  return [
    ...plane(top, thick, [0, 1, 0]), ...plane(soffit, 0, [0, -1, 0]), ...ends,
    beam(edge, [x[0], low, front], [x[1], low, front], [0.08, 0.16]),
    ...purlins.map((z) => beam(edge, [x[0], low + ((high - low) * (z - front)) / (ridge - front) - purlin, z], [x[1], low + ((high - low) * (z - front)) / (ridge - front) - purlin, z], [purlin, purlin])),
  ];
}

function parapetPieces() {
  const { rail, every, bar, color, back } = HOUSE.parapet;
  const x = HOUSE.volumes[0].x;
  const count = Math.round(size(x) / every);
  const bars = Array.from({ length: count + 1 }, (_, index) => box(color, [bar, size(rail), bar], [x[0] + (size(x) * index) / count, rail[0], 0.2]));
  return [...bars, ...rail.map((y) => solid(color, x, [y - bar, y], [0.17, 0.23])), solid(color, x, [rail[0], HOUSE.shed.low], [back, back + 0.1])];
}

function stairPieces() {
  const { x, from, to, count, color, rail, pipe } = HOUSE.stair;
  const metal = color;
  const at = (share) => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
  const treads = Array.from({ length: count }, (_, index) => box(metal, [size(x), 0.04, 0.26], [mid(x), at((index + 0.5) / count)[1], at((index + 0.5) / count)[0]]));
  const sides = x.flatMap((side) => [0, rail * 0.5, rail].map((lift, index) => beam(metal, [side, from[1] + lift, from[0]], [side, to[1] + lift, to[0]], index === 0 ? [0.05, 0.22] : [pipe, pipe])));
  const posts = x.flatMap((side) => [0, 0.25, 0.5, 0.75, 1].map((share) => box(metal, [pipe, rail, pipe], [side, at(share)[1], at(share)[0]])));
  return [...treads, ...sides, ...posts, box(metal, [size(x) + 0.3, 0.06, 1.2], [mid(x) + 0.15, from[1], from[0] - 0.6])];
}

const drainPiece = () => box(HOUSE.pipe.color, [HOUSE.pipe.size, HOUSE.pipe.high, HOUSE.pipe.size], [HOUSE.pipe.x, 0, HOUSE.pipe.z]);

export function dormHousePieces() {
  const shell = [...HOUSE.volumes.map(block), ...HOUSE.eaves.map(block), ...HOUSE.copings.map(block), ...shedPieces(), ...windowPieces()];
  return LOW ? shell : [...shell, ...weatherPieces(), ...coolerPieces(), ...postPieces(), ...parapetPieces(), ...stairPieces(), drainPiece()];
}

export function wallStainPieces([a, b], look = STAIN) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const { every, front, thick, tones, cap, streak } = look;
  const strip = (color, from, wide, high, out) => {
    const point = (s) => [a[0] + ux * s - uz * (front + out), cap.y - high / 2, a[1] + uz * s + ux * (front + out)];
    return beam(paintKey(color), point(from), point(from + wide), [thick, high]);
  };
  return Array.from({ length: Math.floor(length / every) - 1 }, (_, index) => {
    const dice = (salt) => hash(index, salt);
    const mark = strip(tones[Math.floor(dice(23) * tones.length)], every * (index + dice(29) * 0.6), between(streak.width, dice(31) ** 2), between(streak.drop, dice(37) ** 2), 0.004);
    return [strip(tones[1], every * index, every, between(cap.high, dice(41)), 0), ...(dice(43) < streak.share ? [mark] : [])];
  }).flat();
}

export function dormRailPieces() {
  if (LOW) return [];
  const { line: [a, b], every, post, lifts, pipe, foot, high, color } = DORM_RAIL;
  return [
    ...pointsAlong([a, b], every).map(([x, z]) => box(paintKey(color), [post, high, post], [x, foot, z])),
    ...wallStainPieces([a, b]),
    ...wallStainPieces(BLOCK_STAIN.line, BLOCK_STAIN.look),
    ...lifts.map((lift) => beam(paintKey(color), [a[0], lift, a[1]], [b[0], lift, b[1]], [pipe, pipe])),
  ];
}
