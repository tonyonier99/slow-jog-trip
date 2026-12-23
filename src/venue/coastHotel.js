import { hash } from "../city/planMath.js";
import { beam, box, metricGrid, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_HOTEL } from "./coastHotelConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 171 條「第三輪：旅館主樓」。z＝0 是臨路牆面，往校內為正。
const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const inner = (count, [from, to]) => Array.from({ length: Math.max(0, count - 1) }, (_, index) => from + ((to - from) * (index + 1)) / count);

function paneMaterial(x, y) {
  const { glass } = COAST_HOTEL;
  return glass[Math.floor(hash(Math.round(x * 10), Math.round(y * 10)) * glass.length)];
}

const pane = (material, x, y, z) => metricGrid(material, [[[x[0], y[0], z], [x[1], y[0], z]], [[x[0], y[1], z], [x[1], y[1], z]]], [0, 0, -1]);

// 一扇窗：玻璃分片（每片深淺不同）、深色窗框直櫺、上氣窗與下橫檔。
function windowPieces(x, y, z, { curtain = false } = {}) {
  const { sash } = COAST_HOTEL;
  const count = Math.max(1, Math.round(size(x) / sash.pane));
  const edges = [x[0], ...inner(count, x), x[1]];
  const panes = edges.slice(1).map((to, index) => pane(curtain ? COAST_HOTEL.curtain : paneMaterial(to, y[0]), [edges[index], to], y, z));
  const front = [z - sash.deep, z - 0.01];
  const bars = edges.slice(1, -1).filter((_, index) => !LOW || index % 2 === 1).map((at) => block(sash.material, [at - sash.width / 2, at + sash.width / 2], y, front));
  const levels = LOW ? [sash.transom] : [sash.transom, sash.low];
  const rails = levels.map((share) => y[0] + size(y) * share).map((at) => block(sash.material, x, [at - sash.width / 2, at + sash.width / 2], front));
  return [...panes, ...bars, ...rails];
}

// 牆面前一層：窗洞以外的地方填滿，窗洞自然內凹 recess 公尺。
function spandrels(x, top, rows, front = 0) {
  const { wall, recess } = COAST_HOTEL;
  const edges = [0, ...rows.flat(), top];
  return Array.from({ length: rows.length + 1 }, (_, index) => [edges[index * 2], edges[index * 2 + 1]]).map((y) => block(wall, x, y, [front, recess]));
}

function coping(x, top, z) {
  const { thick, out, material } = COAST_HOTEL.coping;
  return block(material, [x[0] - out, x[1] + out], [top, top + thick], [z[0] - out, z[1] + out]);
}

function splitBay([x0, x1]) {
  const { recess, wall, east } = COAST_HOTEL;
  const { at, bar, wide, narrow } = east.split;
  const cut = x0 + (x1 - x0) * at;
  const [low, high] = [east.rows[0][0], east.rows[1][1]];
  const column = (x, rows) => [
    ...rows.flatMap((y) => windowPieces(x, y, recess - 0.02)),
    ...rows.slice(1).map((y, index) => block(wall, x, [rows[index][1], y[0]], [0.05, recess])),
  ];
  return [block(wall, [cut - bar / 2, cut + bar / 2], [low, high], [0.02, recess]), ...column([x0, cut - bar / 2], wide), ...column([cut + bar / 2, x1], narrow)];
}

function eastWing() {
  const { recess, depth, wall, east } = COAST_HOTEL;
  const { x, top, piers, pier, rows } = east;
  const bays = piers.slice(1).map((at, index) => [piers[index] + pier / 2, at - pier / 2]);
  const plain = bays.flatMap((bay, index) => rows.slice(index === 0 ? 2 : 0).flatMap((y) => windowPieces(bay, y, recess - 0.02)));
  const bands = [[0, rows[0][0]], [rows[1][1], rows[2][0]], [rows[2][1], top]].map((y) => block(wall, x, y, [0, recess]));
  const middle = block(wall, [bays[1][0], x[1]], [rows[0][1], rows[1][0]], [0, recess]);
  return [
    block(wall, x, [0, top], [recess, depth]),
    ...bands,
    middle,
    ...piers.map((at) => block(wall, [Math.max(x[0], at - pier / 2), Math.min(x[1], at + pier / 2)], [rows[0][0], rows[2][1]], [0, recess])),
    ...plain,
    ...splitBay(bays[0]),
    coping(x, top, [0, depth]),
  ];
}

function towerPieces() {
  const { recess, wall, shade, tower } = COAST_HOTEL;
  const { x, top, out, columns, rows, crown, tile, side } = tower;
  const holes = [...rows, crown.y];
  const [left, right] = [columns[0][0], columns[1][1]];
  const glass = columns.flatMap((column) => rows.flatMap((y) => windowPieces(column, y, recess - out)));
  return [
    block(wall, x, [0, top], [recess, tower.depth]),
    ...[[x[0], left], [right, x[1]]].map((edge) => block(wall, edge, [0, top], [-out, recess])),
    ...spandrels([left, right], top, holes, -out + 0.06),
    block(wall, [columns[0][1], columns[1][0]], [rows[0][0], rows.at(-1)[1]], [-out + 0.02, recess]),
    block(shade, [crown.x[1], right], crown.y, [recess - out - 0.05, recess]),
    ...glass,
    ...windowPieces(crown.x, crown.y, recess - out),
    ...columns.map((column) => block(tile.material, column, tile.y, [-out + 0.02, recess])),
    ...[x[0], x[1]].map((at, index) => block(shade, index === 0 ? [at - side.proud, at] : [at, at + side.proud], side.y, side.z)),
    coping(x, top, [-out, tower.depth]),
  ];
}

function westWing() {
  const { recess, depth, wall, west } = COAST_HOTEL;
  const { x, top, bays, rows, stone } = west;
  const edges = [x[0], ...bays.flat(), x[1]];
  const piers = Array.from({ length: bays.length + 1 }, (_, index) => [edges[index * 2], edges[index * 2 + 1]]);
  return [
    block(wall, x, [0, top], [recess, depth]),
    ...spandrels(x, top, rows),
    ...piers.map((pier) => block(wall, pier, [rows[0][0], rows[1][1]], [0, recess])),
    ...bays.flatMap((bay, index) => rows.flatMap((y, row) => windowPieces(bay, y, recess - 0.02, { curtain: index === 2 && row === 0 }))),
    ...bays.flatMap((bay) => [block(stone.material, bay, [stone.plinth, stone.y[1]], [-stone.out, 0]), block(COAST_HOTEL.shade, bay, [0, stone.plinth], [-stone.out * 2, 0])]),
    coping(x, top, [0, depth]),
  ];
}

// 藍綠色斜雨棚、三支藍色吊柱與白色拉桿（H05）。
function canopyPieces() {
  const { x, lift, rise, reach, thick, fascia, material, beams } = COAST_HOTEL.canopy;
  const along = mid(x);
  return [
    beam(material, [along, lift, -reach], [along, lift + rise, 0], [size(x), thick]),
    block(material, x, [lift - fascia, lift + 0.05], [-reach - 0.08, -reach]),
    ...beams.xs.map((at) => block(beams.material, [at - beams.width / 2, at + beams.width / 2], [lift, beams.top], [-beams.thick, 0])),
    ...beams.xs.map((at) => beam(beams.tieMaterial, [at, beams.top - 0.4, -beams.thick], [at, lift + 0.1, -reach + 0.2], [beams.tie, beams.tie])),
  ];
}

function portalPieces() {
  const { x, y, bar, out, door, material } = COAST_HOTEL.portal;
  return [
    ...[[x[0], x[0] + bar], [x[1] - bar, x[1]]].map((edge) => block(material, edge, [0, y], [-out, 0])),
    block(material, x, [y - bar * 1.6, y], [-out, 0]),
    block(door.material, [x[0] + bar, x[1] - bar], [0, y - bar * 1.6], [-door.thick * 2, 0]),
  ];
}

// 端面與校內面沒有近照：窗列照臨路面做成一致（推測）。
function plainFace(length, rows, yaw, at) {
  const { back } = COAST_HOTEL;
  const count = Math.max(1, Math.round(length / back.every));
  const step = length / count;
  const spots = Array.from({ length: count }, (_, index) => step * (index + 0.5));
  const items = spots.flatMap((u) => rows.map((y) => pane(paneMaterial(u, y[0]), [u - back.width / 2, u + back.width / 2], y, -0.04)));
  const bars = LOW ? [] : spots.flatMap((u) => rows.map((y) => block(COAST_HOTEL.sash.material, [u - 0.04, u + 0.04], y, [-0.08, -0.04])));
  return [...items, ...bars].map((item) => posed(item, { yaw, at }));
}

function quietFaces() {
  const { depth, east, west } = COAST_HOTEL;
  return [
    ...plainFace(depth, east.rows, Math.PI / 2, [0, 0, depth]),
    ...plainFace(size(east.x) + size(COAST_HOTEL.tower.x), east.rows, Math.PI, [COAST_HOTEL.tower.x[1], 0, depth]),
    ...plainFace(size(west.x), west.rows, Math.PI, [west.x[1], 0, depth]),
    ...plainFace(depth, west.rows, -Math.PI / 2, [west.x[1], 0, 0]),
  ];
}

export function coastHotelPieces() {
  return [...eastWing(), ...towerPieces(), ...westWing(), ...canopyPieces(), ...portalPieces(), ...quietFaces()];
}
