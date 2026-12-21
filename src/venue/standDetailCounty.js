import { beam, box } from "../city/landmarkParts.js";
import { paintKey } from "./venueMaterials.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { aisle, blocksOf, spread, straightRail } from "./standDetailParts.js";
import { doorway, onWall } from "./standDressParts.js";
import { STANDS } from "./venueKitConfig.js";

const SIDES = Object.freeze([-1, 1]);
const DETAIL = STAND_DETAIL.county;

function wing(spec, style, shape, side) {
  const inner = side * (spec.centre / 2);
  const middle = inner + (side * spec.wing) / 2;
  const band = spec.wing / style.bands.length;
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  return [
    aisle(inner + (side * STAND_DETAIL.aisle.width) / 2, shape, DETAIL.handrail),
    ...Array.from({ length: style.bands.length - 1 }, (_, index) => aisle(inner + side * band * (index + 1), shape, DETAIL.handrail)).flat(),
    ...blocksOf(middle, spec.wing, DETAIL.doors.wing).middles.flatMap((x) => doorway(x, onWall(STAND_DETAIL.frontFace), { leaf: "shutter", frame: "wallGrey" })),
    ...straightRail(spec.wing, middle, top, run + DETAIL.backWall.rail, DETAIL.topRail),
    ...backWindows(middle, spec.wing, run + DETAIL.backWall.windows),
  ].flat();
}

function backWindows(centre, length, depth) {
  const { every, size, lifts, proud, bars, bar } = DETAIL.backWindows;
  const count = Math.floor(length / every);
  const xs = blocksOf(centre, length, count).middles;
  const grille = (x, lift) => Array.from({ length: bars }, (_, index) => x - size[0] / 2 + (size[0] * (index + 1)) / (bars + 1)).map((bx) => box("steel", [bar, size[1], bar], [bx, lift, depth + proud + bar / 2]));
  return lifts.flatMap((lift) => xs.flatMap((x) => [box("window", [size[0], size[1], proud * 2], [x, lift, depth]), ...grille(x, lift)]));
}

function entrance(spec, style) {
  const { side, from, to } = DETAIL.entrance;
  const front = spec.rows * STANDS.tread - style.centre.depth;
  return doorway((side * (from + to)) / 2, onWall(front), { leaf: "glassDoor", frame: "wallGrey" });
}

function roofRibs(spec, style) {
  const { height, span, depth, overhang } = style.roof;
  const { every, size, crossEvery } = DETAIL.ribs;
  const steel = paintKey(DETAIL.truss.color);
  const centre = spec.rows * STANDS.tread - depth / 2 + DETAIL.roofLip - overhang / 2;
  const [width, deep] = size;
  return [
    ...spread(Math.round(span / every) + 1, -span / 2 + width, span / 2 - width).map((x) => box(steel, [width, deep, depth], [x, height - deep, centre])),
    ...spread(Math.round(depth / crossEvery) + 1, centre - depth / 2 + width, centre + depth / 2 - width).map((z) => box(steel, [span, deep, width], [0, height - deep, z])),
    ...frontTruss(span, height, centre - depth / 2 + width, steel),
  ];
}

function frontTruss(span, height, z, steel) {
  const { depth, member } = DETAIL.truss;
  const { every } = DETAIL.ribs;
  const xs = spread(Math.round(span / every) + 1, -span / 2, span / 2);
  const low = height - depth;
  return [
    box(steel, [span, member, member], [0, low, z]),
    ...xs.slice(1).map((x, index) => (index % 2 === 0 ? beam(steel, [xs[index], low, z], [x, height, z], [member, member]) : beam(steel, [xs[index], height, z], [x, low, z], [member, member]))),
    ...xs.map((x) => box(steel, [member, depth, member], [x, low, z])),
  ];
}

export function countyDetail(spec) {
  const style = STANDS.county;
  const shape = { rows: spec.rows, riser: style.riser, base: style.base, tread: STANDS.tread };
  return [...SIDES.flatMap((side) => wing(spec, style, shape, side)), ...entrance(spec, style), ...roofRibs(spec, style), ...backWindows(0, spec.centre, spec.rows * STANDS.tread)];
}
