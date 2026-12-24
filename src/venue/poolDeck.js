import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { POOL_LODGE, POOL_MAST, POOL_RAIL, POOL_RAMP, POOL_SCRAP, POOL_SCREEN, POOL_WALL } from "./poolCoastConfig.js";

const LOW = QUALITY.id === "low";
const SALT = 258;
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const pairs = (items) => items.slice(1).map((item, index) => [items[index], item]);
const between = ([a, b], share) => a + (b - a) * share;

function steps([from, to], every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function streaks() {
  const { x, high, streaks: look } = POOL_WALL;
  const roll = (index, part) => hash(index * 7 + part, SALT);
  return steps(x, look.every).slice(1, -1).filter((_, index) => roll(index, 0) > look.skip).map((from, index) => {
    const at = from + (roll(index, 1) - 0.5) * look.every;
    const half = between(look.width, roll(index, 2) ** 2) / 2;
    const low = high - between(look.drop, roll(index, 3));
    const row = (y) => [[at - half, y, -look.proud], [at + half, y, -look.proud]];
    return metricGrid(look.materials[index % look.materials.length], [row(low), row(high - 0.02)], [0, 0, -1]);
  });
}

function wallPieces() {
  const { x, high, thick, material, pipe, decks, deck, brick } = POOL_WALL;
  return [
    block(material, x, [0, high], [0, thick]),
    ...decks.map((part) => block(material, part.x, [0, deck], part.z)),
    box(pipe.material, [size(pipe.x), pipe.size, pipe.size], [mid(pipe.x), pipe.y, -pipe.out]),
    ...(LOW ? [] : [...streaks(), ...steps(pipe.x, pipe.bracketEvery).map((at) => box(pipe.material, [0.06, 0.06, pipe.out], [at, pipe.y - 0.06, -pipe.out / 2]))]),
    block(brick.material, brick.x, [0, brick.high], brick.z),
  ];
}

function frameRun({ x, z, levels, post, pipe, every, material }) {
  const [foot, top] = [levels[0], levels.at(-1)];
  return [
    ...levels.map((y) => box(material, [size(x), pipe, pipe], [mid(x), y - pipe, z])),
    ...steps(x, LOW ? every * 2 : every).map((at) => box(material, [post, top - foot, post], [at, foot, z])),
  ];
}

function screenPieces() {
  const { tarp, z } = POOL_SCREEN;
  return [...frameRun(POOL_SCREEN), block(tarp.material, tarp.x, tarp.y, [z + 0.05, z + 0.05 + tarp.thick])];
}

function lodgePanes() {
  const { panes, side, x, z } = POOL_LODGE;
  const front = steps(panes.xs, panes.every).flatMap((at) => {
    const wide = [at - panes.wide / 2, at + panes.wide / 2];
    const bar = (from, to) => block(panes.rim, [from, to], panes.y, [z[0] - panes.proud * 2, z[0]]);
    return [block(panes.material, wide, panes.y, [z[0] - panes.proud, z[0]]), ...(LOW ? [] : [bar(wide[0], wide[0] + panes.frame), bar(at, at + panes.frame), bar(wide[1] - panes.frame, wide[1])])];
  });
  return [...front, ...side.zs.map((at) => block(side.material, [x[1], x[1] + side.proud], side.y, [at - side.wide / 2, at + side.wide / 2]))];
}

function lodgeRoof() {
  const { x, z, parapet, roof, rail } = POOL_LODGE;
  const wide = [x[0], x[1] + parapet.out];
  const deep = [z[0] - parapet.out, z[1] + parapet.out];
  const top = [mid([x[0], x[1] + roof.out]), size(x) + roof.out];
  const plane = (material, drop, thick, inset) => beam(material, [top[0], roof.front - drop, z[0] - roof.out + inset], [top[0], roof.back - drop, z[1] + roof.out - inset], [top[1] - inset, thick]);
  const edge = x[1] + parapet.out - 0.1;
  return [
    block(parapet.material, wide, parapet.y, [deep[0], deep[0] + parapet.thick]),
    block(parapet.material, [wide[1] - parapet.thick, wide[1]], parapet.y, deep),
    block(parapet.material, wide, [parapet.y[0], parapet.y[0] + 0.12], deep),
    plane(roof.material, 0, roof.thick, 0),
    plane(roof.under, roof.thick, 0.06, 0.12),
    ...steps([x[0] + 0.4, x[1]], size(x) / roof.posts).flatMap((at) => [z[0], z[1]].map((deepAt) => box(rail.material, [roof.post, roof.front - parapet.y[0], roof.post], [at, parapet.y[0], deepAt]))),
    ...[rail.top, mid([rail.top, parapet.y[1]])].map((y) => box(rail.material, [rail.pipe, rail.pipe, size(rail.z)], [edge, y, mid(rail.z)])),
  ];
}

function slopePieces() {
  const { from, to, z, material, roof, thick, over } = POOL_LODGE.slope;
  const face = (deep, side) => metricGrid(material, [[[to[0], 0, deep], [from[0], 0, deep]], [[to[0], to[1], deep], [from[0], from[1], deep]]], [0, 0, side]);
  const end = ([x, y], side) => metricGrid(material, [[[x, 0, z[0]], [x, 0, z[1]]], [[x, y, z[0]], [x, y, z[1]]]], [side, 0, 0]);
  return [face(z[0], -1), face(z[1], 1), end(from, 1), end(to, -1), beam(roof, [from[0] + over, from[1], mid(z)], [to[0], to[1], mid(z)], [size(z) + over * 2, thick])];
}

function mastPieces() {
  const { x, z, high, width, material, arm } = POOL_MAST;
  return [
    box(material, [width, high, width], [x, 0, z]),
    box(arm.material, [arm.reach * 2, arm.size, arm.size], [x, arm.y, z]),
    ...[-1, 1].map((side) => box(arm.material, arm.lamp, [x + side * arm.reach, arm.y - 0.1, z])),
  ];
}

function slopedWall({ thick, material }, points, place, sides) {
  const face = (off, facing) => metricGrid(material, [points.map(([at]) => place(at, 0, off)), points.map(([at, y]) => place(at, y, off))], facing);
  return [
    ...sides.map((facing, index) => face(index === 0 ? -thick / 2 : thick / 2, facing)),
    metricGrid(material, [points.map(([at, y]) => place(at, y, -thick / 2)), points.map(([at, y]) => place(at, y, thick / 2))], [0, 1, 0]),
  ];
}

function rampPieces() {
  const { wall, rail, curl } = POOL_RAMP;
  const slope = wall.tops.slice(rail.from);
  const line = ([[x0, y0], [x1, y1]]) => beam(rail.material, [x0, y0 + rail.lift, wall.z], [x1, y1 + rail.lift, wall.z], [rail.pipe, rail.pipe]);
  const posts = pairs(slope).flatMap(([a, b]) => steps([a[0], b[0]], rail.every).map((x) => box(rail.material, [rail.pipe, rail.lift, rail.pipe], [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]), wall.z])));
  const last = wall.tops.at(-1);
  return [
    ...slopedWall(wall, wall.tops, (x, y, off) => [x, y, wall.z + off], [[0, 0, -1], [0, 0, 1]]),
    box(wall.material, [0.04, last[1], wall.thick], [last[0], 0, wall.z]),
    ...pairs(slope).map(line),
    ...(LOW ? [] : posts),
    ...slopedWall(curl, curl.tops, (z, y, off) => [curl.x + off, y, z], [[-1, 0, 0], [1, 0, 0]]),
  ];
}

function scrapPieces() {
  const { sheet, board } = POOL_SCRAP;
  return [block(sheet.material, sheet.x, [0, sheet.high], [sheet.z, sheet.z + sheet.thick]), block(board.material, [board.x, board.x + board.thick], [0, board.high], board.z)];
}

export function poolDeckPieces() {
  const { x, y, z, body, stand } = POOL_LODGE;
  const post = [stand.x - stand.width / 2, stand.x + stand.width / 2];
  return [
    ...wallPieces(),
    ...frameRun(POOL_RAIL),
    ...screenPieces(),
    block(body, x, y, z),
    ...lodgePanes(),
    ...lodgeRoof(),
    block(stand.material, post, stand.y, [stand.z - stand.width / 2, stand.z + stand.width / 2]),
    ...slopePieces(),
    ...mastPieces(),
    ...rampPieces(),
    ...scrapPieces(),
  ];
}
