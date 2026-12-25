import { MINWU_PALMS } from "./minwuStreetConfig.js";
import { FIFTH_PARK_FANS } from "./coastNorthConfig.js";
import { EIGHTH_PALMS } from "./eighthStreetConfig.js";
import { SIXTH_PALM } from "./sixthStreetConfig.js";
import { CIVIL_HALL } from "./civilHallConfig.js";
import { COAST_COCONUT_ROWS, COAST_FAN_ROWS } from "./coastPalmSpots.js";

const CIVIL_PALMS = CIVIL_HALL.palms;

export const GYM_PALMS = Object.freeze({ from: Object.freeze([-87.8, -108.3]), to: Object.freeze([0.4, -108.9]), count: 22, scale: 0.55 });

const f = Object.freeze;

export const FAN_ZONES = f({
  fengchia: f([
    f({
      clip: f([-262, -32, -222, -28]),
      lean: f([0, 0.25]),
      bow: f([0, 0]),
      nearOnly: true,
      radii: f({ base: 0.3, foot: 0.2, mid: 0.15, top: 0.14 }),
      crown: f({ leaves: 20, petiole: f([0.75, 1.1]), fan: f([0.8, 1.05]) }),
      skirt: f({ leaves: 3 }),
    }),
    f({
      clip: f([-90, -110, 46, -90]),
      lean: f([0, 0.3]),
      bow: f([0, 0.08]),
      radii: f({ base: 0.21, foot: 0.05, mid: 0.15, top: 0.17 }),
      crown: f({ leaves: 24, petiole: f([0.9, 1.35]), fan: f([1.05, 1.4]) }),
      skirt: f({ leaves: 6 }),
      skirtLook: f({ leaves: 6, lowLeaves: 2, drop: 0.15, elevationDeg: f([-40, -82]), petiole: f([0.5, 0.85]), fan: f([0.9, 1.25]), young: f([0.66, 0.64, 0.7]), old: f([0.42, 0.41, 0.46]), close: 0.7 }),
      low: f({ leaves: 13, skirt: 2 }),
    }),
  ]),
  meilun: f([
    f({
      clip: f([135, -270, 325, -56]),
      lean: f([0.05, 0.7]),
      bow: f([0, 0.12]),
      radii: f({ base: 0.18, foot: 0.05, mid: 0.105, top: 0.09 }),
      bark: f({ tint: f([0.62, 0.6, 0.57]), mottle: 0.2, footShade: f([0.08, 0.3]) }),
      crown: f({ leaves: 27, petiole: f([0.75, 1.2]), fan: f([0.95, 1.25]) }),
      skirt: f({ leaves: 5 }),
      low: f({ leaves: 10, skirt: 1 }),
    }),
    f({
      clip: f([-25, -55, 135, 130]),
      lean: f([0.1, 0.7]),
      bow: f([0, 0.12]),
      radii: f({ base: 0.2, foot: 0.05, mid: 0.11, top: 0.095 }),
      bark: f({ tint: f([0.62, 0.6, 0.57]), mottle: 0.22, footShade: f([0.1, 0.35]) }),
      crown: f({ petiole: f([0.9, 1.45]), fan: f([1.1, 1.45]), young: f([0.44, 0.52, 0.5]), old: f([0.5, 0.5, 0.42]) }),
      skirt: f({ leaves: 3 }),
    }),
  ]),
});

export const FAN_SKIRT = f({ meilun: f({ leaves: 10, lowLeaves: 4 }) });

export const FAN_PALM = f({
  trunk: f({ height: f([10, 14]), base: 0.32, foot: 0.08, mid: 0.2, top: 0.18, lean: f([0, 0.5]) }),
  bark: f({ tint: f([1.05, 1.02, 1]), mottle: 0.15, footShade: f([0.08, 0.3]) }),
  boot: f({ length: 0.9, radius: 0.24, tint: f([0.62, 0.5, 0.38]) }),
  crown: f({
    leaves: 30,
    petiole: f([0.8, 1.35]),
    fan: f([0.95, 1.3]),
    elevationDeg: f([74, -54]),
    young: f([0.7, 0.7, 0.84]),
    old: f([0.84, 0.74, 0.7]),
    jitter: 0.3,
    petioleWidth: 0.05,
    petioleBow: 0.07,
    stack: 0.5,
    cup: 0.22,
    ragged: 1.1,
    rollDeg: f([-32, 32]),
    close: 1,
    shade: f([0.6, 1.1]),
  }),
  skirt: f({ leaves: 4, lowLeaves: 1, drop: 0.35, elevationDeg: f([-58, -84]), petiole: f([0.3, 0.6]), fan: f([0.75, 1.05]), young: f([0.8, 0.84, 0.95]), old: f([0.42, 0.42, 0.46]), jitter: 0.4, close: 0.6 }),
  levels: f({
    near: f({ sectors: 12, radii: f([0.4, 0.66, 0.86, 1.06]), hang: f([0.14, 0.5, 0.85, 0.97]), stalkSides: 3, stalkRings: 2, sides: 10, rings: 7 }),
    far: f({ sectors: 5, radii: f([0.5, 1.08]), hang: f([0.2, 0.84]), stalkSides: 2, stalkRings: 1, sides: 5, rings: 3 }),
    low: f({ sectors: 5, radii: f([0.5, 1.08]), hang: f([0.2, 0.84]), stalkSides: 2, stalkRings: 1, sides: 6, rings: 4, most: 16 }),
  }),
});

const ROYAL_LEVELS = f({ near: f({ planes: f([35, -25]), cells: 2 }), far: f({ planes: f([35, -25]), cells: 1 }), low: f({ planes: f([10]) }) });
const ROYAL_BARK = f({ tint: f([1.35, 1.36, 1.38]), mottle: 0.1, footShade: f([0.05, 0.25]) });
export const COCONUT_PALM = f({
  trunk: f({ height: f([8, 12.5]), base: 0.26, foot: 0.06, mid: 0.17, top: 0.14, lean: f([1.2, 4.2]), bark: f({ tint: f([1, 0.98, 0.95]), mottle: 0.14, footShade: f([0.08, 0.3]) }) }),
  crown: f({
    fronds: 20,
    length: f([4.2, 5.6]),
    elevationDeg: f([64, -26]),
    droop: 0.55,
    hang: 0.7,
    planes: f([12]),
    young: f([0.68, 0.78, 0.66]),
    old: f([0.95, 0.88, 0.6]),
    shade: f([0.55, 1.1]),
    deadTint: f([0.72, 0.74, 0.78]),
    jitter: 0.25,
    rachis: 0.055,
    rachisTint: f([1.9, 1.6, 1.1]),
  }),
  heart: f({ length: 0.55, radius: 0.18, tint: f([0.5, 0.42, 0.34]) }),
  nuts: f({ count: 8, radius: 0.12, drop: 0.3, spread: 0.3, sides: 7, tints: f([f([1.6, 1.4, 0.6]), f([1.2, 1.25, 0.7]), f([2.2, 1.4, 0.5])]) }),
  styles: f({
    royal: f({ nuts: false, trunk: f({ height: f([10, 12.5]), base: 0.36, foot: 0.09, mid: 0.24, top: 0.21, lean: f([0, 0.25]), bark: ROYAL_BARK }), shaft: f({ length: 1.6, radius: 0.19, tint: f([1.5, 1.45, 1.1]) }), crown: f({ droop: 0.6, hang: 0.7, elevationDeg: f([72, -20]) }), levels: ROYAL_LEVELS }),
    betel: f({ nuts: false, trunk: f({ height: f([11.5, 12]), base: 0.26, foot: 0.04, mid: 0.19, top: 0.15, lean: f([0.5, 0.8]), bark: f({ tint: f([1, 0.98, 0.95]), mottle: 0.14, footShade: f([0.08, 0.3]) }) }), shaft: f({ length: 1.1, radius: 0.13, tint: f([1.2, 1.3, 0.9]) }), crown: f({ fronds: 13, length: f([2.8, 3.4]) }) }),
    date: f({ nuts: false, trunk: f({ height: f([2, 2.5]), base: 0.5, foot: 0.1, mid: 0.44, top: 0.4, lean: f([0, 0.1]) }), shaft: f({ length: 0.35, radius: 0.3, tint: f([0.5, 0.44, 0.3]) }), crown: f({ fronds: 44, length: f([2.6, 3.2]), elevationDeg: f([84, -42]), droop: 0.95, hang: 0.35, planes: f([30, -20]), young: f([0.68, 0.66, 0.4]), old: f([0.84, 0.72, 0.42]), shade: f([0.4, 1.05]) }), levels: f({ low: f({ fronds: 18 }) }) }),
    civilRoyal: f({ nuts: false, trunk: f({ height: f([14.6, 15]), base: 0.35, foot: 0.08, mid: 0.24, top: 0.19, lean: f([0, 0.2]), bark: ROYAL_BARK }), shaft: f({ length: 1.7, radius: 0.18, tint: f([1.6, 1.5, 1.15]) }), crown: f({ fronds: 12, length: f([3.4, 4.4]), droop: 0.5, hang: 0.7, elevationDeg: f([72, -12]) }), levels: ROYAL_LEVELS }),
  }),
  levels: f({
    near: f({ segments: 8, cells: 3, rachisRings: 5, sides: 10, rings: 8 }),
    far: f({ segments: 4, cells: 2, rachisRings: 1, sides: 5, rings: 4 }),
    low: f({ fronds: 9, segments: 4, cells: 1, rachisRings: 1, sides: 5, rings: 4 }),
  }),
});

export const PALM_LOD = Object.freeze({ near: 40, band: 6, margin: 4, refreshStep: 4, shadowReach: 110 });

const MEILUN_ROAD_TRUNK = f({ height: f([11.5, 15]), lean: f([0.3, 3.4]), base: 0.24, foot: 0.06, mid: 0.14, top: 0.11, bow: f([0.1, 0.5]), bark: f({ tint: f([0.4, 0.385, 0.37]), mottle: 0.2, footShade: f([0.12, 0.3]) }) });

const row = (from, to, count, scale = 1, fullOnly = false, style = null) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), count, scale, fullOnly, style });

const DATE_TRUNK = Object.freeze({ height: Object.freeze([4.6, 5.6]), lean: Object.freeze([0, 0.2]), base: 0.3, mid: 0.27, top: 0.25 });
const DATE_ZONES = Object.freeze([Object.freeze([105, 0, 130, 25]), Object.freeze([84, 22, 108, 50])]);
export const PALM_ROWS = Object.freeze({
  fengchia: Object.freeze({
    coconut: Object.freeze([row([-162.2, -36.2], [-153.1, -36], 2, 1.4, false, "royal"), row([-149.5, -36.2], [-141.5, -36], 2, 1.4, false, "royal"), row([-96.5, -18.5], [-99.5, -32.5], 3, 1.3, false, "royal"), row([-185.1, 151.4], [-179.9, 149.6], 2, 1.2, false, "civilRoyal"), row([-160, 147.8], [-159, 147.8], 1, 1, false, "civilRoyal"), row(CIVIL_PALMS.royal.from, CIVIL_PALMS.royal.to, 1, 1, false, "civilRoyal")]),
    fan: Object.freeze([row(CIVIL_PALMS.fan.from, CIVIL_PALMS.fan.to, CIVIL_PALMS.fan.count, CIVIL_PALMS.fan.scale, true), row([26.5, -91.5], [43, -92], 6, 0.62), row([44.4, -103.4], [43.2, -99.6], 2, 0.62)]),
    jitter: 0.8,
  }),
  meilun: Object.freeze({
    coconut: Object.freeze([...COAST_COCONUT_ROWS, ...MINWU_PALMS, SIXTH_PALM, ...EIGHTH_PALMS]),
    fan: Object.freeze([...COAST_FAN_ROWS.slice(0, 2), row([-115.2, 49.6], [-52.3, 99.0], 0, 1, true), ...COAST_FAN_ROWS.slice(2), FIFTH_PARK_FANS]),
    fanSeedShift: Object.freeze({ from: 15, add: 4 }),
    jitter: 1.0,
    trunk: Object.freeze({ height: Object.freeze([8, 12]), lean: Object.freeze([0.3, 2.6]), base: 0.24, mid: 0.16, top: 0.13, bark: MEILUN_ROAD_TRUNK.bark }),
    trunkZones: Object.freeze([...DATE_ZONES.map((clip) => Object.freeze({ clip, trunk: DATE_TRUNK, frond: 0.8 })), Object.freeze({ clip: Object.freeze([-25, -55, 135, 130]), trunk: MEILUN_ROAD_TRUNK, frond: 0.95 })]),
    crownVary: Object.freeze({ tones: f({ young: f([0.46, 0.56, 0.44]), old: f([0.6, 0.62, 0.4]) }), length: Object.freeze([0.7, 0.9]), droop: Object.freeze([0.42, 0.8]), fronds: Object.freeze([25, 32]), top: Object.freeze([68, 82]), leaf: f({ width: f([0.8, 1.2]), twistDeg: f([-28, 28]), dead: f({ from: 0.9, share: 0.12, droop: 1.6 }) }) }),
  }),
});
