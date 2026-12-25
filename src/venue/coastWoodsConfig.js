import { coastPoint, coastRoadPoint } from "./coastLine.js";

const f = Object.freeze;
const DIM = 0.62;
const tree = ([s, o, kit, scale, squash = 1]) => f({ at: coastPoint(s, o), kit, scale, squash, dim: DIM, free: true });

const TOWN_FRONT = [
  [1, -16.4, "canopy", 0.98], [10, -19.4, "round", 1.32], [20.5, -15.8, "round", 0.92, 1.2], [31, -18.8, "canopy", 1.38], [41.5, -16.2, "canopy", 0.92, 1.15], [51, -18.6, "round", 1.21],
  [62, -16, "canopy", 1.09, 1.2], [72.5, -18.4, "canopy", 1.26], [84, -16.4, "round", 0.98, 1.1], [92, -19, "canopy", 1.44], [108, -16.8, "round", 1.09], [124.5, -19.8, "canopy", 1.32, 1.1], [142, -16.2, "round", 1.21], [160, -17, "canopy", 1.03],
];
const TOWN_BACK = [
  [6, -26, "tall", 1.0], [19, -29, "tall", 0.81], [30, -27, "tall", 1.16], [44, -30, "tall", 0.88], [58, -27, "tall", 1.1], [70, -29, "tall", 0.76], [81, -27, "tall", 1.22], [95, -28, "tall", 0.9],
  [107, -26, "tall", 1.12], [120, -28, "tall", 0.95], [131, -26, "tall", 1.24], [145, -28, "tall", 0.85], [158, -26, "tall", 1.07], [174, -26, "tall", 0.92],
];
const PARK_KITS = f(["round", "canopy", "round", "banyan", "canopy"]);
const PARK_SIZES = f([0.72, 0.95, 0.6, 0.78, 1.12, 0.66, 0.85, 1.02, 0.58]);
const PARK_SETS = f([-35.6, -39.4, -37, -41.6, -36.2, -38.4]);
const PARK = f({ from: -368, to: -70, step: 7.6, tallEvery: 7 });
const parkTree = (_, index) => {
  const tall = index % PARK.tallEvery === 4;
  const s = PARK.from + PARK.step * index + (index % 3) * 1.3;
  return [s, PARK_SETS[index % PARK_SETS.length] - (tall ? 5 : 0), tall ? "tall" : PARK_KITS[index % PARK_KITS.length], tall ? 0.7 : PARK_SIZES[index % PARK_SIZES.length]];
};
const PARK_EDGE = Array.from({ length: Math.round((PARK.to - PARK.from) / PARK.step) }, parkTree);
const CORNER_BANYAN = [138, -15.4, "banyan", 1.7, 1];

export const COAST_WOOD_TREES = f([CORNER_BANYAN, ...TOWN_FRONT, ...TOWN_BACK, ...PARK_EDGE].map(tree));

const PALM_LINE = -7.3;
export const CORNER_FANS = f({ spots: f([121.8, 130.2].map((s) => f([...coastRoadPoint(s, PALM_LINE), 0.76]))) });
const box = (s, kind) => f({ line: f([coastPoint(s - 0.6, -11.2), coastPoint(s + 0.6, -11.2)]), kind, fullOnly: true });
export const CORNER_BOXES = f([box(118.4, "greyBox"), box(120, "greyBoxTall"), box(121.6, "greyBox")]);
export const CORNER_MIRRORS = f({
  spots: f([f({ at: f([123.6, -9.6]), high: 2.5, turn: 3.5 }), f({ at: f([125.2, -10]), high: 2.3, turn: 2.65 })]),
  radius: 0.4, rim: 0.06, thick: 0.08, arm: 0.14, post: 0.045, sides: 20, stop: 0.2, rimMaterial: "kitSign", faceMaterial: "kitMirror", postMaterial: "lampWhite",
});
