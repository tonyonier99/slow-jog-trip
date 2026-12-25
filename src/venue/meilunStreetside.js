import { QUALITY } from "../quality.js";
import { COAST_PARKED } from "./coastRoadConfig.js";
import { CORNER_BOXES } from "./coastWoodsConfig.js";
import { JUNCTION_LOT, JUNCTION_PATCH } from "./fifthJunctionConfig.js";
import { MINWU_BEDS, MINWU_CARS, MINWU_GHOSTS, MINWU_GROUND, MINWU_HOTEL_ROW, MINWU_STONES, MINWU_WALKS } from "./minwuStreetConfig.js";
import { CORNER_YARD_RED, CORNER_YARD_SHRUBS, CORNER_YARD_WALK, CORNER_YARD_WALL } from "./cornerYardConfig.js";
import { SEVENTH_DRIVES, SEVENTH_SHRUBS, SEVENTH_WALKS } from "./seventhStreetConfig.js";
import { EIGHTH_CROSSING, EIGHTH_GREEN, EIGHTH_MOVES, EIGHTH_SHRUBS, EIGHTH_WALKS, EIGHTH_WALLS, EIGHTH_WEST_ROAD, eighthPoint } from "./eighthStreetConfig.js";
import { LANE_CORNER, LANE_RED, LANE_TRUCK, LANE_WALKS } from "./laneStreetConfig.js";
import { SIXTH_WALKS, SIXTH_WALLS } from "./sixthStreetConfig.js";
import { slab, spot as minquanSpot } from "../city/minquanFrame.js";
import { CORNER_LAWN } from "./trackCornerConfig.js";
import { DORM_BENCHES } from "./dormHouseConfig.js";
import { HALL_YARD, HALL_YARD_KINDS } from "./greyYardConfig.js";
import { DRIVE_TRACK, FAR_FENCES, LOT_NORTH, LOT_SOUTH, MINQUAN_WALKS, MINQUAN_WIDTH, VERGES_FAR, WHITE_RAILS } from "./minquanConfig.js";
import { FAR_WALL_KINDS, FAR_WALLS, GATE_DRIVES, GATE_KERB_GAP } from "./minquanSchoolConfig.js";
import { NORTH_DRIVES, NORTH_GARDEN, NORTH_LINES } from "./northRoadConfig.js";
import { XINYI_BOXES, XINYI_MARKS, XINYI_SHRUBS, XINYI_WALKS } from "./xinyiBackConfig.js";

const FULL = QUALITY.id !== "low";
const points = (...list) => Object.freeze(list.map((point) => Object.freeze(point)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const area = (kind, ring, extra = {}) => ({ kind, ring: points(...ring, ring[0]), ...extra });
const row = (from, to, every, scale, extra = {}) => ({ from: Object.freeze(from), to: Object.freeze(to), every, scale, fullOnly: true, ...extra });
const wall = (from, to, kind = "yard") => ({ line: points(from, to), kind, fullOnly: true });

const BUSH = Object.freeze({ shift: 0.35, scale: Object.freeze([0.75, 1.2]) });

const CABINET = Object.freeze({ body: "steel", dark: "archDark", base: "concrete", plinth: 0.14, lid: Object.freeze([0.07, 0.06]), seam: 0.015, inset: 0.05, vents: Object.freeze({ count: 6, pitch: 0.055, slat: 0.02, share: 0.62, from: 0.24 }), handle: Object.freeze([0.035, 0.16, 0.03]), proud: 0.006 });

const sixBox = (size, doors) => Object.freeze({ ...CABINET, box: Object.freeze(size), doors, plinth: 0.4, body: "boxGrey", radius: 0.6, stopEvery: 0.6 });

export const YARD_WALLS = Object.freeze({
  yard: Object.freeze({ size: Object.freeze([0.16, 0.95]), cap: Object.freeze([0.24, 0.07]), body: "wallGrey", top: "concrete", radius: 0.3, stopEvery: 0.6 }),
  cabinet: Object.freeze({ box: Object.freeze([0.75, 1.65, 0.62]), doors: 2, radius: 0.4, stopEvery: 0.4, ...CABINET }),
  cabinetLow: Object.freeze({ box: Object.freeze([0.85, 0.9, 0.55]), doors: 1, radius: 0.4, stopEvery: 0.4, ...CABINET }),
  greyBox: Object.freeze({ ...CABINET, box: Object.freeze([1.3, 1.3, 0.95]), doors: 2, radius: 0.55, stopEvery: 0.6, body: "boxGrey", plinth: 0.2 }),
  greyBoxTall: Object.freeze({ ...CABINET, box: Object.freeze([1.15, 1.6, 0.95]), doors: 2, radius: 0.55, stopEvery: 0.6, body: "boxGrey", plinth: 0.2 }),
  rubble: Object.freeze({ size: Object.freeze([0.4, 0.8]), cap: Object.freeze([0.46, 0.06]), body: "rock", top: "rock", radius: 0.35, stopEvery: 0.6 }),
  rubbleHigh: Object.freeze({ size: Object.freeze([0.5, 1.8]), cap: Object.freeze([0.56, 0.08]), body: "rock", top: "rock", radius: 0.4, stopEvery: 0.6 }),
  blockWall: Object.freeze({ size: Object.freeze([0.2, 1.95]), cap: Object.freeze([0.2, 0.02]), body: "wallGrey", top: "concrete", radius: 0.3, stopEvery: 0.6 }),
  boxPad: Object.freeze({ size: Object.freeze([1.5, 0.38]), cap: Object.freeze([1.5, 0.02]), body: "concrete", top: "concrete", radius: 0.75, stopEvery: 0.9 }),
  sixBox: sixBox([0.75, 1.35, 0.7], 1),
  sixBoxTall: sixBox([0.75, 1.55, 0.7], 1),
  sixBoxLarge: sixBox([1.3, 1.8, 0.9], 2),
  sixBoxSmall: sixBox([0.5, 1.2, 0.5], 1),
  posts: Object.freeze({ post: Object.freeze([0.2, 1.15, 0.2]), every: 1.5, rails: Object.freeze([0.45, 0.85]), pipe: 0.05, body: "concrete", rail: "steel", radius: 0.25, stopEvery: 0.6 }),
  ...FAR_WALL_KINDS,
  ...HALL_YARD_KINDS,
  lowWhite: Object.freeze({ size: Object.freeze([0.18, 1.05]), cap: Object.freeze([0.24, 0.06]), body: "white", top: "concrete", radius: 0.3, stopEvery: 0.6 }),
  whiteRail: Object.freeze({ post: Object.freeze([0.22, 1.3, 0.22]), every: 1.15, rails: Object.freeze([0.42, 0.78, 1.12]), pipe: 0.05, body: "white", rail: "steel", radius: 0.25, stopEvery: 0.6 }),
});

const SCIENCE_ROW = Object.freeze({ road: [54.74, -210.44], reach: 12.5 });
export const SCIENCE_HOLES = list([56, -237, 6], [...SCIENCE_ROW.road, SCIENCE_ROW.reach]);
export const SCIENCE_APRON = Object.freeze({ walk: points([53.20, -195.04], [69.42, -215.37]), width: 3.8 });
export const SCIENCE_LILY = points([65.3, -206.2], [54.7, -193.1], [56.5, -191.6], [67.1, -204.7]);

export const STREETSIDE_AREAS = list(
  area("lot", LOT_SOUTH, { lowCars: false, fullOnly: true }),
  area("lot", LOT_NORTH, { lowCars: false, fullOnly: true }),
  area("lot", [[-159.68, 37.53], [-178.37, 62.27], [-199.92, 45.98], [-181.22, 21.25]], { lowCars: false, fullOnly: true }),
  FULL ? area("lot", JUNCTION_LOT, { lowCars: false, fullOnly: true }) : area("lawn", JUNCTION_LOT),
  ...VERGES_FAR.map((ring) => area("lawn", ring)),
  area("lawn", CORNER_LAWN),
  area("lawn", [[-178.16, 5.25], [-129.68, -58.91], [-154.74, -77.84], [-203.22, -13.68]]),
  area("lawn", [[-122.45, -68.48], [-79.03, -125.94], [-90.04, -134.26], [-133.46, -76.8]]),
  area("lawn", [[-182.65, 18.16], [-213.77, 59.34], [-241.7, 38.23], [-210.58, -2.94]]),
  area("lawn", [[-178.78, 64.46], [-189.03, 78.03], [-213.69, 59.4], [-203.44, 45.83]]),
  area("lawn", MINWU_GROUND.hotelLawn),
  area("lawn", MINWU_GROUND.cornerLawn),
  area("dryVerge", MINWU_GROUND.verge),
  area("lawn", MINWU_GROUND.trackLawn),
  area("lawn", [[109.57, -42.97], [133.4, -68.62], [75.5, -122.42], [51.66, -96.77]]),
  area("lawn", [[101, -344.5], [133.5, -344.5], [150.2, -366.4], [136, -360.8], [101, -360.8]], { fullOnly: true }),
  area("lawn", [[58, -353], [91.5, -353], [91.5, -360.8], [52, -360.8]], { fullOnly: true }),
  area("medianVerge", NORTH_GARDEN, { fullOnly: true }),
  area("lawn", EIGHTH_GREEN),
);

const FULL_MOVES = list(
  { by: Object.freeze([18.56, -17.52]), at: Object.freeze([140.8, -350]) },
  { by: Object.freeze([6.9, -8.9]), at: Object.freeze([163.8, -350]) },
  { by: Object.freeze([-11.6, -8.9]), at: Object.freeze([182.3, -350]) },
);
const LOW_MOVES = list({ by: Object.freeze([4.88, 0]), at: Object.freeze([140.8, -350]) });
export const NORTH_ROAD_MOVES = list(...(FULL ? FULL_MOVES : LOW_MOVES), ...EIGHTH_MOVES);
const northRoad = (name, ...line) => ({ class: "lane", ...(name === "民權路" ? MINQUAN_WIDTH : {}), name, covered: false, oneway: false, deck: false, lanes: null, line: points(...line) });
const FULL_ROADS = list(
  northRoad("民權路", [159.36, -367.52], NORTH_LINES.west),
  northRoad("民權路", [170.7, -358.9], NORTH_LINES.east),
  northRoad("民權八街", [170.7, -358.9], [159.36, -367.52]),
  { ...northRoad("民權八街", [159.36, -367.52], ...EIGHTH_WEST_ROAD.line), width: EIGHTH_WEST_ROAD.width },
);
export const NORTH_ROADS = FULL ? FULL_ROADS : list();

export const STREETSIDE_FENCES = FULL ? FAR_FENCES : list();

export const STREETSIDE_WALLS = list(
  wall([-178.44, 4.29], [-188.02, -2.94]),
  wall([-192.01, -5.96], [-202.38, -13.8]),
  wall([-177.8, 3.77], [-155.49, -25.75]),
  wall([-152.47, -29.74], [-130.77, -58.47]),
  wall([-158.68, 37.03], [-167.85, 30.1]),
  wall([-172.64, 26.48], [-181.42, 19.84]),
  wall([-183.81, 18.04], [-210.15, -1.86]),
  wall([-158.26, 37.97], [-188.11, 77.47]),
  wall([-150.51, 25.4], [-171.26, 9.72]),
  ...WHITE_RAILS,
  ...HALL_YARD,
  ...DORM_BENCHES,
  ...FAR_WALLS,
  ...XINYI_BOXES,
  ...MINWU_STONES,
  ...SIXTH_WALLS,
  ...EIGHTH_WALLS,
  CORNER_YARD_WALL,
  ...CORNER_BOXES,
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
  row(MINWU_HOTEL_ROW.from, MINWU_HOTEL_ROW.to, 9, 1.3, { kit: "canopy" }),
  row([-124.26, -77.37], [-86.87, -126.85], 10, 1.35),
  row([-120.32, 30.91], [-91.47, -4.96], 9, 1.35, { kit: "spread" }),
  row(MINWU_GHOSTS[1].from, MINWU_GHOSTS[1].to, MINWU_GHOSTS[1].every, 1.05, { kit: "round" }),
  row([109.99, -50.77], [57.95, -99.12], 7, 1.35, { kit: "banyan" }),
  row([114.65, -58.73], [66.28, -103.67], 8, 1.5),
  row([74.2, -216.4], [74.26, -216.48], 5, 1.05, { kit: "canopy" }),
  row([112.2, -44.9], [131.6, -65.7], 4.6, 0.95, { kit: "round" }),
  row(MINWU_GHOSTS[2].from, MINWU_GHOSTS[2].to, MINWU_GHOSTS[2].every, 1.15, { kit: "round" }),
  row([62, -357.6], [91, -357.6], 7, 1.1, { kit: "round" }),
  row([103, -357.4], [136, -357.4], 6.5, 1.2, { kit: "canopy" }),
  row([106, -350.5], [138, -350.5], 9, 1.3, { kit: "spread" }),
  row(minquanSpot(436, 30.5), minquanSpot(446, 30.5), 5.5, 1.1, { kit: "canopy" }),
  row(eighthPoint(-7, -31), eighthPoint(14.4, -29.6), 2.05, 1.1, { kit: "canopy" }),
  row([163.4, -353.1], [160.5, -363.5], 20, 1.1, { kit: "canopy" }),
  row(minquanSpot(436, 46), minquanSpot(450, 46), 6.5, 1.1, { kit: "canopy" }),
  row(minquanSpot(425, -33), minquanSpot(463, -33), 6, 1.35, { kit: "round" }),
  row(eighthPoint(51, -34), eighthPoint(69.4, -34), 3.3, 0.95),
);

const bush = ({ from, to, every, scale }) => row(from, to, every, scale, { scatter: BUSH });
export const STREETSIDE_SHRUBS = list(
  row([-149.79, 24.44], [-170.54, 8.76], 1.1, 1.0, { scatter: BUSH }),
  row([-184.48, 18.91], [-210.81, -0.99], 1.2, 1.05, { scatter: BUSH }),
  bush(MINWU_BEDS.hotel),
  bush(MINWU_BEDS.clump),
  bush(MINWU_BEDS.tuft),
  bush(MINWU_BEDS.rear),
  ...XINYI_SHRUBS,
  ...EIGHTH_SHRUBS,
  ...SEVENTH_SHRUBS,
  ...CORNER_YARD_SHRUBS,
);

const SLABS = Object.freeze({ texture: "concrete_pavement", tint: 0xdcdedd, tile: 2.4 });
const lane = (from, to) => points(from, to);

export const STREETSIDE_WALKS = list(
  ...(FULL ? MINQUAN_WALKS : []),
  { path: lane([64.75, -209.1], [68.45, -213.7]), from: 0.35, to: 1.75, clip: Object.freeze([0, 120, -260, -140]), paving: Object.freeze({ texture: "pebble_embedded_concrete", tint: 0xc9d0d6, tile: 1.4 }), kerb: false, lift: 0.066, fullOnly: true },
  ...XINYI_WALKS,
  ...MINWU_WALKS,
  ...SIXTH_WALKS,
  ...EIGHTH_WALKS,
  ...LANE_WALKS,
  ...SEVENTH_WALKS,
  CORNER_YARD_WALK,
);

export const STREETSIDE_DRIVES = list({ ring: points([79.65, -270.67], [90.84, -284.91], [107.13, -271.66], [95.94, -257.42]) }, { ring: points([49.33, -198.13], [65.55, -218.46], [69.38, -215.40], [53.16, -195.07]) }, { ring: DRIVE_TRACK }, ...LANE_CORNER.rings.map((ring) => ({ ring, tint: LANE_CORNER.tint })), ...GATE_DRIVES, ...SEVENTH_DRIVES, ...(FULL ? NORTH_DRIVES : []), JUNCTION_PATCH);
export const STREETSIDE_KERB_GAPS = list({ ring: slab(41.2, 46, 11, 13) }, GATE_KERB_GAP);

const spot = (kind, from, to, width, pitch, extra = {}) => ({ kind, from, to, width, pitch, tone: null, filled: null, park: null, ...extra });
const NORTH_MARKS = list(
  EIGHTH_CROSSING,
  spot("loose", minquanSpot(473, 29.6), minquanSpot(490, 29.6), 2, 5.1, { filled: [0, 2], park: "eastWhite" }),
);
export const STREETSIDE_MARKS = list(
  MINWU_CARS[0],
  spot("loose", eighthPoint(3.6, 4.2), eighthPoint(10.6, 4.2), 1.9, 1, { filled: [0, 1, 2, 3] }),
  COAST_PARKED.south,
  COAST_PARKED.dark,
  LANE_TRUCK,
  LANE_RED,
  spot("line", [64.05, -209.7], [64.1, -207.9], 0.15, 0),
  spot("line", [64.1, -207.9], [62.7, -208.5], 0.15, 0),
  spot("line", [62.7, -208.5], [64.05, -209.7], 0.15, 0),
  spot("line", [63.72, -209.35], [63.85, -208.05], 0.18, 0),
  spot("line", [63.28, -209.0], [63.4, -208.25], 0.18, 0),
  MINWU_CARS[1],
  ...(FULL ? NORTH_MARKS : []),
  ...XINYI_MARKS,
  CORNER_YARD_RED,
);
