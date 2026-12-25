import { spot } from "../city/minquanFrame.js";
import { westPoint } from "./eighthStreetConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const ROAD_YAW = -0.709;
const WEST_YAW = -2.213;

export const GATE_COLORS = Object.freeze({
  galva: 0xa3adb1,
  galvaDark: 0x7f8a8f,
  signalCase: 0x2f4442,
  signalHood: 0x26393a,
  lensRed: 0x5a1b1b,
  lensAmber: 0x5c481a,
  lensGreen: 0x1d4a40,
  dotAmber: 0xe39a2b,
  plateBlack: 0x17181a,
  wireBlack: 0x23262a,
  poleSun: 0xe9cf2f,
  gateWall: 0xc4c4c0,
  gateWallCap: 0xc6c4bc,
  gateWhite: 0xeef0ee,
  hutBrown: 0xa08d80,
  shutterGrey: 0xb4b8b9,
  shutterSlat: 0x8c9294,
  kerbGrey: 0xb3b0a7,
  boardBlue: 0x0a3a9c,
  sashDark: 0x3f4b52,
});

export const SIGNAL_LIT = Object.freeze({ red: 0xff3b30, green: 0x35e0a0, view: 220 });

export const SIGNAL_POLE = Object.freeze({
  mast: Object.freeze({ radius: span(0.165, 0.12), height: 6.05, sides: 14, cap: 0.14 }),
  flange: Object.freeze({ plate: Object.freeze([0.56, 0.05]), hub: Object.freeze([0.21, 0.16]), fins: 4, fin: Object.freeze([0.03, 0.26, 0.15]) }),
  bands: Object.freeze([1.2, 2.55, 3.35]),
  band: Object.freeze([0.02, 0.07]),
  arm: Object.freeze({ radius: 0.075, height: 5.75, rise: 0.25, sides: 9, brace: Object.freeze({ drop: 1.05, reach: 1.25, radius: 0.05, steps: 8 }) }),
  gooseneck: Object.freeze({ height: 3.35, reach: 0.62, rise: 0.22, drop: 0.3, radius: 0.035, steps: 8 }),
  head: Object.freeze({ lens: 0.125, pitch: 0.34, box: Object.freeze([1.08, 0.38, 0.17]), hood: Object.freeze({ radius: 0.15, thick: 0.012, length: 0.27, cut: 1.35 * Math.PI, sides: 8 }), glass: 0.02 }),
  walkers: Object.freeze([0, Math.PI / 2]),
  walker: Object.freeze({ box: Object.freeze([0.36, 0.72, 0.2]), lens: Object.freeze([0.24, 0.24]), hood: 0.2, height: 2.35, out: 0.3 }),
  control: Object.freeze({ box: Object.freeze([0.2, 0.34, 0.14]), height: 1.85, out: 0.2 }),
  disc: Object.freeze({ radius: 0.36, thick: 0.02, height: 1.52, out: 0.24, sides: 20, rim: 0.012, arrow: Object.freeze({ length: 0.52, shaft: 0.085, head: 0.22, headLength: 0.17, turn: -Math.PI / 4 }) }),
  plate: Object.freeze({ size: 0.34, thick: 0.02, height: 0.86, out: 0.22, dots: 3, dot: 0.04, rim: 0.018 }),
  sleeve: Object.freeze({ y: span(0.78, 1.72), turns: 1, stripe: 0.14, slope: 0.24, grow: 0.012, sides: 18 }),
  stop: 0.32,
});

export const GATE_SIGNALS = list(
  { at: at(99.24, -278.91), arms: list({ reach: 6.3, face: 1, lit: 2, noTurn: 4.1 }, { reach: -5.2, face: -1, lit: 2 }), heads: list({ side: -1, lit: 0 }, { side: 1, lit: 2 }), signs: -0.4 },
  { at: at(87.19, -263.45), arms: list({ reach: 6.9, face: 1, lit: 2 }, { reach: -5.6, face: -1, lit: 2, noTurn: -3.9 }), heads: list({ side: -1, lit: 0 }, { side: 1, lit: 2 }), signs: -2.6 },
  { at: at(70.59, -242.15), arms: list({ reach: 5.6, face: 1, lit: 2 }, { reach: -5.5, face: -1, lit: 2 }), heads: list({ side: 1, lit: 0, height: 3.4, close: true, turn: -1.15 }), walkers: list(-1.2), sleeve: true, signs: 0.15 },
  { at: at(54.67, -221.73), paint: "poleSun", arms: list({ reach: 4.4, face: 1, lit: 2 }, { reach: -4.9, face: -1, lit: 2 }), heads: list({ side: -1, lit: 0 }), signs: 0.2 },
  { at: spot(404.6, 1.45), paint: "poleSun", arms: list({ reach: 5.3, face: 1, lit: 0 }, { reach: -5.3, face: -1, lit: 0 }), heads: list(), signs: 0.2 },
  { at: westPoint(-37.5, 6.1), yaw: WEST_YAW, bare: true, arms: list({ reach: -4.3, face: 1, lit: 0 }), heads: list(), walkers: list(), signs: 0 },
);

export const GATE_BOLLARDS = list({ from: at(64.25, -209.3), to: at(64.35, -207.3) });

export const GATE_CROSSING_REPLACES = list([61.55, -206.8, 1.4], [85.38, -260.96, 1.5], [102.91, -283.34, 1.2], [103.9, -284.6, 1.2], [84.4, -259.7, 1.2]);

export const GATE_WIRES = Object.freeze({
  radius: 0.02,
  sides: 4,
  steps: 14,
  runs: list(
    { from: Object.freeze([99.24, 6.1, -278.91]), to: Object.freeze([87.19, 6.3, -263.45]), sag: 0.35 },
    { from: Object.freeze([99.24, 5.95, -278.91]), to: Object.freeze([87.19, 5.95, -263.45]), sag: 0.95 },
    { from: Object.freeze([87.19, 6.1, -263.45]), to: Object.freeze([70.59, 6.1, -242.15]), sag: 0.8 },
    { from: Object.freeze([70.59, 6.1, -242.15]), to: Object.freeze([54.67, 6.1, -221.73]), sag: 0.5 },
    { from: Object.freeze([70.59, 5.9, -242.15]), to: Object.freeze([54.67, 5.9, -221.73]), sag: 0.9 },
    { from: Object.freeze([99.24, 6.1, -278.91]), to: Object.freeze([95.0, 8.0, -253.9]), sag: 0.5 },
  ),
});

export const GATE_SIDE = Object.freeze({
  walls: list(
    { from: at(105.9, -255.47), to: at(102.41, -252.71), size: Object.freeze([0.2, 1.2]) },
    { from: at(112.22, -262.76), to: at(112.78, -265.11), size: Object.freeze([0.2, 1.3]) },
  ),
  cap: Object.freeze([0.28, 0.07]),
  posts: list({ at: at(106.26, -255.54), size: Object.freeze([0.5, 1.95, 0.4]) }, { at: at(111.26, -263), size: Object.freeze([0.5, 1.75, 0.35]) }, { at: at(102.89, -252.91), size: Object.freeze([0.3, 2.55, 0.3]) }),
  hut: Object.freeze({ at: at(106.89, -250.6), size: Object.freeze([2.8, 2.7, 2.5]), roof: Object.freeze([0.5, 0.12, 0.9]), shutter: Object.freeze({ width: 1.45, height: 1.95, at: 0.45, slats: 11 }), door: Object.freeze({ width: 0.7, height: 1.95, at: -0.85 }) }),
  canopy: Object.freeze({ at: at(102.89, -252.91), size: Object.freeze([1.25, 0.14, 0.9]), height: 2.5 }),
  stopEvery: 0.7,
  stop: 0.3,
  hutStop: 1.4,
});
