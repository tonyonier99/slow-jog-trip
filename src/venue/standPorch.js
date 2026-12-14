import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { DRESS } from "./standDressConfig.js";
import { slopeRail } from "./standDetailParts.js";
import { porchFlights, sideStairSpans } from "./standPorchPlan.js";
import { STANDS } from "./venueKitConfig.js";

const PORCH = DRESS.county.porch;

function flight(material, { top, bottom, near, far }, count) {
  const level = DRESS.county.walkway.level;
  const step = (bottom - top) / count;
  return Array.from({ length: count }, (_, index) => box(material, [Math.abs(step), (level * (count - index)) / count, far - near], [top + step * (index + 0.5), 0, (near + far) / 2]));
}

function flightRail({ top, bottom, near }, inset) {
  const { rail, bar, posts } = PORCH;
  const level = DRESS.county.walkway.level;
  const z = near + inset;
  return slopeRail([top, level, z], [bottom, 0, z], { height: rail, bar }, posts);
}

function sideStair(spec, { side, inner, outer, far }) {
  const { width, wall, posts } = DRESS.county.sideStairs;
  const { riser, base } = STANDS.county;
  const middle = inner + (side * width) / 2;
  const edge = outer - (side * wall) / 2;
  const steps = Array.from({ length: spec.rows }, (_, index) => box("concrete", [width, base + (index + 1) * riser, STANDS.tread], [middle, 0, (index + 0.5) * STANDS.tread]));
  const top = base + spec.rows * riser;
  return [
    ...steps,
    box("wallGrey", [wall, base, far], [edge, 0, far / 2]),
    ...[outer, outer - side * wall].map((x) => metricGrid("wallGrey", [[[x, base, 0], [x, base, far]], [[x, base + PORCH.rail, 0], [x, top + PORCH.rail, far]]], [x === outer ? side : -side, 0, 0])),
    beam("wallGrey", [edge, base + PORCH.rail, 0], [edge, top + PORCH.rail, far], [wall, PORCH.bar]),
    ...slopeRail([inner + (side * PORCH.bar) / 2, base, 0], [inner + (side * PORCH.bar) / 2, top, far], { height: PORCH.rail, bar: PORCH.bar }, posts),
  ];
}

export function countyPorch(spec) {
  const { blue, grey, count } = porchFlights(spec);
  return [...flight("blueStep", blue, count), ...flight("concrete", grey, count), ...flightRail(blue, PORCH.bar), ...flightRail(grey, PORCH.bar), ...sideStairSpans(spec).flatMap((span) => sideStair(spec, span))];
}
