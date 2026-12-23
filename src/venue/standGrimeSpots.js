import { DRESS, GRIME } from "./standDressConfig.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { STANDS } from "./venueKitConfig.js";
import { FCU_STAND } from "./fcuStandConfig.js";
import { STAND_ROOF } from "./standBackConfig.js";

const ALONG_X = Object.freeze([1, 0, 0]);
const ALONG_Z = Object.freeze([0, 0, 1]);
const TO_FIELD = Object.freeze([0, 0, -1]);
const FACE = STAND_DETAIL.frontFace;

const TO_BACK = Object.freeze([0, 0, 1]);
const frontal = (left, right, bottom, height, z, mode) => ({ from: [left, bottom, z], along: ALONG_X, normal: TO_FIELD, length: right - left, height, mode });
const rearward = (left, right, bottom, height, z, mode) => ({ ...frontal(left, right, bottom, height, z, mode), normal: TO_BACK });
const sideways = (x, side, front, back, bottom, height, mode) => ({ from: [x, bottom, front], along: ALONG_Z, normal: [side, 0, 0], length: back - front, height, mode });

// 見 docs/技術規範.md 第 9 節第 198 條「看台污漬」。
function campus() {
  const { half, deck, parapet, base, roof, house, depth, seats, rail } = FCU_STAND;
  const top = deck + seats.rows * seats.riser;
  const [near, lipTop] = [roof.front, roof.top[0]];
  return [
    frontal(-roof.half, roof.half, lipTop - roof.lip[1], roof.lip[1], near, "streak"),
    frontal(-half, half, base.beam.low, base.beam.high - base.beam.low, -base.beam.out, "streak"),
    ...[-1, 1].flatMap((side) => [
      frontal(side < 0 ? -half : seats.outer, side < 0 ? -seats.outer : half, top, parapet.height, depth, "streak"),
      frontal(side < 0 ? -house.half : house.banner.size[0] / 2, side < 0 ? -house.banner.size[0] / 2 : house.half, house.banner.lift, house.high - house.banner.lift - rail.height, roof.wall, "streak"),
      sideways(side * half, side, 0, depth, 0, GRIME.splash.height * 2, "splash"),
    ]),
  ];
}

function county(spec) {
  const style = STANDS.county;
  const total = spec.centre + 2 * spec.wing;
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  const { skin, level, slab } = DRESS.county.walkway;
  const front = run - style.centre.depth - skin;
  const underWalk = level - slab;
  const { half, back } = STAND_ROOF;
  return [
    rearward(-half, half, back.low, back.high - back.low, back.z, "streak"),
    frontal(-spec.centre / 2, spec.centre / 2, 0, underWalk, front, "streak"),
    frontal(-total / 2, total / 2, 0, GRIME.splash.height, FACE, "splash"),
    frontal(-total / 2, total / 2, style.base - GRIME.drip, GRIME.drip, FACE, "streak"),
  ];
}

const STYLES = Object.freeze({ campus, county });

export const grimeSpots = (stand) => (Object.hasOwn(STYLES, stand.style) ? STYLES[stand.style](stand) : []);
