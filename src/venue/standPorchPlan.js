import { DRESS } from "./standDressConfig.js";
import { STANDS } from "./venueKitConfig.js";

const STYLE = STANDS.county;
const PORCH = DRESS.county.porch;

const walkwayFront = (spec) => spec.rows * STANDS.tread - STYLE.centre.depth - DRESS.county.walkway.depth;

export function porchFlights(spec) {
  const { rise, tread, width, gap } = PORCH;
  const count = Math.round(DRESS.county.walkway.level / rise);
  const run = count * tread;
  const front = walkwayFront(spec);
  const blueTop = PORCH.blueTop;
  const greyTop = spec.centre / 2;
  return {
    count,
    blue: { top: blueTop, bottom: blueTop - run, near: front - width, far: front },
    grey: { top: greyTop, bottom: greyTop + run, near: -gap - width, far: -gap },
  };
}

export function sideStairSpans(spec) {
  const { width, wall } = DRESS.county.sideStairs;
  const end = spec.centre / 2 + spec.wing;
  const run = spec.rows * STANDS.tread;
  return [-1, 1].map((side) => ({ side, inner: side * end, outer: side * (end + width + wall), near: 0, far: run }));
}
