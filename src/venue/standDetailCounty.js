import { box } from "../city/landmarkParts.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { aisle, blocksOf, slopeRail, spread, straightRail } from "./standDetailParts.js";
import { doorway, onWall } from "./standDressParts.js";
import { STANDS } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);
const DETAIL = STAND_DETAIL.county;

function wing(spec, style, shape, side) {
  const inner = side * (spec.centre / 2);
  const middle = inner + (side * spec.wing) / 2;
  const band = spec.wing / style.bands.length;
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  return [
    aisle(inner + (side * STAND_DETAIL.aisle.width) / 2, shape),
    ...Array.from({ length: style.bands.length - 1 }, (_, index) => aisle(inner + side * band * (index + 1), shape)).flat(),
    ...blocksOf(middle, spec.wing, DETAIL.doors.wing).middles.flatMap((x) => doorway(x, onWall(STAND_DETAIL.frontFace), { leaf: "shutter", frame: "wallGrey" })),
    ...straightRail(spec.wing, middle, top + STANDS.rail.height, run + 0.15, STAND_DETAIL.topRail),
    ...backWindows(middle, spec.wing, run + 0.3),
  ].flat();
}

function backWindows(centre, length, depth) {
  const { every, size, lifts, proud } = DETAIL.backWindows;
  const count = Math.floor(length / every);
  const xs = blocksOf(centre, length, count).middles;
  return lifts.flatMap((lift) => xs.map((x) => box("window", [size[0], size[1], proud * 2], [x, lift, depth])));
}

function entrance(spec, style) {
  const { side, from, to, depth, height, thick, post, color } = DETAIL.canopy;
  const front = spec.rows * STANDS.tread - style.centre.depth;
  const [near, far] = [side * from, side * to];
  const edge = front - depth;
  const { height: railHeight, bar, posts, inset } = DETAIL.stairRail;
  const stairs = style.stairs;
  return [
    box(paintKey(color), [Math.abs(far - near), thick, depth], [(near + far) / 2, height, front - depth / 2]),
    ...[near + (side * post) / 2, far - (side * post) / 2].map((x) => box(paintKey(color), [post, height, post], [x, 0, edge + post / 2])),
    ...doorway((near + far) / 2, onWall(front), { leaf: "glassDoor", frame: "wallGrey" }),
    ...SIDES.flatMap((rail) => {
      const x = rail * (stairs.width / 2 - inset);
      return slopeRail([x, style.base, front], [x, style.base / DETAIL.stairSteps, STAND_DETAIL.frontFace - stairs.run], { height: railHeight, bar }, posts);
    }),
  ];
}

function roofRibs(spec, style) {
  const { height, span, depth, overhang } = style.roof;
  const { every, size, crossEvery } = DETAIL.ribs;
  const centre = spec.rows * STANDS.tread - depth / 2 + DETAIL.roofLip - overhang / 2;
  const [width, deep] = size;
  return [
    ...spread(Math.round(span / every) + 1, -span / 2 + width, span / 2 - width).map((x) => box("concrete", [width, deep, depth], [x, height - deep, centre])),
    ...spread(Math.round(depth / crossEvery) + 1, centre - depth / 2 + width, centre + depth / 2 - width).map((z) => box("concrete", [span, deep, width], [0, height - deep, z])),
  ];
}

export function countyDetail(spec) {
  const style = STANDS.county;
  const shape = { rows: spec.rows, riser: style.riser, base: style.base, tread: STANDS.tread };
  return [...SIDES.flatMap((side) => wing(spec, style, shape, side)), ...entrance(spec, style), ...roofRibs(spec, style), ...backWindows(0, spec.centre, spec.rows * STANDS.tread)];
}
