import { beam, box, piece, plate } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { WEST_GATE } from "./westGateConfig.js";

// 見 docs/技術規範.md 第 9 節第 172 條。
const DEG = Math.PI / 180;
const ARC_STEP = 15;

function arcPoints({ arc: [cx, cz], radius, from, to }) {
  const count = Math.max(1, Math.ceil(Math.abs(to - from) / ARC_STEP));
  return Array.from({ length: count + 1 }, (_, index) => {
    const angle = (from + ((to - from) * index) / count) * DEG;
    return [cx + radius * Math.cos(angle), cz + radius * Math.sin(angle)];
  });
}

export const expandPath = (items) => items.flatMap((item) => (item.arc ? arcPoints(item) : [item]));

const pairsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

function kerbPieces() {
  const { width, height } = WEST_GATE.kerb;
  return WEST_GATE.kerbs.flatMap((items) => pairsOf(expandPath(items)).map(([a, b]) => beam("westRed", [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [width, height])));
}

function surfacePieces() {
  const { asphalt, sidewalks, paving, setts } = WEST_GATE;
  return [
    ...asphalt.rings.map((ring) => piece("westAsphalt", metricShape(expandPath(ring), asphalt.lift, 1))),
    piece(setts.look, metricShape(expandPath(setts.ring), setts.lift, 1)),
    ...sidewalks.map(({ look, ring }) => piece(look, metricShape(expandPath(ring), paving.lift, 1))),
  ];
}

function flat(look, [x0, x1], [z0, z1], lift = 0) {
  const { y, thick } = WEST_GATE.paint;
  return box(look, [Math.abs(x1 - x0), thick, Math.abs(z1 - z0)], [(x0 + x1) / 2, y - thick + lift, (z0 + z1) / 2]);
}

function stripesOf([from, to], { bar, gap, rim }) {
  const count = Math.floor((to - from - rim * 2 + gap) / (bar + gap));
  return Array.from({ length: count }, (_, index) => from + rim + index * (bar + gap)).map((start) => [start, start + bar]);
}

function crossingPieces({ x, z, bars }) {
  const { crossing, paint } = WEST_GATE;
  const lift = paint.thick / 2;
  const stripes = bars === "x" ? stripesOf(z, crossing).map((span) => flat("westWhite", x, span, lift)) : stripesOf(x, crossing).map((span) => flat("westWhite", span, z, lift));
  return [flat("westGreen", x, z), ...stripes];
}

function centreLinePieces() {
  const { centreLine: { x, z, width, gap }, paint } = WEST_GATE;
  const offset = (gap + width) / 2;
  return [-1, 1].map((side) => flat("westYellow", x, [z + side * offset - width / 2, z + side * offset + width / 2], paint.thick));
}

function wordPieces() {
  const { y, thick } = WEST_GATE.paint;
  return WEST_GATE.words.map(({ key, at, size, yaw }) => plate(key, size, [at[0], y + thick, at[1]], yaw, -Math.PI / 2));
}

function accordionPieces() {
  const { from, to, height, folds, bar, rail, look } = WEST_GATE.accordion;
  const point = (share, y) => [from[0] + (to[0] - from[0]) * share, y, from[1] + (to[1] - from[1]) * share];
  const shares = Array.from({ length: folds + 1 }, (_, index) => index / folds);
  const uprights = shares.map((share) => beam(look, point(share, 0), point(share, height), [bar, bar]));
  const lattice = shares.slice(1).flatMap((share, index) => [beam(look, point(shares[index], rail), point(share, height - rail), [bar, bar]), beam(look, point(shares[index], height - rail), point(share, rail), [bar, bar])]);
  const rails = [rail / 2, height - rail / 2].map((y) => beam(look, point(0, y), point(1, y), [rail, rail]));
  return [...uprights, ...lattice, ...rails];
}

function boxPieces() {
  const { from, along, count, size: [wide, tall, deep], gap, band, over, look, bandLook } = WEST_GATE.boxes;
  return Array.from({ length: count }, (_, index) => {
    const reach = index * (wide + gap) + wide / 2;
    const [x, z] = [from[0] + along[0] * reach, from[1] + along[1] * reach];
    return [box(bandLook, [deep + over * 2, band, wide + over * 2], [x, 0, z]), box(look, [deep, tall - band, wide], [x, band, z])];
  }).flat();
}

export function westGatePieces() {
  return [...surfacePieces(), ...kerbPieces(), ...WEST_GATE.crossings.flatMap(crossingPieces), ...centreLinePieces(), ...wordPieces(), ...accordionPieces(), ...boxPieces()];
}

export function westGatePoints() {
  return WEST_GATE.kerbs.flatMap(expandPath);
}
