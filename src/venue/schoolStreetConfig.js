import { COAST_LAMPS } from "./coastRoadConfig.js";
import { MINWU_FENCE, MINWU_KIT } from "./minwuStreetConfig.js";
import { LANE_CONES, LANE_FENCE } from "./laneStreetConfig.js";
import { EIGHTH_FENCE, EIGHTH_KIT } from "./eighthStreetConfig.js";
import { SIXTH_KIT } from "./sixthStreetConfig.js";
import { COAST_KIT_COLORS } from "./schoolCoastKitConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const STREET_COLORS = Object.freeze({
  cone: 0xe8622a,
  coneBand: 0xf2f1ec,
  coneFoot: 0x2b2b2b,
  chevronYellow: 0xf0c419,
  chevronBlack: 0x1e1e1e,
  cabinet: 0xe9bd22,
  poleYellow: 0xe8c021,
  poleGrey: 0xb7bbbd,
  lampHead: 0x8e9396,
  lampArm: 0xd8b545,
  tin: 0xc3c6c6,
  tinGreen: 0x98c4b4,
  tinGreenPale: 0xaed2c2,
  tinGreenDull: 0x86b0a0,
  stoneDrum: 0xd6d8dc,
  tinPost: 0x8b9092,
  pitCurb: 0xbab6ad,
  utilityBox: 0x9fa4a2,
  signBlue: 0x1d5aa8,
  signWhite: 0xf1f1ec,
  signBack: 0x8c9092,
  guideGreen: 0x2f8a72,
  tinCream: 0xdbd3bb,
  tinWhite: 0xb4b6a4,
  gateCream: 0xe8d2a4,
  benchWood: 0xa9683a,
  noTurnRed: 0xc8262b,
  signInk: 0x1b1b1b,
  bollardOrange: 0xec6a1e,
  tactile: 0xc9b98a,
  ...COAST_KIT_COLORS,
});

export const NO_U_TURN = Object.freeze({
  sign: Object.freeze({ radius: 0.3, ring: 0.055, thick: 0.02, lift: 4.1, sides: 24 }),
  arrow: Object.freeze({ outer: 0.11, inner: 0.06, leg: 0.12, head: 0.05, headLength: 0.07, proud: 0.004 }),
  slash: Object.freeze({ width: 0.05, turn: Math.PI / 4, proud: 0.008 }),
  bracket: Object.freeze({ size: Object.freeze([0.06, 0.06, 0.3]) }),
});

export const POLE_BOARD = Object.freeze({ size: Object.freeze([0.3, 1.25, 0.03]), lift: 0.95, out: 0.2 });

export const BOLLARD = Object.freeze({ radius: 0.05, height: 0.8, base: Object.freeze([0.2, 0.04]), bands: Object.freeze([0.55, 0.65]), bandGrow: 0.004, sides: 10, every: 1.1, stop: 0.15 });

export const TACTILE = Object.freeze({ width: 0.3, lift: 0.085 });

export const KEEP_RIGHT = Object.freeze({
  pole: Object.freeze({ radius: 0.035, height: 2.25, sides: 8 }),
  sign: Object.freeze({ radius: 0.3, thick: 0.02, lift: 1.95, out: 0.05, sides: 20 }),
  arrow: Object.freeze({ length: 0.42, shaft: 0.075, head: 0.2, headLength: 0.15, turn: -Math.PI / 4, proud: 0.004 }),
  back: Object.freeze({ thick: 0.01, gap: 0.015 }),
  board: Object.freeze({ size: Object.freeze([0.3, 0.42, 0.03]), lift: 0.55 }),
  radius: 0.25,
});

export const CONE = Object.freeze({ foot: Object.freeze([0.38, 0.03]), height: 0.7, base: 0.15, top: 0.025, band: Object.freeze([0.28, 0.42]), bandGrow: 0.006, sides: 12, radius: 0.22 });

export const CHEVRON = Object.freeze({
  cabinet: Object.freeze([0.6, 0.85, 0.42]),
  cabinetShift: -0.6,
  panel: Object.freeze([0.48, 1.05, 0.04]),
  lift: 0.2,
  stripe: 0.11,
  slope: 1,
  proud: 0.004,
  leg: 0.05,
  radius: 0.45,
});

export const LAMP_POST = Object.freeze({ height: 8, yellow: 2.6, radius: Object.freeze([0.1, 0.07]), sides: 10, arm: Object.freeze({ reach: 2.4, rise: 1.1, thick: 0.08, segments: 6, lowSegments: 3 }), head: Object.freeze([1.1, 0.1, 0.26]), headTilt: 0.12, headShift: 0.3, radiusStop: 0.25 });

export const UTILITY_BOX = Object.freeze({ size: Object.freeze([0.9, 1.35, 0.45]), radius: 0.55 });

export const TIN_FENCE = Object.freeze({ height: 2.4, thick: 0.04, curb: Object.freeze([0.3, 0.15]), postEvery: 2.6, post: 0.07, meters: 2.2, gain: 1.15, stopEvery: 1, radius: 0.3, worn: Object.freeze({ key: "tinGreen", every: 1.9, step: 0.12, tones: Object.freeze(["tinGreen", "tinGreenPale", "tinGreen", "tinGreenDull"]), salt: 257 }) });

export const RIB_FENCE = Object.freeze({
  sheet: "tinCream", smooth: 0.02, height: 2.65, pitch: 0.24, profile: Object.freeze([[0, 0], [0.13, 0], [0.15, 0.05], [0.215, 0.05]].map((spot) => Object.freeze(spot))),
  rows: Object.freeze([0, 0.45, 1]), dent: Object.freeze({ out: 0.035, long: 1.9, tall: 2.2 }), lift: 0.12,
  stones: Object.freeze({ every: 1.02, size: Object.freeze([0.96, 0.15, 0.3]), out: 0.16, tilt: 0.035, turn: 0.05 }),
});

export const STREET_SKINS = Object.freeze({ props: Object.freeze({ texture: "white_stucco_02", meters: 2.5, roughness: 0.7 }), tin: Object.freeze({ texture: "corrugated_iron", roughness: 0.55 }) });

export const LAMP_LIGHT = Object.freeze({ share: 1, medianShare: 1.8, drop: 0.2 });
export const MEDIAN_LAMP = Object.freeze({ height: 12 });

export const SCHOOL_STREET = Object.freeze({
  meilun: Object.freeze({
    cones: Object.freeze([at(110.8, -262.72), at(109.89, -262.04), at(113.48, -259.49), at(115.59, -257.98), at(107.84, -256.59), at(109.79, -254.05), ...LANE_CONES]),
    chevrons: list({ at: at(96.0, -254.43), yaw: -2.232 }),
    keepRight: list({ at: at(85.38, -260.96), yaw: 2.479 }, { at: at(102.91, -283.34), yaw: -0.667 }),
    lamps: list({ at: at(96.47, -255.84), yaw: 2.48, plain: true }),
    coastLamps: COAST_LAMPS,
    boxes: list({ at: at(94.09, -251.48), yaw: 2.48 }),
    noUturn: list({ at: at(103.9, -284.6), yaw: -1.377 }),
    poleBoards: list({ at: at(103.9, -284.6), yaw: -1.377 }, { at: at(84.4, -259.7), yaw: -0.67 }),
    bollards: list({ from: at(61.32, -207.63), to: at(61.79, -205.97) }),
    tactile: Object.freeze([line([44.75, -190.34], [50.20, -197.17]), line([54.95, -194.02], [70.80, -213.89]), line([63.61, -207.85], [65.06, -206.69]), line([66.68, -217.82], [85.45, -241.44])]),
    tins: Object.freeze([LANE_FENCE, MINWU_FENCE.line, EIGHTH_FENCE.line]),
    tinSheets: Object.freeze(["tinCream", "tinGreen", "tinWhite"]),
    tinHeights: Object.freeze([null, MINWU_FENCE.height, EIGHTH_FENCE.height]),
    minwu: Object.freeze({ ...MINWU_KIT, ...SIXTH_KIT, eighth: EIGHTH_KIT }),
    palmPits: Object.freeze({ rows: Object.freeze([0, 1, 3, 4, 6]), yaw: 0.824 }),
  }),
});
