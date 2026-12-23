import { WENHWA } from "../city/wenhwaStreetConfig.js";
import { NORTH_PAINT } from "./northSideConfig.js";
import { STREETSIDE_MARKS } from "./meilunStreetside.js";
import { CAMPUS_BLACK, CAMPUS_RED, CAMPUS_ROW, XINYI_CORNER_MARKS } from "./xinyiBackConfig.js";
import { COAST_BOX, COAST_LINES, COAST_PARKED } from "./coastRoadConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const mark = (kind, from, to, width, pitch = 0, tone = null, filled = null, park = null) => Object.freeze({ kind, from: at(...from), to: at(...to), width, pitch, tone, filled: filled ? Object.freeze(filled) : null, park });

export const CURB_PARKING = Object.freeze({
  salt: 61,
  wobble: 0.25,
  kinds: Object.freeze({
    scooter: Object.freeze({ pitch: 1, vehicle: "scooter", share: 0.8 }),
    taxi: Object.freeze({ pitch: 6, vehicle: "car", share: 0.7, model: "sedan", tint: 0xcf8a00 }),
    standMix: Object.freeze({ pitch: 6, vehicle: "car", share: 1, model: "sedan", fixed: false, tints: Object.freeze([0xeeece6, 0xb9bcc0, 0x2b2d31, 0xeeece6, 0xcf8a00, 0x8f9499, 0x6b2222, 0x3a4a63]) }),
    laneEnd: Object.freeze({ pitch: 6.7, vehicle: "car", share: 1, model: "sedan", tint: 0xe8e7e2 }),
    kerbside: Object.freeze({ pitch: 6.5, vehicle: "car", share: 0.7, model: "sedan", fixed: false, tints: Object.freeze([0xdcdcd8, 0x2b2d31, 0x8f9499, 0x6b2222, 0xeeece6, 0x3a4a63]) }),
    roadSuv: Object.freeze({ pitch: 6.4, vehicle: "car", share: 1, model: "suv", tint: 0xc4c6c8 }),
    eastTruck: Object.freeze({ pitch: 5.4, vehicle: "car", share: 1, model: "truck", tint: 0x1c4690 }),
    eastWhite: Object.freeze({ pitch: 5.1, vehicle: "car", share: 1, model: "suv", tint: 0xeeefee }),
    paleSedan: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "sedan", tints: Object.freeze([0xeeece6, 0xb9bcc0, 0xe4e4e0, 0x8f9499]) }),
    darkSedan: Object.freeze({ pitch: 6.2, vehicle: "car", share: 1, model: "sedan", tint: 0x2b2d31 }),
    campusRow: CAMPUS_ROW,
    campusRed: CAMPUS_RED,
    campusBlack: CAMPUS_BLACK,
    roadSedan: Object.freeze({ pitch: 6.3, vehicle: "car", share: 1, model: "sedan", tints: Object.freeze([0xb9bcc0, 0x8f9499]) }),
  }),
});

export const PAINT_KINDS = Object.freeze({ box: 0, zebra: 1, bays: 2, line: 3, slant: 4 });

export const STREET_PAINT_LOOK = Object.freeze({
  lift: 0.052,
  yellow: 0xf2c43c,
  white: 0xeeede6,
  wornYellow: 0x8d7a42,
  coastAmber: 0xe39a2e,
  red: 0xb8403a,
  green: 0x3f9a78,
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
    word("慢", 200.52, -127.33, 2.392),
    word("慢", 227.72, -156.63, 2.392),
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
    mark("line", [-91.0, -20.8], [-35.5, -91.6], 0.15),
    mark("bays", [-83.73, -26.46], [-49.6, -70.0], 1.9, 0.92),
    mark("box", [93.6, -259.9], [103.1, -271.9], 5.5, 0, "wornYellow"),
    COAST_BOX,
    mark("line", [104.2, -269.2], [121.5, -255.6], 0.15, 0, "red"),
    mark("line", [100.1, -264.0], [117.5, -250.4], 0.15, 0, "red"),
    mark("zebra", [93.0, -254.2], [88.9, -257.65], 3.4),
    mark("zebra", [81.8, -263.2], [76.8, -267.5], 3.4),
    mark("zebra", [108.2, -272.8], [103.2, -277.0], 3.4),
    mark("zebra", [96.3, -283.3], [92.7, -286.4], 3.4),
    mark("line", [99.6, -286.6], [95.2, -290.3], 0.4),
    mark("line", [97.9, -288.7], [106.1, -299.1], 0.12),
    mark("line", [92.8, -254.9], [100.1, -264.0], 0.15, 0, "red"),
    mark("bays", [127.5, -301.7], [152.9, -334.0], 2.2, 6, null, [0, 1, 2, 4, 5], "standMix"),
    mark("line", [105.82, -265.67], [115.29, -258.3], 0.12, 1.2, "yellow"),
    mark("line", [103.92, -263.23], [113.39, -255.86], 0.12, 1.2, "yellow"),
    mark("line", [77.7, -235.9], [92.8, -254.9], 0.15, 0, "red"),
    mark("line", [105.5, -270.9], [127.3, -298.4], 0.15, 0, "red"),
    mark("loose", [171.3, -103.8], [163.1, -95.1], 1.9, 1, null, [0, 1, 3, 8, 9]),
    mark("loose", [184.9, -118.5], [180.8, -114.1], 1.9, 1, null, [1, 2, 4]),
    mark("loose", [238.4, -304.9], [247.2, -298.2], 1.9, 1, null, [5, 6, 7, 8, 9, 10]),
    mark("loose", [237.8, -305.36], [243.2, -301.25], 2, 6.7, null, [0]),
    mark("loose", [-82.4, -28.6], [-83.1, -27.66], 1.9, 1, null, [0]),
    mark("loose", [-67.8, 105.2], [-62.4, 109.4], 2, 6.4, null, [0]),
    COAST_PARKED.plaza,
    mark("zebra", [-134.73, 39.91], [-140.9, 47.78], 4),
    mark("line", [-135.14, 45.62], [-132.36, 42.08], 0.4),
    mark("zebra", [-146.19, 48.31], [-153.81, 41.84], 4),
    mark("line", [-151.88, 47.68], [-148.45, 50.59], 0.4),
    mark("zebra", [-154.25, 37.07], [-147.9, 29.34], 4),
    mark("line", [-153.7, 31.36], [-156.56, 34.84], 0.4),
    mark("zebra", [-145.71, 29.82], [-140.76, 30.57], 4),
    mark("line", [-140.53, 27.36], [-144.98, 26.69], 0.4),
    mark("zebra", [-139.72, 31.14], [-136.44, 34.91], 4),
    mark("zebra", [-43.48, 124.27], [-37.29, 116.41], 4),
    mark("line", [-43.05, 118.55], [-45.84, 122.09], 0.4),
    mark("zebra", [-37.21, 134.81], [-43.46, 127.01], 4),
    mark("line", [-42.67, 133.11], [-39.86, 136.62], 0.4),
    mark("zebra", [-31.57, 115.97], [-23.15, 123.8], 4),
    mark("line", [-24.82, 117.89], [-27.93, 114.99], 0.4),
    mark("zebra", [305.46, -251.67], [308.54, -255.61], 4),
    mark("line", [304.33, -255.41], [303.09, -253.83], 0.4),
    mark("zebra", [315.33, -258.12], [324.09, -250.68], 4),
    mark("line", [322.12, -256.5], [318.85, -259.22], 0.4),
    mark("zebra", [312.7, -237.75], [304.26, -245.56], 4),
    mark("line", [307.04, -238.62], [309.97, -235.91], 0.4),
    ...STREETSIDE_MARKS.map(({ kind, from, to, width, pitch, tone, filled, park }) => mark(kind, from, to, width, pitch, tone, filled, park)),
    COAST_PARKED.scooter,
    COAST_PARKED.park,
    ...XINYI_CORNER_MARKS.map(({ kind, from, to, width, pitch, tone, filled, park }) => mark(kind, from, to, width, pitch, tone, filled, park)),
    ...COAST_LINES,
  ]),
});
