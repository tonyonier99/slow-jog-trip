import { beam, box, post } from "../city/landmarkParts.js";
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
  const { every, pole, tube, size, inset, colors } = DETAIL.flags;
  return sections(spec)
    .filter((section) => section.side)
    .flatMap(({ x, length }) => {
      const count = Math.floor((length - 2 * inset) / every) + 1;
      return [
        ...straightRail(length, x, level, depth, STAND_DETAIL.topRail),
        ...spread(count, x - length / 2 + inset, x + length / 2 - inset).flatMap((at, index) => flag(at, level, depth, index, { pole, tube, size, colors })),
      ];
    });
}

function flag(x, level, depth, index, { pole, tube, size, colors }) {
  return [post("white", tube, pole, [x, level, depth], 6), box(paintKey(colors[index % colors.length]), size, [x + size[0] / 2, level + pole - size[1], depth])];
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

function roofFlags(spec, style) {
  const { front, overhang, thick } = style.roof;
  const { every, inset } = DETAIL.flags;
  const span = spec.centre + 2;
  const count = Math.floor((span - 2 * inset) / every) + 1;
  return spread(count, -span / 2 + inset, span / 2 - inset).flatMap((x, index) => flag(x, front + thick / 2, -overhang + inset, index, DETAIL.flags));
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
    ...roofFlags(spec, style),
  ];
}
