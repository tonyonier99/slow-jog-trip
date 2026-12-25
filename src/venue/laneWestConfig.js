const f = Object.freeze;
const span = (from, to) => f([from, to]);
const spans = (...items) => f(items.map(([from, to]) => span(from, to)));
const at = (x, z) => f([x, z]);
const list = (...items) => f(items);
const wall = (material, from, to, y, rows = list()) => f({ material, from: at(...from), to: at(...to), y: span(...y), rows });
const row = (y, holes, deep, glass) => f({ y: span(...y), holes: spans(...holes), deep, ...(glass ? { glass } : {}) });

export const LANE_WEST_AT = f({ at: f([269.85, -345.61]), toward: f([248.53, -319.03]) });
const TOP = 28;
const BODY = 30.85;
const SLOT = 32.2;
const LONG = 34.05;
const DEEP = 11.4;
const SOFFIT = 5.5;
const GIRT = 6.9;
const PIERS = spans([0, 1.1], [7.4, 8.5], [14.7, 15.9], [29.6, BODY]);
const LOW_ROWS = [[7.2, 9.4], [10.8, 13]];
const HIGH_ROWS = [[14.7, 16.5], [18.3, 20.1], [21.9, 23.7], [25.3, 26.9]];
const LOW_HOLES = [[2.6, 4.4], [4.9, 6.5], [10.1, 11.5], [13, 14.6], [17.7, 22.5], [23.7, 29.9]];
const RIBBON = [[2.3, 3.5], [3.9, 6.8], [9, 10.9], [11.6, 14.4], [16.6, 19], [19.6, 22.6], [23.7, 26.4], [27, 29.9]];
const HIGH_HOLES = [[1, 2.6], [3.4, 4.4], [8.7, 10.3], [11.1, 12.1], [15.9, 17.5], [18.3, 19.3], [22, 23.6], [24.4, 25.4], [28, 29.6]];
const BAY_ROWS = [[7.5, 9.5], [11, 13.1], [14.5, 16.6], [18, 20.1], [21.6, 23.7]];
const SLOT_ROWS = [[3.2, 4.3], [5.2, 6.2], [7.9, 9.3], [11.4, 12.8], [14.9, 16.3], [18.4, 19.8], [21.9, 23.3]];
const BACK_ROWS = [[7.9, 9.3], [11.4, 12.8], [14.9, 16.3], [18.4, 19.8], [21.9, 23.3]];
const PANE = "hospMaroon";

const piers = PIERS.flatMap(([a, b]) => [
  wall("laneMauve", [a, 0], [b, 0], [0, SOFFIT]), wall("laneMauve", [b, 0], [b, 1.5], [0, SOFFIT]), wall("laneMauve", [a, 1.5], [a, 0], [0, SOFFIT]),
]);
export const LANE_WEST = f({
  ring: list(at(0, 0), at(LONG, 0), at(LONG, DEEP), at(0, DEEP)),
  top: TOP,
  roof: 27.1,
  tile: "laneMauve",
  plain: null,
  walls: list(
    wall("laneMauve", [0, 0], [BODY, 0], [SOFFIT, TOP], list(row(LOW_ROWS[0], LOW_HOLES, 0.12, PANE), row(LOW_ROWS[1], RIBBON, 0.12, PANE), ...HIGH_ROWS.map((y) => row(y, HIGH_HOLES, 0.25, "hospPane")))),
    ...piers,
    wall("laneDeep", [1.1, 4.6], [BODY, 4.6], [0, 7.4], list(row([1.4, 3.9], [[3.2, 4.6], [9.4, 10.6], [17.4, 20], [24, 26]], 0.15, "laneDark"))),
    wall("laneDeep", [BODY, 4.6], [BODY, 0.9], [0, 7.4]),
    wall("laneMauve", [BODY, 0.5], [0, 0.5], [SOFFIT, 7.4]),
    wall("laneMauve", [BODY, 0], [BODY, 0.9], [0, TOP]),
    wall("laneMauve", [BODY, 0.9], [SLOT, 0.9], [0, TOP], list(...SLOT_ROWS.map((y) => row(y, [[0.3, 0.95]], 0.12)))),
    wall("laneMauve", [SLOT, 0.9], [SLOT, 0], [5.4, TOP]),
    wall("laneMauve", [SLOT, 0], [LONG, 0], [5.4, TOP], list(...BAY_ROWS.map((y) => row(y, [[0.2, 1.65]], 0.12)))),
    wall("laneMauve", [LONG, 0], [LONG, DEEP], [5.4, TOP], list(...BAY_ROWS.map((y) => row(y, [[0.3, 1.7], [3.6, 5.4], [7.4, 9.2]], 0.12)))),
    wall("laneMauve", [SLOT, 1.2], [LONG - 0.25, 1.2], [0, 5.4]),
    wall("laneMauve", [LONG - 0.25, 1.2], [LONG - 0.25, DEEP], [0, 5.4], list(row([1.2, 2.8], [[2, 3.8], [6, 7.8]], 0.12))),
    wall("laneMauve", [LONG, DEEP], [0, DEEP], [0, TOP], list(...BACK_ROWS.map((y) => row(y, [[2.1, 9.9], [18, 30]], 0.3)))),
    wall("laneMauve", [0, 2], [0, 0], [0, 6.1]), wall("laneMauve", [0, DEEP], [0, 7.6], [0, 6.1]),
    wall("laneMauve", [0, DEEP], [0, 0], [6.1, 9.1]), wall("laneOrange", [0, DEEP], [0, 0], [9.1, TOP]),
    wall("laneMauveShade", [1.1, 2], [0, 2], [0, 6.1]), wall("laneMauveShade", [0, 7.6], [1.1, 7.6], [0, 6.1]), wall("laneDeep", [1.1, 7.6], [1.1, 4.6], [0, 6.1]),
  ),
  brick: f({ x: list(span(1.1, 7.4), span(8.5, 14.7), span(15.9, 29.6)), rows: f([f({ y: span(...LOW_ROWS[0]), holes: spans(...LOW_HOLES) }), f({ y: span(...LOW_ROWS[1]), holes: spans(...RIBBON) })]), proud: 0.015 }),
  shafts: f({ xs: f([1.75, 7.9, 16.6, 24.2]), wide: 1.3, out: 0.55, y: spans([6.5, 9.4], [9.8, 13], [13.4, 16]), lip: f({ out: 0.68, high: 0.4, grow: 0.1 }), slats: f({ count: 5, size: 0.06 }), sheet: f({ xs: spans([1.1, 2.2], [15.9, 17]), y: span(0, SOFFIT), z: 0.35 }) }),
  hoods: f({ rows: spans(...HIGH_ROWS), holes: spans(...HIGH_HOLES), out: 0.5, high: 0.1, material: "hospPale" }),
  lids: list(
    f({ material: "laneMauve", x: span(1.1, 29.6), z: span(0, 0.5), y: SOFFIT, up: -1 }),
    f({ material: "laneShade", x: span(0, BODY), z: span(0.5, 5.1), y: 7.39, up: -1 }),
    f({ material: "laneSoffit", x: span(0, 1.1), z: span(2, 7.6), y: 6.1, up: -1 }),
    f({ material: "laneSoffit", x: span(SLOT, LONG), z: span(0, DEEP), y: 5.4, up: -1 }),
  ),
  seams: f({ x: span(1.1, BODY), z: span(0.5, 4.6), y: 7.38, every: 0.6, width: 0.03 }),
  pipes: list(
    f({ from: list(1.2, 5.2, 1.6), to: list(29.4, 5.2, 1.6), size: 0.11 }),
    f({ from: list(1.2, 3.6, 1.1), to: list(14.7, 3.6, 1.1), size: 0.09 }),
    f({ from: list(4.4, 2.5, 1.1), to: list(4.4, 3.6, 1.1), size: 0.07 }),
    f({ from: list(11.6, 2.5, 1.1), to: list(11.6, 3.6, 1.1), size: 0.07 }),
    f({ from: list(-0.25, 6.2, 2), to: list(-0.25, 6.2, 11), size: 0.16 }),
    f({ from: list(-0.25, 4.6, 2.3), to: list(-0.25, 6.2, 2.3), size: 0.13 }),
    f({ from: list(-0.25, 5.9, 2.3), to: list(-0.25, 5.9, 11), size: 0.09 }),
    f({ from: list(-0.25, 0, 7.8), to: list(-0.25, 24, 7.8), size: 0.17 }),
    f({ from: list(31, 0, 0.78), to: list(31, 24, 0.78), size: 0.1 }),
    f({ from: list(32, 5.4, 0.78), to: list(32, 24, 0.78), size: 0.08 }),
  ),
  bin: f({ x: span(25.9, 28.9), y: span(0, 2.75), z: span(-0.3, 1.2) }),
  hut: f({ x: span(12, 19), z: span(4, 8.5), high: 3 }),
  girt: GIRT,
});
export const LANE_WEST_SOLIDS = list(LANE_WEST.ring);
