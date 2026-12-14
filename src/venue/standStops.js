import { DRESS } from "./standDressConfig.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { STANDS } from "./venueKitConfig.js";

const SIDES = Object.freeze([-1, 1]);
export function frontStairSpan(spec) {
  const { rise, tread, inset } = DRESS.campus.frontStairs;
  const count = Math.round(STANDS.campus.base / rise);
  const top = spec.centre / 2 - inset;
  return { count, top, bottom: top + count * tread };
}

const rect = (left, right, near, far) => [[left, near], [right, near], [right, far], [left, far]];

function campus(spec) {
  const { width, gap } = DRESS.campus.frontStairs;
  const { top, bottom } = frontStairSpan(spec);
  const ends = STAND_DETAIL.campus.stairs;
  const end = spec.centre / 2 + spec.wing;
  const run = ends.tread * Math.round(STANDS.campus.base / ends.rise);
  return SIDES.flatMap((side) => [
    rect(Math.min(side * top, side * bottom), Math.max(side * top, side * bottom), -gap - width, -gap),
    rect(Math.min(side * end, side * (end + run)), Math.max(side * end, side * (end + run)), ends.gap, ends.gap + ends.width),
  ]);
}

function county() {
  const { width, run } = STANDS.county.stairs;
  return [rect(-width / 2, width / 2, STAND_DETAIL.frontFace - run, STAND_DETAIL.frontFace)];
}

const STYLES = Object.freeze({ campus, county });

export function standStops(stand) {
  if (!Object.hasOwn(STYLES, stand.style)) return [];
  const [cos, sin] = [Math.cos(stand.yaw), Math.sin(stand.yaw)];
  const spot = ([lx, lz]) => [stand.x + lx * cos + lz * sin, stand.z - lx * sin + lz * cos];
  return STYLES[stand.style](stand).map((ring) => ring.map(spot));
}
