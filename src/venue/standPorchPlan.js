import { DRESS } from "./standDressConfig.js";
import { STANDS } from "./venueKitConfig.js";

const PORCH = DRESS.county.porch;

export function porchFlights(spec) {
  const { rise, tread, width, gap } = PORCH;
  const count = Math.round(DRESS.county.walkway.level / rise);
  const run = count * tread;
  const edge = spec.centre / 2;
  return {
    count,
    flights: [-1, 1].map((side) => ({ top: side * edge, bottom: side * (edge + run), near: -gap - width, far: -gap })),
  };
}

export function sideStairSpans(spec) {
  const { sides, width, wall } = DRESS.county.sideStairs;
  const end = spec.centre / 2 + spec.wing;
  const run = spec.rows * STANDS.tread;
  return sides.map((side) => ({ side, inner: side * end, outer: side * (end + width + wall), near: 0, far: run }));
}
