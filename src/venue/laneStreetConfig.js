import { QUALITY } from "../quality.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const FULL = QUALITY.id !== "low";
export const LANE_FRAME = f({ at: f([243.23, -303.59]), along: f([0.6157, -0.788]), side: f([0.788, 0.6157]) });
const round = (value) => Math.round(value * 100) / 100;
export const lanePoint = (a, b) => f([0, 1].map((axis) => round(LANE_FRAME.at[axis] + LANE_FRAME.along[axis] * a + LANE_FRAME.side[axis] * b)));
const spots = (...pairs) => f(pairs.map(([a, b]) => lanePoint(a, b)));

const SECTION = f({ kerb: 4.35, line: 3.4, red: -3, fence: -3.6, asphalt: f([-3.2, 4.35]) });
const ROAD = f({ middle: (SECTION.asphalt[0] + SECTION.asphalt[1]) / 2, width: SECTION.asphalt[1] - SECTION.asphalt[0], end: 60.9, far: 118 });
export const LANE_WIDTHS = list({ start: f([244.3, -302.7]), next: f([283.1, -350]), width: ROAD.width, noPaint: true, line: f([f([242.65, -300.54]), lanePoint(4, ROAD.middle), lanePoint(ROAD.end, ROAD.middle)]) });
export const LANE_ROAD = f({ ...LANE_FRAME, reach: f([5, 150]), across: f([-3.3, 4.5]), fade: 3, tone: f([0.98, 0.99, 0.98]) });

const LINE = f({ thin: 0.12, edge: 0.15, gap: 0.29 });
const spot = (kind, from, to, width, pitch = 0, extra = {}) => f({ kind, from: lanePoint(...from), to: lanePoint(...to), width, pitch, tone: null, filled: null, park: null, ...extra });
const RED = f({ tone: "red" });
const YELLOW = f({ tone: "yellow" });
const CORNER = list([2.1, -10.2], [2.9, -9], [3.6, -8.2], [4.8, -7.2], [6.5, -5.8], [8.4, -4.3], [10, -3.5], [12, SECTION.red]);
const CORNER_INNER = -2;
const CORNER_RAIL = list([0, -10.2], ...CORNER);
const cornerQuads = CORNER_RAIL.slice(1).map((to, index) => spots(CORNER_RAIL[index], to, [to[0], CORNER_INNER], [CORNER_RAIL[index][0], CORNER_INNER]));
export const LANE_CORNER = f({ rings: f(cornerQuads), tint: 0xc7ddee, kerb: f(CORNER.map(([a, b]) => f([a + 0.12, b - 0.2]))), size: f([0.2, 0.16]) });
export const LANE_RED = spot("line", [12, SECTION.red], [60.5, SECTION.red], LINE.thin, 0, RED);
export const LANE_LINES = f([
  spot("line", [7.5, SECTION.line], [ROAD.far, SECTION.line], LINE.edge),
  ...[-1, 1].map((sign) => spot("line", [6, (sign * LINE.gap) / 2], [ROAD.far, (sign * LINE.gap) / 2], LINE.thin, 0, YELLOW)),
  ...CORNER.slice(1).map((to, index) => spot("line", CORNER[index], to, LINE.thin, 0, RED)),
  spot("line", [60.5, SECTION.red], [75, -3.2], LINE.thin, 0, RED),
  spot("box", [22.3, 3.97], [34, 3.97], 0.88, 0.1, YELLOW),
]);

const HALF = 2.45;
const car = (a, b, park) => spot("loose", [a - HALF, b], [a + HALF, b], 2, HALF * 2 - 0.1, { filled: f([0]), park });
const facing = (a, b, park) => spot("loose", [a + HALF, b], [a - HALF, b], 2, HALF * 2 - 0.1, { filled: f([0]), park });
export const LANE_TRUCK = car(18.4, 4.55, "laneTruck");
export const LANE_CARS = f([
  car(37.6, 4.6, "eastWhite"), car(43, 4.6, "laneTeal"), car(52.2, 4.65, "minwuNavy"), car(57.6, 4.7, "minwuBlue"), car(63.2, 4.65, "laneHatch"),
  facing(50, -2.25, "eastWhite"), facing(60.4, -4.1, "roadSuv"),
  spot("loose", [46.2, 5.1], [48.2, 5.1], 1.9, 0.95, { filled: f([0, 1]), park: "eighthRow" }),
  spot("loose", [69, 5], [72, 5], 1.9, 0.95, { filled: f([0, 2]), park: "eighthRow" }),
]);

const EVERYWHERE = f([180, 420, -480, -220]);
const paving = (texture, tint, tile) => f({ texture, tint, tile });
const TILE = paving("granite_tile_04", 0xb8aa8c, 0.9);
const GRANITE = paving("granite_tile_04", 0x8d9094, 1.2);
const LITTER = paving("scattered_leaves_009", 0x8f8478, 1.6);
const CEMENT = paving("concrete_pavement", 0xaeb2b2, 2.4);
const SOIL = paving("ground_102", 0xb0a698, 2.2);
const walk = (from, to, near, far, floor, lift) => ({ path: spots([from, 0], [to, 0]), from: near, to: far, clip: EVERYWHERE, paving: floor, kerb: false, lift });
export const LANE_WALKS = list(
  walk(7, 39.6, 5, 8.6, TILE, 0.1), walk(9, 39.6, SECTION.kerb, 5, GRANITE, 0.085),
  walk(39.6, 72.5, SECTION.kerb, 8.6, LITTER, 0.07), walk(72.5, 118, SECTION.kerb, 5.4, CEMENT, 0.06),
  walk(12, 60.6, -5, -3.2, CEMENT, 0.05), walk(60.6, 92, -18, -3.2, SOIL, 0.06), walk(92, 118, -6, -3.2, CEMENT, 0.05),
);

export const LANE_FENCE = spots([11.2, SECTION.fence], [60.5, SECTION.fence], [60.9, -6.4]);
export const LANE_CONES = spots([22, 4.75], [11.4, -2.9]);
export const LANE_POLES = spots([16.6, 3.8], [47.3, 4], [80, 4]);

const BUSHES = Array.from({ length: 9 }, (_, index) => [43.2 + index * 2.9, index % 2 ? 6.7 : 6.45, index % 3 ? 0.3 : 0.27]);
export const LANE_TREES = f((FULL ? BUSHES : BUSHES.filter((_, index) => index % 2 === 0)).map(([a, b, scale]) => f({ at: lanePoint(a, b), kit: "banyan", scale, squash: 0.85, dim: 0.72, free: true })));
export const LANE_GONE = f([lanePoint(52, 11.5), lanePoint(59, -29), lanePoint(66.6, -19.4), lanePoint(73.9, -10)]);
