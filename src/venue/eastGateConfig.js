// 見 docs/技術規範.md 第 9 節第 179 條。
const at = (x, z) => Object.freeze([x, z]);
const rect = (x0, z0, x1, z1) => Object.freeze([x0, z0, x1, z1]);
const look = (tint, roughness, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather: null, ...extra });
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const EAST_LOOK = Object.freeze({
  eastTile: look(0xf8f4ea, 0.9, { texture: "granite_tile_04", meters: 1.2, gain: 6.5, flat: true }),
  eastBand: look(0xf8f4ea, 0.9, { texture: "granite_tile_04", meters: 1.2, gain: 5.4, flat: true }),
  eastLawn: look(0x8aa35c, 0.95, { texture: "grass_006", meters: 2.4, gain: 1.0, flat: true }),
  eastKerb: look(0xbdbcb6, 0.9, { texture: "concrete_wall_008", meters: 2.0, gain: 1.1 }),
  eastGreen: look(0x3d9a74, 0.8),
  eastWhite: look(0xeeeee8, 0.8),
  eastYellow: look(0xe2b62c, 0.8),
  eastKioskBase: look(0xa89580, 0.85, { texture: "granite_tile_04", meters: 2.2, gain: 1.3 }),
  eastKioskWall: look(0xc9b497, 0.85, { texture: "granite_tile_04", meters: 2.2, gain: 1.45 }),
  eastKioskRoof: look(0x7a6a70, 0.8, { texture: "clay_roof_tiles_02", meters: 2.4, gain: 1.15 }),
  eastSlat: look(0x5a3b2c, 0.85, { texture: "dark_wooden_planks", meters: 1.6, gain: 1.25 }),
});

export const EAST_SHADELESS = Object.freeze(["eastTile", "eastBand", "eastLawn", "eastGreen", "eastWhite", "eastYellow"]);

export const EAST_GATE = Object.freeze({
  plaza: Object.freeze({
    look: "eastTile",
    lift: 0.062,
    rects: Object.freeze([rect(93, 261, 127.5, 279), rect(106, 238, 127.5, 261)]),
  }),
  bands: Object.freeze({ look: "eastBand", origin: at(112, 266), step: 7, width: 0.6, lifts: Object.freeze([0.066, 0.069]) }),
  lawn: Object.freeze({ look: "eastLawn", lift: 0.13, rect: rect(93, 244, 106, 261), kerb: Object.freeze({ look: "eastKerb", width: 0.22, height: 0.18 }) }),
  centreLine: Object.freeze({ look: "eastYellow", from: at(113.6, 240), to: at(111.9, 258), width: 0.13, thick: 0.006, y: 0.072 }),
  crossing: Object.freeze({ x: Object.freeze([106, 127.5]), z: Object.freeze([279, 282.4]), bar: 0.45, gap: 0.45, rim: 0.25, lift: 0.05, thick: 0.012 }),
  southLeaves: Object.freeze({
    hinges: Object.freeze([at(-133.2, 316.23), at(-130.1, 316.17)]),
    width: 1.55,
    height: 1.8,
    kick: 0.3,
    frame: 0.05,
    swing: Object.freeze([-1.4, 0]),
    stop: 0.12,
  }),
  slats: Object.freeze({
    look: "eastSlat",
    line: Object.freeze([at(94.6, -93.5), at(94.9, -110)]),
    height: 1.8,
    board: 0.14,
    gap: 0.025,
    depth: 0.03,
    post: 0.09,
    every: 1.8,
    stop: 0.1,
  }),
});

const BOX_LEAF = 0x3f6126;
const RED_LEAF = 0x4a1e1a;
const BOX_SHELL = 0.04;
const hedgeBox = Object.freeze({ width: 0.85, height: 0.55 });
const lawnBox = Object.freeze({ width: 1.0, height: 0.75 });
const redBox = Object.freeze({ width: 0.8, height: 0.6, tint: RED_LEAF });
const run = (points, box) => Object.freeze({ line: Object.freeze(points), box: Object.freeze({ width: box.width, height: box.height }), tint: box.tint ?? BOX_LEAF, scale: 1, lift: 0 });
const pairsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

const solidOf = (box) => ([[x0, z0], [x1, z1]]) => {
  const half = box.width / 2 + BOX_SHELL;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const [nx, nz] = [(-(z1 - z0) / length) * half, ((x1 - x0) / length) * half];
  return Object.freeze([at(x0 - nx, z0 - nz), at(x1 - nx, z1 - nz), at(x1 + nx, z1 + nz), at(x0 + nx, z0 + nz)]);
};

const hedgeSite = (lines, box, extra) => Object.freeze({ view: 120, hedges: list(...lines.map((line) => run(line, box))), solids: Object.freeze(lines.flatMap(pairsOf).map(solidOf(box))), ...extra });

const WALK_HEDGE = Object.freeze([at(98.05, -47), at(100.35, 63.5)]);
const LAWN_HEDGE = Object.freeze([at(96, 260.5), at(105.6, 260.5), at(105.6, 245)]);
const SLAT_VIEW = 70;
const RED_HEDGE = Object.freeze([at(95.1, -76), at(95.1, -93.2)]);

export const EAST_PAINT_SKIP = Object.freeze([rect(92, 236, 130, 279)]);
export const EAST_SIDEWALK_SKIP = Object.freeze([Object.freeze({ name: "逢大路", ring: Object.freeze([at(92, 236), at(130, 236), at(130, 279), at(92, 279)]) })]);

export const EAST_TRACK_FENCE = Object.freeze({ at: Object.freeze([98.26, -8]), length: 112, height: 1.05, color: 0x4b504d });
export const EAST_FENCE_LOOK = Object.freeze({ wire: 0x585d5a, windscreen: 0, cloth: 0, curb: 0.1 });

export const EAST_PERIMETER_SKIP = Object.freeze([rect(97, -62, 115, 62)]);

export const EAST_WALK_TREES = Object.freeze([-40, -31, -22, -13, -4, 5, 14, 23, 32, 41].map((z) => Object.freeze([98.2 + 0.021 * z, z, 0.55])));
export const EAST_WALK_SQUASH = 0.6;

export const EAST_SITES = Object.freeze([
  hedgeSite([WALK_HEDGE], hedgeBox, {}),
  hedgeSite([RED_HEDGE], redBox, { view: SLAT_VIEW, eastGates: list({ at: at(94.75, -101.75), part: "slats" }) }),
  hedgeSite([LAWN_HEDGE], lawnBox, { eastGates: list({ at: at(104, 262), part: "plaza" }) }),
  Object.freeze({ view: 115, eastGates: list({ at: at(-131.65, 316.2), part: "south" }) }),
]);
