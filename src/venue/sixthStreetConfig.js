import { QUALITY } from "../quality.js";

const f = Object.freeze;
const list = (...items) => f(items.map((item) => f(item)));
const FRAME = f({ at: f([-46.54, -103.9]), along: f([-0.7954, -0.6061]), side: f([0.6061, -0.7954]) });
const round = (value) => Math.round(value * 100) / 100;
export const sixthPoint = (s, t) => f([0, 1].map((axis) => round(FRAME.at[axis] + FRAME.along[axis] * s + FRAME.side[axis] * t)));
const spots = (...pairs) => f(pairs.map(([s, t]) => sixthPoint(s, t)));

const FULL = QUALITY.id !== "low";
const SECTION = f({ north: 3.4, centre: -0.15, south: -3.5, shoulder: -6.8, wall: 11.6 });
const RUN = f({ from: 9.8, to: 66 });

const MIDDLE = -0.05;
const FAR_NODES = list([-304.6, -294.5], [-286.5, -292.8], [-225, -243.3], [-195.5, -220.4], [-190.5, -216.6], [-161.8, -195.9], [-131.5, -171.6]);
export const SIXTH_WIDTHS = list({ start: FAR_NODES[0], next: FAR_NODES[1], width: 7.8, line: f([...FAR_NODES, ...[64, 33.2, 11.5].map((s) => sixthPoint(s, MIDDLE)), f([-47.5, -108.4]), f([-32.7, -96.9])]) });
const SKIP = f({ from: 10, step: 6, count: 10, reach: 3.2, rows: f([-3.4, 3.7]) });
export const SIXTH_PAINT_SKIP = f(SKIP.rows.flatMap((t) => Array.from({ length: SKIP.count }, (_, index) => {
  const [x, z] = sixthPoint(SKIP.from + index * SKIP.step, t);
  return f([x - SKIP.reach, z - SKIP.reach, x + SKIP.reach, z + SKIP.reach]);
})));

export const SIXTH_ROAD = f({ ...FRAME, reach: f([8, 68]), across: f([-4, 4]), fade: 2, tone: f([1.16, 1.22, 1.28]) });
export const SIXTH_VERGE = f({ ...FRAME, reach: f([8, 68]), across: f([-6.8, -4]), fade: 2, tone: f([1, 1, 1]) });
const LINE = f({ thin: 0.12, edge: 0.15, stop: 0.4, gap: 0.3 });
const spot = (kind, from, to, width, pitch = 0, extra = {}) => f({ kind, from: sixthPoint(...from), to: sixthPoint(...to), width, pitch, tone: null, filled: null, park: null, ...extra });
export const SIXTH_LINES = f([
  spot("line", [RUN.from, SECTION.north], [RUN.to, SECTION.north], LINE.edge),
  spot("line", [10.5, SECTION.south], [RUN.to, SECTION.south], LINE.edge),
  ...[-1, 1].map((sign) => spot("line", [RUN.from, SECTION.centre + (sign * LINE.gap) / 2], [RUN.to, SECTION.centre + (sign * LINE.gap) / 2], LINE.thin, 0, { tone: "yellow" })),
  spot("line", [9.3, -0.4], [9.3, SECTION.south], LINE.stop),
  spot("box", [5.4, 6.6], [8.2, 6.6], 2.6, 0.12, { tone: "yellow" }),
  spot("line", [7.4, -4.5], [13.3, -4.8], LINE.thin, 0, { tone: "red" }),
  spot("line", [13.3, -4.8], [15.4, -5.4], LINE.thin, 0, { tone: "red" }),
]);
export const SIXTH_STOP = f({ text: "停", at: sixthPoint(12.4, -1.95), yaw: -2.222, size: f([1.35, 6]) });

const nose = ([s, park]) => spot("loose", [s, 5.7], [s, 10.5], 2, 4.7, { filled: f([0]), park });
export const SIXTH_CARS = f([
  ...[[13.6, "roadSuv"], [16.9, "minwuNavy"], [26.6, "minwuBlue"], [29.4, "eastWhite"], [32.2, "roadSuv"], [35, "darkSedan"], [37.8, "paleSedan"], [40.6, "eastWhite"], [43.6, "paleSedan"], [46.4, "paleSedan"]].map(nose),
  spot("loose", [24.6, -7], [20.4, -7], 1.9, 1, { filled: f([0, 2, 3]), park: "eighthRow" }),
  spot("loose", [34, -7.2], [30, -7.2], 1.9, 0.95, { filled: f([0, 1, 3]), park: "eighthRow" }),
]);

const EVERYWHERE = f([-200, 0, -250, 0]);
const GRAVEL = f({ texture: "brushed_concrete", tint: 0x98a0a6, tile: 3.2 });
const TAR = f({ texture: "brushed_concrete", tint: 0xd6d5d6, tile: 2.6 });
const DIRT = f({ texture: "ground_102", tint: 0x9c948a, tile: 2.2 });
const walk = (from, to, near, far, paving) => ({ path: spots([from, 0], [to, 0]), from: near, to: far, clip: EVERYWHERE, paving, kerb: false, lift: 0.045 });
export const SIXTH_WALKS = list(walk(9, 62, 3.6, 11.5, GRAVEL), walk(14, 62, SECTION.shoulder, -3.4, TAR), { ...walk(15.5, 62, -10.2, -5.5, DIRT), lift: 0.08 });

const boxAt = (s, t, kind, width) => ({ line: spots([s - width / 2, t], [s + width / 2, t]), kind, fullOnly: true });
export const SIXTH_WALLS = list(
  { line: spots([12.4, SECTION.wall], [48, SECTION.wall]), kind: "blockWall" },
  { line: spots([18.6, 7.6], [23.7, 7.6]), kind: "boxPad" },
  boxAt(19.5, 7.6, "sixBoxLarge", 1.3), boxAt(20.75, 7.6, "sixBoxTall", 0.75), boxAt(21.65, 7.6, "sixBox", 0.75), boxAt(22.5, 7.6, "sixBox", 0.75), boxAt(23.3, 7.6, "sixBoxSmall", 0.5),
);

const tree = (s, t, kit, scale, squash, dim) => f({ at: sixthPoint(s, t), kit, scale, squash, dim, free: true });
const yard = (...args) => f({ ...tree(...args), boxed: true });
export const SIXTH_TREES = f([
  yard(17.5, 16.5, "banyan", 1.9, 0.88, 0.42), yard(29.5, 17, "banyan", 1.95, 0.78, 0.42), yard(41, 15.8, "banyan", 1.45, 1, 0.42), yard(47.5, 10.2, "round", 1.55, 1, 0.42),
  tree(10.8, 12.8, "round", 0.95, 1, 0.5), ...[[14.5, 14.2, 1.15], [20.5, 15.2, 1.3], [26, 14.4, 1.2], [32.5, 15.2, 1.3], [38.5, 14.4, 1.2], [45, 14.6, 1.25]].map(([s, t, scale]) => yard(s, t, "round", scale, 0.85, 0.3)), tree(27.6, -8.6, "round", 1.85, 0.88, 0.55),
]);

const run = (cards, tint, side) => ([from, to, t, width, height, lift = 0]) => f({ line: spots([from, t], [to, t]), box: f({ width, height, lift }), scale: 1, lift: 0, tint, cards, out: f(FRAME.side.map((value) => value * side)) });
const vine = run("southVine", 0x35491f, -1);
const weed = run("coastWeed", 0x6f8a3c, -1);
const ROOF_GREEN = weed([20, 25, -19.6, 0.5, 0.45, 5.65]);
export const SIXTH_GREENS = f(FULL ? [
  f({ view: 40, hedges: f([...[[9.2, 14, 11.1, 1.6, 2.1], [15.6, 17.6, 11.2, 0.7, 1.2], [17.6, 24, 11.3, 0.5, 1.9], [27, 33, 11.3, 0.5, 1.5]].map(vine), ...[[24.6, 26, 7.9, 1.6, 0.6], [9.4, 13, 10.3, 1.2, 0.4]].map(weed), ROOF_GREEN]) }),
  f({ view: 40, hedges: f([...[[33, 36.5, 11.2, 0.6, 2.2], [40, 45, 11.2, 0.6, 1.8], [13, 46, 13, 2.6, 5]].map(vine), ...[[25.6, 28.6, -8.3, 1.3, 1.3]].map(vine)]) }),
] : []);
export const SIXTH_PALM = f({ from: sixthPoint(25.4, 8.3), to: sixthPoint(25.5, 8.3), count: 1, scale: 1, fullOnly: false, style: "betel" });

export const BAMBOO = f({
  s: f([19.5, 29]), t: f([-10.1, -9.2]), count: 150, high: f([2.4, 3.6]), lean: f([-0.35, 0.35]), radius: 0.016, leaves: 26, leafFrom: f([0.28, 1]), salt: 311,
  leaf: f({ length: f([0.2, 0.38]), drop: f([0.02, 0.18]), wide: 0.026 }), tones: f(["bambooGold", "bambooGreen", "bambooDry"]),
  skin: f({ palette: f({ culm: 0xc2b05a, bambooGold: 0xd9c04c, bambooGreen: 0xa3ac42, bambooDry: 0xb99a48 }), meters: 1, roughness: 0.85, shadow: true }),
});
const TO_ROAD = f({ north: 2.222, south: -0.92 });
export const SIXTH_KIT = f({ wire: f({ line: spots([19.5, -9], [29, -9]) }), striped: f({ at: sixthPoint(14.9, 10.2) }), lampPole: f({ at: sixthPoint(9.2, -6.6), yaw: TO_ROAD.south }) });
