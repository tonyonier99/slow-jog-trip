import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { beam, box, grid, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_LOW, EIGHTH_TILES } from "./eighthHomesConfig.js";
import { eighthArcadePieces } from "./eighthArcade.js";
import { LANE_EAST, LANE_SLAB, LANE_TILE, LANE_WINDOW } from "./laneHomesConfig.js";
import { LANE_WEST } from "./laneWestConfig.js";
import { SEVENTH_TILES } from "./seventhConfig.js";
import { FIFTH_CORNER_TILES } from "./fifthCornerConfig.js";
import { LANE_SIDE_TILES } from "./laneSideConfig.js";
import { NORTH_TILES } from "./northHospitalConfig.js";

const LOW = QUALITY.id === "low";
const TURNED = Object.freeze(["laneTile", "laneShade", "laneMauve", "laneMauveShade", "laneBrick", "laneRose", "laneOrange", ...EIGHTH_TILES, ...LANE_SIDE_TILES, ...SEVENTH_TILES, ...NORTH_TILES, ...FIFTH_CORNER_TILES]);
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
  const slope = (material, [a, b], [low, high], [t0, t1]) => quad(material, [[a, low, t0], [b, low, t0], [b, high, t1], [a, high, t1]], [[a, low], [b, low], [b, high], [a, high]], [out[0], 0.3, out[1]]);
  return { length, pane, lid, cheek, slope };
}

export function gapsOf([a, b], holes) {
  const sorted = [...holes].sort((m, n) => m[0] - n[0]);
  const from = [a, ...sorted.map(([, end]) => end)];
  const to = [...sorted.map(([start]) => start), b];
  return from.map((start, index) => [start, to[index]]).filter(([start, end]) => end - start > 0.01);
}

const pickGlass = (seed, choices) => choices[Math.floor(hash(Math.round(seed * 100), 23) * choices.length)];
const glassOf = (glass, seed) => (typeof glass === "string" ? glass : pickGlass(seed, glass ?? LANE_WINDOW.glass));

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

const LOUVER = Object.freeze({ pitch: 0.2, tall: 0.15, deep: 0.09, behind: 0.05 });
export function louverPieces(face, [a, b], [low, high], { slat = "lanePale", t = 0 } = {}) {
  const count = Math.max(1, Math.floor((high - low) / LOUVER.pitch));
  const slats = Array.from({ length: count }, (_, index) => low + ((high - low) * (index + 0.5)) / count).map((y) => face.slope(slat, [a, b], [y - LOUVER.tall / 2, y + LOUVER.tall / 2], [t + LOUVER.deep, t]));
  return [face.pane("laneDark", [a, b], [low, high], t - LOUVER.behind), ...slats];
}

function windowIn(face, material, hole, { y, deep, glass, slat }, seed, louvered = false) {
  if (LOW) return lowWindow(face, hole, y, glass ?? LANE_WINDOW.glassLow);
  const reach = [-deep, 0];
  const filled = louvered ? louverPieces(face, hole, y, { slat, t: -LOUVER.deep }) : [face.pane(glassOf(glass, seed), hole, y, -deep), ...sashes(face, hole, y, LANE_WINDOW.frame.out - deep)];
  return [
    ...filled,
    face.lid(material, hole, y[0], reach, 1),
    face.lid(material, hole, y[1], reach, -1),
    face.cheek(material, hole[0], y, reach, 1),
    face.cheek(material, hole[1], y, reach, -1),
  ];
}

export function wallPieces({ material, from, to, y, rows }) {
  const face = faceOn(from, to);
  const whole = [0, face.length];
  const windows = rows.flatMap((row, index) => row.holes.flatMap((hole, at) => windowIn(face, material, hole, row, hole[0] * 7 + row.y[0] + index, row.louvers?.includes(at))));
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
  const edges = pairs(ring).slice(plain.from, plain.to);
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

export function platePiece(material, points, y, up) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z * up)));
  return piece(material, new THREE.ShapeGeometry(shape).rotateX((-Math.PI / 2) * up).translate(0, y, 0));
}

function pillarPieces(x, index) {
  const { z, seam, base, proud } = LANE_EAST.columns;
  const sides = pairs([[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]]).map(([from, to]) => faceOn(from, to));
  const slabs = sides.flatMap((face, side) => [[base, seam], [seam, LANE_EAST.soffit]].map((y, row) => slabFace(face, y, index * 11 + side * 3 + row)));
  const foot = block("lowStone", [x[0] - proud, x[1] + proud], [0, base], [z[0] - proud, z[1] + proud]);
  return LOW ? [...slabs, foot] : [...slabs, foot, block("laneDark", [x[0] - 0.004, x[1] + 0.004], [seam, seam + 0.012], [z[0] - 0.004, z[1] + 0.004])];
}

function bayPieces({ x, high, deep, front, tubes, tube: [long, thin, drop] }) {
  const back = front + deep;
  const walls = [[[x[0], front], [x[0], back]], [[x[0], back], [x[1], back]], [[x[1], back], [x[1], front]]].map(([from, to]) => faceOn(from, to)).map((face) => face.pane("laneBay", [0, face.length], [0, high]));
  const lid = lidPiece({ material: "laneSoffit", x, z: [front, back], y: high, up: -1 });
  const lights = tubes.map((at) => block("laneTube", [at - long / 2, at + long / 2], [high - drop - thin, high - drop], [front + deep / 3, front + deep / 3 + thin]));
  return [...walls, lid, ...lights];
}

function boardPieces({ x, y, out, thick, rim, white }) {
  const face = LANE_EAST.ring[0][1];
  const z = [face - out[1], face - out[0]];
  const wide = [x - thick / 2, x + thick / 2];
  const grown = [wide[0] - 0.01, wide[1] + 0.01];
  return [block("boardWhite", wide, y, z), block("boardRed", grown, [y[0] + rim, y[1] - rim], [z[0] + white, z[1] - rim]), ...[y[0] + 0.1, y[1] - 0.16].map((at) => block("laneFrame", [x - 0.03, x + 0.03], [at, at + 0.06], [z[1], face]))];
}

function eastDetails() {
  const { columns, soffit, under, high, boxes, soldiers, bay, board } = LANE_EAST;
  const back = faceOn([0, bay.front], [LANE_EAST.ring[1][0], bay.front]);
  const pillars = columns.xs.flatMap(pillarPieces);
  const trims = soldiers.map(({ from, to, y }) => { const face = faceOn(from, to); return face.pane("laneRose", [0, face.length], y, LANE_TILE.proud, true); });
  const base = [...pillars, platePiece("laneSoffit", under, soffit, -1), ...trims, ...bayPieces(bay)];
  if (LOW) return base;
  const slits = high.xs.flatMap((hole) => [back.pane("glassHotelDark", hole, high.y, 0.02), ...bars(back, hole, high.y)]);
  return [...base, ...slits, ...boardPieces(board), ...boxes.map(({ x, y }) => block("laneBox", x, y, [columns.z[0] - 0.16, columns.z[0]]))];
}

function bars(face, [a, b], [low, high]) {
  const count = Math.round((b - a) / 0.14);
  const posts = Array.from({ length: count + 1 }, (_, index) => a + ((b - a) * index) / count);
  return [...posts.map((s) => face.pane("laneFrame", [s - 0.01, s + 0.01], [low, high], 0.06)), ...[low, (low + high) / 2, high].map((y) => face.pane("laneFrame", [a, b], [y - 0.015, y + 0.015], 0.065))];
}

function shaftPieces({ xs, wide, out, y, lip, slats }) {
  return xs.flatMap((from) => {
    const x = [from, from + wide];
    const boxes = y.map((reach) => block("shaftBody", x, reach, [-out, 0]));
    if (LOW) return boxes;
    const lips = y.map(([low]) => block("shaftLip", [x[0] - lip.grow, x[1] + lip.grow], [low, low + lip.high], [-lip.out, 0]));
    const ribs = y.flatMap(([low, high]) => Array.from({ length: slats.count }, (_, index) => x[0] + (wide * (index + 0.5)) / slats.count).map((at) => block("shaftLip", [at - slats.size / 2, at + slats.size / 2], [(low + high) / 2, high], [-out - slats.size, -out])));
    return [...boxes, ...lips, ...ribs];
  });
}

function brickPieces({ x, rows, proud }) {
  const face = faceOn(LANE_WEST.ring[0], LANE_WEST.ring[1]);
  return rows.flatMap(({ y, holes }) => x.flatMap((reach) => gapsOf(reach, holes.filter(([a, b]) => a >= reach[0] && b <= reach[1] + 0.4)).map((part) => face.pane("laneOrange", part, y, proud))));
}

function westDetails() {
  const { lids, seams, pipes, bin, shafts, brick, hoods } = LANE_WEST;
  const base = [...lids.map(lidPiece), ...brickPieces(brick), ...shaftPieces(shafts), ...shafts.sheet.xs.map((x) => block("shaftBody", x, shafts.sheet.y, [shafts.sheet.z, shafts.sheet.z + 0.1]))];
  if (LOW) return base;
  const count = Math.floor(size(seams.x) / seams.every);
  const lines = Array.from({ length: count }, (_, index) => seams.x[0] + seams.every * (index + 0.5)).map((x) => lidPiece({ material: "laneSeam", x: [x, x + seams.width], z: seams.z, y: seams.y, up: -1 }));
  const shades = hoods.rows.flatMap(([, high]) => hoods.holes.map((x) => block(hoods.material, [x[0] - 0.1, x[1] + 0.1], [high, high + hoods.high], [-hoods.out, 0])));
  return [...base, ...lines, ...shades, ...pipes.map(({ from, to, size: wide }) => beam("lanePipe", from, to, [wide, wide])), block("laneBlue", bin.x, bin.y, bin.z)];
}

const homePieces = (home) => [...home.walls.flatMap(wallPieces), ...plainWalls(home), ...roofPieces(home)];

export const laneEastPieces = () => [...homePieces(LANE_EAST), ...eastDetails(), ...homePieces(EIGHTH_LOW), ...eighthArcadePieces()];
export const laneWestPieces = () => [...homePieces(LANE_WEST), ...westDetails()];
