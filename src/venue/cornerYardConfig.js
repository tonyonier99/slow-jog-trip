import { spot } from "../city/minquanFrame.js";
import { QUALITY } from "../quality.js";

const f = Object.freeze;
const list = (...items) => f(items);
const span = (from, to) => f([from, to]);
const FULL = QUALITY.id !== "low";
const WALL = f({ from: 66.4, to: 88, o: -17.2 });
export const CORNER_YARD_WALL = f({ line: f([spot(WALL.from, WALL.o), spot(WALL.to, WALL.o)]), kind: "yardStone" });
export const CORNER_YARD_GONE = f([[-72.7, -159.1], [-57.0, -141.8], [-52.0, -141.7], [-42.2, -154.3], [-32.7, -147.0], [-30.4, -143.9], [-35.5, -158.0], [-26.3, -149.6]].map((at) => f(at)));

const STONES = f({ texture: "large_grey_tiles", tint: 0xf2f6fa, tile: 1.5 });
export const CORNER_YARD_WALK = f({ path: f([spot(64.2, 0), spot(88, 0)]), from: -12.05, to: -16.95, clip: f([-999, 999, -999, 999]), paving: STONES, kerb: false, lift: 0.075, fullOnly: true });
export const CORNER_YARD_RED = f({ kind: "line", from: spot(66, -11.3), to: spot(84, -11.3), width: 0.12, pitch: 0, tone: "red", filled: null, park: null });

const tree = ([a, o, kit, scale, squash = 1, dim = 0.55, leaf = null]) => f({ at: spot(a, o), kit, scale, squash, dim, free: true, ...(leaf ? { leaf } : {}) });
const LIME = 0xffff9c;
const PINE = f([f({ share: 1, squash: 0.78, dim: 0.5, off: 0 }), f({ share: 0.93, squash: 0.74, dim: 0.42, off: 0.12 }), f({ share: 0.85, squash: 0.7, dim: 0.42, off: -0.1 })]);
const PINES = [[109, -15.6, 1.05], [135, -14.8, 0.86], [156, -14.8, 0.8]].flatMap(([a, o, scale]) => PINE.map(({ share, squash, dim, off }) => [a + off, o + off, "araucaria", scale * share, squash, dim]));
export const CORNER_YARD_TREES = f([[65.6, -19.2, "round", 1.95, 0.68, 0.5], [71.4, -22.4, "canopy", 1.62, 0.95, 1.5, LIME], ...(FULL ? PINES : [])].map(tree));

const LEAF = f({ yellow: f([0x9a8f2c, 0x7f8a30, 0x5d7a2c]), green: f([0x3c5626, 0x4a682c]) });
const CLUMP = f({ shift: 0.4, scale: f([0.8, 1.2]) });
const clumps = ([from, to, o, every, scale, tints, dim]) => f({ from: spot(from, o), to: spot(to, o), every, scale, tints, dim, fullOnly: true, scatter: CLUMP });
export const CORNER_YARD_SHRUBS = f([[72, 79, -18.7, 1.7, 2.7, LEAF.yellow, 1], [82, 87, -18.7, 1.9, 2.4, LEAF.yellow, 0.95], [68, 76, -20.4, 2.1, 3, LEAF.green, 0.65], [78.4, 79.4, -16.4, 1, 1.9, LEAF.green, 0.6], [90, 99, -19.4, 2.2, 3.2, LEAF.green, 0.7]].map(clumps));

const run = (cards, tint, from, to, [width, height, lift]) => f({ line: f([spot(...from), spot(...to)]), box: f({ width, height, lift }), scale: 1, lift: 0, tint, cards, out: f([spot(0, 1)[0] - spot(0, 0)[0], spot(0, 1)[1] - spot(0, 0)[1]]) });
export const CORNER_YARD_GREENS = f(FULL ? [f({ view: 90, hedges: f([
  run("wallVine", 0x4f6b2c, [67.4, WALL.o + 0.5], [87.5, WALL.o + 0.5], [0.3, 1.75, 0.05]),
  run("coastShrub", 0x4f6b2c, [67.4, WALL.o + 0.4], [87.8, WALL.o + 0.4], [0.4, 1.4, 0.02]),
  run("coastShrub", 0x35491f, [65, WALL.o + 0.2], [67.4, WALL.o + 0.2], [1.3, 3.9, 0]),
  run("southVine", 0x35491f, [65, WALL.o + 0.95], [67.6, WALL.o + 0.95], [0.4, 4.2, 0.1]),
]) })] : []);

export const CORNER_YARD_AT = f({ at: spot(0, 0), toward: spot(100, 0) });
export const CORNER_YARD_COLORS = f({ yardHouse: 0xc9c6bc, yardHouseShade: 0xa8a69e, yardRoof: 0xbfc4c6, yardEave: 0x8d8c86, yardSash: 0xe2e2dc, yardGlass: 0x4c565a });
const house = (x, z, floors, extra) => f({ x, z, floors, ...extra });
export const CORNER_YARD_HOMES = list(
  house(span(68, 82), span(-38, -27.5), 2, { balcony: true, rise: 0 }),
  house(span(84.5, 99), span(-34, -23), 1, { balcony: false, rise: 1.3 }),
  house(span(100.5, 105), span(-36, -29), 2, { balcony: false, rise: 0 }),
);
export const CORNER_YARD_SIZE = f({ floor: 3.15, parapet: 0.6, eave: 0.7, slab: 0.16, window: f({ every: 3.4, wide: 1.9, y: span(0.95, 2.3) }), balcony: f({ out: 1.2, high: 1, thick: 0.12 }) });
const ringOf = ([x0, x1], [z0, z1]) => list(list(x0, z0), list(x1, z0), list(x1, z1), list(x0, z1));
export const CORNER_YARD_SOLIDS = f(CORNER_YARD_HOMES.map(({ x, z }) => ringOf(x, z)));
