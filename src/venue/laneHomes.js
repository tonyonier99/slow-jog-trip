import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { beam, box, grid, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_LOW, EIGHTH_TILES } from "./eighthHomesConfig.js";
import { eighthArcadePieces } from "./eighthArcade.js";
import { LANE_EAST, LANE_SLAB, LANE_TILE, LANE_WEST, LANE_WINDOW } from "./laneHomesConfig.js";

const LOW = QUALITY.id === "low";
const TURNED = Object.freeze(["laneTile", "laneShade", "laneMauve", "laneMauveShade", "laneBrick", ...EIGHTH_TILES]);
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const pairs = (items) => items.map((item, index) => [item, items[(index + 1) % items.length]]);

const uvOf = (material, soldier) => (TURNED.includes(material) && !soldier ? ([s, y]) => [y, s] : ([s, y]) => [s, y]);

export function faceOn(from, to) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const along = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const out = [along[1], -along[0]];
  const p = (s, y, t) => [from[0] + along[0] * s + out[0] * t, y, from[1] + along[1] * s + out[1] * t];
  const quad = (material, corners, flat, facing, soldier = false) => grid(material, [[p(...corners[0]), p(...corners[1])], [p(...corners[3]), p(...corners[2])]], [[flat[0], flat[1]], [flat[3], flat[2]]].map((line) => line.map(uvOf(material, soldier))), facing);
  const pane = (material, [a, b], [low, high], t = 0, soldier = false) => quad(material, [[a, low, t], [b, low, t], [b, high, t], [a, high, t]], [[a, low], [b, low], [b, high], [a, high]], [out[0], 0, out[1]], soldier);
  const lid = (material, [a, b], y, [t0, t1], up) => quad(material, [[a, y, t0], [b, y, t0], [b, y, t1], [a, y, t1]], [[a, t0], [b, t0], [b, t1], [a, t1]], [0, up, 0]);
  const cheek = (material, s, [low, high], [t0, t1], side) => quad(material, [[s, low, t0], [s, low, t1], [s, high, t1], [s, high, t0]], [[t0, low], [t1, low], [t1, high], [t0, high]], [along[0] * side, 0, along[1] * side]);
  return { length, pane, lid, cheek };
}

export function gapsOf([a, b], holes) {
  const sorted = [...holes].sort((m, n) => m[0] - n[0]);
  const from = [a, ...sorted.map(([, end]) => end)];
  const to = [...sorted.map(([start]) => start), b];
  return from.map((start, index) => [start, to[index]]).filter(([start, end]) => end - start > 0.01);
}

const glassFor = (seed) => LANE_WINDOW.glass[Math.floor(hash(Math.round(seed * 100), 23) * LANE_WINDOW.glass.length)];

function sashes(face, [a, b], y, t) {
  const { width, every } = LANE_WINDOW.frame;
  const count = Math.max(1, Math.round((b - a) / every));
  const marks = Array.from({ length: count + 1 }, (_, index) => a + width / 2 + ((b - a - width) * index) / count);
  const rails = [y[0] + width / 2, y[1] - width / 2];
  return [...marks.map((s) => face.pane("laneFrame", [s - width / 2, s + width / 2], y, t)), ...rails.map((level) => face.pane("laneFrame", [a, b], [level - width / 2, level + width / 2], t))];
}

function lowWindow(face, [a, b], y, glass) {
  const { proud, frame } = LANE_WINDOW;
  const centre = (a + b) / 2;
  return [face.pane(glass, [a, b], y, proud), face.pane("laneFrame", [centre - frame.width / 2, centre + frame.width / 2], y, proud * 2)];
}

function windowIn(face, material, hole, { y, deep, glass }, seed) {
  if (LOW) return lowWindow(face, hole, y, glass ?? LANE_WINDOW.glassLow);
  const reach = [-deep, 0];
  return [
    face.pane(glass ?? glassFor(seed), hole, y, -deep),
    ...sashes(face, hole, y, LANE_WINDOW.frame.out - deep),
    face.lid(material, hole, y[0], reach, 1),
    face.lid(material, hole, y[1], reach, -1),
    face.cheek(material, hole[0], y, reach, 1),
    face.cheek(material, hole[1], y, reach, -1),
  ];
}

export function wallPieces({ material, from, to, y, rows }) {
  const face = faceOn(from, to);
  const whole = [0, face.length];
  const windows = rows.flatMap((row, index) => row.holes.flatMap((hole) => windowIn(face, material, hole, row, hole[0] * 7 + row.y[0] + index)));
  if (LOW) return [face.pane(material, whole, y), ...windows];
  const bands = gapsOf(y, rows.map((row) => row.y)).map((part) => face.pane(material, whole, part));
  return [...bands, ...rows.flatMap((row) => gapsOf(whole, row.holes).map((part) => face.pane(material, part, row.y))), ...windows];
}

function plainHoles(length) {
  const { every, width, margin } = LANE_WINDOW.plain;
  const count = Math.floor((length - margin * 2) / every);
  const start = (length - count * every) / 2;
  return Array.from({ length: count }, (_, index) => start + every * (index + 0.5)).map((s) => [s - width / 2, s + width / 2]);
}

function plainWalls({ ring, top, tile, plain, recess }) {
  if (!plain) return [];
  const edges = pairs(ring).slice(plain.from);
  return edges.flatMap(([from, to], index) => {
    const last = index === edges.length - 1;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const holes = plainHoles(length);
    const row = (y) => ({ y, holes, deep: LANE_WINDOW.plain.deep });
    if (!last) return wallPieces({ material: tile, from, to, y: [0, top], rows: [plain.ground, ...plain.rows].map(row) });
    const share = (length - recess) / length;
    const inner = [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
    return [...wallPieces({ material: tile, from, to, y: [LANE_EAST.soffit, top], rows: plain.rows.map(row) }), ...wallPieces({ material: tile, from, to: inner, y: [0, LANE_EAST.soffit], rows: [] })];
  });
}

function lidPiece({ material, x, z, y, up }) {
  return faceOn([x[0], z[0]], [x[1], z[0]]).lid(material, [0, size(x)], y, [-size(z), 0], up);
}

export function roofPieces({ ring, top, roof, tile, hut }) {
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  const plate = piece("concrete", new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, roof, 0));
  const rims = LOW ? [] : pairs(ring).map(([a, b]) => beam("laneCope", [a[0], top, a[1]], [b[0], top, b[1]], [0.34, 0.1]));
  const corners = [[hut.x[0], hut.z[0]], [hut.x[1], hut.z[0]], [hut.x[1], hut.z[1]], [hut.x[0], hut.z[1]]];
  const cabin = pairs(corners).map(([from, to]) => faceOn(from, to)).map((face) => face.pane(tile, [0, face.length], [roof, roof + hut.high]));
  return [plate, ...rims, ...cabin, lidPiece({ material: "concrete", x: hut.x, z: hut.z, y: roof + hut.high, up: 1 })];
}

export function slabFace(face, y, seed) {
  const item = face.pane("laneGranite", [0, face.length], y);
  const { origin, meters, shift } = LANE_SLAB;
  const geometry = item.geometry.clone();
  const uv = geometry.getAttribute("uv");
  const lift = hash(seed, 31) * shift;
  const moved = Array.from({ length: uv.count }, (_, index) => [origin[0] + uv.getX(index) / meters, origin[1] + lift + (uv.getY(index) - y[0]) / meters]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(moved, 2));
  return piece(item.material, geometry);
}

function pillarPieces(x, index) {
  const { z, seam } = LANE_EAST.columns;
  const sides = pairs([[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]]).map(([from, to]) => faceOn(from, to));
  const slabs = sides.flatMap((face, side) => [[0, seam], [seam, LANE_EAST.soffit]].map((y, row) => slabFace(face, y, index * 11 + side * 3 + row)));
  return LOW ? slabs : [...slabs, block("laneDark", [x[0] - 0.004, x[1] + 0.004], [seam, seam + 0.012], [z[0] - 0.004, z[1] + 0.004])];
}

function eastDetails() {
  const { columns, floor, soffit, high, boxes, soldiers, piers, plain, recess, tuck } = LANE_EAST;
  const front = faceOn(LANE_EAST.ring[0], LANE_EAST.ring[1]);
  const back = faceOn([0, recess], [floor.x[1], recess]);
  const pillars = columns.xs.flatMap(pillarPieces);
  const base = [block("laneFloor", floor.x, [0, floor.high], floor.z), lidPiece({ material: "laneSoffit", x: floor.x, z: [0, recess + tuck], y: soffit, up: -1 })];
  const trims = soldiers.map(({ from, to, y }) => { const face = faceOn(from, to); return face.pane("laneTile", [0, face.length], y, LANE_TILE.proud, true); });
  if (LOW) return [...pillars, ...base, ...trims];
  const slits = high.xs.flatMap((hole) => [back.pane("glassHotelDark", hole, high.y, 0.02), ...bars(back, hole, high.y)]);
  const mullions = piers.holes.flatMap(({ x, row }) => [front.pane("laneTile", x, plain.rows[row], -piers.deep), front.cheek("laneTile", x[0], plain.rows[row], [-0.5, -piers.deep], -1), front.cheek("laneTile", x[1], plain.rows[row], [-0.5, -piers.deep], 1)]);
  return [...pillars, ...base, ...trims, ...slits, ...mullions, ...boxes.map(({ x, y }) => block("laneBox", x, y, [columns.z[0] - 0.16, columns.z[0]]))];
}

function bars(face, [a, b], [low, high]) {
  const count = Math.round((b - a) / 0.14);
  const posts = Array.from({ length: count + 1 }, (_, index) => a + ((b - a) * index) / count);
  return [...posts.map((s) => face.pane("laneFrame", [s - 0.01, s + 0.01], [low, high], 0.06)), ...[low, (low + high) / 2, high].map((y) => face.pane("laneFrame", [a, b], [y - 0.015, y + 0.015], 0.065))];
}

function westDetails() {
  const { lids, seams, pipes, bin } = LANE_WEST;
  const soffits = lids.map(lidPiece);
  if (LOW) return soffits;
  const count = Math.floor(size(seams.x) / seams.every);
  const lines = Array.from({ length: count }, (_, index) => seams.x[0] + seams.every * (index + 0.5)).map((x) => lidPiece({ material: "laneSeam", x: [x, x + seams.width], z: seams.z, y: seams.y, up: -1 }));
  return [...soffits, ...lines, ...pipes.map(({ from, to, size: wide }) => beam("lanePipe", from, to, [wide, wide])), block("laneBlue", bin.x, bin.y, bin.z)];
}

const homePieces = (home) => [...home.walls.flatMap(wallPieces), ...plainWalls(home), ...roofPieces(home)];

export const laneEastPieces = () => [...homePieces(LANE_EAST), ...eastDetails(), ...homePieces(EIGHTH_LOW), ...eighthArcadePieces()];
export const laneWestPieces = () => [...homePieces(LANE_WEST), ...westDetails()];
