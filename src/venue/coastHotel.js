import { hash } from "../city/planMath.js";
import { box, metricGrid, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_HOTEL } from "./coastHotelConfig.js";
import { canopyPieces, groundPieces, portalPieces } from "./coastHotelGround.js";
import { wornBlock } from "./coastWeather.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const inner = (count, [from, to]) => Array.from({ length: Math.max(0, count - 1) }, (_, index) => from + ((to - from) * (index + 1)) / count);
const seedOf = (x, y) => [Math.round(x * 10), Math.round(y * 10)];

function paneMaterial(x, y) {
  const { glass } = COAST_HOTEL;
  return glass[Math.floor(hash(...seedOf(x, y)) * glass.length)];
}

const pane = (material, x, y, z) => metricGrid(material, [[[x[0], y[0], z], [x[1], y[0], z]], [[x[0], y[1], z], [x[1], y[1], z]]], [0, 0, -1]);

function panePair([a, b], y, z, { curtain, blue }) {
  const { sash, skyGlass } = COAST_HOTEL;
  if (curtain) return [pane(COAST_HOTEL.curtain, [a, b], y, z)];
  const cut = y[0] + size(y) * sash.transom;
  const lit = hash(...seedOf(a + 3, y[0])) < blue ? skyGlass.material : paneMaterial(b, y[1]);
  return [pane(paneMaterial(b, y[0]), [a, b], [y[0], cut], z), pane(lit, [a, b], [cut, y[1]], z)];
}

function windowPieces(x, y, z, { curtain = false, blue = COAST_HOTEL.skyGlass.eastShare, sill = null } = {}) {
  const { sash, sill: ledge } = COAST_HOTEL;
  const count = Math.max(1, Math.round(size(x) / sash.pane));
  const edges = [x[0], ...inner(count, x), x[1]];
  const panes = edges.slice(1).flatMap((to, index) => panePair([edges[index], to], y, z, { curtain, blue }));
  const front = [z - sash.deep, z - 0.01];
  const bars = edges.slice(1, -1).filter((_, index) => !LOW || index % 2 === 1).map((at) => block(sash.material, [at - sash.width / 2, at + sash.width / 2], y, front));
  const levels = LOW ? [sash.transom] : [sash.transom, sash.low];
  const rails = levels.map((share) => y[0] + size(y) * share).map((at) => block(sash.material, x, [at - sash.width / 2, at + sash.width / 2], front));
  const rim = LOW ? [] : [[y[0], y[0] + sash.width], [y[1] - sash.width, y[1]]].map((edge) => block(sash.material, x, edge, front));
  const board = LOW || sill === null ? [] : [block(ledge.material, x, [y[0] - ledge.thick, y[0]], [sill - ledge.out, z])];
  return [...panes, ...bars, ...rails, ...rim, ...board];
}

const wallLook = (top, rows) => ({ top, sills: rows.map(([low]) => low) });

function spandrels(x, top, rows, front = 0) {
  const { wall, recess } = COAST_HOTEL;
  const edges = [0, ...rows.flat(), top];
  return Array.from({ length: rows.length + 1 }, (_, index) => [edges[index * 2], edges[index * 2 + 1]]).flatMap((y) => wornBlock(wall, x, y, [front, recess], wallLook(top, rows)));
}

function coping(x, top, z) {
  const { thick, out, material } = COAST_HOTEL.coping;
  return block(material, [x[0] - out, x[1] + out], [top, top + thick], [z[0] - out, z[1] + out]);
}

function roofRail([from, to], top, z = COAST_HOTEL.rail.inset) {
  if (LOW) return [];
  const { height, bar, postEvery, run, material } = COAST_HOTEL.rail;
  const cuts = (every) => [from, ...inner(Math.max(1, Math.round((to - from) / every)), [from, to]), to];
  const runs = cuts(run);
  const rails = runs.slice(1).flatMap((end, index) => [height, height * 0.5].map((y) => block(material, [runs[index], end], [top + y - bar, top + y], [z, z + bar])));
  return [...rails, ...cuts(postEvery).map((at) => block(material, [at - bar / 2, at + bar / 2], [top, top + height], [z, z + bar]))];
}

function splitBay([x0, x1]) {
  const { recess, wall, east } = COAST_HOTEL;
  const { at, bar, wide, narrow } = east.split;
  const cut = x0 + (x1 - x0) * at;
  const [low, high] = [east.rows[0][0], east.rows[1][1]];
  const look = wallLook(east.top, east.rows);
  const column = (x, rows) => [
    ...rows.flatMap((y) => windowPieces(x, y, recess - 0.02)),
    ...rows.slice(1).flatMap((y, index) => wornBlock(wall, x, [rows[index][1], y[0]], [0.05, recess], look)),
  ];
  return [...wornBlock(wall, [cut - bar / 2, cut + bar / 2], [low, high], [0.02, recess], look), ...column([x0, cut - bar / 2], wide), ...column([cut + bar / 2, x1], narrow)];
}

function eastWing() {
  const { recess, depth, wall, east } = COAST_HOTEL;
  const { x, top, piers, pier, rows } = east;
  const look = wallLook(top, rows);
  const worn = (across, y) => wornBlock(wall, across, y, [0, recess], look);
  const bays = piers.slice(1).map((at, index) => [piers[index] + pier / 2, at - pier / 2]);
  const plain = bays.flatMap((bay, index) => rows.slice(index === 0 ? 2 : 0).flatMap((y) => windowPieces(bay, y, recess - 0.02, { sill: 0 })));
  const bands = [[0, rows[0][0]], [rows[1][1], rows[2][0]], [rows[2][1], top]].flatMap((y) => worn(x, y));
  return [
    block(wall, x, [0, top], [recess, depth]),
    ...bands,
    ...worn([bays[1][0], x[1]], [rows[0][1], rows[1][0]]),
    ...piers.flatMap((at) => worn([Math.max(x[0], at - pier / 2), Math.min(x[1], at + pier / 2)], [rows[0][0], rows[2][1]])),
    ...plain,
    ...splitBay(bays[0]),
    coping(x, top, [0, depth]),
    ...roofRail(x, top),
  ];
}

function sideNiche(at, sign) {
  const { wall, shade, tower: { side: { z, y, proud, bar } } } = COAST_HOTEL;
  const x = sign < 0 ? [at - proud, at] : [at, at + proud];
  const skin = sign < 0 ? [at - 0.02, at] : [at, at + 0.02];
  return [
    block(shade, skin, y, z),
    ...[[z[0] - bar, z[0]], [z[1], z[1] + bar]].map((edge) => block(wall, x, [y[0] - bar, y[1] + bar], edge)),
    ...[[y[0] - bar, y[0]], [y[1], y[1] + bar]].map((edge) => block(wall, x, edge, z)),
  ];
}

function towerPieces() {
  const { recess, wall, shade, tower, stone } = COAST_HOTEL;
  const { x, top, out, columns, rows, crown, tile } = tower;
  const holes = [...rows, crown.y];
  const look = wallLook(top, holes);
  const [left, right] = [columns[0][0], columns[1][1]];
  const glass = columns.flatMap((column) => rows.flatMap((y) => windowPieces(column, y, recess - out, { sill: -out })));
  return [
    block(wall, x, [0, top], [recess, tower.depth]),
    ...[[x[0], left], [right, x[1]]].flatMap((edge) => wornBlock(wall, edge, [0, top], [-out, recess], look)),
    ...spandrels([left, right], top, holes, -out + 0.06),
    ...wornBlock(wall, [columns[0][1], columns[1][0]], [rows[0][0], rows.at(-1)[1]], [-out + 0.02, recess], look),
    block(shade, [crown.x[1], right], crown.y, [recess - out - 0.05, recess]),
    ...glass,
    ...windowPieces(crown.x, crown.y, recess - out),
    ...columns.map((column) => block(stone.material, column, tile.y, [-out + 0.02, recess])),
    ...sideNiche(x[0], -1),
    ...sideNiche(x[1], 1),
    coping(x, top, [-out, tower.depth]),
    ...roofRail(x, top, -out + 0.1),
  ];
}

function westWing() {
  const { recess, depth, wall, west, skyGlass } = COAST_HOTEL;
  const { x, top, bays, rows, groundTop, set } = west;
  const edges = [x[0], ...bays.flat(), x[1]];
  const piers = Array.from({ length: bays.length + 1 }, (_, index) => [edges[index * 2], edges[index * 2 + 1]]);
  const look = wallLook(top, rows);
  const bands = [[groundTop, rows[0][0]], [rows[0][1], rows[1][0]], [rows[1][1], top]];
  return [
    block(wall, x, [0, top], [recess, depth]),
    ...bands.flatMap((y) => wornBlock(wall, x, y, [0, recess], look)),
    ...piers.flatMap((pier) => wornBlock(wall, pier, [0, rows[1][1]], [-0.05, recess], look)),
    ...bays.map((bay) => block(COAST_HOTEL.shade, bay, [0, groundTop], [set + 0.06, recess])),
    ...bays.flatMap((bay, index) => rows.flatMap((y, row) => windowPieces(bay, y, recess - 0.02, { curtain: index === 2 && row === 0, blue: skyGlass.share, sill: 0 }))),
    coping(x, top, [0, depth]),
    ...roofRail(x, top),
  ];
}

function plainFace(length, rows, yaw, at) {
  const { back } = COAST_HOTEL;
  const count = Math.max(1, Math.round(length / back.every));
  const step = length / count;
  const spots = Array.from({ length: count }, (_, index) => step * (index + 0.5));
  const items = spots.flatMap((u) => rows.map((y) => pane(paneMaterial(u, y[0]), [u - back.width / 2, u + back.width / 2], y, -0.04)));
  const bars = LOW ? [] : spots.flatMap((u) => rows.map((y) => block(COAST_HOTEL.sash.material, [u - 0.04, u + 0.04], y, [-0.08, -0.04])));
  return [...items, ...bars].map((item) => posed(item, { yaw, at }));
}

function rearPieces() {
  const { wall, shade, east, rear } = COAST_HOTEL;
  const look = wallLook(rear.top, east.rows);
  const side = (at, z, y) => windowPieces(z.map((v) => -v).reverse(), y, -0.03).map((item) => posed(item, { yaw: Math.PI / 2, at: [at, 0, 0] }));
  return [
    ...wornBlock(wall, rear.x, [0, rear.top], rear.z, look),
    coping(rear.x, rear.top, rear.z),
    ...east.rows.flatMap((y) => side(0, rear.front.z, y)),
    ...(LOW ? [] : [block(rear.vent.material, [-0.08, 0], rear.vent.y, rear.vent.z), block(shade, [-0.05, 0], [0, 0.35], [0, rear.z[0]])]),
  ];
}

function quietFaces() {
  const { depth, east, west } = COAST_HOTEL;
  return [
    ...rearPieces(),
    ...plainFace(size(east.x) + size(COAST_HOTEL.tower.x), east.rows, Math.PI, [COAST_HOTEL.tower.x[1], 0, depth]),
    ...plainFace(size(west.x), west.rows, Math.PI, [west.x[1], 0, depth]),
    ...plainFace(depth, west.rows, -Math.PI / 2, [west.x[1], 0, 0]),
  ];
}

export function coastHotelPieces() {
  return [...eastWing(), ...towerPieces(), ...westWing(), ...groundPieces(), ...canopyPieces(), ...portalPieces(), ...quietFaces()];
}
