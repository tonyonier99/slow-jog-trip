import { lanePoint } from "./laneStreetConfig.js";

const f = Object.freeze;
const span = (from, to) => f([from, to]);
const spans = (...items) => f(items.map(([from, to]) => span(from, to)));
const list = (...items) => f(items);

export const LANE_SIDE_TILES = list("houseTile", "houseLow", "bandPink", "bandPale", "farBrick");
export const LANE_SIDE_COLORS = f({
  laneTube: 0xffffff, boardRed: 0xa82a30, boardWhite: 0xe9e4dc, shaftBody: 0x6a313a, shaftLip: 0x532229,
  houseTile: 0x868586, houseLow: 0x65645f, houseStain: 0x57534a, houseFade: 0x7d7b76, houseBoard: 0x77695a, houseLouver: 0xd9d6ca, houseWood: 0x8d6d4c, houseWoodPale: 0xb39a78, houseWall: 0x8f8c84,
  cement: 0x8d8f8e, cementDark: 0x5f615f, awningRed: 0x7d4038, bandPink: 0x7b5d50, bandPale: 0x8f8683, farBrick: 0x8a4636, annex: 0xd2cdbb,
  siteSteel: 0x4a5058, siteRust: 0xa8682f, siteWood: 0xb8955c, siteGreen: 0x3d7a5a, siteBlue: 0x2f6ea6, diggerYellow: 0xd9a21c, diggerDark: 0x2c2c2a,
});
export const LANE_SIDE_AT = f({ at: lanePoint(0, 0), toward: lanePoint(100, 0) });

const FACE = 8.6;
const HOUSE = f({ x: span(40, 73.4), z: span(FACE, 20), eave: 6.7, sill: 3.5 });
export const LANE_HOUSE = f({
  ...HOUSE,
  roof: f({ over: 0.35, thick: 0.16 }),
  ledge: f({ y: span(3.36, 3.56), out: 0.22 }),
  windows: f({ centres: list(44.5, 49.5, 54.4, 59.3, 64.1, 68.3), y: span(4.5, 6.1), louver: 1.55, board: 0.75, proud: 0.08 }),
  drips: f({ count: 90, wide: span(0.03, 0.14), under: span(0.3, 1.7), eaves: span(0.1, 0.4) }),
  frame: f({ x: span(65.2, 73.2), z: span(9.2, 13.4), top: 9.2, back: 8.2, every: 0.65, stick: 0.08, slats: 15, mesh: f({ x: span(60.4, 65.2), y: span(6.9, 9), z: 9.2 }) }),
});
export const LANE_YARD_WALL = f({ x: span(41, 72), z: span(7.62, 7.78), high: 1.5, cap: 0.06, stain: span(0.25, 1.1) });
export const LANE_THIN_POLE = f({ at: list(47.6, 6.2), radius: 0.11, high: 5.8, box: list(0.35, 0.5, 0.25), boxY: 4.6 });

export const LANE_CEMENT = f({
  x: span(73.6, 82), z: span(4.95, 16), top: 9.7,
  windows: spans([1.6, 2.7], [5.4, 7]), rows: spans([4.6, 6], [7.3, 8.7]),
  rail: f({ high: 1.1, every: 1.4, size: 0.05 }),
  awning: f({ x: span(72.4, 82.6), y: span(2.75, 3.15), out: 1.3, thick: 0.05 }),
  cooler: f({ x: span(73.05, 73.6), y: span(4, 4.6), z: span(6.1, 6.95) }),
});
export const LANE_FAR_HOMES = f([[82.4, 91, 5.4, 4.6, "houseTile"], [91.2, 101, 5.6, 7.4, "cement"], [101.2, 114, 5.4, 5.8, "houseTile"]].map(([a, b, near, top, material]) => f({ x: span(a, b), z: span(near, 15), top, material })));

const FLOOR = 3.5;
export const LANE_BANDS = f({ floor: FLOOR, stripes: f([["bandPink", 0, 0.12], ["bandPale", 0.12, 0.24], ["bandPink", 0.24, 0.48], ["bandPale", 0.48, 0.62], ["bandPink", 0.62, 1]].map((stripe) => f(stripe))), window: span(0.42, 0.86), hood: 0.35 });
const tower = (x, z, top, sides) => f({ x: span(...x), z: span(...z), top, sides: f(sides) });
export const LANE_HOSPITAL = list(
  tower([92, 119], [-34, -11.1], 25.4, { near: spans([1.4, 4.4], [6, 9], [12.4, 15.4], [16.8, 20.4]), lane: spans([4, 6]) }),
  tower([97, 107], [-11.1, -8.3], 23.6, { near: list(), lane: spans([1.4, 3.2], [6, 7.8]) }),
  tower([78, 92], [-17, -11], 12.6, { near: list(), lane: list() }),
  tower([54, 92], [-34, -17], 12.6, { near: list(), lane: list() }),
  tower([80, 92], [-11, -8.6], 5.8, { near: list(), lane: list() }),
);
export const LANE_HOSPITAL_FINS = f({ xs: list(86, 90), wide: 1.1, y: span(5, 8.8), out: 0.5, z: -11 });
export const LANE_ANNEX = f([
  f({ x: span(64, 78), y: span(5.8, 8.6), z: span(-17, -16.6), material: "annex" }), f({ x: span(76.4, 78), y: span(4.9, 8.4), z: span(-16.6, -11.4), material: "annex" }),
  f({ x: span(74.6, 78), y: span(0, 4.6), z: span(-16, -8.8), material: "cement" }), f({ x: span(76, 77.2), y: span(8.4, 12), z: span(-14.4, -13.4), material: "steel" }),
  f({ x: span(114, 128), y: span(0, 16), z: span(-14, -5.5), material: "farBrick" }),
]);

export const LANE_SITE = f({
  shed: f({ x: span(62.4, 73.6), z: span(-15.4, -8.6), top: 4.6, ridge: 5.3, post: 0.28, girt: 0.18, rust: 0.24, tarp: f({ y: span(0.3, 1.1), z: -14.6 }), net: f({ y: span(1.1, 2.2), z: -14.5 }) }),
  scrap: f({ x: span(62.5, 72), z: span(-14, -9), count: 16, long: span(2, 4.6), thick: 0.07 }),
  timber: f({ x: span(62.2, 67), z: span(-8.2, -5.6), count: 26, layers: 4, thick: 0.1 }),
  rails: f([[63.4, -4.8, 66, -4.5], [66.4, -4.9, 69, -4.4], [70, -4.7, 73.2, -4.2], [74, -4.6, 76.6, -4.2]].map((spot) => f(spot))),
  rail: f({ high: 1, bars: list(0.3, 0.62, 0.95), post: 0.09, bar: 0.07 }),
  digger: f({ at: list(80.4, -6), yaw: -1.35, track: list(2.9, 0.75, 0.5), gauge: 1.05, cab: list(1.1, 1.35, 1), body: list(2.7, 0.95, 2.3), lift: 1, boom: f([[0.7, 1.7], [1.2, 4.3], [2.9, 6.4], [3.4, 4.4]].map((spot) => f(spot))), thick: 0.38, bucket: list(0.8, 0.7, 0.9) }),
});

const ring = ([x0, x1], [z0, z1]) => list(list(x0, z0), list(x1, z0), list(x1, z1), list(x0, z1));
export const LANE_SIDE_SOLIDS = list(
  ring(LANE_HOUSE.x, LANE_HOUSE.z), ring(LANE_YARD_WALL.x, LANE_YARD_WALL.z), ring(LANE_CEMENT.x, LANE_CEMENT.z), ...LANE_FAR_HOMES.map(({ x, z }) => ring(x, z)),
  ...LANE_HOSPITAL.map(({ x, z }) => ring(x, z)), ring(span(74.6, 78), span(-17, -8.8)), ring(LANE_SITE.timber.x, LANE_SITE.timber.z), ring(span(62.4, 77), span(-5, -4.1)), ring(span(78.4, 83), span(-7.2, -4)),
);
