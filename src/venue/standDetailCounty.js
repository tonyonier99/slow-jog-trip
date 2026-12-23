import { STAND_DETAIL } from "./standDetailConfig.js";
import { aisle } from "./standDetailParts.js";
import { STANDS } from "./venueKitConfig.js";

const SIDES = Object.freeze([-1, 1]);
const DETAIL = STAND_DETAIL.county;

function wing(spec, style, shape, side) {
  const inner = side * (spec.centre / 2);
  const band = spec.wing / style.bands.length;
  return [
    aisle(inner + (side * STAND_DETAIL.aisle.width) / 2, shape, DETAIL.handrail),
    ...Array.from({ length: style.bands.length - 1 }, (_, index) => aisle(inner + side * band * (index + 1), shape, DETAIL.handrail)).flat(),
  ].flat();
}

export function countyDetail(spec) {
  const style = STANDS.county;
  const shape = { rows: spec.rows, riser: style.riser, base: style.base, tread: STANDS.tread };
  return [...SIDES.flatMap((side) => wing(spec, style, shape, side))];
}
