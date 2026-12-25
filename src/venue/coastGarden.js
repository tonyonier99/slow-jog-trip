import * as THREE from "three";
import { beam, box, metricGrid, piece, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { metricPlane } from "./chainLink.js";
import { BANK, DECKWAY, GATES, PASSAGE, PLAQUE, SILVER_FENCE, WAVE } from "./coastGardenConfig.js";
import { colonnadePieces } from "./coastColonnade.js";
import { shadedBy, weatherAt } from "./coastWeather.js";

const LOW = QUALITY.id === "low";
const RIM = LOW ? 10 : 24;
const TURN = Math.PI * 2;
const mid = ([a, b]) => (a + b) / 2;
const mix = (a, b, share) => a + (b - a) * share;
const smooth = (share) => share * share * (3 - 2 * share);
const pairs = (items) => items.slice(1).map((next, index) => [items[index], next]);
const block = (material, [s0, s1], [y0, y1], [o0, o1]) => box(material, [s1 - s0, y1 - y0, o1 - o0], [(s0 + s1) / 2, y0, -(o0 + o1) / 2]);
const along = (from, to, step) => {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => mix(from, to, index / count));
};

function curveAt(points, value) {
  const last = points.length - 2;
  const found = points.slice(1).findIndex(([end]) => value <= end);
  const index = found < 0 ? last : found;
  const [[a, ya], [b, yb]] = [points[index], points[index + 1]];
  return mix(ya, yb, smooth(Math.min(1, Math.max(0, (value - a) / (b - a)))));
}

const MODULES = pairs(WAVE.joints).map(([from, to], index) => ({ from, to, kind: index % 2 === 0 ? "long" : "short" }));
const crestAt = (s) => mix(WAVE.crest[0], WAVE.crest[1], (s - WAVE.joints[0]) / (WAVE.joints.at(-1) - WAVE.joints[0]));
const topOf = ({ from, to, kind }) => (kind === "first" ? (s) => curveAt(WAVE.first, s) : (s) => crestAt(s) - WAVE.dip * curveAt(WAVE[kind], (s - from) / (to - from)));

function wavePieces(part) {
  const { front, thick, material, step, lowStep, seam } = WAVE;
  const top = topOf(part);
  const marks = kindMarks(part, LOW ? lowStep : step);
  const row = (o, share) => marks.map((s) => [s, top(s) * share, -o]);
  const face = metricGrid(material, (LOW ? [0, 1] : [0, 0.35, 0.7, 1]).map((share) => row(front, share)), [0, 0, 1]);
  return [
    LOW ? face : shadedBy(face, (s, y) => weatherAt(s, y, { top: top(s) })),
    metricGrid(material, [row(front, 1), row(front + thick, 1)], [0, 1, 0]),
    metricGrid(material, [row(front + thick, 0.5), row(front + thick, 1)], [0, 0, -1]),
    block("gardenSeam", [part.to - seam / 2, part.to + seam / 2], [0, top(part.to) - 0.01], [front - 0.006, front + thick]),
  ];
}

const kindMarks = ({ from, to, kind }, step) => (kind === "first" ? [...along(from, from + 0.6, 0.06), ...along(from + 0.6, to, step).slice(1)] : along(from, to, step));

const flat = (material, points) => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(points.flatMap(([x, y]) => [x, y]), 2));
  geometry.setIndex(points.map((_, index) => index));
  geometry.computeVertexNormals();
  return piece(material, geometry);
};

function flowerPiece(material, [x, y], scale, turn) {
  const { petals, petal, proud } = PLAQUE;
  const at = (angle, reach, side) => [x + Math.cos(angle) * reach - Math.sin(angle) * side, y + Math.sin(angle) * reach + Math.cos(angle) * side, proud];
  const leaves = Array.from({ length: petals }, (_, index) => turn + (index / petals) * TURN).flatMap((angle) => {
    const [root, tip, left, right] = [at(angle, petal.inner, 0), at(angle, petal.long * scale, 0), at(angle, petal.long * scale * 0.5, petal.wide), at(angle, petal.long * scale * 0.5, -petal.wide)];
    return [root, right, tip, root, tip, left];
  });
  return flat(material, leaves);
}

function plaqueBase() {
  const [wide, high] = PLAQUE.size;
  const rim = Array.from({ length: RIM }, (_, index) => (index / RIM) * TURN).map((angle) => [Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** 0.7 * wide / 2, Math.sign(Math.sin(angle)) * Math.abs(Math.sin(angle)) ** 0.7 * high / 2, 0.004]);
  return flat("gardenPlaque", rim.flatMap((point, index) => [[0, 0, 0.004], point, rim[(index + 1) % rim.length]]));
}

export function plaquePieces(seed) {
  const [wide, high] = PLAQUE.size;
  const flowers = LOW ? [] : PLAQUE.spots.map(([x, y, scale], index) => flowerPiece(PLAQUE.tints[(seed * 4 + index) % PLAQUE.tints.length], [x * wide, y * high], scale, seed + index));
  return [plaqueBase(), ...flowers];
}

function wallPlaques(parts) {
  return parts.flatMap((part, index) => plaquePieces(index).map((item) => posed(item, { at: [mix(part.from, part.to, PLAQUE.at[part.kind]), PLAQUE.y + (part.kind === "first" ? 0.05 : 0), -WAVE.front + 0.002] })));
}

function passagePieces() {
  const { side, back, joints, plaques, gate } = PASSAGE;
  const { material } = WAVE;
  const lines = LOW ? [] : joints.flatMap((y) => [block("gardenSeam", [side.s[0] - 0.004, side.s[0]], [y, y + 0.02], side.o), block("gardenSeam", back.s, [y, y + 0.02], [back.o[0] - 0.004, back.o[0]])]);
  const flowers = plaques.flatMap(({ kind, at }, index) => plaquePieces(index + 5).map((item) => (kind === "back" ? posed(item, { at: [at, 1.75, -back.o[0] + 0.004] }) : posed(item, { yaw: -Math.PI / 2, at: [side.s[0] - 0.006, 1.75, -at] }))));
  const posts = along(gate.s[0], gate.s[1], gate.every).map((s) => block(gate.material, [s - gate.post / 2, s + gate.post / 2], [0, gate.top], [gate.o - gate.post / 2, gate.o + gate.post / 2]));
  const rails = [0.15, 1.5, gate.top - 0.08].map((y) => block(gate.material, gate.s, [y, y + 0.07], [gate.o - 0.03, gate.o + 0.03]));
  return [
    ...[block(material, side.s, [0, side.top], side.o), block(material, back.s, [0, back.top], back.o)].map((item) => (LOW ? item : shadedBy(item, (s, y) => 0.86 + 0.14 * (y / side.top)))),
    ...lines,
    ...flowers,
    ...posts,
    ...rails,
    barsPlane("barsDark", gate.s, [0.15, gate.top], gate.o),
    block(gate.material, [gate.s[1] - gate.leaf, gate.s[1]], [0.1, gate.top], [gate.o - 0.12, gate.o - 0.05]),
  ];
}

const barsPlane = (material, s, y, o) => piece(material, metricPlane(s[1] - s[0], y[1] - y[0]).translate(mid(s), mid(y), -o));

const deckTop = (s) => mix(DECKWAY.top[0], DECKWAY.top[1], (s - DECKWAY.s[0]) / (DECKWAY.s[1] - DECKWAY.s[0]));
const deckRun = (material, o, lift, size) => beam(material, [DECKWAY.s[0] - 0.2, deckTop(DECKWAY.s[0]) + lift, -o], [DECKWAY.s[1] + 0.2, deckTop(DECKWAY.s[1]) + lift, -o], size);

function columnPieces(s, o) {
  const { column: { flange, core, plinth }, web } = DECKWAY;
  const top = deckTop(s) - web.high;
  const deep = [o - flange[1] / 2, o + flange[1] / 2];
  const plinthBlock = block("gardenPlinth", [s - plinth[0] / 2, s + plinth[0] / 2], [0, plinth[1]], [o - plinth[0] / 2, o + plinth[0] / 2]);
  if (LOW) return [plinthBlock, block("gardenTimber", [s - core[0] / 2 - flange[0], s + core[0] / 2 + flange[0]], [plinth[1], top], deep)];
  const flanges = [-1, 1].map((side) => s + side * (core[0] + flange[0]) / 2).map((at) => block("gardenTimber", [at - flange[0] / 2, at + flange[0] / 2], [plinth[1], top], deep));
  return [
    ...flanges,
    block("gardenBlue", [s - core[0] / 2, s + core[0] / 2], [plinth[1], top], [o - core[1] / 2, o + core[1] / 2]),
    plinthBlock,
  ];
}

function deckFrame() {
  const { s, o, every, web, flange, joists } = DECKWAY;
  const high = web.high + flange.high;
  return [
    ...o.flatMap((at) => [deckRun("gardenWeb", at, -flange.high - web.high / 2, [web.thick, web.high]), deckRun("gardenRust", at, -flange.high / 2, [web.thick + flange.out * 2, flange.high]), ...(LOW ? [] : [deckRun("gardenRust", at, -high, [web.thick + flange.out * 1.4, 0.05])])]),
    deckRun("gardenRust", mid(o), -0.05, [o[1] - o[0], 0.06]),
    ...along(s[0], s[1], LOW ? every : joists.every).map((at) => block("gardenWeb", [at - joists.size[0] / 2, at + joists.size[0] / 2], [deckTop(at) - 0.12 - joists.size[1], deckTop(at) - 0.12], o)),
    ...along(s[0], s[1], every).flatMap((at) => o.flatMap((side) => columnPieces(at, side))),
  ];
}

function deckRails() {
  const { s, o, post: { size, every, high }, wires, cap } = DECKWAY;
  return o.flatMap((at) => [
    ...along(s[0], s[1], LOW ? every * 2 : every).map((x) => block("gardenTimber", [x - size / 2, x + size / 2], [deckTop(x) - 0.3, deckTop(x) + high], [at - size / 2, at + size / 2])),
    ...(LOW ? [wires.heights[1]] : wires.heights).map((lift) => deckRun("gardenWire", at, lift, [wires.size, wires.size])),
    deckRun("gardenWire", at, cap.high, [cap.size, cap.size]),
  ]);
}

function silverFence() {
  const { s, o, band, low, rails, rail, post: thick, every } = SILVER_FENCE;
  return [
    barsPlane("bars", s, band, o),
    barsPlane("barsDark", s, low, o),
    ...rails.map((y) => block("steel", s, [y - rail / 2, y + rail / 2], [o - rail / 2, o + rail / 2])),
    ...along(s[0], s[1], LOW ? every * 2 : every).map((x) => block("steel", [x - thick / 2, x + thick / 2], [0.9, band[1] + 0.05], [o - thick / 2, o + thick / 2])),
  ];
}

function bankPieces() {
  const { s, o, y, material } = BANK;
  return [metricGrid(material, o.map((at, index) => s.map((x) => [x, y[index], -at])), [0, 1, 0]), metricGrid(material, [0, y[1]].map((high) => s.map((x) => [x, high, -o[1]])), [0, 0, -1])];
}

function sheetPieces(s) {
  const { o, sheet: { top, low, thick, rim, ribs } } = GATES;
  const seams = along(s[0], s[1], ribs);
  const frame = [low, mid([low, top]), top - rim].map((y) => block("gardenSheetRim", s, [y, y + rim], [o - thick, o]));
  return [block("gardenSheet", s, [low, top], [o - thick / 2, o + thick / 2]), ...(LOW ? [] : [...frame, ...seams.map((x) => block("gardenSheetRim", [x - rim / 2, x + rim / 2], [low, top], [o - thick, o]))])];
}

function gatePieces() {
  const { o, steps, stepsO, iron, sheets, piers, pier } = GATES;
  const posts = along(iron.s[0], iron.s[1], iron.every);
  return [
    ...steps.map(([from, to, top]) => block("gardenPlinth", [from, to], [0, top], stepsO)),
    barsPlane("barsDark", iron.s, [0.15, iron.top], o),
    ...[0.12, 1.3, iron.top - 0.06].map((y) => block("gardenIron", iron.s, [y, y + 0.06], [o - 0.03, o + 0.03])),
    ...posts.map((s) => block("gardenIron", [s - 0.05, s + 0.05], [0, iron.top + 0.05], [o - 0.05, o + 0.05])),
    ...sheets.flatMap(sheetPieces),
    ...piers.flatMap((s) => [block("gardenPier", [s - pier.size[0] / 2, s + pier.size[0] / 2], [0, pier.top], [o - pier.size[1] / 2, o + pier.size[1] / 2]), block(pier.plate.material, [s - pier.plate.wide / 2, s + pier.plate.wide / 2], pier.plate.y, [o - pier.size[1] / 2 - 0.02, o])]),
  ];
}

export function coastGardenPieces() {
  const first = { from: WAVE.first[0][0], to: WAVE.joints[0], kind: "first" };
  const parts = [first, ...MODULES];
  return [...parts.flatMap(wavePieces), ...wallPlaques(parts), ...passagePieces(), ...deckFrame(), ...deckRails(), ...silverFence(), ...bankPieces(), ...gatePieces(), ...colonnadePieces()];
}
