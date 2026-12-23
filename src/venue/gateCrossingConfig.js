const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const ROAD_YAW = -0.709;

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
  gateWall: 0xaeaca5,
  gateWallCap: 0xc6c4bc,
  gateWhite: 0xeef0ee,
  hutBrown: 0x8a6a58,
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
  { at: at(97.1, -280.9), arms: list({ reach: 6.3, face: 1, lit: 2, noTurn: 4.1 }, { reach: -5.2, face: -1, lit: 0 }), heads: list({ side: -1, lit: 0 }, { side: 1, lit: 2 }), signs: -0.4 },
  { at: at(84.5, -265.6), arms: list({ reach: 6.9, face: 1, lit: 2 }, { reach: -5.6, face: -1, lit: 0 }), heads: list({ side: -1, lit: 0 }, { side: 1, lit: 2 }), signs: -2.6 },
  { at: at(65.9, -237.1), arms: list({ reach: -5.6, face: -1, lit: 0 }), heads: list({ side: 1, lit: 0, height: 3.4, close: true, turn: -1.15 }), walkers: list(-1.2), sleeve: true, signs: 0.15 },
  { at: at(58.2, -221.8), arms: list({ reach: 9.6, face: 1, lit: 2 }), heads: list({ side: -1, lit: 2 }), signs: 0.2 },
);

export const GATE_BOLLARDS = list({ from: at(64.25, -209.3), to: at(64.35, -207.3) });

export const GATE_CROSSING_REPLACES = list([61.55, -206.8, 1.4], [85.38, -260.96, 1.5], [102.91, -283.34, 1.2], [103.9, -284.6, 1.2], [84.4, -259.7, 1.2]);

export const GATE_WIRES = Object.freeze({
  radius: 0.02,
  sides: 4,
  steps: 14,
  runs: list(
    { from: Object.freeze([97.1, 6.1, -280.9]), to: Object.freeze([84.5, 6.3, -265.6]), sag: 0.35 },
    { from: Object.freeze([97.1, 5.95, -280.9]), to: Object.freeze([84.5, 5.95, -265.6]), sag: 0.95 },
    { from: Object.freeze([84.5, 6.1, -265.6]), to: Object.freeze([65.9, 6.1, -237.1]), sag: 0.8 },
    { from: Object.freeze([65.9, 6.1, -237.1]), to: Object.freeze([58.2, 6.1, -221.8]), sag: 0.5 },
    { from: Object.freeze([65.9, 5.9, -237.1]), to: Object.freeze([58.2, 5.9, -221.8]), sag: 0.9 },
    { from: Object.freeze([97.1, 6.1, -280.9]), to: Object.freeze([95.0, 8.0, -253.9]), sag: 0.5 },
  ),
});

export const LAMP_FEET = Object.freeze({ spots: list([98.6, -282.4], [77.02, -249.9]), radius: 0.115, height: 2.3, sides: 12, pad: Object.freeze([0.8, 0.14, 0.8]) });

export const GATE_SIDE = Object.freeze({
  walls: list(
    { from: at(105.7, -255.7), to: at(101.1, -252.0), size: Object.freeze([0.2, 1.15]) },
    { from: at(114.6, -264.0), to: at(116.9, -266.9), size: Object.freeze([0.2, 1.3]) },
  ),
  cap: Object.freeze([0.28, 0.07]),
  posts: list({ at: at(105.9, -255.9), size: Object.freeze([0.55, 1.95, 0.4]) }, { at: at(114.4, -263.6), size: Object.freeze([0.5, 1.75, 0.35]) }, { at: at(101.0, -251.7), size: Object.freeze([0.3, 2.35, 0.3]) }),
  hut: Object.freeze({ at: at(107.6, -248.9), size: Object.freeze([5.2, 2.75, 3.4]), roof: Object.freeze([0.5, 0.12, 0.9]), shutter: Object.freeze({ width: 2.3, height: 2.05, at: 0.6, slats: 11 }), door: Object.freeze({ width: 0.95, height: 2.05, at: -1.6 }) }),
  canopy: Object.freeze({ at: at(101.8, -251.0), size: Object.freeze([2.6, 0.12, 1.5]), height: 2.35 }),
  stopEvery: 0.7,
  stop: 0.3,
  hutStop: 1.7,
});

export const NOSE_KERBS = Object.freeze({
  size: Object.freeze([0.24, 0.19]),
  lines: Object.freeze([
    Object.freeze([[111.34, -301.49], [102.78, -290.41], [95.8, -281.26], [95.4, -280.45], [95.56, -279.68], [96.07, -278.82], [96.86, -277.91], [97.83, -277.03], [98.89, -276.25], [99.94, -275.66], [100.89, -275.34], [101.67, -275.35], [102.39, -275.9], [109.49, -284.95], [118.09, -296.0]]),
    Object.freeze([[62.93, -239.02], [69.68, -247.71], [78.32, -258.73], [84.24, -266.42], [84.96, -266.97], [85.74, -266.98], [86.69, -266.65], [87.74, -266.06], [88.8, -265.29], [89.78, -264.41], [90.57, -263.5], [91.08, -262.64], [91.23, -261.87], [90.84, -261.05], [84.87, -253.4], [76.27, -242.35], [69.52, -233.65]]),
  ]),
});
