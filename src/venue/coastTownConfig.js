import { coastPoint } from "./coastLine.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const list = (...items) => f(items);
const at = (x, z) => f([x, z]);
const row = (y, holes, deep) => f({ y: span(...y), holes: f(holes.map(([a, b]) => span(a, b))), deep });
const wall = (material, from, to, y, rows = list()) => f({ material, from: at(...from), to: at(...to), y: span(...y), rows });
const rect = ([x0, x1], [z0, z1]) => list(at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1));

export const TOWN_COLORS = f({
  townStone: 0x9d9c96,
  townMint: 0xa9c4ae,
  townMintRoof: 0xc6cda6,
  townSteel: 0x6d7276,
  townBase: 0xdcdad4,
  hutWhite: 0xf3f0e6,
  hutStain: 0xc9bea9,
  hutDoor: 0xece5cb,
  hutBlue: 0x3a68a8,
  hutRust: 0x75523f,
  homeWhite: 0xebe9e4,
  homeShade: 0x8f9192,
});

const WIDE = 13.1;
const DEEP = 25.6;
const FLOOR = 5.4;
const TOP = 8;
const LANE_X = 9.6;
const PIER_X = 4.6;
const BACK_ROWS = [[1.2, 2.8], [5, 6.8]];
export const CORNER_HALL = f({
  at: coastPoint(141, 13),
  toward: coastPoint(141 - WIDE, 13),
  walls: list(
    wall("laneBrick", [0, 0], [PIER_X, 0], [0, TOP], list(row([4.5, 6.7], [[0.3, 1.1], [1.7, 2.5], [3.1, 3.9]], 0.35))),
    wall("laneBrick", [PIER_X, 0], [WIDE, 0], [FLOOR, TOP]),
    wall("laneBrick", [PIER_X, 0], [PIER_X, 1.2], [0, FLOOR]),
    wall("laneBrick", [PIER_X, 1.2], [LANE_X, 1.2], [0, FLOOR]),
    wall("laneBrick", [LANE_X, 1.2], [LANE_X, DEEP], [0, FLOOR], list(row([0.15, 2.9], [[2.6, 5.4], [8, 11], [13.6, 16.6], [19, 22]], 0.3))),
    wall("laneBrick", [WIDE, 0], [WIDE, DEEP], [FLOOR, TOP]),
    wall("laneBrick", [WIDE, DEEP], [0, DEEP], [FLOOR, TOP]),
    wall("laneBrick", [LANE_X, DEEP], [0, DEEP], [0, FLOOR]),
    wall("laneBrick", [0, DEEP], [0, 0], [0, TOP], list(...BACK_ROWS.map((y) => row(y, [3, 7, 11, 15, 19].map((s) => [s, s + 1.8]), 0.2)))),
  ),
  soffits: list(f({ x: span(PIER_X, WIDE), z: span(0, 1.2) }), f({ x: span(LANE_X, WIDE), z: span(1.2, DEEP) })),
  soffit: f({ y: FLOOR, thick: 0.1, material: "laneSoffit" }),
  roof: f({ x: span(0.08, WIDE - 0.08), y: 7.5, z: span(0.08, DEEP - 0.08), thick: 0.12, material: "concrete" }),
  coping: f({ size: span(0.3, 0.1), material: "laneCope" }),
  ring: rect(span(0, WIDE), span(0, DEEP)),
  top: TOP,
  rail: f({ height: 0.95, bar: 0.05, material: "white", bars: "bars" }),
  pillar: f({ x: span(10.8, WIDE + 0.04), z: span(-0.04, 1.7), base: 1.2, high: FLOOR, baseMaterial: "townBase", seam: 3.3 }),
  columns: f({ x: span(12.2, WIDE), zs: list(6.2, 11.2, 16.2, 21.2), width: 0.8, seam: 2.7 }),
  floor: f({ x: span(LANE_X, WIDE), z: span(0, DEEP), high: 0.12, material: "laneFloor" }),
  canopy: f({ x: span(-0.4, 5.4), from: 3.75, to: 3.35, reach: 2.4, thick: 0.1, material: "townMintRoof", posts: list(0, 5), post: 0.08, postMaterial: "townSteel" }),
  gate: f({ from: at(6.1, -1.8), to: at(4.2, -2.8), y: span(0.12, 2.05), thick: 0.06, rim: 0.08, material: "townMint", rimMaterial: "townSteel" }),
  name: f({ text: "海晴園", ink: 0xd8a94a, size: span(0.72, 2.5), x: 11.95, y: 3.3, proud: 0.03, roughness: 0.4, metalness: 0.35 }),
});
const CORNER_SOLIDS = list(
  rect(span(0, LANE_X), span(1.2, DEEP)),
  rect(span(0, PIER_X), span(0, 1.2)),
  rect(CORNER_HALL.pillar.x, CORNER_HALL.pillar.z),
  ...CORNER_HALL.columns.zs.map((z) => rect(CORNER_HALL.columns.x, span(z - 0.4, z + 0.4))),
  list(at(6.2, -1.8), at(4.3, -2.9), at(4.1, -2.7), at(6, -1.6)),
);

const HOME_FLOOR = 4.1;
const HOME_TOP = 13.4;
const HOME_ROWS = [[6.2, 8.1], [10.5, 12.4]];
const HOME_RING = list(at(0, 0.9), at(9.9, 0.9), at(12.8, 5), at(0, 14.1));
export const COAST_HOMES = f({
  at: coastPoint(200, 10.6),
  toward: coastPoint(155, 10.6),
  gate: f({ x: span(31.2, 35.8), z: 0, high: 2.2, thick: 0.05, slat: 0.04, every: 0.2, rim: 0.08, material: "townMint", rimMaterial: "townStone", pier: span(0.4, 2.7), pierMaterial: "townStone" }),
  hut: f({
    x: span(17.5, 30.5),
    z: span(0, 5),
    high: 3.1,
    material: "hutWhite>hutStain",
    door: f({ x: span(22.7, 26.3), high: 3, thick: 0.08, rim: 0.12, material: "hutDoor", rimMaterial: "townSteel", slot: f({ size: span(0.5, 0.26), y: 2.15, xs: list(23.6, 25.4), material: "laneDark" }) }),
    eaves: f({ xs: list(span(17.2, 22.4), span(26.6, 30.7)), y: span(2.6, 3.6), out: 0.55, pitch: 0.16, wave: 0.035, material: "hutBlue" }),
    roof: f({ y: span(3.62, 3.9), over: 0.3, thick: 0.06, material: "hutRust" }),
  }),
  home: f({
    ring: HOME_RING,
    floor: HOME_FLOOR,
    top: HOME_TOP,
    walls: list(
      wall("homeWhite", HOME_RING[0], HOME_RING[1], [HOME_FLOOR, HOME_TOP], list(...HOME_ROWS.map((y) => row(y, [[1, 2.8], [4.4, 5.8], [7.4, 9]], 0.3)))),
      wall("homeWhite", HOME_RING[1], HOME_RING[2], [HOME_FLOOR, HOME_TOP], list(...HOME_ROWS.map((y) => row(y, [[1.2, 2.3]], 0.3)))),
      wall("homeWhite", HOME_RING[2], HOME_RING[3], [0, HOME_TOP], list(...HOME_ROWS.map((y) => row(y, [[2, 3.4], [8, 10]], 0.2)))),
      wall("homeWhite", HOME_RING[3], HOME_RING[0], [HOME_FLOOR, HOME_TOP], list(...HOME_ROWS.map((y) => row(y, [[3, 4.6], [8, 9.6]], 0.2)))),
      wall("homeShade", [0, 9], [9.9, 7.2], [0, HOME_FLOOR], list(row([0.1, 2.4], [[2, 4.4], [6.6, 7.8]], 0.2))),
      wall("homeShade", [9.9, 7.2], HOME_RING[2], [0, HOME_FLOOR]),
      wall("homeShade", HOME_RING[3], [0, 9], [0, HOME_FLOOR]),
    ),
    hoods: f({ wall: list(HOME_RING[1], HOME_RING[2]), s: span(0.9, 2.6), tops: f(HOME_ROWS.map(([, top]) => top)), rise: 0.16, out: 0.55, thick: 0.14, material: "homeWhite" }),
    rail: f({ high: 0.9, bar: 0.05, material: "homeShade" }),
    columns: f({ size: 0.5, spots: list(at(0.3, 1.2), at(5, 1.2), at(9.5, 1.3), at(0.3, 6.4), at(11.6, 5)), material: "homeWhite" }),
    roof: f({ y: HOME_TOP - 0.1, material: "concrete" }),
  }),
});
const HOMES_SOLIDS = list(rect(COAST_HOMES.hut.x, COAST_HOMES.hut.z), list(at(0, 9), at(9.9, 7.2), at(12.8, 5), at(0, 14.1)), rect(COAST_HOMES.gate.x, span(-0.1, 0.1)));

export const TOWN_HALLS = list(
  f({ kind: "cornerHall", at: CORNER_HALL.at, toward: CORNER_HALL.toward, solids: CORNER_SOLIDS }),
  f({ kind: "coastHomes", at: COAST_HOMES.at, toward: COAST_HOMES.toward, solids: HOMES_SOLIDS }),
);
const greyWall = (height, ...points) => f({ kind: "solid", height, line: f(points.map(([s, o]) => coastPoint(s, o))) });
export const TOWN_FENCES = list(greyWall(2.1, [134.9, 11.2], [133.7, 11.9]), greyWall(1.9, [164.2, 10.6], [140, 10.6], [136.9, 10.2]));

export const TOWN_GONE = coastPoint(191, 28.7);
export const TOWN_TREE_GAP = f({ at: coastPoint(28.2, -12.5), radius: 3 });
export const TOWN_ROAD = f({ class: "street", name: "海岸路", covered: false, oneway: false, deck: false, lanes: null, laneWidth: 6.15, travel: 1.75, line: list(at(352.15, -287.1), coastPoint(181, -0.4)) });
