import { QUALITY } from "../quality.js";
import { coastPoint } from "./coastLine.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const span = (from, to) => f([from, to]);
const FULL = QUALITY.id !== "low";
const NORTH = f({ from: 178, end: 450, centre: -0.6, yellow: -0.15, gap: 0.32, inner: 5, park: -4.8, bayIn: 6.4, bayPark: -7.1 });

export const COAST_NORTH_ROAD = f({ class: "street", name: "海岸路", covered: false, oneway: false, deck: false, lanes: null, laneWidth: 8, travel: 1.75, line: list(coastPoint(180, NORTH.centre), coastPoint(NORTH.end, NORTH.centre)) });
export const COAST_NORTH_ROADS = f([COAST_NORTH_ROAD]);

const SKIP = f({ every: 6, reach: 9 });
export const COAST_NORTH_SKIP = f(Array.from({ length: Math.ceil((NORTH.end - 158) / SKIP.every) }, (_, index) => {
  const [x, z] = coastPoint(162 + index * SKIP.every, NORTH.centre);
  return f([x - SKIP.reach, z - SKIP.reach, x + SKIP.reach, z + SKIP.reach]);
}));

const mark = (kind, from, to, width, extra = {}) => ({ kind, from: coastPoint(...from), to: coastPoint(...to), width, pitch: 0, tone: null, filled: null, park: null, ...extra });
const line = (o, width, tone = null, [from, to] = [156, NORTH.end - 6]) => mark("line", [from, o], [to, o], width, { tone });
const PITCH = 6.6;
const row = (from, count, o, parked) => Object.entries(parked).map(([park, filled]) => mark("loose", [from, o], [from + PITCH * count, o], 2, { pitch: PITCH, filled, park }));
const HOME_CARS = [...row(139, 6, 4.9, { roadSuv: [1], paleSedan: [2] }), ...row(167.7, 1.1, 4.9, { darkSedan: [0] }), ...row(177, 1.1, 4.9, { creamHatch: [0] }), ...row(139, 6, -5.7, { roadSedan: [0], paleSedan: [3], roadSuv: [4], darkSedan: [5] })];
const NEAR_CARS = [...HOME_CARS, ...row(180, 9, NORTH.bayIn, { roadSuv: [1], darkSedan: [2], roadSedan: [4], paleSedan: [6] }), ...row(186, 9, NORTH.bayPark, { darkSedan: [0, 4], minwuRed: [2], roadSuv: [6] })];
const FAR_CARS = [...row(246, 14, NORTH.bayIn, { roadSuv: [0, 7], darkSedan: [3, 9], paleSedan: [5, 12] }), ...row(250, 14, NORTH.bayPark, { roadSedan: [1, 8], darkSedan: [4, 11], paleSedan: [6] })];
export const COAST_NORTH_MARKS = list(line(NORTH.yellow - NORTH.gap / 2, 0.13, "coastAmber"), line(NORTH.yellow + NORTH.gap / 2, 0.13, "coastAmber"), line(NORTH.inner, 0.15), line(NORTH.park, 0.15), ...NEAR_CARS, ...(FULL ? FAR_CARS : []));

const DIM = 0.6;
const LIME = 0xffe650;
const tree = ([s, o, kit, scale, squash = 1, look = {}]) => f({ at: coastPoint(s, o), kit, scale, squash, dim: DIM, free: true, ...look });
const KITS = f(["round", "banyan", "round", "canopy"]);
const SIZES = f([1.35, 1.1, 1.6, 1.2, 1.45]);
const woods = (from, to, every, o, grow) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, index) => [from + index * every + (index % 3) * 0.9, o - (index % 2) * 1.8, KITS[index % KITS.length], SIZES[index % SIZES.length] * grow]);
const LIMES = [[203, 8.9, 0.8], [209, 9.1, 0.86], [215, 9, 0.8]].map(([s, o, scale]) => [s, o, "canopy", scale, 0.8, { dim: 2.6, leaf: LIME }]);
const STREET = [[262, 9.6, "round", 0.9], [276, 9.4, "canopy", 1], [296, 9.6, "round", 1], [318, 9.4, "round", 1.1], [340, 9.6, "canopy", 1.1], [362, 9.5, "round", 1.15], [386, 9.6, "round", 1.2]];
const CLOSE = Array.from({ length: 7 }, (_, index) => [460 + (index % 2) * 4, -13 + index * 4.4, "round", 1.7 + (index % 3) * 0.15]);
const FULL_TREES = [...woods(178, 330, 7.6, -13.4, 1), ...woods(340, 446, 12, -13.4, 1.15), ...woods(182, 440, 13, -20.5, 1.35), ...LIMES, ...STREET, ...CLOSE];
const LOW_TREES = [...woods(180, 330, 17, -13.6, 1.2), ...LIMES.slice(0, 1), ...CLOSE.filter((_, index) => index % 2 === 0)];
export const COAST_NORTH_TREES = f((FULL ? FULL_TREES : LOW_TREES).map(tree));

const HOUSE_FRONT = [[169.9, 6.4, "broadbend", 1.6, -0.22], [171.2, 7.6, "spread", 1.25, 0], [176.9, 6.9, "broadfork", 1.9, 0]];
const leanAlong = (by) => { const [from, to] = [coastPoint(0, 0), coastPoint(1, 0)]; return f([(to[0] - from[0]) * by, (to[1] - from[1]) * by]); };
export const HOUSE_FRONT_TREES = f(HOUSE_FRONT.map(([s, o, kit, scale, by]) => f({ at: coastPoint(s, o), kit, scale, dim: 0.62, free: true, lean: leanAlong(by) })));

const palm = ([s, o, scale]) => f({ from: coastPoint(s, o), to: coastPoint(s + 0.1, o), count: 1, scale, fullOnly: false });
export const COAST_NORTH_PALMS = f([[196, -10.6, 0.9], [212, -10.8, 0.95], [234, -10.6, 0.9]].map(palm));
export const FIFTH_PARK_FANS = f({ spots: f([[-380, -23, 0.72], [-389, -25, 0.66], [-398, -24, 0.72], [-407, -25, 0.68], [-415.5, -23.5, 0.72], [-427, -25, 0.76]].map(([s, o, scale]) => f([...coastPoint(s, o), scale]))) });

const WALL = f({ rises: f([4.6, 6.4, 5.2, 7.6, 4.2, 6]), sets: f([0, 1.4, -0.7, 0.9]), overlap: 0.9 });
const screen = (from, to, wide, o, grow) => Array.from({ length: Math.round((to - from) / wide) }, (_, index) => {
  const [start, back] = [from + index * wide, o - WALL.sets[index % WALL.sets.length]];
  return f({ line: f([coastPoint(start - WALL.overlap, back), coastPoint(start + wide + WALL.overlap, back)]), box: f({ width: 4, height: WALL.rises[index % WALL.rises.length] * grow, lift: 0 }), scale: 1, lift: 0, tint: 0x26361c, cards: "coastWoods" });
});
export const COAST_NORTH_GREENS = f([f({ view: 250, hedges: f(screen(200, 260, 5, -17.6, 1)) }), ...(FULL ? [f({ view: 330, hedges: f(screen(260, 446, 9, -17.6, 1.1)) })] : []), f({ view: 200, hedges: f(screen(-446, -372, 7.4, -37.5, 0.72)) })]);

const BASE = 205;
export const COAST_NORTH_COLORS = f({ cnWhite: 0xe4e8ee, cnGrey: 0xc3c9d2, cnShade: 0x8d939b, cnPink: 0xcf9f92, cnRed: 0xa8402c });
const block = (s, z, top, look = {}) => f({ x: span(BASE - s[1], BASE - s[0]), z: span(...z), top, floor: 3.2, wall: "cnWhite", every: 3.4, wide: 1.7, ...look });
export const COAST_NORTH_BLOCKS = list(
  block([212, 231], [15, 34], 27, { wall: "cnGrey", bands: true }),
  block([236, 257], [10.8, 30], 32.5, { bands: true }),
  block([195.4, 202.2], [38, 58], 27, { floor: 3.35, every: 3, wide: 1.15, inside: "cnRed", tall: 1.3 }),
  block([202.2, 212], [36, 54], 24, { wall: "cnGrey" }),
  block([262, 284], [12.5, 26], 13, { wall: "cnPink" }),
  block([290, 312], [12.5, 27], 16.2, {}),
  block([320, 346], [12.5, 26], 9.8, { wall: "cnGrey" }),
  block([354, 376], [12.5, 26], 13, {}),
  block([410, 440], [12.5, 26], 13, { wall: "cnPink" }),
  block([466, 480], [-22, 20], 13, { wall: "cnGrey" }),
);
export const COAST_NORTH_TANK = f({ at: f([BASE - 400, 14]), pole: 1.3, high: 33, ball: 5.2, sides: 20 });
const rect = ({ x, z }) => [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]];
export const COAST_NORTH_HALL = f({ kind: "coastNorth", at: coastPoint(BASE, 0), toward: coastPoint(BASE - 10, 0), solids: f(COAST_NORTH_BLOCKS.map(rect)) });
