// 見 docs/技術規範.md 第 9 節第 204 條（逢甲東側照街景重做；座標由照片地面攤平後量出）。不可匯入三維零件，cities.js 載入時就要用。
const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const rect = (west, north, east, south) => Object.freeze([west, north, east, south]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const tones = (...items) => Object.freeze(items.map(([color, share]) => Object.freeze({ color, share })));
const floor = (spec) => Object.freeze({ grain: 0.9, stain: 0.2, ...spec, size: Object.freeze(spec.size), joint: Object.freeze(spec.joint) });

const PLAZA_GAIN = 1.8;
const PLAZA_GRID = Object.freeze({ every: 5.25, width: 0.45, color: 0xb9b6b7, axes: Object.freeze([1, 1]) });
const CROSSING_BARS = Object.freeze({ every: 0.9, width: 0.45, color: 0xf6f8f4, axes: Object.freeze([1, 0]) });
const plain = (color, size, extra = {}) => floor({ layout: "grid", size: [size, size], tones: tones([color, 1]), joint: { color, width: 0.002 }, ...extra });

export const EAST_FLOOR_KINDS = Object.freeze({
  eastPlank: floor({ layout: "run", size: [0.72, 0.16], axis: "x", tones: tones([0xd9d4d0, 0.46], [0xcfcac6, 0.3], [0xe2dedb, 0.14], [0x827d7a, 0.12]), joint: { color: 0xaaa5a1, width: 0.018 } }),
  eastPlaza: floor({ gain: PLAZA_GAIN, layout: "grid", size: [0.2, 0.2], tones: tones([0xe6e4e1, 0.5], [0xd9d7d5, 0.35], [0xf0eeea, 0.15]), joint: { color: 0xb1adaa, width: 0.02 }, band: PLAZA_GRID }),
  eastCross: plain(0x63c9b4, 0.2, { gain: PLAZA_GAIN, band: CROSSING_BARS }),
  eastPaint: plain(0xe3c169, 0.5, { gain: PLAZA_GAIN }),
  eastLidRim: plain(0xcdb791, 0.3),
  eastLid: plain(0x55504a, 0.12, { joint: { color: 0x2f2c29, width: 0.012 } }),
  eastTurf: plain(0x526c28, 0.5, { grain: 2.2, stain: 0.5 }),
  eastBlue: plain(0x2f7fd8, 3, { grain: 0.5 }),
  eastRed: plain(0xc4525a, 3, { grain: 0.5 }),
});

const CROSSING = rect(102.5, 279.3, 119.5, 283.9);
const LIDS = [[104.8, 262.9], [105.3, 260.4], [106.4, 259.5]];
const around = ([x, z], half) => rect(x - half, z - half, x + half, z + half);
const both = (kind, area) => [{ kind, rect: area }, { kind, rect: area, only: "road" }];

export const EAST_FLOORS = list(
  ...both("eastPlank", rect(91.6, 62, 107.5, 238)),
  ...both("eastPlank", rect(88, -110, 102, 62)),
  { kind: "eastPlank", rect: rect(107.5, 60, 150, 107) },
  { kind: "eastTurf", rect: rect(84, -78, 94.2, -50) },
  { kind: "eastTurf", rect: rect(97.4, -47.4, 102.4, -36) },
  { kind: "eastBlue", rect: rect(62, -47.4, 97.6, 47.5) },
  { kind: "eastRed", rect: rect(90, -10, 97.6, 7) },
  ...both("eastPlaza", rect(102, 238, 128, 284)),
  ...both("eastCross", CROSSING),
  ...both("eastPaint", rect(108.96, 246, 109.08, 262)),
  ...both("eastPaint", rect(109.26, 246, 109.38, 262)),
  ...LIDS.flatMap((spot) => [...both("eastLidRim", around(spot, 0.5)), ...both("eastLid", around(spot, 0.32))]),
);

export const EAST_PAINT_SKIP = Object.freeze([rect(86, -112, 102, 110), rect(86, 110, 130, 284)]);
export const EAST_SIDEWALK_SKIP = list({ name: "逢大路", ring: line([92, 236], [130, 236], [130, 284], [92, 284]) });
export const EAST_LAWNS = list({ kind: "lawn", name: "東門花台草地", ring: line([91, 254.3], [101.1, 254.3], [101, 265.7], [91, 265.7]), bare: true }, { kind: "lawn", name: "東側步道北草地", ring: line([87, -78], [93.4, -78], [93.9, -70], [94.6, -60], [95, -51], [87, -51]), bare: true });

export const EAST_KIOSK = Object.freeze({
  at: at(98.8, 268.3),
  sides: 8,
  body: 2.0,
  plinth: Object.freeze({ radius: 2.3, height: 0.22 }),
  base: 0.8,
  glass: 0.98,
  band: 0.52,
  sill: 0.07,
  mullion: Object.freeze({ corner: 0.13, middle: 0.06 }),
  roof: Object.freeze({ radius: 2.6, fascia: 0.2, rise: 1.0 }),
  hip: 0.1,
  finial: Object.freeze({ radius: 0.13, height: 0.36 }),
});

export const EAST_RING = Object.freeze({
  island: Object.freeze({ look: "eastKerb", line: line([91, 254.2], [101.3, 254.2], [101.1, 266], [91, 266]), width: 0.3, height: 0.36 }),
  greyWall: Object.freeze({ look: "eastKerb", at: at(100.7, 279.1), size: Object.freeze([0.3, 1.25, 5.2]) }),
  pillar: Object.freeze({ look: "eastPlaster", at: at(117.6, 93.2), size: Object.freeze([0.5, 1.15, 0.5]) }),
  endWall: Object.freeze({ look: "eastPlaster", at: at(94, -76.9), size: Object.freeze([0.3, 1.75, 0.9]) }),
  panels: Object.freeze({ look: "eastPanel", line: line([86.4, -86.5], [86.4, -52]), low: 0.2, height: 1.75, thick: 0.05, every: 2.3, post: 0.09, rail: 0.07 }),
  canopy: Object.freeze({ look: "eastPanel", steel: "eastPanel", x: rect(70, 0, 83.6, 0), z: Object.freeze([-88, -64]), low: 3.9, rise: 2.0, thick: 0.12, steps: 7, slope: 1.7, strips: 9, post: 0.09, posts: Object.freeze([-86, -78.5, -71.5, -65]) }),
  planter: Object.freeze({ look: "eastPlaster", groove: "eastGroove", line: line([96.7, 228.8], [99.4, 236.2]), width: 0.8, height: 0.62, every: 0.32, slot: Object.freeze([0.11, 0.4]) }),
});

const LEAF = 0x44561c;
const hedge = (width, height, cards, ...points) => Object.freeze({ line: line(...points), box: Object.freeze({ width, height, overlap: width * 0.25 }), tint: LEAF, cards, scale: 1, lift: 0 });
const raised = (lift, run) => Object.freeze({ ...run, box: Object.freeze({ ...run.box, lift }) });
export const EAST_HEDGES = Object.freeze({
  walk: list(hedge(1.15, 0.6, "eastWalk", [97.75, -47], [100.05, 63.5])),
  bedNorth: list(hedge(2.5, 0.5, "eastBush", [102, 119], [102, 141])),
  bedSouth: list(hedge(2.4, 0.5, "eastBush", [102.3, 165], [101.7, 174], [101.6, 183], [102.2, 197])),
  red: list(Object.freeze({ ...hedge(1.0, 0.6, "eastRust", [94.3, -76.4], [94.7, -71], [95.4, -65], [95.8, -57]), tint: 0x563422 })),
  north: list(hedge(1.2, 0.65, "eastWalk", [98.6, -95], [98.7, -61])),
  island: list(hedge(1.8, 0.62, "eastBush", [100, 255.6], [99.9, 264.7]), hedge(1.4, 0.55, "eastBush", [99, 264.8], [92, 264.8]), hedge(1.3, 0.75, "eastBush", [100.6, 251.4], [93, 250.4])),
  grove: list(hedge(2.4, 0.42, "eastBush", [93.4, 212.5], [95.6, 221], [94.6, 229]), raised(0.62, hedge(0.6, 0.2, "eastBloom", [96.8, 229.1], [99.3, 235.9]))),
});

// 第三個數是種類、接著大小、水平比例、葉色亮度；leaf 是再乘一個葉色。
const tree = (x, z, kit, scale, squash, dim, extra) => Object.freeze({ at: at(x, z), kit, scale, squash, dim, free: true, boxed: true, ...extra });
// 見第 229 條「剛移植的樹」：GUYED 有四根木樁與拉索。
const GUYED = Object.freeze({ stake: "guyed", leaf: 0xe6dca0 });
const RUSSET = Object.freeze({ stake: "guyed", leaf: 0xf0b078 });
const PALE = Object.freeze({ stake: "guyed", leaf: 0xf2d49a });
const SEA_OAK = Object.freeze({ leaf: 0xccd8c4 });
const alongFence = (z) => 98.2 + 0.021 * z;
const fenceTree = (z, scale, squash, dim, extra) => tree(alongFence(z), z, "staked", scale, squash, dim, extra);

export const EAST_WALK_TREES = Object.freeze([
  fenceTree(-29.5, 1.05, 0.9, 0.85, PALE),
  fenceTree(-23, 1.12, 0.85, 0.85, GUYED),
  fenceTree(-16.4, 0.96, 0.95, 0.85, RUSSET),
  fenceTree(-9.9, 1.0, 0.9, 0.85, PALE),
  fenceTree(-3.5, 1.16, 0.85, 0.85, GUYED),
  fenceTree(1.6, 0.9, 0.8, 0.85, RUSSET),
  fenceTree(7.4, 0.94, 1.0, 0.85, RUSSET),
  fenceTree(35, 1.06, 0.95, 0.85, PALE),
  fenceTree(41.1, 1.15, 0.85, 0.85, GUYED),
  fenceTree(47.1, 1.12, 0.9, 0.85, RUSSET),
]);

export const EAST_MORE_TREES = Object.freeze([
  fenceTree(14, 1.05, 0.9, 0.85, GUYED),
  fenceTree(21, 1.0, 0.95, 0.85, PALE),
  fenceTree(28, 1.1, 0.85, 0.85, GUYED),
  fenceTree(54.2, 1.1, 1.0, 0.85, GUYED),
  tree(97.4, -44.6, "banyan", 1.15, 1, 0.3),
  tree(94.6, -51.8, "banyan", 1.2, 1, 0.3),
  tree(100.6, -41.4, "staked", 1.05, 0.95, 0.85, GUYED),
  tree(101, -53.5, "round", 1.7, 1, 0.3),
  tree(95.6, -42, "canopy", 1.35, 1.2, 0.3),
  tree(98.2, -49.3, "canopy", 1.5, 1.2, 0.3),
  tree(121.6, 75, "canopy", 2.7, 1.35, 0.6),
  tree(117.5, 98.5, "staked", 0.9, 0.95, 0.85, PALE),
  tree(88.8, -58.5, "round", 1.6, 1, 0.34),
  tree(91.2, -64, "round", 0.95, 1, 0.38),
  tree(88.6, -67.6, "round", 0.82, 1, 0.62),
  tree(90.4, -75, "round", 0.42, 1, 0.65),
  ...[[101.4, 121], [101.3, 127], [101.2, 132.8], [101.2, 138]].map(([x, z], index) => tree(x, z, "staked", 1.04 + (index % 2) * 0.12, 0.95, 0.85, index % 2 ? RUSSET : PALE)),
  ...[[101.6, 168.6], [100.9, 175.9], [101.1, 182.7], [101.6, 190]].map(([x, z], index) => tree(x, z, "staked", 1.16 + (index % 2) * 0.12, 0.85, 0.85, index % 2 ? PALE : GUYED)),
  tree(91.2, 142.6, "banyan", 1.35, 1.05, 0.42),
  tree(93, 210.5, "banyan", 1.15, 1, 0.27),
  tree(94.6, 216, "banyan", 1.35, 1, 0.27),
  tree(96.6, 222.6, "canopy", 1.25, 0.8, 0.27),
  tree(97.6, 232.6, "canopy", 1.5, 0.95, 0.27),
  tree(93.4, 226.5, "round", 1.75, 1, 0.27),
  tree(87.6, 220.5, "round", 1.9, 1, 0.27),
  tree(86, 231.5, "banyan", 1.35, 1, 0.27),
  tree(91.6, 235.6, "round", 1.7, 1, 0.27),
  tree(96.4, 261.3, "canopy", 1, 1, 0.6),
  tree(97.6, 256.6, "canopy", 0.85, 1.2, 0.6),
  tree(90, 264, "banyan", 0.85, 1, 0.45),
  tree(97, 244.6, "canopy", 1.45, 0.8, 0.5, SEA_OAK),
  tree(93, 242.6, "canopy", 1.25, 0.85, 0.5, SEA_OAK),
  tree(91.4, 239.8, "round", 1.65, 0.9, 0.4, SEA_OAK),
  tree(89.5, 247.5, "canopy", 1.2, 0.9, 0.5),
  tree(118.2, 246.5, "canopy", 1.7, 1, 0.55),
  tree(118, 285.4, "canopy", 1.25, 1.15, 0.6),
  tree(99.6, 283.4, "canopy", 0.95, 1.15, 0.55),
  tree(99.2, 278.6, "canopy", 0.95, 1.1, 0.55),
]);

const skip = (x, z) => Object.freeze({ at: at(x, z), radius: 1 });
export const EAST_TREE_SKIP = Object.freeze([skip(120.6, 76), skip(112.9, 77.6), skip(123, 93.4), skip(91.6, 33), skip(91.6, 39.9), skip(87.4, -38.3), skip(89.7, -42.7), skip(97.4, 158.4), skip(97.4, 167), skip(97.4, 182.6), skip(97.4, 191)]);
export const EAST_TREE_DIMS = list({ rect: rect(72, -66, 90, -46), dim: 0.55 });
// A42、A43、A47 都拍不到的兩間圖資白色小屋。
export const EAST_ABSENT = Object.freeze([at(86.3, -61.4), at(86, 155)]);

// 樹冠：既有樹模型湊不出的密實樹形，用葉叢卡片包一顆圓頂（樹幹沿用同位置的樹）。
const crown = (x, z, low, high, radius, look) => Object.freeze({ at: at(x, z), y: at(low, high), radius, look: Object.freeze(look) });
const INNER = Object.freeze({ sides: 20, tiers: 6, shrink: 0.7, color: 0x060d03 });
const NEEDLES = { core: INNER, depth: at(0.72, 1.05), density: 190, size: at(0.45, 0.95), flat: 0.5, lump: 0.12, bump: 0.05, lowBias: 1, turn: 1.4, tint: 0x5d7355, shades: at(0.45, 1), jitter: 0.5 };
const DOME = { core: INNER, depth: at(0.74, 1.04), density: 95, size: at(0.6, 1.1), flat: 0.7, lump: 0.08, bump: 0.05, tint: 0x6c8844, shades: at(0.4, 1.05), jitter: 0.5 };
const SHADE = { core: INNER, depth: at(0.74, 1.04), underEvery: 3, underShade: 0.5, density: 80, size: at(0.6, 1.2), flat: 0.7, lump: 0.1, tint: 0x3c4e2a, shades: at(0.3, 0.8) };
export const EAST_CROWNS = Object.freeze({
  plaza: list(crown(97, 244.6, 1.9, 13, 4.3, NEEDLES), crown(93, 242.6, 2.2, 10.8, 4, NEEDLES), crown(96.4, 261.3, 2.1, 8.6, 4.5, DOME), crown(118.2, 246.5, 1.9, 13, 4.6, DOME)),
  shade: list(crown(97.4, -43.6, 3.1, 9, 5.2, SHADE), crown(96.4, -53.5, 3.3, 9, 5.2, SHADE)),
});
