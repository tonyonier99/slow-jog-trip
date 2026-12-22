// 規則見 docs/技術規範.md 第 9 節第 189 條：行政大樓四面牆、屋簷、金屬斜屋頂、東側新建量體；數字在 adminHallConfig.js。
import { ADMIN, ADMIN_COLORS } from "./adminHallConfig.js";
import { faceOf, fine, pair, placeOf, quad, raised, range, steps, wallQuads, windowQuads } from "./adminHallParts.js";

export const ADMIN_PLACE = placeOf(ADMIN.place);
const A = ADMIN;
const C = ADMIN_COLORS;
const P = ADMIN_PLACE;
const [LONG, DEEP] = A.size;
const LEVELS = range(A.storeys).map((level) => level * A.floor);
const NORTH = Object.freeze({ wall: C.wallNorth, pier: C.pierNorth, frame: C.frameNorth });
const LIT = Object.freeze({ wall: C.wall, pier: C.pier, frame: C.frame });
const glazing = (tone) => ({ ...A.window, tints: C.glass, frame: tone.frame, reveal: tone.wall });

const windowRow = (face, holes, tone) => LEVELS.flatMap((level) => holes.flatMap((hole, index) => windowQuads(face, hole, raised(A.window.y, level), glazing(tone), level + index * 3.1)));
const sills = (face, holes) => LEVELS.flatMap((level) => holes.flatMap((hole) => {
  const y = A.window.y[0] + level;
  return [face.pane(hole, [y - A.sill.drop, y], A.sill.out, C.sill), face.lid(hole, y, [0, A.sill.out], C.sill, 1)];
}));
const rowsOf = (holes) => LEVELS.map((level) => ({ y: raised(A.window.y, level), holes }));
const pierQuads = (face, spots, tone) => spots.flatMap((s) => face.fin([s - A.north.pier.width / 2, s + A.north.pier.width / 2], [0, A.eave.y[0]], [0, A.north.pier.out], tone.pier));

function longSide(face, { holes, piers }, tone, spans = [[0, LONG]]) {
  const walls = spans.flatMap(([a, b]) => wallQuads(face, [a, b], [0, A.eave.y[0]], rowsOf(holes.filter(([start, end]) => start > a && end < b)), tone.wall));
  return [...walls, ...windowRow(face, holes, tone), ...pierQuads(face, piers, tone)];
}

function eastSide(face) {
  const { holes, pier, end, back, slot } = A.east;
  const inner = faceOf(P, "east", [LONG - back, 0]);
  const wingEdge = A.wing.v[0];
  return [
    ...wallQuads(face, [0, end], [0, A.eave.y[0]], rowsOf(holes), LIT.wall),
    ...windowRow(face, holes, LIT),
    ...face.fin(pier, [0, A.eave.y[0]], [0, 0.22], LIT.pier),
    face.cheek(end, [0, A.eave.y[0]], [-back, 0], LIT.wall, 1),
    ...wallQuads(inner, [end, wingEdge], [0, A.eave.y[0]], rowsOf([slot]), LIT.wall),
    ...LEVELS.flatMap((level) => windowQuads(inner, slot, raised(A.window.y, level), { ...glazing(LIT), cols: [0, 1] }, level)),
  ];
}

function westSide(face) {
  const { holes, door, head, canopy, step } = A.west;
  const [low, high] = A.window.y;
  const ground = [face.pane([0, door[0]], [0, low], 0, NORTH.wall), face.pane([door[1], DEEP], [0, low], 0, NORTH.wall)];
  const above = [{ y: pair(low, high), holes: [...holes.slice(0, 2), door, ...holes.slice(2)] }, ...rowsOf([...holes, door]).slice(1)];
  return [
    ...ground,
    ...wallQuads(face, [0, DEEP], [low, A.eave.y[0]], above, NORTH.wall),
    ...windowRow(face, holes, NORTH),
    ...LEVELS.slice(1).flatMap((level) => windowQuads(face, door, raised(A.window.y, level), glazing(NORTH), level + 9)),
    ...windowQuads(face, door, [0, high], { ...glazing(NORTH), cols: [0, 0.5, 1], rows: [0, head / high, 1], tints: [[C.doorGlass, C.recess], [C.doorGlass]], depth: 0.4 }),
    ...face.block(canopy.span, canopy.y, [0, canopy.out], C.canopy),
    ...face.block(step.span, [0, step.high], [0, step.out], C.step),
  ];
}

const FACES = Object.freeze({
  north: faceOf(P, "north", [0, 0]),
  south: faceOf(P, "south", [0, DEEP]),
  east: faceOf(P, "east", [LONG, 0]),
  west: faceOf(P, "west", [0, 0]),
});

function eaves() {
  const { y, out, cap } = A.eave;
  const { span: [b0, b1] } = A.block;
  const sides = [[FACES.north, [-out, b0], C.fasciaNorth], [FACES.north, [b1, LONG + out], C.fasciaNorth], [FACES.south, [-out, LONG + out], C.fascia], [FACES.east, [-out, DEEP + out], C.fascia], [FACES.west, [-out, DEEP + out], C.fasciaNorth]];
  return sides.flatMap(([face, span, color]) => [
    face.pane(span, y, out, color),
    face.lid(span, y[0], [0, out], C.soffit, -1),
    face.pane(span, [y[1], y[1] + cap], out + 0.03, C.coping),
    face.lid(span, y[1] + cap, [-A.roof.inset, out + 0.03], C.coping, 1),
  ]);
}

function roof() {
  const { base, ridge, run, inset, ribs } = A.roof;
  const rise = ridge - base;
  const [u0, u1, v0, v1] = [inset - 1, LONG - inset + 1, inset - 1, DEEP - inset + 1];
  const mid = (v0 + v1) / 2;
  const [r0, r1] = [u0 + run, u1 - run];
  const slope = (points, normal) => quad(P, points, normal, C.roof);
  const level = Math.hypot(rise, run);
  const [n, up] = [rise / level, run / level];
  const count = Math.floor((r1 - r0) / ribs);
  const rib = (index, edge, side) => { const u = r0 + index * ribs; return quad(P, [[u, base + 0.03, edge], [u + 0.07, base + 0.03, edge], [u + 0.07, ridge + 0.03, mid], [u, ridge + 0.03, mid]], [0, up, side * n], C.rib); };
  return [
    slope([[u0, base, v0], [u1, base, v0], [r1, ridge, mid], [r0, ridge, mid]], [0, up, -n]),
    slope([[u0, base, v1], [u1, base, v1], [r1, ridge, mid], [r0, ridge, mid]], [0, up, n]),
    slope([[u0, base, v0], [u0, base, v1], [r0, ridge, mid], [r0, ridge, mid]], [-n, up, 0]),
    slope([[u1, base, v0], [u1, base, v1], [r1, ridge, mid], [r1, ridge, mid]], [n, up, 0]),
    ...fine(range(count + 1).flatMap((index) => [rib(index, v0, -1), rib(index, v1, 1)])),
  ];
}

const W = A.wing;
const wingWindow = (face, hole, y, cols, salt, reveal = C.wall) => windowQuads(face, hole, y, { cols, rows: [0, 0.3, 0.8, 1], tints: C.wingGlass, depth: W.depth, bar: W.bar, frame: C.frame, reveal }, salt);

function wingNorth() {
  const width = W.u[1] - W.u[0];
  const face = faceOf(P, "north", [W.u[0], W.v[0]]);
  const upper = W.rows.map((y) => ({ y, holes: [W.wide, W.narrow] }));
  return [
    ...wallQuads(face, [-A.east.back, width], [W.low[1], W.top], upper, NORTH.wall),
    ...wallQuads(face, [-A.east.back, width], [0, W.low[1]], [{ y: pair(0, W.low[0]), holes: [W.door] }, { y: pair(W.low[0], W.doorHead), holes: [W.door, W.narrow] }, { y: pair(W.doorHead, W.low[1]), holes: [W.narrow] }], NORTH.wall),
    ...W.rows.flatMap((y, index) => [...wingWindow(face, W.wide, y, [0, 0.5, 1], index * 5), ...wingWindow(face, W.narrow, y, [0, 1], index * 7)]),
    ...wingWindow(face, W.narrow, W.low, [0, 1], 3),
    face.pane(W.door, [0, W.doorHead], -0.9, C.riser),
    face.cheek(W.door[0], [0, W.doorHead], [-0.9, 0], C.door, 1),
    face.cheek(W.door[1], [0, W.doorHead], [-0.9, 0], C.door, -1),
    face.lid(W.door, W.doorHead, [-0.9, 0], C.recess, -1),
    ...fine(W.lines.map((y) => face.pane([0, width], [y - W.line, y], 0.015, C.reveal))),
    face.pane([-A.east.back, width], [W.top, W.top + A.eave.cap], 0.04, C.coping),
  ];
}

function wingEast() {
  const { posts, post, out, panes } = W.east;
  const deep = W.v[1] - W.v[0];
  const face = faceOf(P, "east", [W.u[1], W.v[0]]);
  const levels = [0.1, ...W.lines];
  const storeys = steps(levels);
  const cells = steps(posts.map((at) => at));
  const glass = storeys.flatMap(([low, high], row) => cells.flatMap(([a, b], col) => wingWindow(face, [a + post / 2, b - post / 2], [low + 0.05, high - 0.35], range(panes + 1).map((index) => index / panes), row * 3 + col)));
  return [
    ...wallQuads(face, [0, deep], [0, W.top], storeys.map(([low, high]) => ({ y: pair(low + 0.05, high - 0.35), holes: cells.map(([a, b]) => pair(a + post / 2, b - post / 2)) })), LIT.wall),
    ...glass,
    ...posts.flatMap((at) => face.fin([at - post / 2, at + post / 2], [0, W.top], [0, out], LIT.pier)),
    ...W.lines.flatMap((y) => face.ledge([0, deep], [y - 0.3, y], [0, out - 0.08], LIT.pier)),
    face.pane([0, deep], [W.top, W.top + A.eave.cap], 0.04, C.coping),
  ];
}

function wingRest() {
  const south = faceOf(P, "south", [W.u[0], W.v[1]]);
  return [
    south.pane([0, W.u[1] - W.u[0]], [0, W.top], 0, LIT.wall),
    quad(P, [[W.u[0] - 1, W.top + A.eave.cap, W.v[0]], [W.u[1], W.top + A.eave.cap, W.v[0]], [W.u[1], W.top + A.eave.cap, W.v[1]], [W.u[0] - 1, W.top + A.eave.cap, W.v[1]]], [0, 1, 0], C.coping),
  ];
}

export const adminWalls = () => [
  ...longSide(FACES.north, A.north, NORTH, [[0, A.block.span[0]], [A.block.span[1], LONG]]),
  ...longSide(FACES.south, A.south, LIT),
  ...eastSide(FACES.east),
  ...westSide(FACES.west),
  ...eaves(),
  ...roof(),
  ...wingNorth(),
  ...wingEast(),
  ...wingRest(),
];

export function adminTrim() {
  const pipe = (face, s) => face.fin([s - 0.05, s + 0.05], [0.1, A.eave.y[0]], [0, 0.12], C.pipe);
  const { north, south, east } = FACES;
  return fine([...sills(north, A.north.holes), ...sills(south, A.south.holes), ...sills(east, A.east.holes), ...A.north.pipes.flatMap((s) => pipe(north, s)), ...pipe(east, A.east.pipe)]);
}
