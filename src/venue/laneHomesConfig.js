import { LANE_SIDE_COLORS, LANE_SIDE_TILES } from "./laneSideConfig.js";
import { SEVENTH_TILES } from "./seventhConfig.js";
import { CORNER_WING_COLORS } from "./cornerWingConfig.js";
import { OLD_YARD_COLORS } from "./oldYardConfig.js";
import { NORTH_COLORS, NORTH_TILES } from "./northHospitalConfig.js";
import { FIFTH_CORNER_TILES } from "./fifthCornerConfig.js";
import { EIGHTH_COLORS, EIGHTH_LOW_SOLIDS, EIGHTH_TILES } from "./eighthHomesConfig.js";

const span = (from, to) => Object.freeze([from, to]);
const spans = (...items) => Object.freeze(items.map(([from, to]) => span(from, to)));
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items);

export const LANE_TILE = Object.freeze({ meters: 2.4, proud: 0.012 });

export const LANE_COLORS = Object.freeze({
  laneTile: 0x93807c,
  laneShade: 0x79655f,
  laneBrick: 0x7a5a53,
  laneMauve: 0x7a6568,
  laneMauveShade: 0x67585c,
  laneGranite: 0x8c8f93,
  laneSoffit: 0x8d897e,
  laneSeam: 0x6d6b64,
  laneFloor: 0x94867a,
  laneFrame: 0x3d3835,
  laneDark: 0x24262a,
  laneCope: 0x9a918e,
  lanePipe: 0x8f3f30,
  laneBlue: 0x1f2f6e,
  laneBox: 0xe6e6e2,
  lanePale: 0x9b918b,
  laneOrange: 0x9c6450,
  laneRose: 0x85787a,
  laneMint: 0x9fb594,
  laneSlat: 0x5b5654,
  laneDeep: 0x43383a,
  laneBay: 0x74777a,
  ...EIGHTH_COLORS,
  ...LANE_SIDE_COLORS,
  ...NORTH_COLORS,
  ...OLD_YARD_COLORS,
  ...CORNER_WING_COLORS,
});

export const LANE_SKINS = Object.freeze({
  laneTile: Object.freeze({ texture: "rectangular_facade_tiles", meters: LANE_TILE.meters, gain: 9, roughness: 0.55, also: list("laneShade", "laneMauve", "laneMauveShade", "lanePale", "laneBrick", "laneRose", "laneOrange", ...EIGHTH_TILES, ...LANE_SIDE_TILES, ...SEVENTH_TILES, ...NORTH_TILES, ...FIFTH_CORNER_TILES) }),
  laneGranite: Object.freeze({ texture: "asphalt_02", meters: 1, gain: 1.7, roughness: 0.45, normal: 0.1 }),
});

export const LANE_SLAB = Object.freeze({ origin: list(0.16, 0.19), meters: 2.95, shift: 0.1 });

export const LANE_WINDOW = Object.freeze({
  frame: Object.freeze({ width: 0.06, out: 0.05, every: 0.9 }),
  glass: list("glassHotelDark", "glassHotelCurtain", "glassHotelDark", "glassHotelSky"),
  glassLow: "glassHotelDark",
  plain: Object.freeze({ every: 3.3, width: 1.8, margin: 0.7, deep: 0.22 }),
  proud: 0.03,
});

const wall = (material, from, to, y, rows = list()) => Object.freeze({ material, from: at(...from), to: at(...to), y: span(...y), rows });
const row = (y, holes, deep, extra = {}) => Object.freeze({ y: span(...y), holes: spans(...holes), deep, ...extra });

const EAST_TOP = 28.6;
const EAST_ROWS = spans([5.9, 7.9], [9.9, 12.1], [13.9, 16], [17.8, 19.9], [21.7, 23.8], [25.3, 27.1]);
const LOW_WINDOW = span(1, 2.6);
const EAST_CUT = 44;
const FACE = -3.6;
const CUT = Object.freeze({ lane: at(5.2, FACE), street: at(0, 1.6) });
const INNER = Object.freeze({ z: -1, lane: at(6.28, -1), street: at(0, 5.28) });
const EAST_RING = list(CUT.lane, at(32.8, FACE), at(32.84, 14.65), at(29.88, 14.37), at(25.7, 16.52), at(20.95, 15.64), at(17.88, 18.05), at(17.76, 20.74), at(15.18, 29.23), at(15.15, EAST_CUT), at(3.2, EAST_CUT), at(3.1, 29.21), at(0.64, 20.09), CUT.street);
const LANE_ROWS = Array.from({ length: 7 }, (_, index) => [4.75 + index * 3.35, 6.3 + index * 3.35]);
const fromCut = (holes) => holes.map(([a, b]) => [a - CUT.lane[0], b - CUT.lane[0]]);
const LANE_HOLES = fromCut([[9.3, 11.6], [13.6, 16.4], [20.8, 23.4], [26.5, 28.7], [31, 32]]);
const CUT_HOLES = [[1.3, 6.1]];
const END_HOLES = [[1.1, 2.9], [3.6, 5.4], [11, 12.8], [13.6, 15.4]];
const BAY = Object.freeze({ x: span(24.9, 28.4), high: 2.95, deep: 5 });

export const LANE_EAST = Object.freeze({
  ring: list(...EAST_RING.slice(0, 9), ...EAST_RING.slice(11)),
  top: EAST_TOP,
  roof: 27.7,
  tile: "laneTile",
  soffit: 3.25,
  recess: 3.68,
  plain: Object.freeze({ from: 2, to: -1, ground: LOW_WINDOW, rows: EAST_ROWS }),
  walls: list(
    wall("laneRose", CUT.lane, [32.8, FACE], [3.47, EAST_TOP], LANE_ROWS.map((y, level) => row(y, LANE_HOLES, 0.45, level === 0 ? { louvers: list(0, 3) } : { louvers: list(0, 1, 3, 4), slat: "laneSlat" }))),
    wall("laneRose", [32.8, FACE], [32.84, 14.65], [0, EAST_TOP], LANE_ROWS.map((y) => row(y, END_HOLES, 0.2, { glass: "glassHotelCurtain" }))),
    wall("laneRose", CUT.street, CUT.lane, [3.47, EAST_TOP], LANE_ROWS.map((y) => row(y, CUT_HOLES, 0.3, { louvers: list(0), slat: "laneMint" }))),
    wall("laneBrick", INNER.street, INNER.lane, [0, 3.25]),
    wall("laneBrick", INNER.lane, [BAY.x[0], INNER.z], [0, 3.25], list(row([0.1, 2.3], [[13.4, 14.6]], 0.12))),
    wall("laneBrick", [BAY.x[0], INNER.z], [BAY.x[1], INNER.z], [BAY.high, 3.25]),
    wall("laneBrick", [BAY.x[1], INNER.z], [32.8, INNER.z], [0, 3.25]),
    wall("laneRose", [32.8, INNER.z], [32.8, FACE], [0, 3.25]),
  ),
  bay: Object.freeze({ ...BAY, front: INNER.z, tubes: list(26, 27.6), tube: list(1.3, 0.07, 0.1) }),
  soldiers: list(Object.freeze({ from: CUT.lane, to: at(32.8, FACE), y: span(3.25, 3.47) }), Object.freeze({ from: CUT.street, to: CUT.lane, y: span(3.25, 3.47) })),
  columns: Object.freeze({ xs: spans([5.3, 6.3], [9.2, 10.2], [13.9, 14.9], [19.6, 20.6], [24.9, 25.9], [29.2, 30.2], [31.8, 32.8]), z: span(-3.95, -2.6), seam: 1.9, base: 0.95, proud: 0.08 }),
  under: list(CUT.lane, at(32.8, FACE), at(32.8, -0.4), at(6.5, -0.4), at(0.3, 5.8), CUT.street),
  high: Object.freeze({ xs: spans([10.1, 12.1], [29.6, 31.5]), y: span(1.9, 2.85) }),
  boxes: list(Object.freeze({ x: span(14.2, 14.55), y: span(2.14, 2.6) }), Object.freeze({ x: span(14.2, 14.55), y: span(1.62, 2.08) }), Object.freeze({ x: span(19.9, 20.25), y: span(2.1, 2.56) }), Object.freeze({ x: span(25.2, 25.5), y: span(2.1, 2.5) })),
  board: Object.freeze({ x: 23.2, y: span(3.5, 4.25), out: span(0.15, 1.15), thick: 0.08, rim: 0.06, white: 0.24 }),
  hut: Object.freeze({ x: span(19, 25), z: span(5, 10), high: 3.2 }),
});

const ringOf = ([x0, x1], [z0, z1]) => list(at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1));
export const LANE_EAST_SOLIDS = list(list(INNER.lane, at(32.8, INNER.z), ...EAST_RING.slice(2, -1), INNER.street), ...LANE_EAST.columns.xs.map((x) => ringOf(x, LANE_EAST.columns.z)), ...EIGHTH_LOW_SOLIDS);
