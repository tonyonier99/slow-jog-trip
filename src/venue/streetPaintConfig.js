import { WENHWA } from "../city/wenhwaStreetConfig.js";
import { MINQUAN_MARKS } from "./minquanConfig.js";
import { NORTH_PAINT } from "./northSideConfig.js";
import { STREETSIDE_MARKS } from "./meilunStreetside.js";
import { CAMPUS_BLACK, CAMPUS_RED, CAMPUS_ROW, XINYI_CORNER_MARKS } from "./xinyiBackConfig.js";
import { COAST_NORTH_MARKS } from "./coastNorthConfig.js";
import { JUNCTION_MINT } from "./fifthJunctionConfig.js";
import { MINWU_CARS, MINWU_CROSSING, MINWU_LINES } from "./minwuStreetConfig.js";
import { LANE_CARS, LANE_LINES } from "./laneStreetConfig.js";
import { SEVENTH_CARS, SEVENTH_LINES, SEVENTH_WORD } from "./seventhStreetConfig.js";
import { EIGHTH_CARS, EIGHTH_LINES } from "./eighthStreetConfig.js";
import { SIXTH_CARS, SIXTH_LINES, SIXTH_STOP } from "./sixthStreetConfig.js";
import { COAST_BOX, COAST_LINES, COAST_PARKED } from "./coastRoadConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const mark = (kind, from, to, width, pitch = 0, tone = null, filled = null, park = null) => Object.freeze({ kind, from: at(...from), to: at(...to), width, pitch, tone, filled: filled ? Object.freeze(filled) : null, park });

export const CURB_PARKING = Object.freeze({
  salt: 61,
  wobble: 0.25,
  kinds: Object.freeze({
    scooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 0.8 }),
    darkScooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 1, keepTint: true, tints: Object.freeze([0x1c1d20, 0x24272b, 0x3a3e43, 0x1c1d20, 0x565b60, 0x2c3136, 0xb8bcc0]) }),
    taxi: Object.freeze({ pitch: 6, vehicle: "car", share: 0.7, model: "sedan", tint: 0xcf8a00 }),
    standMix: Object.freeze({ pitch: 6, vehicle: "car", share: 1, model: "sedan", fixed: false, tints: Object.freeze([0xeeece6, 0xb9bcc0, 0x2b2d31, 0xeeece6, 0xcf8a00, 0x8f9499, 0x6b2222, 0x3a4a63]) }),
    laneEnd: Object.freeze({ pitch: 6.7, vehicle: "car", share: 1, model: "sedan", tint: 0xe8e7e2 }),
    kerbside: Object.freeze({ pitch: 6.5, vehicle: "car", share: 0.7, model: "sedan", fixed: false, tints: Object.freeze([0xdcdcd8, 0x2b2d31, 0x8f9499, 0x6b2222, 0xeeece6, 0x3a4a63]) }),
    roadSuv: Object.freeze({ pitch: 6.4, vehicle: "car", share: 1, model: "suv", tint: 0xc4c6c8 }),
    roadGrey: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "suv", tint: 0x878c90 }),
    eastTruck: Object.freeze({ pitch: 5.4, vehicle: "car", share: 1, model: "truck", tint: 0x1c4690 }),
    eastWhite: Object.freeze({ pitch: 5.1, vehicle: "car", share: 1, model: "suv", tint: 0xeeefee }),
    minwuNavy: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "suv", tint: 0x232a35 }),
    minwuBlue: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "suv", tint: 0x5d728c }),
    minwuRed: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "suv", tint: 0x6a0c0a }),
    paleSedan: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, models: Object.freeze(["sedan", "hatch", "sedan", "suv", "hatch"]), tints: Object.freeze([0xeeece6, 0xb9bcc0, 0xe4e4e0, 0x8f9499]) }),
    coastMix: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, models: Object.freeze(["suv", "hatch", "sedan", "hatch"]), tints: Object.freeze([0x6e7378, 0xb9bcc0, 0x2b2d31, 0xeeece6, 0x8f9499, 0x3f4347, 0xdcdcd8, 0x1b1d20]) }),
    darkSedan: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "sedan", tint: 0x2b2d31 }),
    campusRow: CAMPUS_ROW,
    poolScooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 1, keepTint: true, tints: Object.freeze([0xa01820]) }),
    eighthRow: Object.freeze({ ...CAMPUS_ROW, tints: Object.freeze([0x2a2c30, 0x3a3e44, 0xe8ebee, 0x23262b, 0x565b62, 0x4a0808, 0x2f3338, 0xaab4ba, 0x12264a, 0x2c3136]) }),
    laneTruck: Object.freeze({ pitch: 5.4, vehicle: "car", share: 1, model: "truck", tint: 0xeeefee }),
    laneTeal: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "suv", tint: 0x3f7a80 }),
    laneHatch: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "hatch", tint: 0x1b1d20 }),
    creamHatch: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "hatch", tint: 0xd8cf9c }),
    campusRed: CAMPUS_RED,
    campusBlack: CAMPUS_BLACK,
    roadSedan: Object.freeze({ pitch: 6.3, vehicle: "car", share: 1, models: Object.freeze(["sedan", "hatch", "suv"]), tints: Object.freeze([0xb9bcc0, 0x8f9499]) }),
  }),
});

export const PAINT_KINDS = Object.freeze({ box: 0, zebra: 1, bays: 2, line: 3, slant: 4 });

export const STREET_PAINT_LOOK = Object.freeze({
  lift: 0.052,
  yellow: 0xf2c43c,
  white: 0xeeede6,
  wornYellow: 0x8d7a42,
  wornWhite: 0xcfcec6,
  wornAmber: 0xd8c98a,
  wornMint: 0x5f9c80,
  coastAmber: 0xe39a2e,
  red: 0xb8403a,
  green: 0x3f9a78,
  walkTeal: 0x2a5f6b,
  line: 0.2,
  thin: 0.1,
  boxEvery: 2.2,
  zebra: Object.freeze([0.45, 0.45]),
  dash: 0.5,
  slant: 0.62,
  wear: Object.freeze({ scale: 3.1, from: 0.2, to: 0.7, keep: 0.82 }),
  roughness: 0.62,
  opacity: 1,
  upward: Object.freeze(["meilun", "fengchia"]),
});

const word = (text, x, z, yaw, size = null, pen = null) => Object.freeze({ text, at: at(x, z), yaw, size, pen });

export const ROAD_TEXT_LOOK = Object.freeze({ size: Object.freeze([1.3, 6]), aspect: 2.4, ink: 0xf1f0ea, lift: 0.056 });

export const ROAD_TEXT = Object.freeze({
  fengchia: Object.freeze(NORTH_PAINT.slow.map(({ at: [x, z], yaw }) => word("慢", x, z, yaw, NORTH_PAINT.slowSize, NORTH_PAINT.slowPen))),
  meilun: Object.freeze([
    word(SIXTH_STOP.text, ...SIXTH_STOP.at, SIXTH_STOP.yaw, SIXTH_STOP.size),
    Object.freeze({ ...word(SEVENTH_WORD.text, ...SEVENTH_WORD.at, SEVENTH_WORD.yaw, SEVENTH_WORD.size), raised: SEVENTH_WORD.lift }),
  ]),
});

const redPath = (points, width) => points.slice(1).map((to, index) => mark("line", points[index], to, width, 0, "red"));

export const STREET_PAINT = Object.freeze({
  fengchia: Object.freeze([
    ...WENHWA.red.flatMap((points) => redPath(points, WENHWA.redWidth)),
    mark("loose", [96, 247.7], [101.4, 246.6], 2, 5.4, null, [0], "eastTruck"),
    mark("loose", [101.5, 245.2], [101.7, 240], 2, 5.1, null, [0], "eastWhite"),
    ...NORTH_PAINT.red.flatMap((points) => redPath(points, NORTH_PAINT.redWidth)),
    ...NORTH_PAINT.crossings.flatMap(({ from, to, width, tone }) => [...(tone ? [mark("line", from, to, width, 0, tone)] : []), mark("zebra", from, to, width)]),
    ...NORTH_PAINT.cars.map(({ from, to, pitch, filled }) => mark("loose", from, to, 2, pitch, null, filled, "kerbside")),
  ]),
  meilun: Object.freeze([
    mark("line", JUNCTION_MINT.from, JUNCTION_MINT.to, JUNCTION_MINT.width, 0, JUNCTION_MINT.tone),
    ...MINQUAN_MARKS,
    mark("box", [95.47, -258.78], [106.53, -272.98], 2.9, 0, "wornYellow"),
    COAST_BOX,
    mark("line", [106.26, -269.38], [108.63, -264.11], 0.15, 0, "red"),
    mark("line", [108.63, -264.11], [119.21, -255.74], 0.15, 0, "red"),
    mark("line", [97.96, -258.73], [103.71, -257.8], 0.15, 0, "red"),
    mark("line", [103.71, -257.8], [114.48, -249.66], 0.15, 0, "red"),
    mark("line", [94.0, -254.0], [97.96, -258.73], 0.15, 0, "red"),
    mark("line", [104.63, -263.05], [113.3, -256.29], 0.12, 1.2, "yellow"),
    mark("line", [103.46, -261.55], [112.13, -254.79], 0.12, 1.2, "yellow"),
    mark("line", [79.1, -234.9], [94.0, -254.0], 0.15, 0, "red"),
    mark("line", [106.4, -270.2], [113.5, -279.3], 0.15, 0, "red"),
    mark("loose", [108.36, -31.83], [107.61, -32.53], 1.9, 1, null, [0], "poolScooter"),
    ...EIGHTH_CARS.slice(0, 2),
    MINWU_CARS[2],
    COAST_PARKED.plaza,
    mark("zebra", [-134.73, 39.91], [-140.9, 47.78], 4),
    mark("line", [-135.14, 45.62], [-132.36, 42.08], 0.4),
    mark("zebra", [-146.19, 48.31], [-153.81, 41.84], 4),
    mark("line", [-151.88, 47.68], [-148.45, 50.59], 0.4),
    mark("zebra", [-154.25, 37.07], [-147.9, 29.34], 4),
    mark("line", [-153.7, 31.36], [-156.56, 34.84], 0.4),
    MINWU_CROSSING.zebra,
    MINWU_CROSSING.stop,
    mark("zebra", [-37.21, 134.81], [-43.46, 127.01], 4),
    mark("line", [-42.67, 133.11], [-39.86, 136.62], 0.4),
    mark("zebra", [-25.14, 112.19], [-16.62, 120.07], 4),
    mark("line", [-18.37, 113.28], [-22.62, 109.34], 0.4),
    mark("zebra", [305.46, -251.67], [308.54, -255.61], 4),
    mark("line", [304.33, -255.41], [303.09, -253.83], 0.4),
    mark("zebra", [317.24, -256.35], [324.09, -250.68], 4),
    mark("line", [322.12, -256.5], [318.85, -259.22], 0.4),
    mark("zebra", [314.33, -236.17], [305.82, -244.05], 4),
    mark("line", [308.12, -237.56], [312.23, -233.76], 0.4),
    ...STREETSIDE_MARKS.map(({ kind, from, to, width, pitch, tone, filled, park }) => mark(kind, from, to, width, pitch, tone, filled, park)),
    COAST_PARKED.scooter,
    COAST_PARKED.park,
    ...XINYI_CORNER_MARKS.map(({ kind, from, to, width, pitch, tone, filled, park }) => mark(kind, from, to, width, pitch, tone, filled, park)),
    ...COAST_LINES,
    ...MINWU_LINES,
    ...MINWU_CARS.slice(3),
    ...SIXTH_LINES,
    ...SIXTH_CARS,
    ...EIGHTH_LINES,
    ...EIGHTH_CARS.slice(2),
    COAST_PARKED.parkNorth,
    COAST_PARKED.parkCorner,
    ...LANE_LINES,
    ...LANE_CARS,
    ...SEVENTH_LINES,
    ...SEVENTH_CARS,
    ...COAST_NORTH_MARKS,
  ]),
});
