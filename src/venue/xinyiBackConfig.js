import { QUALITY } from "../quality.js";
import { CORNER_WING_SOLIDS } from "./cornerWingConfig.js";

const FULL = QUALITY.id !== "low";
const span = (from, to) => Object.freeze([from, to]);
const spans = (...items) => Object.freeze(items.map(([from, to]) => span(from, to)));
const list = (...items) => Object.freeze(items);
const f = Object.freeze;

const ORIGIN = span(185.1, -322.8);
const ALONG = span(0.7869, 0.6171);
const round = (value) => Math.round(value * 100) / 100;
export const backPoint = (x, z) => f([round(ORIGIN[0] + ALONG[0] * x - ALONG[1] * z), round(ORIGIN[1] + ALONG[1] * x + ALONG[0] * z)]);
const line = (...points) => f(points.map(([x, z]) => backPoint(x, z)));

export const XINYI_COLORS = f({
  xyStone: 0xdad1b2,
  xyStoneShade: 0xb0ae9f,
  xyGroove: 0x6c6a62,
  xyGrey: 0xc6cacb,
  xyGreyShade: 0xa3a8a9,
  xyMoss: 0x7d8078,
  xyBeam: 0xe2e0d4,
  xySlab: 0xe4e4dc,
  xyBronze: 0x6a6456,
  xySash: 0xd2d0c6,
  xyVoid: 0x262726,
  xyBoard: 0xd9dbd8,
  xyBar: 0xd3d2cb,
  xyPipe: 0xa9aaa4,
  xyUnit: 0xdcdcd6,
  xyRust: 0x7b3a30,
  xySheet: 0xcfc3a0,
  xyShed: 0x9d998a,
  xyRoot: 0x5d4a3a,
  xyPole: 0x9a9890,
  xyPoleBlack: 0x23231f,
  xyPoleYellow: 0xd9ac24,
  xyWire: 0x2a2a2a,
});

export const XINYI_SKINS = f({
  xyStone: f({ texture: "concrete_wall_007", meters: 3.4, gain: 2.5, roughness: 0.9, shadow: false, also: list("xyStoneShade", "xyGroove", "xyGrey", "xyGreyShade", "xyMoss", "xyBeam", "xySlab") }),
});

export const STRIPES = f({ pitch: 0.33, groove: 0.016, proud: 0.004, tone: span(0.93, 1.05), dirt: 0.8, foot: 0.8, salt: 83 });
export const PANES = f({ dark: list("glassHotelDark", "glassHotelDark", "glassHotel"), bar: 0.065, proud: 0.03, salt: 29 });

export const TOWER = f({
  x: span(0.2, 7.4),
  z: span(-5.6, 3),
  top: 17.95,
  roof: 17.2,
  cope: f({ size: span(0.34, 0.1), material: "xyBeam" }),
  recess: 0.42,
  reveal: 0.14,
  bands: spans([4.64, 7.65], [9.15, 11.05], [12.6, 13.95], [15.55, 17.95]),
  holes: spans([0.75, 3.35], [3.9, 6.45]),
  floors: list(
    f({ y: span(13.95, 15.55), pier: 0.47, window: span(14.0, 14.62), kind: "glass" }),
    f({ y: span(11.05, 12.6), pier: 0.44, window: span(11.1, 11.68), kind: "board" }),
    f({ y: span(7.65, 9.15), pier: 0.4, window: span(7.7, 8.33), kind: "board" }),
    f({ y: span(1.02, 4.64), pier: 0.1, window: span(3.42, 4.05), kind: "bars" }),
    f({ y: span(0, 0.82), pier: 0.1, window: span(0.18, 0.76), kind: "glass" }),
  ),
  ledge: f({ y: span(0.82, 1.02), out: 0.12 }),
  board: f({ share: 0.26, out: 0.06 }),
  bars: f({ every: 0.13, width: 0.045, rails: 0.05 }),
  sidePanes: f({ from: 1, wallFrom: 13.6, windows: spans([14.4, 15.4]), width: 1.4 }),
  pipes: list(
    f({ from: list(7.2, 0, -5.68), to: list(7.2, 6.9, -5.68), size: 0.13 }),
    f({ from: list(6.75, 0.9, -5.68), to: list(6.75, 5.0, -5.68), size: 0.08 }),
    f({ from: list(-0.35, 2.36, -5.66), to: list(7.65, 2.36, -5.66), size: 0.1 }),
    f({ from: list(3.17, 2.7, -5.5), to: list(6.75, 2.7, -5.5), size: 0.06 }),
    f({ from: list(3.17, 1.0, -5.5), to: list(3.17, 2.7, -5.5), size: 0.06 }),
    f({ from: list(7.4, 0, -5.45), to: list(7.4, 13.4, -5.45), size: 0.11 }),
  ),
  wires: list(f({ from: list(7.05, 5.6, -5.9), to: list(-4.55, 8.6, -5.9) }), f({ from: list(7.05, 6.1, -5.9), to: list(-4.55, 6.4, -5.9) })),
});

export const WING = f({
  x: span(7.4, 56.55),
  z: span(-4.2, 0.6),
  top: 16.2,
  roof: 15.5,
  first: 8.92,
  bay: 3.34,
  pier: f({ width: 0.56, out: 0.5, top: 14.7 }),
  mid: 0.36,
  inset: 0.16,
  reveal: 0.46,
  floors: list(
    f({ sill: 4.5, shade: 5.88, head: 6.6, foot: 3.9, cap: 7.35 }),
    f({ sill: 8.2, shade: 9.58, head: 10.3, foot: 7.62, cap: 11.05 }),
    f({ sill: 11.9, shade: 13.28, head: 14, foot: 11.32, cap: 14.7 }),
  ),
  ground: f({ sill: 1.05, shade: null, head: 3.3, foot: 0, cap: 3.6 }),
  shade: f({ thick: 0.14, out: 0.42, under: 0.42, lintel: 0.4 }),
  beams: list(f({ y: span(7.35, 7.62), out: 0.72 }), f({ y: span(11.05, 11.32), out: 0.72 }), f({ y: span(14.7, 16.2), out: 0.95 })),
  canopy: f({ y: span(3.6, 3.9), out: 0.72 }),
  gutter: f({ y: 3.98, size: 0.14 }),
  rail: f({ y: 2.28, size: 0.06 }),
  sash: f({ material: "xyBronze", split: 0.66 }),
  grille: f({ y: span(1.05, 2.05), every: 0.3, size: 0.02, out: 0.06 }),
  units: f({ size: list(0.92, 0.74, 0.36), fan: 0.27, slats: 4, slat: 0.022, at: 0.64, ground: 0.06, rows: list(f({ y: 2.1, out: 0.52 }), f({ y: 4.22, out: 0.3 }), f({ y: 7.74, out: 0.3 }), f({ y: 11.5, out: 0.3 })), bare: list([9, 1], [9, 2], [12, 2], [2, 2], [3, 1], [3, 2], [3, 0], [1, 0]) }),
});

export const LIBRARY = f({
  low: f({ x: span(0.3, 6.15), top: 12.95 }),
  slope: f({ x: span(-1.05, 0.3), top: span(14.7, 12.95) }),
  main: f({ x: span(-7.8, -1.05), top: 14.7, band: f({ y: span(13.35, 14.7), out: 0.45 }) }),
  end: f({ x: span(-14.1, -7.8), top: 13.0, slabs: list(11.85, 10.9, 8.25, 7.3, 4.65, 3.7), out: 0.95, thick: 0.14, inset: 0.35 }),
  z: span(-1, 6),
  reveal: 0.2,
  windows: list(
    f({ holes: spans([-7.1, -4.95], [-4.4, -2.2]), rows: spans([12.15, 12.85], [8.5, 9.25], [4.9, 5.65]) }),
    f({ holes: spans([0.9, 3.2], [3.6, 5.6]), rows: spans([10.85, 11.6], [7.2, 7.95], [3.6, 4.35]) }),
    f({ holes: spans([-13.4, -11.2], [-10.7, -8.4]), rows: spans([11.0, 11.8], [7.4, 8.2], [3.8, 4.6]) }),
    f({ holes: spans([-13.2, -9.2], [-7.1, -2.2], [0.9, 5.6]), rows: spans([0.5, 2.3]) }),
  ),
  eave: f({ out: 0.4, thick: 0.12, lift: 0.18 }),
  tank: f({ x: span(1.6, 2.6), y: span(12.95, 13.7), z: span(-0.6, 0.6) }),
});

export const SCALLOP = f({ pier: list(0.42, 1.0, 0.3), every: 2.3, wall: 0.16, high: 0.92, low: 0.42, steps: 8, bar: f({ top: 1.04, every: 0.19, size: 0.02, rail: 0.03 }) });
export const YARD_LINES = f({
  scallop: spans([-7.4, -6.6], [5.4, -6.9], [24, -6.8], [57.2, -6.5]),
  corner: spans([-25, -6.2], [-7.4, -6.6]),
  sheet: spans([-7.2, -6.1], [5.4, -6.2]),
});
export const SHEET = f({ height: 1.72, lift: 0.08, pitch: 0.26, profile: spans([0, 0], [0.14, 0], [0.16, 0.05], [0.24, 0.05]), rails: list(0.62, 1.36), rail: 0.06, postEvery: 1.9, post: 0.07 });
export const SHED = f({ x: span(-13.6, 1.2), z: span(-6.7, -2.4), y: span(1.95, 2.55), thick: 0.06, every: 0.32, rib: 0.035, posts: 3.7, post: 0.08 });
export const DRUMS = f({ radius: 0.42, height: 1.05, sides: 14, at: spans([2.4, -7.0], [3.4, -7.2], [1.3, -6.8]) });
export const ROOTS = f({ at: span(-26.4, -7.4), count: 46, reach: 1.9, high: span(2.2, 4.4), size: span(0.015, 0.05), salt: 61 });
export const POLE = f({ at: span(36.4, -11.6), radius: 0.15, height: 9.4, sides: 12, stripes: f({ from: 0.5, count: 7, pitch: 0.24 }), stop: 0.35 });

const ring = ([x0, x1], [z0, z1]) => f([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((spot) => f(spot)));
const FENCE_HALF = 0.2;
const thin = (points) => points.slice(1).map((end, index) => {
  const from = points[index];
  const length = Math.hypot(end[0] - from[0], end[1] - from[1]);
  const [nx, nz] = [(-(end[1] - from[1]) / length) * FENCE_HALF, ((end[0] - from[0]) / length) * FENCE_HALF];
  return f([[from[0] - nx, from[1] - nz], [end[0] - nx, end[1] - nz], [end[0] + nx, end[1] + nz], [from[0] + nx, from[1] + nz]].map((spot) => f(spot)));
});
const POLE_BOX = [span(POLE.at[0] - POLE.stop, POLE.at[0] + POLE.stop), span(POLE.at[1] - POLE.stop, POLE.at[1] + POLE.stop)];
export const XINYI_SOLIDS = list(
  ring(TOWER.x, span(TOWER.z[0], 0.5)), ring(WING.x, span(WING.z[0] - 0.4, 0.5)), ring(span(LIBRARY.end.x[0], TOWER.x[0]), LIBRARY.z),
  ...CORNER_WING_SOLIDS, ...Object.values(YARD_LINES).flatMap(thin), ring(...POLE_BOX),
);
export const XINYI_HALL = f({ kind: "xinyiBack", at: backPoint(0, 0), toward: backPoint(WING.x[1], 0), solids: XINYI_SOLIDS });

export const XINYI_RING = line([0, 4.6], [0, 8.71], [55.4, 8.52], [56.55, 0], [6.2, 0], [6.2, 4.6], [0, 4.6]);

const tree = (x, z, kit, scale, dim, squash = null) => f({ at: backPoint(x, z), kit, scale, dim, free: true, ...(squash ? { squash } : {}) });
export const XINYI_TREES = list(
  tree(18.1, -10.9, "spread", 1.15, 0.5),
  tree(27.8, -9.4, "spread", 1.2, 0.45),
  tree(33.5, -8.9, "canopy", 1.3, 0.45),
  tree(39.6, -9.3, "spread", 0.78, 0.6),
  tree(49.6, -9, "canopy", 0.72, 0.55),
  tree(-1.6, -8, "round", 1.0, 0.85, 1.35),
  tree(-15.7, -8.9, "canopy", 1.4, 0.85),
  tree(-13, -4.4, "round", 1.35, 0.75),
  tree(-14.6, -4.8, "round", 1.55, 0.78),
  tree(-26.4, -7.4, "banyan", 1.45, 0.8),
  tree(-20.4, -4.6, "round", 1.3, 0.85),
  tree(-23.4, -4.4, "round", 1.6, 0.9),
  tree(-28, -1.8, "banyan", 1.2, 0.5),
);

const BUSH = f({ shift: 0.3, scale: span(0.7, 1.3) });
const shrubs = (from, to, every, scale) => f({ from: backPoint(...from), to: backPoint(...to), every, scale, fullOnly: true, scatter: BUSH });
export const XINYI_SHRUBS = list(
  shrubs([18.8, -7.8], [26, -7.9], 2.1, 1.35),
  shrubs([5.4, -7.6], [8.0, -7.7], 1.1, 1.5),
  shrubs([29, -7.8], [37, -7.7], 2.0, 1.4),
  shrubs([-24.8, -8.2], [-21, -8.2], 1.0, 1.6),
  shrubs([-20, -5.4], [-14.5, -5.2], 1.6, 2.1),
);

const box = (x, kind, z = -7.9) => f({ line: line([x - 0.6, z], [x + 0.6, z]), kind, fullOnly: true });
export const XINYI_BOXES = list(box(-22.4, "greyBox"), box(-21, "greyBox"), box(-19.5, "greyBoxTall"), box(-18.1, "greyBox"), box(-16.4, "greyBox"), box(-14.7, "greyBox"), box(-13, "greyBox"));

const STONES = f({ texture: "japanese_stone_wall", tint: 0xe9dcc4, tile: 1.1 });
const SQUARES = f({ texture: "granite_tile_04", tint: 0xe2e0d8, tile: 0.9 });
const SLABS = f({ texture: "granite_tile_04", tint: 0xb9b7ae, tile: 1.2 });
const LITTER = f({ texture: "scattered_leaves_009", tint: 0x8a8272, tile: 1.6 });
const EVERY = list(100, 320, -400, -240);
const walk = (path, from, to, extra) => f({ path, from, to, clip: EVERY, kerb: false, ...extra });
const LIFT = f({ tar: 0.085, stone: 0.085, litter: 0.095 });
export const XINYI_WALKS = list(
  walk(line([-22.6, -12.75], [7.4, -12.75]), 0, 4.6, { paving: STONES, kerb: true, grates: 11, lift: LIFT.stone }),
  walk(line([-31, -12.75], [-22.6, -12.75]), 0, 6, { paving: SQUARES, kerb: true, lift: LIFT.stone }),
  walk(line([7.4, -12.75], [38.4, -12.75]), 0, 3.6, { paving: SLABS, kerb: true, lift: LIFT.tar }),
  walk(line([7.2, -9.3], [38.4, -9.3]), 0, 5, { paving: LITTER, lift: LIFT.litter }),
  walk(line([-27, -8.4], [-14, -8.3], [7.2, -8.4]), 0, 7, { paving: LITTER, lift: LIFT.litter }),
);

const mark = (from, to, pitch, filled, park) => f({ kind: "loose", from: backPoint(...from), to: backPoint(...to), width: 1.9, pitch, tone: null, filled, park });
const count = (from, to, skip = []) => f(Array.from({ length: to - from + 1 }, (_, index) => from + index).filter((slot) => !skip.includes(slot)));
export const XINYI_MARKS = list(
  mark([12.4, -13.7], [-19.6, -13.7], 0.7, count(0, 45, [24, 25, 26, 27, 28, 29, 30]), "eighthRow"),
  mark([-24.6, -11.4], [-16.8, -11.4], 0.86, count(1, 8, [5]), "campusRow"),
  mark([-4.4, -11.3], [6.4, -11.3], 0.84, count(5, 12), "campusRow"),
  mark([12.7, -13.75], [18.1, -13.75], 5.1, list(0), "eastWhite"),
  mark([18.2, -13.7], [19.1, -13.7], 0.8, list(0), "campusRow"),
  mark([-13, -11.4], [-7.8, -11.4], 5.2, count(0, 0), "paleSedan"),
  mark([9.6, -11.2], [22.6, -11.2], 0.86, count(0, 14, [6]), "campusRow"),
);
export const XINYI_CORNER_MARKS = list(
  mark([-24.85, -11.5], [-23.8, -11.5], 1, list(0), "campusRed"),
  mark([-25.75, -11.7], [-24.7, -11.7], 1, list(0), "campusRed"),
  mark([-26.6, -11.5], [-25.55, -11.5], 1, list(0), "campusBlack"),
);
export const CAMPUS_RED = f({ pitch: 1, vehicle: "scooter", share: 1, keepTint: true, tints: list(0xff2626) });
export const CAMPUS_BLACK = f({ pitch: 1, vehicle: "scooter", share: 1, keepTint: true, tints: list(0x2c3136) });
export const CAMPUS_ROW = f({ pitch: 0.78, vehicle: "scooter", share: 1, keepTint: true, tints: FULL ? list(0xe8ebee, 0xff3030, 0xffffff, 0x3f7dff, 0xaab4ba, 0xff4538, 0x565b62, 0xfffdf4, 0x5cb0f5, 0x3a3e44, 0xd3d9dd, 0xff2b2b, 0x3570e8, 0x9aa4ab) : list(0x2a2c30) });

const unit = (([ax, az], [bx, bz]) => { const length = Math.hypot(bx - ax, bz - az); return f([(bx - ax) / length, (bz - az) / length]); })(backPoint(0, 0), backPoint(100, 0));
export const SCHOOL_VEIL = f({ from: f({ at: backPoint(0, 0), along: unit, reach: span(-12, 50), off: span(-24, -6.5) }), hide: list([-420, -285, 150, 220], [150, -255, 235, 220]) });
