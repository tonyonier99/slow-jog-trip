import { beam, box, disc, piece, post, posed } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { NORTH_KIT as K } from "./northSideConfig.js";

// 文華路西安街口（A27、A29）。規則見 docs/技術規範.md 第 9 節第 206 條「西北角」。
const span = ([a, b]) => ({ size: Math.abs(b - a), mid: (a + b) / 2 });
const steps = (from, to, every) => {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
};

function block(look, x, z, [low, high]) {
  const [sx, sz] = [span(x), span(z)];
  return box(look, [sx.size, high - low, sz.size], [sx.mid, low, sz.mid]);
}

function towerPieces({ core, x, z, top, glass, bar, every, floors, size }) {
  const uprightsNorth = steps(...x, every).map((at) => box(bar, [size, top, size], [at, 0, z[0]]));
  const bands = steps(0, top, floors).map((y) => block(bar, [x[0] - 0.03, x[1] + 0.03], [z[0] - 0.03, z[1]], [y, y + 0.05]));
  return [block(core.look, core.x, core.z, [0, top]), block(glass, x, z, [0, top]), ...uprightsNorth, ...bands];
}

function railPieces({ x: [x0, x1], z }, y, { height, every, bar, cap, look }) {
  const runs = [[[x0, z], [x1, z]], [[x0, z], [x0, z + 1.6]]];
  const bars = runs.flatMap(([a, b]) => {
    const count = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / every);
    return Array.from({ length: count + 1 }, (_, index) => box(look, [bar, height, bar], [a[0] + ((b[0] - a[0]) * index) / count, y, a[1] + ((b[1] - a[1]) * index) / count]));
  });
  return [...bars, ...runs.map(([a, b]) => beam(look, [a[0], y + height, a[1]], [b[0], y + height, b[1]], [cap, cap]))];
}

function balconyPieces({ balconies: { x, z, ys, slab, look }, rail }) {
  return ys.flatMap((y) => [block(look, x, z, [y - slab, y]), ...railPieces({ x, z: z[0] + 0.06 }, y, rail)]);
}

function ledgePieces({ ledges: { x, z, ys }, rail }) {
  return ys.flatMap((y) => [block("northKerb", x, z, [y - 0.25, y]), ...[1, 0.72, 0.44, 0.16].map((share) => beam(rail.look, [x[0], y + rail.height * share, z[0]], [x[0], y + rail.height * share, z[1]], [rail.cap, rail.cap]))]);
}

function doorPieces({ door: { x, y, bars, look, frame }, wall }) {
  const face = wall.z - 0.12;
  return [block(look, x, [face, face + 0.06], y), ...steps(...x, (x[1] - x[0]) / bars).map((at) => box(frame, [0.06, y[1] - y[0], 0.05], [at, y[0], face])), box(frame, [x[1] - x[0], 0.07, 0.05], [span(x).mid, 2.1, face])];
}

function tubPieces({ at: [x, z], trunk }, { radius, height, sides, look, trunk: girth, trunkLook }) {
  const pot = [post(look, radius * 0.9, height, [x, 0, z], sides, radius)];
  return trunk ? [...pot, beam(trunkLook, [x, height, z], [x - trunk.lean, height + trunk.height, z + trunk.lean], [girth * 2, girth * 2])] : pot;
}

function potPieces([x, z]) {
  const { radius, height, sides, look, leaf } = K.pot;
  return [post(look, radius * 0.75, height, [x, 0, z], sides, radius), post(leaf.look, leaf.radius, leaf.height, [x, height, z], sides, leaf.radius * 0.5)];
}

function mirrorPieces({ at: [x, z], height, radius, yaw }) {
  const pole = Array.from({ length: 8 }, (_, index) => post(index % 2 ? "northBlack" : "northYellow", 0.05, height / 8, [x, (index * height) / 8, z], 8));
  const face = [disc("northOrange", radius + 0.05, 0.05, [0, 0, 0], 20), disc("northPale", radius, 0.08, [0, 0, 0.03], 20)];
  return [...pole, ...face.map((item) => posed(item, { yaw: -yaw, at: [x, height, z] }))];
}

function signPieces({ at: [x, z], height, plate, ring }) {
  const west = (item, y) => posed(item, { yaw: -Math.PI / 2, at: [x - 0.1, y, z] });
  return [
    post("northConcrete", 0.13, height, [x, 0, z], K.lamp.sides, 0.1),
    box("northGreen", [0.05, 0.42, 1.15], [x - 0.12, plate.y, z]),
    west(disc("northOrange", ring.radius, 0.03, [0, 0, 0], 20), ring.y),
    west(disc("northWhite", ring.radius * 0.72, 0.04, [0, 0, 0.01], 20), ring.y),
  ];
}

const pairsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

export function cornerPieces(spec) {
  const { slab, wall, plaza, apron } = spec;
  return [
    block(slab.look, slab.x, slab.z, [0, slab.top]),
    block(wall.look, wall.x, [wall.z, wall.z + 0.12], [0, wall.top]),
    ...towerPieces(spec.tower),
    ...ledgePieces(spec),
    ...balconyPieces(spec),
    ...doorPieces(spec),
    piece(plaza.look, metricShape(plaza.ring, K.walkLift, 1)),
    piece("northSlab", metricShape(apron, K.gutterLift, 1)),
    ...pairsOf(plaza.edge).map(([a, b]) => beam(plaza.kerb.look, [a[0], plaza.kerb.height / 2, a[1]], [b[0], plaza.kerb.height / 2, b[1]], [plaza.kerb.width, plaza.kerb.height])),
    ...plaza.strips.map(([a, b]) => beam(plaza.kerb.look, [a[0], K.walkLift, a[1]], [b[0], K.walkLift, b[1]], [plaza.strip, 0.02])),
    ...spec.tubs.flatMap((tub) => tubPieces(tub, spec.tub)),
    ...spec.pots.flatMap(potPieces),
    ...mirrorPieces(spec.mirror),
    ...signPieces(spec.signPole),
  ];
}
