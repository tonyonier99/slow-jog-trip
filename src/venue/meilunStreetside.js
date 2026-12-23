import { QUALITY } from "../quality.js";
import { COAST_PARKED } from "./coastRoadConfig.js";
import { XINYI_BOXES, XINYI_MARKS, XINYI_SHRUBS, XINYI_WALKS } from "./xinyiBackConfig.js";

const NORTH_NOSE = [[95.8, -281.26], [95.4, -280.45], [95.56, -279.68], [96.07, -278.82], [96.86, -277.91], [97.83, -277.03], [98.89, -276.25], [99.94, -275.66], [100.89, -275.34], [101.67, -275.35], [102.39, -275.9]];
const SOUTH_NOSE = [[84.24, -266.42], [84.96, -266.97], [85.74, -266.98], [86.69, -266.65], [87.74, -266.06], [88.8, -265.29], [89.78, -264.41], [90.57, -263.5], [91.08, -262.64], [91.23, -261.87], [90.84, -261.05]];
const FULL = QUALITY.id !== "low";
const points = (...list) => Object.freeze(list.map((point) => Object.freeze(point)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const area = (kind, ring, extra = {}) => ({ kind, ring: points(...ring, ring[0]), ...extra });
const row = (from, to, every, scale, extra = {}) => ({ from: Object.freeze(from), to: Object.freeze(to), every, scale, fullOnly: true, ...extra });
const wall = (from, to, kind = "yard") => ({ line: points(from, to), kind, fullOnly: true });

const LOW_MEDIAN = Object.freeze({ tree: Object.freeze({ kit: "spread", scale: 1.85, squash: 0.78 }) });
const FULL_MEDIAN = Object.freeze({ tree: Object.freeze({ kit: "canopy", scale: Object.freeze([1.15, 1.5]), squash: 0.9 }), planting: Object.freeze({ step: 1, clear: 1.6 }) });
export const MEDIAN_ROW = FULL ? FULL_MEDIAN : LOW_MEDIAN;

const BUSH = Object.freeze({ shift: 0.35, scale: Object.freeze([0.75, 1.2]) });

const CABINET = Object.freeze({ body: "steel", dark: "archDark", base: "concrete", plinth: 0.14, lid: Object.freeze([0.07, 0.06]), seam: 0.015, inset: 0.05, vents: Object.freeze({ count: 6, pitch: 0.055, slat: 0.02, share: 0.62, from: 0.24 }), handle: Object.freeze([0.035, 0.16, 0.03]), proud: 0.006 });

export const YARD_WALLS = Object.freeze({
  yard: Object.freeze({ size: Object.freeze([0.16, 0.95]), cap: Object.freeze([0.24, 0.07]), body: "wallGrey", top: "concrete", radius: 0.3, stopEvery: 0.6 }),
  cabinet: Object.freeze({ box: Object.freeze([0.75, 1.65, 0.62]), doors: 2, radius: 0.4, stopEvery: 0.4, ...CABINET }),
  cabinetLow: Object.freeze({ box: Object.freeze([0.85, 0.9, 0.55]), doors: 1, radius: 0.4, stopEvery: 0.4, ...CABINET }),
  greyBox: Object.freeze({ ...CABINET, box: Object.freeze([1.3, 1.3, 0.95]), doors: 2, radius: 0.55, stopEvery: 0.6, body: "boxGrey", plinth: 0.2 }),
  greyBoxTall: Object.freeze({ ...CABINET, box: Object.freeze([1.15, 1.6, 0.95]), doors: 2, radius: 0.55, stopEvery: 0.6, body: "boxGrey", plinth: 0.2 }),
  posts: Object.freeze({ post: Object.freeze([0.2, 1.15, 0.2]), every: 1.5, rails: Object.freeze([0.45, 0.85]), pipe: 0.05, body: "concrete", rail: "steel", radius: 0.25, stopEvery: 0.6 }),
});

const SCIENCE_ROW = Object.freeze({ road: [54.74, -210.44], reach: 12.5 });
export const SCIENCE_HOLES = list([56, -237, 6], [...SCIENCE_ROW.road, SCIENCE_ROW.reach]);
export const SCIENCE_APRON = Object.freeze({ walk: points([53.20, -195.04], [69.42, -215.37]), width: 3.8 });
export const SCIENCE_LILY = points([65.3, -206.2], [54.7, -193.1], [56.5, -191.6], [67.1, -204.7]);

export const STREETSIDE_AREAS = list(
  area("lot", [[-136.39, 3.72], [-105.03, -37.77], [-124.82, -52.73], [-156.18, -11.23]], { lowCars: false, fullOnly: true }),
  area("lot", [[-96.59, -48.94], [-87.55, -60.9], [-106.5, -75.3], [-115.58, -63.3]], { lowCars: false, fullOnly: true }),
  area("lot", [[-159.68, 37.53], [-178.37, 62.27], [-199.92, 45.98], [-181.22, 21.25]], { lowCars: false, fullOnly: true }),
  area("lawn", [[-150.04, 26.76], [-135.5, 7.53], [-157.69, -9.24], [-172.22, 10]]),
  area("lawn", [[-178.16, 5.25], [-129.68, -58.91], [-154.74, -77.84], [-203.22, -13.68]]),
  area("lawn", [[-122.45, -68.48], [-79.03, -125.94], [-90.04, -134.26], [-133.46, -76.8]]),
  area("lawn", [[-182.65, 18.16], [-213.77, 59.34], [-241.7, 38.23], [-210.58, -2.94]]),
  area("lawn", [[-178.78, 64.46], [-189.03, 78.03], [-213.69, 59.4], [-203.44, 45.83]]),
  area("lawn", [[-142.35, 48.61], [-147.54, 55.47], [-110.43, 83.51], [-105.25, 76.65]]),
  area("lawn", [[-66, 108], [-41, 127.5], [-66, 145.5], [-72, 134.5], [-86, 124]]),
  area("lawn", [[-133.32, 40.14], [-92.41, -10.68], [-86.9, -6.52], [-105.43, 27.12], [-105, 48.13], [-57.12, 84.31], [-47.87, 96.94], [-34.11, 108.59], [-38.57, 114.5]]),
  area("lawn", [[109.57, -42.97], [133.4, -68.62], [75.5, -122.42], [51.66, -96.77]]),
  area("lawn", [[101, -344.5], [133.5, -344.5], [150.2, -366.4], [136, -360.8], [101, -360.8]], { fullOnly: true }),
  area("lawn", [[58, -353], [91.5, -353], [91.5, -360.8], [52, -360.8]], { fullOnly: true }),
  area("medianVerge", NORTH_NOSE),
  area("medianVerge", SOUTH_NOSE),
  area("lawn", [[180.6, -358], [191, -350.5], [191, -372.5], [189.5, -372.5]], { fullOnly: true }),
  area("lawn", [[168.4, -365.6], [165.6, -367.7], [177.2, -383], [183.2, -384.6]], { fullOnly: true }),
  area("lawn", [[197, -346.8], [238, -315.5], [246, -321], [238, -327], [248, -340], [240, -353], [205, -353]]),
);

const FULL_MOVES = list(
  { by: Object.freeze([18.2, -17.8]), at: Object.freeze([140.8, -350]) },
  { by: Object.freeze([6.9, -8.9]), at: Object.freeze([163.8, -350]) },
  { by: Object.freeze([-11.6, -8.9]), at: Object.freeze([182.3, -350]) },
);
const LOW_MOVES = list({ by: Object.freeze([4.425, 0]), at: Object.freeze([140.8, -350]) });
export const NORTH_ROAD_MOVES = FULL ? FULL_MOVES : LOW_MOVES;
const northRoad = (name, ...line) => ({ class: "lane", name, covered: false, oneway: false, deck: false, lanes: null, line: points(...line) });
const FULL_ROADS = list(
  northRoad("民權路", [159, -367.8], [171.4, -384]),
  northRoad("民權路", [170.7, -358.9], [190.2, -384]),
  northRoad("民權八街", [170.7, -358.9], [159, -367.8]),
);
export const NORTH_ROADS = FULL ? FULL_ROADS : list();

export const STREETSIDE_FENCES = list(
  ...(FULL ? [{ lines: list(points([-135.61, 3.69], [-122.65, -13.47]), points([-119.63, -17.46], [-104.56, -37.41])) }] : []),
  { lines: list(points([-96.11, -48.58], [-86.47, -61.35])) },
);

export const STREETSIDE_WALLS = list(
  wall([-178.44, 4.29], [-188.02, -2.94]),
  wall([-192.01, -5.96], [-202.38, -13.8]),
  wall([-177.8, 3.77], [-155.49, -25.75]),
  wall([-152.47, -29.74], [-130.77, -58.47]),
  wall([-158.68, 37.03], [-167.85, 30.1]),
  wall([-172.64, 26.48], [-181.42, 19.84]),
  wall([-183.81, 18.04], [-210.15, -1.86]),
  wall([-158.26, 37.97], [-188.11, 77.47]),
  wall([-142.32, 49.39], [-131.14, 57.83]),
  wall([-127.15, 60.85], [-106.41, 76.53]),
  wall([-150.51, 25.4], [-171.26, 9.72]),
  wall([-30.28, -86.59], [-17.02, -104.15], "posts"),
  ...XINYI_BOXES,
);

export const STREETSIDE_TREES = list(
  row([-153.84, -16.98], [-127.31, -52.1], 9, 1.25),
  row([-149.41, 18.96], [-140.97, 7.79], 7, 1.2, { kit: "spread" }),
  row([-164.37, 8.9], [-154.73, -3.86], 8, 1.3),
  row([-184.5, -12.57], [-145.91, -63.65], 12, 1.5, { kit: "spread" }),
  row([-194.89, -15.41], [-152.68, -71.27], 11, 1.3),
  row([-178.14, -2.75], [-135.93, -58.61], 10, 1.15),
  row([-187.82, 20.02], [-211.76, 1.93], 8, 1.25),
  row([-184.38, 65.24], [-230.67, 30.27], 11, 1.4),
  row([-143.13, 53.79], [-109.62, 79.12], 9, 1.1),
  row([-124.26, -77.37], [-86.87, -126.85], 10, 1.35),
  row([-120.32, 30.91], [-91.47, -4.96], 9, 1.35, { kit: "spread" }),
  row([-117.9, 46.8], [-37.4, 108.0], 6.5, 1.05, { kit: "round" }),
  row([109.99, -50.77], [57.95, -99.12], 7, 1.35, { kit: "banyan" }),
  row([114.65, -58.73], [66.28, -103.67], 8, 1.5),
  row([74.2, -216.4], [74.26, -216.48], 5, 1.05, { kit: "canopy" }),
  row([112.2, -44.9], [131.6, -65.7], 4.6, 0.95, { kit: "round" }),
  row([-119.5, 45.2], [-39, 108.4], 4.6, 1.15, { kit: "round" }),
  row([62, -357.6], [91, -357.6], 7, 1.1, { kit: "round" }),
  row([103, -357.4], [136, -357.4], 6.5, 1.2, { kit: "canopy" }),
  row([106, -350.5], [138, -350.5], 9, 1.3, { kit: "spread" }),
  row([181.5, -361.5], [186.8, -370], 5.5, 1.1, { kit: "canopy" }),
  row([196, -358], [300, -358], 8, 1.1, { kit: "canopy" }),
  row([163.4, -353.1], [160.5, -363.5], 20, 1.1, { kit: "canopy" }),
  row([172, -371.5], [180.5, -383], 6.5, 1.1, { kit: "canopy" }),
  row([152, -389], [190, -391.5], 6, 1.35, { kit: "round" }),
  row([204.5, -343.5], [234.5, -320.6], 6.5, 0.95),
);

export const STREETSIDE_SHRUBS = list(
  row([-149.79, 24.44], [-170.54, 8.76], 1.1, 1.0, { scatter: BUSH }),
  row([-184.48, 18.91], [-210.81, -0.99], 1.2, 1.05, { scatter: BUSH }),
  row([-143.04, 50.35], [-107.13, 77.48], 1.2, 1.0, { scatter: BUSH }),
  row([-119.2, 46.4], [-37.5, 110.6], 2.0, 2.9, { scatter: BUSH }),
  row([93.9, -294.1], [117.81, -325.71], 1.1, 1.25, { scatter: BUSH }),
  row([-121.5, 43.8], [-36.8, 110.4], 1.9, 1.7, { scatter: BUSH }),
  ...XINYI_SHRUBS,
);

const SLABS = Object.freeze({ texture: "concrete_pavement", tint: 0xdcdedd, tile: 2.4 });
const lane = (from, to) => points(from, to);

export const STREETSIDE_WALKS = list(
  { path: lane([-98.4, -35.27], [-130.96, 7.82]), from: 2.9, to: 5.7, clip: Object.freeze([-200, 0, -200, 100]), paving: SLABS, fullOnly: true },
  { path: lane([-74.7, -66.65], [-92.37, -43.25]), from: 2.9, to: 5.7, clip: Object.freeze([-200, 0, -200, 100]), paving: SLABS, fullOnly: true },
  { path: lane([-46.54, -103.9], [-74.7, -66.65]), from: 2.9, to: 11.6, clip: Object.freeze([-200, 0, -200, 100]), paving: SLABS, fullOnly: true },
  { path: lane([116.47, -312.79], [89.8, -278.4]), from: 3.5, to: 6.1, clip: Object.freeze([0, 200, -345, -200]), paving: SLABS, fullOnly: true },
  { path: lane([64.75, -209.1], [68.45, -213.7]), from: 0.35, to: 1.75, clip: Object.freeze([0, 120, -260, -140]), paving: Object.freeze({ texture: "pebble_embedded_concrete", tint: 0xc9d0d6, tile: 1.4 }), kerb: false, lift: 0.066, fullOnly: true },
  ...XINYI_WALKS,
);

export const MINWU_WIDTHS = list({ start: Object.freeze([-33.7, 125.6]), next: Object.freeze([-87.8, 83]), laneWidth: 5.2 });
export const MINWU_NO_WALKS = list(
  { name: "民權五街", ring: points([-132.42, 42.66], [-41.36, 114.58], [-37.95, 110.26], [-129.01, 38.34]) },
  { name: "民權五街", ring: points([-99.7, 78.7], [-51.03, 117.14], [-54.44, 121.46], [-103.11, 83.02]) },
);

export const STREETSIDE_DRIVES = list({ ring: points([79.65, -270.67], [90.84, -284.91], [107.13, -271.66], [95.94, -257.42]) }, { ring: points([49.33, -198.13], [65.55, -218.46], [69.38, -215.40], [53.16, -195.07]) }, { ring: points([-100.32, 79.48], [-53.22, 116.68], [-57.2, 121.7], [-104.3, 84.5]) }, { ring: points([-38.54, -82.3], [-33.96, -88.37], [-24.7, -81.37], [-29.28, -75.31]) });
const NOSE_GAPS = FULL ? [{ ring: points([94.92, -280.17], [101.51, -274.81], [103.27, -276.99], [96.68, -282.35]) }, { ring: points([83.36, -265.33], [89.96, -259.96], [91.72, -262.14], [85.12, -267.51]) }] : [];
export const STREETSIDE_KERB_GAPS = list(...NOSE_GAPS, { ring: points([-39.6, -83.9], [-35.4, -89.4], [-32.2, -87.0], [-36.4, -81.4]) });

export const STREETSIDE_CUT = Object.freeze({ slice: 0.75, pave: true, ring: points([-52.48, -95.22], [-42.53, -108.38], [-28.56, -97.83], [-38.51, -84.66]) });

const spot = (kind, from, to, width, pitch, extra = {}) => ({ kind, from, to, width, pitch, tone: null, filled: null, park: null, ...extra });
const NORTH_MARKS = list(
  spot("zebra", [163.7, -355.5], [169.1, -351.3], 4, 0),
  spot("zebra", [152, -364.4], [157.4, -360.2], 4, 0),
  spot("zebra", [175.4, -351.9], [178.6, -356.1], 4, 0),
  spot("loose", [136.4, -344.4], [148.4, -360.1], 2, 6.3, { filled: [0, 1, 2], park: "paleSedan" }),
  spot("loose", [176, -358.6], [188.2, -374.4], 2, 6.3, { filled: [0, 1, 2], park: "kerbside" }),
);
export const STREETSIDE_MARKS = list(
  spot("slant", [-33.81, -89.89], [-28.08, -97.47], 2.1, 1),
  spot("loose", [-91.5, 74.85], [-132.4, 42.75], 2, 6.3, { filled: [0, 1, 2, 3, 4, 5, 6], park: "kerbside" }),
  spot("loose", [174.5, -351.4], [180.1, -347.1], 1.9, 1, { filled: [0, 1, 2, 3] }),
  COAST_PARKED.south,
  COAST_PARKED.dark,
  spot("loose", [256.39, -311.04], [259.7, -315.06], 2, 5.1, { filled: [0], park: "eastWhite" }),
  spot("line", [250.9, -316.75], [264.9, -333.72], 0.12, 0, { tone: "red" }),
  spot("line", [64.05, -209.7], [64.1, -207.9], 0.15, 0),
  spot("line", [64.1, -207.9], [62.7, -208.5], 0.15, 0),
  spot("line", [62.7, -208.5], [64.05, -209.7], 0.15, 0),
  spot("line", [63.72, -209.35], [63.85, -208.05], 0.18, 0),
  spot("line", [63.28, -209.0], [63.4, -208.25], 0.18, 0),
  spot("loose", [-75.4, 105.0], [-71.4, 108.2], 2, 5.1, { filled: [0], park: "paleSedan" }),
  ...(FULL ? NORTH_MARKS : []),
  ...XINYI_MARKS,
  spot("loose", [93.4, -290.6], [128.6, -337.15], 1.9, 1),
);
