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
  laneMauve: 0x857078,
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
  ...EIGHTH_COLORS,
});

export const LANE_SKINS = Object.freeze({
  laneTile: Object.freeze({ texture: "rectangular_facade_tiles", meters: LANE_TILE.meters, gain: 9, roughness: 0.55, also: list("laneShade", "laneMauve", "laneMauveShade", "lanePale", "laneBrick", ...EIGHTH_TILES) }),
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
const row = (y, holes, deep) => Object.freeze({ y: span(...y), holes: spans(...holes), deep });

const EAST_TOP = 28.6;
const EAST_ROWS = spans([5.9, 7.9], [9.9, 12.1], [13.9, 16], [17.8, 19.9], [21.7, 23.8], [25.3, 27.1]);
const LOW_WINDOW = span(1, 2.6);
const EAST_CUT = 44;
const EAST_RING = list(at(0, 0), at(32.8, 0), at(32.84, 14.65), at(29.88, 14.37), at(25.7, 16.52), at(20.95, 15.64), at(17.88, 18.05), at(17.76, 20.74), at(15.18, 29.23), at(15.15, EAST_CUT), at(3.2, EAST_CUT), at(3.1, 29.21), at(0.64, 20.09));
const NARROW = [[0.5, 1.05], [1.6, 2.15], [2.7, 3.25], [3.8, 4.35]];
const NARROW_NEAR = NARROW.map(([a, b]) => [a + 23, b + 23]);

export const LANE_EAST = Object.freeze({
  ring: list(...EAST_RING.slice(0, 9), ...EAST_RING.slice(11)),
  top: EAST_TOP,
  roof: 27.7,
  tile: "laneTile",
  soffit: 3.25,
  tuck: 0.5,
  recess: 2.6,
  plain: Object.freeze({ from: 1, ground: LOW_WINDOW, rows: EAST_ROWS }),
  walls: list(
    wall("laneTile", [0, 0], [32.8, 0], [3.47, EAST_TOP], list(
      row(EAST_ROWS[0], [...NARROW, [8.3, 11.8], [17.4, 20.9], ...NARROW_NEAR], 0.5),
      row(EAST_ROWS[1], [...NARROW, [8, 8.7], [12.6, 13.3], [17.4, 20.9], ...NARROW_NEAR], 0.5),
      ...EAST_ROWS.slice(2).map((y) => row(y, [...NARROW, [8.3, 11.8], [17.4, 20.9], ...NARROW_NEAR], 0.5)),
    )),
    wall("laneShade", [0, 2.6], [32.8, 2.6], [0, 3.25], list(row([0.6, 3], [[11.6, 13.3], [21.2, 22.6]], 0.12))),
    wall("laneShade", [32.8, 2.6], [32.8, 0], [0, 3.25]),
  ),
  soldiers: list(Object.freeze({ from: at(0, 0), to: at(32.8, 0), y: span(3.25, 3.47) }), Object.freeze({ from: at(0.08, 2.6), to: at(0, 0), y: span(3.25, 3.47) })),
  piers: Object.freeze({ width: 0.6, holes: list(Object.freeze({ x: span(9.75, 10.35), row: 0 }), Object.freeze({ x: span(18.85, 19.45), row: 0 }), Object.freeze({ x: span(18.85, 19.45), row: 1 }), Object.freeze({ x: span(9.75, 10.35), row: 2 }), Object.freeze({ x: span(18.85, 19.45), row: 2 })), deep: 0.35 }),
  columns: Object.freeze({ xs: spans([0, 1], [5.7, 6.7], [14.55, 15.45], [24.2, 25.2], [31.79, 32.79]), z: span(0.05, 1.2), seam: 1.55 }),
  floor: Object.freeze({ x: span(0, 32.8), z: span(-0.05, 2.6), high: 0.12 }),
  high: Object.freeze({ xs: spans([5.4, 8.8], [26.2, 29.6]), y: span(2.1, 3) }),
  boxes: list(Object.freeze({ x: span(14.72, 15.05), y: span(2.14, 2.6) }), Object.freeze({ x: span(14.7, 15.03), y: span(1.62, 2.08) })),
  hut: Object.freeze({ x: span(19, 25), z: span(5, 10), high: 3.2 }),
});

const WEST_TOP = 18.9;
const WEST_LONG = 17.75;
const WEST_DEEP = 11.4;
const WEST_ROWS = spans([9.1, 11], [12.5, 14.4], [15.9, 17.4]);
const BAY_ROWS = spans([7.5, 9.5], [11, 13.1], [14.5, 16.6]);
const BACK_ROWS = spans([7.9, 9.3], [11.4, 12.8], [14.9, 16.3]);
const SLOT_ROWS = spans([3.2, 4.3], [5.2, 6.2], [7.9, 9.3], [11.4, 12.8], [14.9, 16.3]);

export const LANE_WEST = Object.freeze({
  ring: list(at(0, 0), at(WEST_LONG, 0), at(WEST_LONG, WEST_DEEP), at(0, WEST_DEEP)),
  top: WEST_TOP,
  roof: 18,
  tile: "laneMauve",
  plain: null,
  walls: list(
    wall("laneMauve", [0, 0], [14.55, 0], [7, WEST_TOP], list(...WEST_ROWS.map((y) => row(y, [[1.4, 6.2], [7.4, 13.6]], 0.3)))),
    wall("laneMauve", [0, 0], [1.25, 0], [0, 7]),
    wall("laneMauve", [1.25, 0], [1.25, 1.5], [0, 7]),
    wall("laneMauve", [13.3, 0], [14.55, 0], [0, 7]),
    wall("laneMauve", [13.3, 1.5], [13.3, 0], [0, 7]),
    wall("laneMauveShade", [14.55, 4.6], [14.55, 1.5], [0, 7.4]),
    wall("laneMauveShade", [0, 1.5], [0, 4.6], [0, 7.4]),
    wall("laneMauveShade", [0, 4.6], [14.55, 4.6], [0, 7.4]),
    wall("laneMauve", [14.55, 0.5], [0, 0.5], [7, 7.4]),
    wall("laneMauve", [14.55, 0], [14.55, 0.9], [0, WEST_TOP]),
    wall("laneMauve", [14.55, 0.9], [15.9, 0.9], [0, WEST_TOP], list(...SLOT_ROWS.map((y) => row(y, [[0.3, 0.95]], 0.12)))),
    wall("laneMauve", [15.9, 0.9], [15.9, 0], [5.4, WEST_TOP]),
    wall("laneMauve", [15.9, 0], [WEST_LONG, 0], [5.4, WEST_TOP], list(...BAY_ROWS.map((y) => row(y, [[0.2, 1.65]], 0.12)))),
    wall("laneMauve", [WEST_LONG, 0], [WEST_LONG, WEST_DEEP], [5.4, WEST_TOP], list(...BAY_ROWS.map((y) => row(y, [[0.3, 1.7], [3.6, 5.4], [7.4, 9.2]], 0.12)))),
    wall("laneMauve", [15.9, 1.2], [17.5, 1.2], [0, 5.4]),
    wall("laneMauve", [17.5, 1.2], [17.5, WEST_DEEP], [0, 5.4], list(row([1.2, 2.8], [[2, 3.8], [6, 7.8]], 0.12))),
    wall("laneMauve", [WEST_LONG, WEST_DEEP], [0, WEST_DEEP], [0, WEST_TOP], list(...BACK_ROWS.map((y) => row(y, [[2.1, 9.9]], 0.3)))),
    wall("laneMauve", [0, WEST_DEEP], [0, 0], [0, WEST_TOP], list(...BAY_ROWS.map((y) => row(y, [[1.5, 3.3], [5, 6.8]], 0.2)))),
  ),
  lids: list(
    Object.freeze({ material: "laneMauve", x: span(1.25, 13.3), z: span(0, 0.5), y: 7, up: -1 }),
    Object.freeze({ material: "laneSoffit", x: span(0, 14.55), z: span(0.5, 5.1), y: 7.4, up: -1 }),
    Object.freeze({ material: "laneSoffit", x: span(15.9, WEST_LONG), z: span(0, WEST_DEEP), y: 5.4, up: -1 }),
  ),
  seams: Object.freeze({ x: span(0, 14.55), z: span(0.5, 4.6), y: 7.39, every: 0.6, width: 0.03 }),
  pipes: list(
    Object.freeze({ from: list(0.2, 7.12, 1.6), to: list(14.4, 7.12, 1.6), size: 0.11 }),
    Object.freeze({ from: list(0.2, 5.5, 4.48), to: list(14.4, 5.5, 4.48), size: 0.07 }),
    Object.freeze({ from: list(8.6, 4.4, 4.48), to: list(8.6, 5.5, 4.48), size: 0.07 }),
    Object.freeze({ from: list(8.2, 4.4, 4.44), to: list(9, 4.4, 4.44), size: 0.09 }),
    Object.freeze({ from: list(14.72, 0, 0.78), to: list(14.72, 17.5, 0.78), size: 0.1 }),
    Object.freeze({ from: list(15.7, 5.4, 0.78), to: list(15.7, 17.5, 0.78), size: 0.08 }),
  ),
  bin: Object.freeze({ x: span(9.6, 12.6), y: span(0, 2.75), z: span(-1.9, -0.4) }),
  hut: Object.freeze({ x: span(6, 11), z: span(4, 8.5), high: 3 }),
});

const ringOf = ([x0, x1], [z0, z1]) => list(at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1));
export const LANE_EAST_SOLIDS = list(list(at(0.08, LANE_EAST.recess), at(32.8, LANE_EAST.recess), ...EAST_RING.slice(2)), ...LANE_EAST.columns.xs.map((x) => ringOf(x, LANE_EAST.columns.z)), ...EIGHTH_LOW_SOLIDS);
export const LANE_WEST_SOLIDS = list(LANE_WEST.ring);
