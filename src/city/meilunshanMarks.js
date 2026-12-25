import { ROADSIDE } from "./meilunshanRoadside.js";
const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => point(x, z)));

const HILL_ROAD = line([111.8, 54.5], [94.8, 47.7], [75.2, 50], [13.4, 97.5], [4.6, 98], [-2.9, 93.7], [-7.3, 89.5], [-11.7, 81.5], [-16.5, 72], [-18.3, 61.3], [-16.8, 47.6], [-16, 27.9], [-11.8, -29.7], [-11.1, -35.6], [-6.8, -58.2], [-1.7, -66.3], [1, -73.8], [9.3, -111.5], [14.9, -142.9], [14, -162.4]);

const LOT_STALLS = Object.freeze({
  salt: 4211,
  share: 0.45,
  line: 0.1,
  lift: 0.03,
  rows: Object.freeze([
    Object.freeze({ from: point(8.2, 24.6), along: point(0, 1), depth: point(-1, 0), count: 11, width: 2.5, length: 5 }),
    Object.freeze({ from: point(15, 23), along: point(0, 1), depth: point(1, 0), count: 12, width: 2.5, length: 5 }),
    Object.freeze({ from: point(-72.8, 72.9), along: point(0.8, 0.6), depth: point(-0.6, 0.8), count: 3, width: 2.4, length: 4.6, paint: "yellow", empty: true, lift: 0.105, line: 0.07, double: 0.5 }),
    Object.freeze({ from: point(-79.4, 80.5), along: point(0.67, -0.74), depth: point(0.74, 0.67), count: 2, width: 2.6, length: 4.2, paint: "yellow", empty: true, lift: 0.105, line: 0.07, double: 0.4 }),
    Object.freeze({ from: point(-70.2, 86.4), along: point(0.57, 0.82), depth: point(-0.82, 0.57), count: 3, width: 2.5, length: 5, paint: "yellow", empty: true, lift: 0.105, line: 0.07, double: 0.4 }),
    Object.freeze({ from: point(-75.3, 105.7), along: point(0.87, -0.49), depth: point(0.49, 0.87), count: 1, width: 2.2, length: 5, bare: true, share: 1 }),
    Object.freeze({ from: point(-70.9, 113.7), along: point(0.87, -0.49), depth: point(0.49, 0.87), count: 1, width: 2.2, length: 5, bare: true, share: 1 }),
  ]),
});

const ONEWAY_ARROW = Object.freeze({ text: "↑", at: point(93.9, 72.3), toward: point(0.6465, 0.763), across: 1.75, length: 3.2, width: 0.9 });

export const ROAD_MARKS = Object.freeze({
  stalls: LOT_STALLS,
  white: 0xe8e6df,
  yellow: 0xd9a628,
  step: 4,
  lane: Object.freeze({ width: 0.1, inset: 0.3, along: HILL_ROAD, reach: 3 }),
  street: Object.freeze({ edge: Object.freeze({ width: 0.12, inset: 0.25 }), centre: Object.freeze({ width: 0.1, gap: 0.12 }) }),
  grid: Object.freeze({ width: 0.12, spacing: 1.6 }),
  grids: Object.freeze([
    Object.freeze({ road: point(87.7, 65.1), length: 15, width: 6 }),
    Object.freeze({ road: point(-45.5, 161.1), length: 11, width: 6 }),
  ]),
  words: Object.freeze([Object.freeze({ text: "慢", at: point(101.6, 81.7), toward: point(0.6465, 0.763), across: 1.75, length: 1.5, width: 1.5 }), ONEWAY_ARROW]),
  hatch: Object.freeze({ width: 0.42, spacing: 1.05, outline: 0.15 }),
  hatches: Object.freeze([Object.freeze({ ring: line([90.3, 68.2], [103.2, 83.4], [109.8, 85.7], [105.55, 79.7], [100.9, 70.3], [101.0, 64.2], [96.4, 65.1], [92.0, 66.0]), across: point(0.966, 0.259), road: point(95, 72), floor: 0.04 })]),
  quiet: Object.freeze([line([87.1, 68.2], [90.9, 65.0], [112.9, 91.0], [109.1, 94.2])]),
  word: Object.freeze({ font: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", sans-serif', ink: 0xe8e6df, alphaTest: 0.4, lift: 0.014 }),
});

const junction = (x, z, radius) => Object.freeze({ at: point(x, z), radius });
export const ROAD_JUNCTIONS = Object.freeze([junction(87.7, 65.1, 10), junction(111.8, 54.5, 10), junction(-27.8, 147.7, 10), junction(-58.1, 163.3, 10), junction(7.3, -180.8, 5), junction(-1.7, -66.3, 5), junction(-11.8, -29.7, 5), junction(-91.2, 83.5, 5), junction(-16.8, 47.6, 5), junction(-11.7, 81.5, 5), junction(-98.9, -44.6, 5), junction(-92.9, -88.9, 5), junction(14.0, -162.4, 5), junction(13.3, -175.6, 5)]);

export const JUNCTION_PATCH = Object.freeze({ step: 0.1, sides: 40, rings: Object.freeze([0.35, 0.7, 1]), near: 1, lift: 0.008, auto: Object.freeze({ touch: 0.5, apart: 6, radius: 5, shape: Object.freeze({ sides: 16, rings: Object.freeze([0.5, 1]) }) }) });

export const ASPHALT_WEAR = Object.freeze({ flatten: 0.3, flattenTo: 0.2, patchShare: 0.14, patchTone: 0.82, seamDepth: 0.2, oilDepth: 0.26, crackWidth: 0.016, crackDepth: 0.45, patchRag: Object.freeze({ scale: 1.1, width: 0.9 }), age: Object.freeze([0.86, 1.1]) });

export const VERGE = Object.freeze({
  classes: Object.freeze(["lane", "path"]),
  step: 1.5,
  inner: 0.15,
  outer: 0.8,
  lift: 0.05,
  tile: 2.2,
  texture: "scattered_leaves_009",
  tint: 0x827d68,
  moss: 0x5d6b3a,
  mossShare: 0.35,
  qualities: Object.freeze(["high"]),
  edgeNoise: 0.7,
  overRoads: true,
  selfCross: true,
  taper: true,
  feather: true,
  fixtures: Object.freeze({ runs: Object.freeze(ROADSIDE.runs.filter(({ kind }) => kind === "parapet" || kind === "planter")), walls: Object.freeze([]), runMargin: 0.6, wallMargin: 0 }),
  noise: Object.freeze({ coarse: 0.45, fine: 1.6, blend: 0.85, moss: 0.7, mossShift: 17, mossBoost: 2 }),
  cut: 0.5,
  roughness: 0.95,
  gravel: Object.freeze({ texture: "river_small_rocks", tile: 0.9, tint: 0x9d998e, reach: point(0.2, 0.55), rag: 1.3, patch: 0.45, from: 0.4, share: 0.85 }),
  area: line([112, 50], [50, 86], [-28, 144], [-60, 160], [-125, 90], [-125, -175], [40, -200], [120, -30]),
  skipNear: Object.freeze([Object.freeze({ at: point(72, 63.5), radius: 14 }), Object.freeze({ at: point(101, 52.5), radius: 7.5 }), Object.freeze({ at: point(-102, 40), radius: 18 }), Object.freeze({ at: point(-97, 71), radius: 15 }), Object.freeze({ at: point(-75, 89), radius: 12 }), Object.freeze({ at: point(-82, 98), radius: 14 }), Object.freeze({ at: point(-70, 118), radius: 18 })]),
});
