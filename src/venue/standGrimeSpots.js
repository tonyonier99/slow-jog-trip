import { DRESS, GRIME } from "./standDressConfig.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { STANDS } from "./venueKitConfig.js";

const ALONG_X = Object.freeze([1, 0, 0]);
const ALONG_Z = Object.freeze([0, 0, 1]);
const TO_FIELD = Object.freeze([0, 0, -1]);
const FACE = STAND_DETAIL.frontFace;

const TO_BACK = Object.freeze([0, 0, 1]);
const frontal = (left, right, bottom, height, z, mode) => ({ from: [left, bottom, z], along: ALONG_X, normal: TO_FIELD, length: right - left, height, mode });
const rearward = (left, right, bottom, height, z, mode) => ({ ...frontal(left, right, bottom, height, z, mode), normal: TO_BACK });
const sideways = (x, side, front, back, bottom, height, mode) => ({ from: [x, bottom, front], along: ALONG_Z, normal: [side, 0, 0], length: back - front, height, mode });

function campus(spec) {
  const style = STANDS.campus;
  const total = spec.centre + 2 * spec.wing;
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  const { front, overhang } = style.roof;
  const { height, thick, drop } = DRESS.campus.fascia;
  const span = spec.centre + 2;
  const wingRail = STANDS.rail.height;
  return [
    frontal(-span / 2, span / 2, front - drop, height, -overhang - thick, "streak"),
    frontal(-total / 2, total / 2, 0, GRIME.splash.height, FACE, "splash"),
    frontal(-spec.centre / 2, spec.centre / 2, top, style.centreWall - top, run, "streak"),
    ...[-1, 1].flatMap((side) => [
      frontal(side < 0 ? -total / 2 : spec.centre / 2, side < 0 ? -spec.centre / 2 : total / 2, top, wingRail, run, "streak"),
      sideways(side * (total / 2), side, 0, run, 0, GRIME.splash.height * 2, "splash"),
    ]),
  ];
}

function county(spec) {
  const style = STANDS.county;
  const total = spec.centre + 2 * spec.wing;
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  const { height, thick, span, depth, overhang } = style.roof;
  const roofCentre = run - depth / 2 + STAND_DETAIL.county.roofLip - overhang / 2;
  const roofTop = height + thick + DRESS.county.parapet.height;
  const { skin, level, slab } = DRESS.county.walkway;
  const front = run - style.centre.depth - skin;
  const underWalk = level - slab;
  const backFace = run + GRIME.wingBack;
  return [
    frontal(-span / 2, span / 2, height, roofTop - height, roofCentre - depth / 2, "streak"),
    ...[-1, 1].map((side) => sideways(side * (span / 2), side, roofCentre - depth / 2, roofCentre + depth / 2, height, roofTop - height, "streak")),
    frontal(-spec.centre / 2, spec.centre / 2, 0, underWalk, front, "streak"),
    frontal(-total / 2, total / 2, 0, GRIME.splash.height, FACE, "splash"),
    frontal(-total / 2, total / 2, style.base - GRIME.drip, GRIME.drip, FACE, "streak"),
    ...[-1, 1].map((side) => rearward(side < 0 ? -total / 2 : spec.centre / 2, side < 0 ? -spec.centre / 2 : total / 2, top - GRIME.drip, GRIME.drip, backFace, "streak")),
  ];
}

const STYLES = Object.freeze({ campus, county });

export const grimeSpots = (stand) => (Object.hasOwn(STYLES, stand.style) ? STYLES[stand.style](stand) : []);
