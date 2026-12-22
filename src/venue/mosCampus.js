import { beam, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { MOS_CAMPUS as C } from "./mosCampusConfig.js";
import { INNER_TOP, L } from "./mosGateKit.js";
import { mullions, quadMesh, slab, slopeWall } from "./mosParts.js";
import { campusRail } from "./mosCampusRail.js";
import { stairPieces } from "./mosCampusStair.js";
import { southEndPieces } from "./mosCampusSouth.js";

// 規則見 docs/技術規範.md 第 9 節第 196 條：文華創意中心朝校內那一面（懸空清水模方盒、鋼構玻璃棚、兩層陽台、二樓平台、緩坡廣場）。
const EAST = -1;
const K = C.looks;
const rangeOf = (count) => Array.from({ length: count }, (_, index) => index);
const between = ([a, b], share) => a + (b - a) * share;

const slopeY = (z) => (INNER_TOP * (z - C.slope.z[0])) / (C.slope.z[1] - C.slope.z[0]);

function slopeFloor() {
  const { x: [x0, x1], z: [z0, z1], lines, cross, line, skin, wall } = C.slope;
  const sheet = ([a, b], [c, d], lift) => ({ points: [[a, slopeY(c) + lift, c], [b, slopeY(c) + lift, c], [b, slopeY(d) + lift, d], [a, slopeY(d) + lift, d]], toward: [0, 1, 0] });
  const side = (x, sign) => ({ points: [[x, 0, z0], [x, 0, z1], [x, INNER_TOP, z1], [x, 0, z0]], toward: [sign, 0, 0] });
  return [
    quadMesh(L.step, [sheet([x0, x1], [z0, z1], 0), side(x0, -1), side(x1, 1)]),
    quadMesh(L.inlay, [...lines.map((x) => sheet([x, x + line], [z0, z1], skin)), ...cross.map((z) => sheet([x0, x1], [z, z + line], skin))]),
    slopeWall(L.old, wall.x, wall.z, wall.h),
  ];
}

function concreteBox() {
  const { x, y, z, coping: [tall, out], joints, holes, shadow } = C.box;
  const face = z[0];
  const line = (span, [y0, y1]) => ({ points: [[span[0], y0, face - 0.006], [span[1], y0, face - 0.006], [span[1], y1, face - 0.006], [span[0], y1, face - 0.006]], toward: [0, 0, EAST] });
  const half = joints.width / 2;
  const cols = rangeOf(joints.cols).map((index) => between(x, (index + 1) / (joints.cols + 1)));
  const dot = (at) => ({ points: [[at - holes.size, holes.y, face - 0.01], [at, holes.y - holes.size, face - 0.01], [at + holes.size, holes.y, face - 0.01], [at, holes.y + holes.size, face - 0.01]], toward: [0, 0, EAST] });
  return [
    slab(K.concrete, x, y, z),
    slab("mosCream", [x[0] - out, x[1] + out], [y[1], y[1] + tall], [z[0] - out, z[1]]),
    slab(L.soffit, [x[0] + shadow.inset, x[1] - shadow.inset], [y[0] - shadow.thick, y[0]], [z[0] + shadow.inset, z[1]]),
    quadMesh(L.joint, [...joints.rows.map((level) => line(x, [level - half, level + half])), ...cols.map((at) => line([at - half, at + half], y))]),
    quadMesh(L.hole, holes.xs.map(dot)),
    ...C.piers.map((pier) => slab(K.concrete, pier.x, [0, y[0]], pier.z)),
  ];
}

const pane = ({ x, y, z, cols, rows }, look = L.hole, bar = 0.07) => [slab(look, x, y, [z, z + 0.04]), ...mullions(K.frame, { x, y, z: z - bar, cols, rows, bar })];

function northTerraces() {
  const { x, z, slabs, store, landing, glass, upper, fascia, rails, landingRail, sheet } = C.north;
  return [
    ...slabs.map((level) => slab(K.concrete, x, level, z)),
    slab(K.dark, store.x, store.y, store.z),
    slab(K.concrete, landing.x, landing.y, landing.z),
    ...pane(glass),
    slab(K.dark, upper.x, upper.y, upper.z),
    slab(K.concrete, fascia.x, fascia.y, fascia.z),
    ...[...rails, landingRail].flatMap((rail) => campusRail(rail)),
    slab(K.steel, sheet.x, sheet.y, [sheet.z, sheet.z + 0.02]),
  ];
}

const canopyY = (z) => C.canopy.low + C.canopy.slope * (C.canopy.z[1] - z);

function canopySheet([x0, x1], [z0, z1]) {
  const look = QUALITY.id === "low" ? L.glass : K.roof;
  const mid = (x0 + x1) / 2;
  return beam(look, [mid, canopyY(z1), z1], [mid, canopyY(z0), z0], [x1 - x0, C.canopy.thick]);
}

function canopy() {
  const { x, z, ribs, rib, purlins, purlin, edge, south } = C.canopy;
  const step = (x[1] - x[0]) / (ribs - 1);
  const along = (at, size, span = x) => beam(K.steel, [span[0], canopyY(at) - size[1] / 2, at], [span[1], canopyY(at) - size[1] / 2, at], size);
  const spots = rangeOf(ribs).map((index) => x[0] + step * index);
  const back = (at) => (at > south.x[0] ? south.z : z[1]);
  return [
    canopySheet(x, z),
    canopySheet(south.x, [z[1], south.z]),
    ...spots.map((at) => beam(K.frame, [at, canopyY(back(at)) - rib[1] / 2, back(at)], [at, canopyY(z[0]) - rib[1] / 2, z[0]], rib)),
    ...purlins.map((at) => along(at, purlin)),
    along(z[0], edge),
    along(south.z, edge, south.x),
  ];
}

function southDeck() {
  const { x, y, z, rail, posts, post: { z: at, radius, sides }, room } = C.deck;
  const { glass, wall, roof } = C.bay;
  return [
    slab(K.concrete, x, y, z),
    ...campusRail(rail),
    ...posts.map((spot) => post(K.concrete, radius, y[0], [spot, 0, at], sides)),
    ...pane(glass),
    ...pane(C.drumWindow, "mosLit"),
    slab(K.concrete, wall, glass.y, z),
    slab(K.concrete, roof.x, roof.y, roof.z),
    slab(K.wall, room.x, [0, y[0]], [room.z[0], room.z[0] + room.thick]),
    slab(K.wall, [room.x[1] - room.thick, room.x[1]], [0, y[0]], room.z),
    ...room.windows.flatMap((span) => pane({ x: span, y: room.y, z: room.z[0] - 0.04, cols: 4 })),
    ...C.windows.flatMap((spec) => pane({ ...spec, z: C.windowZ })),
  ];
}

function planter() {
  const { x, z, height, rim, soil, back } = C.planter;
  return [
    slab(L.old, x, [0, height], [z[0], z[0] + rim]),
    slab(L.old, x, [0, height], [z[1] - rim, z[1]]),
    ...x.map((at, index) => slab(L.old, [at, at + (index ? -rim : rim)], [0, height], z)),
    slab("mosSoil", x, [0, soil], [z[0] + rim, z[1] - rim]),
    slab(L.old, back.x, back.y, back.z),
  ];
}

export function campusPieces() {
  return [...slopeFloor(), ...concreteBox(), ...northTerraces(), ...stairPieces(), ...canopy(), ...southDeck(), ...planter(), ...southEndPieces()];
}
