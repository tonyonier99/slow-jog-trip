import { beam, box } from "../city/landmarkParts.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { aisle, blocksOf, slopeRail, spread, straightRail } from "./standDetailParts.js";
import { STANDS } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);
const DETAIL = STAND_DETAIL.campus;

export const campusUnderside = () => paintKey(DETAIL.underside.color);

function sections(spec) {
  const wingAt = (side) => side * (spec.centre / 2 + spec.wing / 2);
  return [{ x: 0, length: spec.centre }, ...SIDES.map((side) => ({ x: wingAt(side), length: spec.wing, side }))];
}

function seating(spec, shape) {
  return sections(spec).flatMap(({ x, length }) => blocksOf(x, length, Math.max(1, Math.round(length / DETAIL.aisleEvery))).edges.map((edge) => aisle(edge, shape)).flat());
}

function wingTops(spec, level, depth) {
  return sections(spec)
    .filter((section) => section.side)
    .flatMap(({ x, length }) => straightRail(length, x, level, depth, STAND_DETAIL.topRail));
}

function endStairs(spec, base) {
  const { width, rise, tread, gap, rail, bar, posts } = DETAIL.stairs;
  const count = Math.round(base / rise);
  const end = spec.centre / 2 + spec.wing;
  const sides = [gap, gap + width];
  return SIDES.flatMap((side) => [
    ...Array.from({ length: count }, (_, index) => box("concrete", [tread, rise * (count - index), width], [side * (end + tread * (index + 0.5)), 0, gap + width / 2])),
    ...sides.flatMap((z) => slopeRail([side * end, base, z], [side * (end + tread * count), 0, z], { height: rail, bar }, posts)),
  ]);
}

function roofLine(style, depth) {
  const { back, front, overhang } = style.roof;
  return (z) => back + ((front - back) * (depth - z)) / (depth + overhang);
}

function roofUnder(spec, style, depth) {
  const { back, front, overhang, thick, rib } = style.roof;
  const level = roofLine(style, depth);
  const span = spec.centre + 2;
  const [width, height] = DETAIL.crossBeams.size;
  const ribDepth = (share) => rib[1] + (style.roof.ribFront - rib[1]) * share;
  const beams = DETAIL.crossBeams.shares.map((share) => {
    const z = depth - (depth + overhang) * share;
    return { z, bottom: level(z) - ribDepth(share) - height / 2 };
  });
  const speakers = spread(Math.round(spec.centre / DETAIL.speakers.every) + 1, -spec.centre / 2, spec.centre / 2);
  const { size, hang, rod, color } = DETAIL.speakers;
  const lead = beams[beams.length - 1];
  const sheet = DETAIL.underside;
  return [
    beam(paintKey(sheet.sheet), [0, back - thick / 2 - sheet.gap, depth], [0, front - thick / 2 - sheet.gap, -overhang], [span, sheet.thick]),
    ...beams.map(({ z, bottom }) => box(campusUnderside(), [span, height, width], [0, bottom, z])),
    ...speakers.flatMap((x) => [
      box("steel", [rod, hang, rod], [x, lead.bottom - hang, lead.z]),
      box(paintKey(color), size, [x, lead.bottom - hang - size[1], lead.z]),
    ]),
  ];
}

export function campusDetail(spec) {
  const style = STANDS.campus;
  const shape = { rows: spec.rows, riser: style.riser, base: style.base, tread: STANDS.tread };
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  return [
    ...seating(spec, shape),
    ...wingTops(spec, top + STANDS.rail.height, run + 0.15),
    ...endStairs(spec, style.base),
    ...roofUnder(spec, style, run + style.back),
  ];
}
