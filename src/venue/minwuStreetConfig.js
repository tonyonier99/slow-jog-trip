import { QUALITY } from "../quality.js";
import { COAST_NORTH_GREENS } from "./coastNorthConfig.js";
import { pointsAlong } from "../city/planMath.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const FRAME = f({ at: f([-33.7, 125.6]), along: f([-0.7857, -0.6187]), side: f([0.6187, -0.7857]) });
const round = (value) => Math.round(value * 100) / 100;

export const minwuPoint = (s, t) => f([0, 1].map((axis) => round(FRAME.at[axis] + FRAME.along[axis] * s + FRAME.side[axis] * t)));
const spots = (...pairs) => f(pairs.map(([s, t]) => minwuPoint(s, t)));

const FULL = QUALITY.id !== "low";
const NODES = f([f([-33.7, 125.6]), f([-87.8, 83])]);
const LENGTH = 140.9;
const SECTION = f({ track: 6.75, trackEdge: 3.8, trackDash: 0.9, centre: -2.3, hotelDash: -5.95, hotelLane: -9.35, hotelEdge: -12.8, hotel: -16.2 });
const MIDDLE = round((SECTION.track + SECTION.hotel) / 2);

export const MINWU_WIDTHS = list({ start: NODES[0], next: NODES[1], line: spots([0, MIDDLE], [LENGTH, MIDDLE]), laneWidth: (SECTION.track - SECTION.hotel) / 2 });
export const MINWU_NO_WALKS = list(
  { name: "民權五街", ring: spots([18.5, 0], [129, 0], [129, 12], [18.5, 12]) },
  { name: "民權五街", ring: spots([6, -8], [129, -8], [129, -22], [6, -22]) },
);

export const MINWU_ROAD = f({ ...FRAME, reach: f([2, 139]), across: f([SECTION.hotel - 0.2, SECTION.track + 0.2]), fade: 4, tone: f([1.42, 1.47, 1.5]) });

const SKIP = f({ from: 4, to: 137, step: 6, reach: 3, rows: f([SECTION.track, MIDDLE, SECTION.hotel]) });
export const MINWU_PAINT_SKIP = f(SKIP.rows.flatMap((t) => Array.from({ length: Math.ceil((SKIP.to - SKIP.from) / SKIP.step) + 1 }, (_, index) => {
  const [x, z] = minwuPoint(SKIP.from + index * SKIP.step, t);
  return f([x - SKIP.reach, z - SKIP.reach, x + SKIP.reach, z + SKIP.reach]);
})));

const LINE = f({ thin: 0.1, edge: 0.13, bold: 0.18, stop: 0.4, dash: 10, gap: 0.32 });
const WORN = f({ tone: "wornWhite" });
const RUN = f({ from: 20, to: 128 });
const spot = (kind, from, to, width, pitch = 0, extra = {}) => f({ kind, from: minwuPoint(...from), to: minwuPoint(...to), width, pitch, tone: null, filled: null, park: null, ...extra });
const along = (t, width, pitch = 0, [from, to] = [RUN.from, RUN.to], look = WORN) => spot("line", [from, t], [to, t], width, pitch, look);
const pairOf = (t, reach, look) => [-1, 1].map((sign) => along(t + (sign * LINE.gap) / 2, LINE.thin, 0, reach, look));
const NEAR = f([RUN.from, 42]);
const DASHES = f({ track: f([23.5, RUN.to]), hotel: f([46, RUN.to]), lane: f([f([53, 69]), f([80, RUN.to])]) });
const WHITE_FROM = 51;
export const MINWU_CROSSING = f({ zebra: spot("zebra", [14.4, 4.5], [14.4, -14.5], 3), stop: spot("line", [RUN.from, SECTION.centre], [RUN.from, SECTION.hotelLane], LINE.stop) });
export const MINWU_LINES = f([
  along(SECTION.trackEdge, LINE.edge), along(SECTION.hotelEdge, LINE.edge),
  along(SECTION.trackDash, LINE.thin, LINE.dash, DASHES.track), along(SECTION.hotelDash, LINE.thin, LINE.dash, DASHES.hotel), ...[NEAR, ...DASHES.lane].map((reach) => along(SECTION.hotelLane, LINE.bold, 0, reach)),
  ...pairOf(SECTION.hotelDash, NEAR), ...pairOf(SECTION.centre, NEAR, f({ tone: "wornAmber" })), ...pairOf(SECTION.centre, [WHITE_FROM, RUN.to]),
]);

const HALF = 3.3;
const parked = (t) => ([s, park]) => spot("loose", [s - HALF, t], [s + HALF, t], 2, HALF * 2 - 0.1, { filled: f([0]), park });
const TRACK_CARS = [[59.7, "darkSedan"], [66.4, "roadSedan"], [74, "minwuNavy"], [80.7, "roadSuv"], [87.4, "paleSedan"], [94.4, "roadSedan"], [101.4, "darkSedan"], [108.4, "paleSedan"]].map(parked(5.2));
const HOTEL_CARS = [[33.4, "roadSuv"], [48.9, "eastWhite"], [56.4, "roadSedan"], [63, "eastWhite"], [69.7, "minwuBlue"], [84.9, "minwuRed"], [91.6, "darkSedan"], [98.4, "paleSedan"], [106.4, "paleSedan"], [114.4, "paleSedan"]].map(parked(-14.2));
export const MINWU_CARS = f([...TRACK_CARS, ...HOTEL_CARS]);

export const MINWU_GROUND = f({
  trackLawn: f([[131.1, SECTION.track], [130.4, 70.7], [123.5, 70.9], [117.3, 33], [103.9, 16.8], [43.9, 18], [28.9, 13.8], [10.8, 13.1], [10.7, SECTION.track]].map(([s, t]) => minwuPoint(s, t))),
  verge: spots([129, SECTION.track], [124, 22], [103.9, 16.8], [43.9, 18], [28.9, 13.8], [18.5, 13.4], [18.5, SECTION.track]),
  hotelLawn: spots([133, -16.3], [132.8, -20], [99, -19], [99, -16.3]),
  cornerLawn: spots([42, -16.3], [4.6, -16.3], [13.1, -35.6], [24.6, -30.7], [42, -31]),
});
const EVERYWHERE = f([-200, 0, 0, 200]);
const PLAIN = f({ texture: "concrete_pavement", tint: 0xacc6ea, tile: 2.4 });
const walk = (from, to, near, far) => ({ path: spots([from, 0], [to, 0]), from: near, to: far, clip: EVERYWHERE, paving: PLAIN, kerb: false, fullOnly: true });
const LAWN_PATH = { path: f([[3.8, 127.9], [-1.8, 126.5], [-10.7, 125.8], [-14.5, 124.6]].map((point) => f(point))), from: -1.5, to: 1.5, clip: f([-60, 30, 100, 170]), paving: PLAIN, kerb: false, lift: 0.06, fullOnly: true };
const LAWN_CLEAR = f({ ring: f([[-6.6, 111.1], [-23, 128.6], [-4.8, 145.7], [11.6, 128.2], [-6.6, 111.1]].map((point) => f(point))) });
export const MINWU_WALKS = list(walk(51.4, 128, 9, 12), walk(46.4, 51.4, SECTION.track, 12), walk(76.4, 78.6, SECTION.track, 9), walk(9.4, 18.4, 5.5, 11), { ...walk(4.9, 21, -27, SECTION.hotel - 0.1), lift: 0.06, fullOnly: false }, LAWN_PATH);

export const MINWU_FENCE = f({ line: spots([104.4, -16.2], [26, -16.2], [26.2, -39.3]), height: 2.2 });
export const MINWU_STONES = list(...[[[62.4, 12.4], [51.6, 12.4], "rubble"], [[46.2, 11], [42.4, 11], "rubble"], [[26.4, 12], [13.4, 12], "rubbleHigh"]].map(([from, to, kind]) => ({ line: spots(from, to), kind, fullOnly: true })));

const TO_ROAD = f({ track: -2.236, hotel: 0.906 });
export const MINWU_ARM_LAMPS = f([16.9, 49.8, 72.9, 95.4].map((s) => { const [x, z] = minwuPoint(s, 7.5); return f({ x, z, yaw: TO_ROAD.track, curve: true }); }));
export const MINWU_LAMP_SKIP = f({ name: "民權五街", rect: f([-150, 30, -20, 140]) });
export const MINWU_DRUMS = f([55.2, 62.2].map((s) => minwuPoint(s, -17.6)));
export const MINWU_KIT = f({
  floods: list(...[26.4, 39.8, 52.4, 67.4, 79.4, 92.4].map((s) => ({ at: minwuPoint(s, 7.4), yaw: TO_ROAD.track })), ...[50.9, 66.6].map((s) => ({ at: minwuPoint(s, -15.7), yaw: TO_ROAD.hotel }))),
  totem: f({ at: minwuPoint(44.4, 7.6), yaw: TO_ROAD.track }),
  guide: f({ at: minwuPoint(97.9, 8), yaw: TO_ROAD.track }),
  board: f({ at: minwuPoint(19.4, 11.3), yaw: TO_ROAD.track }),
  drums: MINWU_DRUMS,
  flags: f([56.4, 58.9, 61.4, 63.9, 66.4].map((s) => minwuPoint(s, -18))),
});

const GHOST = f({ from: 62, t: 10.4, every: 2, counts: f([9, 14, 19]) });
export const MINWU_GHOSTS = f(GHOST.counts.map((count) => f({ from: minwuPoint(GHOST.from, GHOST.t), to: minwuPoint(GHOST.from + (count - 0.5) * GHOST.every, GHOST.t), every: GHOST.every })));
export const MINWU_TREE_GONE = f([...MINWU_GHOSTS.slice(-1).flatMap(({ from, to, every }) => pointsAlong([from, to], every).map(([x, z]) => f({ at: f([x, z]), radius: 0.2 }))), LAWN_CLEAR]);

const tree = (s, t, kit, scale, squash, dim, leaf = null) => f({ at: minwuPoint(s, t), kit, scale, squash, dim, free: true, ...(leaf ? { leaf } : {}) });
const LIME = 0xffe650;
const YOUNG_SIZE = 0.86;
const YOUNG = [[102.4, 0.8], [95.4, 0.86], [87.9, 0.8], [81.4, 0.76], [71.4, 0.82], [60.4, 0.8], [54.7, 0.78], [42.2, 1.02], [32.9, 0.8], [29.2, 0.84]];
const BIG = [
  tree(66.9, 16, "round", 1.15, 1.08, 0.42), tree(44.5, 17.8, "banyan", 1.22, 1, 0.42), tree(33, 13.8, "spread", 0.92, 0.8, 0.42),
  tree(22.4, 8.6, "broadfork", 1.42, 0.68, 0.7), tree(104.4, 16.5, "banyan", 1.05, 1, 0.45), tree(115.5, 15.5, "spread", 1.35, 1, 0.45), tree(127, 13.5, "banyan", 1.15, 1, 0.45),
  ...[[98.5, 21, 1.5], [110, 21.5, 1.45]].map(([s, t, scale]) => tree(s, t, "round", scale, 1, 0.42)),
  tree(91, -17.8, "canopy", 1.35, 1, 0.55),
  ...[[86.2, 1.55, 0.42], [97, 1.7, 0.45], [104.6, 1.6, 0.42], [112.5, 1.5, 0.45]].map(([s, scale, dim]) => tree(s, -18.2, "round", scale, 1, dim)),
];
export const MINWU_TREES = f([...YOUNG.map(([s, scale]) => tree(s, 8.4, "broadfork", Math.round(scale * YOUNG_SIZE * 100) / 100, 0.66, 2.8, LIME)), ...BIG]);
export const MINWU_HOTEL_ROW = f({ from: minwuPoint(134, -16.7), to: minwuPoint(97.5, -16.7) });

const bed = (from, to, every, scale) => f({ from: minwuPoint(...from), to: minwuPoint(...to), every, scale });
export const MINWU_BEDS = f({
  front: bed([23, 7.7], [42.6, 7.8], 1.15, 1.2),
  back: bed([24, 9], [42, 9.2], 1.3, 0.7),
  clump: bed([64, 14.8], [70, 14.8], 1.6, 1.9),
  rear: bed([99, 15.8], [126, 16.4], 1.8, 1.9),
  tuft: bed([50, 7.6], [52.6, 7.9], 0.8, 1.2),
  hotel: bed([129, -17], [105, -17], 1.4, 0.8),
});

const run = (cards, tint) => ([from, to, t, width, height]) => f({ line: spots([from, t], [to, t]), box: f({ width, height, lift: 0 }), scale: 1, lift: 0, tint, cards, out: f([-0.6187, 0.7857]) });
const weeds = run("dryWeed", 0xc2ab62);
const WEEDS = [[[20, 43, 7.1, 0.7, 0.35]], [[53, 74, 7.3, 0.8, 0.32]], [[79, 104, 7.3, 0.9, 0.3]]];
const FENCE_WEEDS = [[27, 33.5, -15.75, 0.5, 0.42], [35, 44.6, -15.75, 0.5, 0.5], [55.6, 58.2, -15.6, 0.7, 0.75], [73.4, 76.2, -15.6, 0.7, 0.8], [91.5, 95, -15.7, 0.6, 0.55]];
const fenceWeed = ([from, to, t, width, height]) => f({ line: spots([from, t], [to, t]), box: f({ width, height, lift: 0 }), scale: 1, lift: 0, tint: 0x4f6b2c, cards: "coastShrub", out: f([0.6187, -0.7857]) });
export const MINWU_GREENS = f(FULL ? [f({ view: 60, hedges: f(FENCE_WEEDS.map(fenceWeed)) }), ...WEEDS.map((group) => f({ view: 40, hedges: f(group.map(weeds)) }))].concat(COAST_NORTH_GREENS) : COAST_NORTH_GREENS);

const PALMS = [[94.4, 16], [86.4, 16], [79.7, 16], [58.4, 16.4], [51.6, 16.2], [44.4, 12.6], [25.7, 15]];
export const MINWU_PALMS = f(PALMS.map(([s, t]) => f({ from: minwuPoint(s, t), to: minwuPoint(s + 0.1, t), count: 1, scale: 1.3, fullOnly: false, style: "date" })));

export const MINWU_TEAL = f({ at: minwuPoint(41.2, -19), toward: minwuPoint(28.6, -19), length: 12.6, depth: 11, takes: spots([40, -14], [64, -14], [64, -18.6], [40, -18.6]), ring: spots([41.2, -19], [28.6, -19], [28.6, -30], [41.2, -30]) });
export const MINWU_TEAL_GONE = minwuPoint(35, -18.3);
export const MINWU_SIGNAL = minwuPoint(8, 8.2);
export const MINWU_PORCH_NEAR = minwuPoint(59.5, -28);
