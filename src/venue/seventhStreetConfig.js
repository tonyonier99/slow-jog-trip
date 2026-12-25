import { QUALITY } from "../quality.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const FULL = QUALITY.id !== "low";
const full = (items) => f(FULL ? items : []);
export const SEVENTH_FRAME = f({ at: f([24.6, -261.3]), along: f([0.7981, 0.6025]), side: f([-0.6025, 0.7981]) });
const round = (value) => Math.round(value * 100) / 100;
export const seventhPoint = (s, u) => f([0, 1].map((axis) => round(SEVENTH_FRAME.at[axis] + SEVENTH_FRAME.along[axis] * s + SEVENTH_FRAME.side[axis] * u)));
const spots = (...pairs) => f(pairs.map(([s, u]) => seventhPoint(s, u)));
export const SEVENTH_AT = f({ at: seventhPoint(0, 0), toward: seventhPoint(100, 0) });

const WIDTH = 8.6;
const NODES = f([[-86.2, -350], [-51.9, -323.7], [-29.7, -307.7], [0.1, -279.7], [24.6, -261.3], [54.5, -238.5], [68.2, -227.3]].map((node) => f(node)));
export const SEVENTH_WIDTHS = list({ start: NODES[0], next: NODES[1], width: WIDTH, noPaint: true, line: f([...NODES.slice(0, 5), ...spots([12, 0.7], [22, 1], [30, 0.8]), ...NODES.slice(5)]) });
export const SEVENTH_ROAD = f({ ...SEVENTH_FRAME, reach: f([-72, 40]), across: f([-6.4, 8.6]), fade: 3, tone: f([0.98, 0.98, 0.98]) });
export const SEVENTH_ROAD_NAME = "民權七街";

const LINE = f({ thin: 0.13, edge: 0.15, stop: 0.4, gap: 0.3 });
const spot = (kind, from, to, width, pitch = 0, extra = {}) => f({ kind, from: seventhPoint(...from), to: seventhPoint(...to), width, pitch, tone: null, filled: null, park: null, ...extra });
const toned = (tone) => (width, ...points) => points.slice(1).map((to, index) => spot("line", points[index], to, width, 0, { tone }));
const red = toned("red");
const yellow = toned("yellow");
const white = toned(null);
const doubled = (...points) => [-1, 1].flatMap((sign) => yellow(LINE.thin, ...points.map(([s, u]) => [s, u + (sign * LINE.gap) / 2])));
const WALK_MARK = f({ from: 11.4, to: 28, u: 6.7, width: 1.35 });
export const SEVENTH_LINES = f([
  ...doubled([-26.8, 0], [0, 0], [12, 0.7], [22, 1], [27.4, 0.95]), ...doubled([-71, 0], [-36.5, 0]),
  ...white(LINE.edge, [-24.6, -3.46], [-9, -3.46]), ...white(LINE.edge, [7.8, -3.4], [13, -2.75], [23, -2.1], [27.4, -2.1]), ...white(LINE.edge, [-21.6, 3.57], [-0.5, 3.57]),
  spot("line", [2, 4.1], [27.2, 4.3], LINE.edge, 1.6),
  ...red(LINE.edge, [-24.6, -3.46], [-27.6, -3.75], [-29.6, -6]), ...red(LINE.edge, [-9, -3.46], [-5.6, -3.9], [-3.9, -5.2], [-3.4, -8]), ...red(LINE.edge, [7.8, -3.4], [2.6, -4.5], [0.6, -5.4], [0.2, -8]), ...red(LINE.edge, [-21.6, 3.57], [-27.4, 3.5]),
  ...yellow(LINE.edge, [-27.6, 3.4], [-27.6, -3.6], [-34, -3.6], [-34, 3.4], [-27.6, 3.4]),
  ...white(LINE.stop, [27.4, 1.3], [27.4, 4.3]),
  spot("zebra", [31.4, -3.4], [31.4, 7.4], 2.4),
  spot("line", [WALK_MARK.from, WALK_MARK.u], [WALK_MARK.to, WALK_MARK.u], WALK_MARK.width, 0, { tone: "walkTeal" }),
  ...white(LINE.thin, [WALK_MARK.from, WALK_MARK.u - 0.76], [WALK_MARK.to, WALK_MARK.u - 0.76]), ...red(LINE.thin, [WALK_MARK.from, WALK_MARK.u - 0.9], [WALK_MARK.to, WALK_MARK.u - 0.9]),
]);
export const SEVENTH_WORD = f({ text: "人行道", lift: 0.08, at: seventhPoint(13.3, WALK_MARK.u + 0.05), yaw: -2.218, size: f([0.95, 2.7]) });
const REACH = 3;
export const SEVENTH_PAINT_SKIP = f([-34, -29, 28, 33].flatMap((s) => [-4, 0, 4].map((u) => { const [x, z] = seventhPoint(s, u); return f([x - REACH, z - REACH, x + REACH, z + REACH]); })));

const HALF = 2.45;
const car = (s, u, park, sign = 1) => spot("loose", [s - HALF * sign, u], [s + HALF * sign, u], 2, HALF * 2 - 0.1, { filled: f([0]), park });
const row = (from, to, u, skip = [], pitch = 0.95) => {
  const count = Math.max(1, Math.floor(Math.abs(to - from) / pitch));
  return spot("loose", [from, u], [to, u], 1.9, pitch, { filled: f(Array.from({ length: count }, (_, index) => index).filter((index) => !skip.includes(index))), park: "eighthRow" });
};
const slanted = (s) => spot("loose", [s + 0.16, -3.1], [s - 0.16, -4], 1.9, 0.95, { filled: f([0]), park: "eighthRow" });
export const SEVENTH_CARS = f([
  row(-24.8, -9.4, -4.75, [5, 11], 0.85), ...(FULL ? [row(-25, -19.4, -7.6, [3], 0.85)] : []),
  ...[14.3, 16.1, 18.4, 20.2, 22.2, 24.3].map(slanted),
  car(-7, 3.05, "roadSedan"), car(-52, -3.7, "eastWhite"),
  spot("loose", [-39, -23.4], [-39, -18.6], 2, 4.7, { filled: f([0]), park: "eastWhite" }),
]);

const EVERYWHERE = f([-120, 120, -380, -180]);
const paving = (texture, tint, tile) => f({ texture, tint, tile });
const LITTER = paving("scattered_leaves_009", 0x7a7466, 1.6);
const CEMENT = paving("concrete_pavement", 0xc6ccd0, 2.4);
const DIRT = paving("ground_102", 0x9c948a, 2.2);
const walk = (from, to, near, far, floor, extra = {}) => ({ path: spots([from, 0], [to, 0]), from: near, to: far, clip: EVERYWHERE, paving: floor, kerb: false, lift: 0.05, ...extra });
export const SEVENTH_WALKS = list(
  walk(-29, 5.4, 4.15, 14.4, LITTER), walk(-26.4, -3.6, -6.4, -24, DIRT), walk(3.4, 29, -4.3, -8.6, DIRT), walk(5.2, 8.2, -4.4, -6.9, CEMENT, { lift: 0.07 }),
  walk(-70, -35.6, 4.2, 9.6, LITTER, { fullOnly: true }), walk(-56, -35, -4.2, -8.9, CEMENT, { fullOnly: true }),
);
const DRIVE = f({ tint: 0x868a8c, lift: 0.046 });
const drive = (s0, s1, u0, u1, extra = {}) => ({ ring: spots([s0, u0], [s1, u0], [s1, u1], [s0, u1]), ...DRIVE, ...extra });
export const SEVENTH_DRIVES = list(drive(4.4, 29.4, 4.4, 8.2, { tint: 0x606366 }), drive(-30, -2, -7, -3.9), drive(2.6, 32, -4.5, -1.9, { lift: 0.04 }), drive(-4, 29, 8.2, 24, { tint: 0x5e605f }));

export const SEVENTH_GONE = list([-2, -248], [-7.4, -308.3], [-0.6, -319.1], [6.8, -326.7], [7.2, -328.7], [39.8, -264.9], [-17.8, -309.6]);

const tree = ([s, u, kit, scale, squash = 1, dim = 0.5, leaf = null]) => f({ at: seventhPoint(s, u), kit, scale, squash, dim, free: true, ...(leaf ? { leaf } : {}) });
const SCREEN = [[-27, 10.4, "round", 1.15], [-23.4, 9.6, "round", 1.3], [-20.4, 10.8, "round", 1.2], [-13.6, 10.6, "round", 1.25], [-10.4, 9.8, "round", 1.35], [-7, 10.8, "round", 1.4], [-3.6, 10, "round", 1.25], [-0.2, 10.4, "round", 0.95]];
const LIME = 0xe8f27a;
const WILD = [[-4.9, -12.5, "canopy", 2.05, 0.8, 1, LIME], [-8.6, -14, "canopy", 1.75, 0.9, 1, LIME], [-25.4, -13.4, "round", 1.3, 0.8, 0.5], [-19.5, -18.6, "round", 1.7, 1, 0.6], [-12.4, -20, "round", 1.6, 1, 0.7]];
const BROAD = [[16.7, -7.9, "broadfork", 1.7, 1, 0.8], [22.4, -8, "broadbend", 1.65, 1, 0.8]];
const YARD = [[7.2, 17.6, "round", 1.15, 1, 0.5], [3, 27, "round", 1.4, 1, 0.5], [27, 13.6, "round", 0.95, 1, 0.55]];
const ALLEY = [[-7, -31, "round", 1.5, 1, 0.55], [4, -26, "round", 1.35, 1, 0.55], [9.6, -22, "round", 1.6, 1, 0.55]];
const NORTH = [[-38, 8.5, "round", 0.9], [-45, 9, "round", 1.05], [-54, 8.8, "round", 1.1], [-63, 9, "round", 1.2], [-61, -7.4, "round", 1.2]];
export const SEVENTH_TREES = f([...SCREEN, ...WILD, ...BROAD, ...YARD, ...(FULL ? [...ALLEY, ...NORTH] : [])].map(tree));

const CLUMP = f({ shift: 0.45, scale: f([0.8, 1.2]) });
const DARK_LEAF = f([0x24361a, 0x2c4020, 0x1f3017]);
const WILD_LEAF = f([0x3f5a26, 0x4e6c2c, 0x33491f]);
const clumps = ([from, to, u, every, scale]) => ({ tints: u > 0 ? DARK_LEAF : WILD_LEAF, dim: u > 0 ? 0.42 : 0.7, from: seventhPoint(from, u), to: seventhPoint(to, u), every, scale, fullOnly: true, scatter: CLUMP });
export const SEVENTH_SHRUBS = list(...[
  [-28.6, -19.6, 7.4, 1.5, 2.7], [-28, -19, 8.8, 1.7, 3.7], [-18.8, -15.4, 7.9, 1.3, 2], [-14.6, -0.6, 7.4, 1.5, 2.8], [-14.4, 0, 8.9, 1.7, 3.8], [0, 5, 7.5, 1.3, 2.4],
  [-22.4, -3.4, -11, 1.5, 2.5], [-22, -5, -13.2, 1.8, 3.4], [-20, -8, -16, 2.2, 4.2],
].map(clumps));

const run = (cards, tint, side) => ([from, to, u, width, height, lift = 0]) => f({ line: spots([from, u], [to, u]), box: f({ width, height, lift }), scale: 1, lift: 0, tint, cards, out: f(SEVENTH_FRAME.side.map((value) => value * side)) });
const TO_NORTH = -1;
const TO_SOUTH = 1;
const greens = (hedges) => f({ view: 90, hedges: f(hedges) });
export const SEVENTH_GREENS = full([
  greens([[-22.6, 3.6, 5.5, 1.7, 1.15], [-28.8, -24.4, 5.5, 1.7, 1.1]].map(run("coastShrub", 0x4c6b2c, TO_NORTH))),
  greens([
    ...[[8.1, 14.5, -5.2, 1.5, 0.85], [14.8, 20.4, -5.1, 1.6, 1.05], [20.8, 27, -5.2, 1.5, 0.9]].map(run("laneHedge", 0x7d8a34, TO_SOUTH)), ...[[8.6, 21.6, -7, 1.5, 1.6], [3.2, 5.2, -7.2, 1.4, 1.05]].map(run("coastShrub", 0x55742c, TO_SOUTH)),
    ...[[17, 28.6, -8.4, 0.4, 0.7, 1.6]].map(run("southVine", 0x4a6426, TO_SOUTH)),
  ]),
  greens([
    ...[[-18.6, -9, -9.1, 0.5, 0.9, 0.8]].map(run("wallVine", 0x4f6b2a, TO_SOUTH)), ...[[-55, -36.4, 5.6, 1.4, 1]].map(run("laneHedge", 0x587234, TO_NORTH)),
    ...[[-25, -10, -7.4, 0.5, 0.3], [-9.8, -4.2, -7.6, 2, 0.45], [11, 13.2, 7.98, 0.16, 0.14], [16.4, 18.4, 7.98, 0.16, 0.12], [22, 25.4, 7.98, 0.16, 0.14]].map(run("coastWeed", 0x6f8a3c, TO_SOUTH)),
  ]),
]);
export const SEVENTH_LOW_HEDGE = FULL ? f([]) : list({ view: 90, hedges: f([f({ line: spots([-28.6, 5.6], [3.4, 5.6]), box: f({ width: 1.7, height: 1.2, lift: 0 }), scale: 1, lift: 0 })]) });

const SLOTS = f([[-0.7, 9.4], [0, 9.4], [0.7, 9.4], [0, 7.6], [0.2, 6.8]].map((slot) => f(slot)));
export const SEVENTH_POLE_SPOTS = f({ banded: list([-23.4, 4.5], [-2.6, -8.8], [-39.5, -10.4]), plain: list([-72, 5.4]) });
export const SEVENTH_POLES = list(
  { road: SEVENTH_ROAD_NAME, points: spots(...SEVENTH_POLE_SPOTS.plain, [-23.4, 4.5], [-2.6, -8.8]), slots: SLOTS, transformers: f([]) },
  { road: SEVENTH_ROAD_NAME, points: spots([-39.5, -10.4], [-2.6, -8.8]), slots: SLOTS, transformers: f([]) },
);
