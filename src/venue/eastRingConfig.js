const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const rect = (west, north, east, south) => Object.freeze([west, north, east, south]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const row = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const tones = (...items) => Object.freeze(items.map(([color, share]) => Object.freeze({ color, share })));
const floor = (spec) => Object.freeze({ grain: 0.9, stain: 0.2, ...spec, size: Object.freeze(spec.size), joint: Object.freeze(spec.joint) });

const PLAZA_GAIN = 1.8;
const PLAZA_GRID = Object.freeze({ every: 5.03, from: Object.freeze([4.87, 2.86]), width: 0.46, color: 0xacabb2, cross: 0x9a908f, mid: 0x9c9896, axes: Object.freeze([1, 1]) });
const CROSSING_BARS = Object.freeze({ every: 0.9, width: 0.45, color: 0xf6f8f4, axes: Object.freeze([1, 0]) });
const plain = (color, size, extra = {}) => floor({ layout: "grid", size: [size, size], tones: tones([color, 1]), joint: { color, width: 0.002 }, ...extra });

export const EAST_FLOOR_KINDS = Object.freeze({
  eastPlank: floor({ layout: "run", size: [0.72, 0.16], axis: "x", tones: tones([0xd9d4d0, 0.46], [0xcfcac6, 0.33], [0xe2dedb, 0.13], [0x8f8a86, 0.08]), joint: { color: 0xaaa5a1, width: 0.018 } }),
  eastSlab: floor({ layout: "run", size: [0.66, 0.34], axis: "x", tones: tones([0xb9afa9, 0.36], [0xaa9e98, 0.27], [0xc6bfb9, 0.17], [0x94877f, 0.12], [0x857069, 0.08]), joint: { color: 0x7d746f, width: 0.016 } }),
  eastPlaza: floor({ gain: PLAZA_GAIN, layout: "grid", size: [0.1, 0.1], tones: tones([0xe2e2df, 0.5], [0xd6d6d5, 0.3], [0xebeae4, 0.2]), joint: { color: 0x9b9a99, width: 0.0045 }, band: PLAZA_GRID }),
  eastCross: plain(0x63c9b4, 0.2, { gain: PLAZA_GAIN, band: CROSSING_BARS }),
  eastPaint: plain(0xe6d29a, 0.5, { gain: PLAZA_GAIN }),
  eastLidRim: plain(0xcdb791, 0.3),
  eastLid: plain(0x55504a, 0.12, { joint: { color: 0x2f2c29, width: 0.012 } }),
  eastTurf: plain(0x526c28, 0.5, { grain: 2.2, stain: 0.5 }),
  eastBlue: plain(0x2f7fd8, 3, { grain: 0.5 }),
  eastRed: plain(0xc4525a, 3, { grain: 0.5 }),
});

const CROSSING = rect(102.5, 279.3, 119.5, 283.9);
const GRATES = [[105.05, 262.75], [103.6, 260.3]];
const LID_PADS = [[[105.55, 260.35], 0.58], [[106.7, 259.5], 0.4]];
const around = ([x, z], half, tall = half) => rect(x - half, z - tall, x + half, z + tall);
const both = (kind, area) => [{ kind, rect: area }, { kind, rect: area, only: "road" }];

const GROVE_TURF = [rect(84, 208, 99.6, 217.5), rect(84, 217.5, 98.2, 222), rect(84, 222, 97, 226.5), rect(84, 226.5, 95.8, 230.5), rect(84, 230.5, 94.4, 235.8)];
export const EAST_FLOORS = list(
  ...both("eastPlank", rect(91.6, 62, 107.5, 238)),
  ...both("eastPlank", rect(88, -110, 102, 62)),
  ...both("eastSlab", rect(91.6, 204, 107.5, 238)),
  ...GROVE_TURF.flatMap((area) => both("eastTurf", area)),
  { kind: "eastPlank", rect: rect(107.5, 60, 150, 107) },
  { kind: "eastTurf", rect: rect(84, -78, 94.2, -50) },
  { kind: "eastTurf", rect: rect(97.4, -47.4, 102.4, -30) },
  { kind: "eastTurf", rect: rect(90, -58, 99.2, -47.4) },
  { kind: "eastBlue", rect: rect(62, -47.4, 97.6, 47.5) },
  { kind: "eastRed", rect: rect(90, -10, 97.6, 7) },
  ...both("eastPlaza", rect(102, 238, 128, 284)),
  ...both("eastCross", CROSSING),
  ...both("eastPaint", rect(108.96, 246, 109.08, 262)),
  ...both("eastPaint", rect(109.26, 246, 109.38, 262)),
  ...GRATES.flatMap((spot) => [...both("eastLidRim", around(spot, 0.4, 0.62)), ...both("eastLid", around(spot, 0.26, 0.47))]),
  ...LID_PADS.flatMap(([spot, half]) => both("eastLidRim", around(spot, half))),
);

export const EAST_PAINT_SKIP = Object.freeze([rect(86, -112, 102, 110), rect(86, 110, 130, 284)]);
export const EAST_SIDEWALK_SKIP = list({ name: "逢大路", ring: line([92, 236], [130, 236], [130, 284], [92, 284]) });
export const EAST_LAWNS = list({ kind: "lawn", name: "廣場東側圍牆內草地", ring: line([122, 239], [150, 239], [150, 299], [128.8, 299], [128.6, 261], [125, 253.8]), bare: true }, { kind: "lawn", name: "東門花台草地", ring: line([91, 254.3], [101.1, 254.3], [101, 265.7], [91, 265.7]), bare: true }, { kind: "lawn", name: "東側步道北草地", ring: line([87, -78], [93.4, -78], [93.9, -70], [94.6, -60], [95, -51], [87, -51]), bare: true });

export const EAST_KIOSK = Object.freeze({
  at: at(98.8, 268.3),
  sides: 8,
  front: 2,
  body: 1.85,
  inset: 0.07,
  plinth: Object.freeze({ radius: 2.02, height: 0.24, tread: 0.28 }),
  base: 0.72,
  glass: 0.95,
  band: 0.46,
  sill: 0.055,
  desk: Object.freeze({ height: 0.3, proud: 0.01 }),
  trim: Object.freeze({ radius: 0.055, over: 0.02 }),
  mullion: Object.freeze({ corner: 0.13, middle: 0.05, shares: row(-0.34, 0.34) }),
  roof: Object.freeze({ radius: 2.65, fascia: 0.24, rise: 0.92, soffit: 0.86, roll: Object.freeze({ every: 0.17, radius: 0.062, lift: 0.02, over: 0.06, stop: 0.16 }) }),
  hip: 0.13,
  finial: Object.freeze({ radius: 0.14, neck: 0.09, height: 0.34 }),
  plaques: Object.freeze({ at: row(-0.22, 0.22), size: row(0.2, 0.2, 0.03), down: 0.36 }),
  chest: Object.freeze({ at: 0.62, up: 0.35, size: row(0.24, 0.34, 0.1) }),
  horn: Object.freeze({ at: row(0.95, 2.4), size: row(0.3, 0.2, 0.24) }),
});

export const EAST_BANNER = Object.freeze({
  from: at(88.75, 299.7),
  to: at(88.64, 294.4),
  y: row(16.7, 31.9),
  gain: 0.62,
  roughness: 1,
  sky: 0.25,
  art: Object.freeze({
    pixels: row(512, 1468),
    anisotropy: 8,
    family: '"Xingkai TC", "STXingkai", "Kaiti TC", "BiauKai", "DFKai-SB", "Noto Serif CJK TC", serif',
    ink: 0xf6f8fb,
    stops: row([0, 0x23509f], [0.55, 0x2f63b2], [0.84, 0x3f72ba], [0.93, 0x8fb0d2], [0.95, 0xa9bf9c], [1, 0xb77a62]),
    clouds: row([0.2, 0.86, 0.45, 0.35, 0xffffff], [0.85, 0.9, 0.45, 0.35, 0xffffff], [0.3, 0.97, 0.4, 0.5, 0x6f8f5c]),
    lines: row(
      { text: "日常", x: 0.7, top: 0.06, size: 0.4, step: 0.44, font: "700" },
      { text: "一起把每天走成風景", x: 0.33, top: 0.07, size: 0.105, step: 0.15, font: "700" },
      { text: "慢慢跑也會到的地方", x: 0.15, top: 0.07, size: 0.105, step: 0.15, font: "700" },
    ),
    seal: Object.freeze({ x: 0.79, y: 0.39, size: 0.08, color: 0xd0503c }),
  }),
});

export const EAST_CORNER = Object.freeze({
  wall: Object.freeze({ look: "eastOldWall", line: line([117, 245.5], [119.4, 248.6], [124.6, 254], [128.2, 261], [128.4, 298]), height: 1.85, thick: 0.22, cap: 0.1 }),
  pillar: Object.freeze({ look: "eastKerb", at: at(116.7, 245.3), size: row(0.62, 2.55, 0.62) }),
  poles: list({ at: at(103.6, 284.6), radius: 0.09, height: 6.8, bands: Object.freeze({ from: 0.55, each: 0.22, count: 5 }) }),
  lids: list({ at: at(105.55, 260.35), radius: 0.44 }, { at: at(106.7, 259.5), radius: 0.3 }),
  lidLift: 0.055,
});

export const EAST_OUTLINES = list({ name: "內政部警政署刑事警察局中部打擊犯罪中心", use: "police", levels: 6, inPlace: true, takes: line([228, 298.1], [230, 298.1], [230, 300.1], [228, 300.1]), ring: line([166, 244], [224, 244.6], [224, 268], [186, 267.6], [186, 290], [166, 290]) });

export const EAST_RING = Object.freeze({
  island: Object.freeze({ look: "eastKerb", line: line([91, 254.2], [101.3, 254.2], [101.1, 266], [91, 266]), width: 0.3, height: 0.36 }),
  greyWall: Object.freeze({ look: "eastKerb", at: at(101.6, 278.1), size: Object.freeze([0.3, 1.28, 6.2]) }),
  pillar: Object.freeze({ look: "eastPlaster", at: at(117.6, 93.2), size: Object.freeze([0.5, 1.15, 0.5]) }),
  endWall: Object.freeze({ look: "eastPlaster", at: at(94, -76.9), size: Object.freeze([0.3, 1.75, 0.9]) }),
  panels: Object.freeze({ look: "eastPanel", line: line([86.4, -86.5], [86.4, -52]), low: 0.2, height: 1.75, thick: 0.05, every: 2.3, post: 0.09, rail: 0.07 }),
  canopy: Object.freeze({ look: "eastPanel", steel: "eastPanel", x: rect(70, 0, 83.6, 0), z: Object.freeze([-88, -64]), low: 3.9, rise: 2.0, thick: 0.12, steps: 7, slope: 1.7, strips: 9, post: 0.09, posts: Object.freeze([-86, -78.5, -71.5, -65]) }),
  planter: Object.freeze({ look: "eastPlaster", groove: "eastGroove", line: line([95.2, 236.7], [101.2, 236.6]), width: 0.8, height: 0.62, every: 0.32, slot: Object.freeze([0.11, 0.4]) }),
});

const LEAF = 0x44561c;
const hedge = (width, height, cards, ...points) => Object.freeze({ line: line(...points), box: Object.freeze({ width, height, overlap: width * 0.25 }), tint: LEAF, cards, scale: 1, lift: 0 });
const raised = (lift, run) => Object.freeze({ ...run, box: Object.freeze({ ...run.box, lift }) });
export const EAST_HEDGES = Object.freeze({
  walk: list(hedge(1.15, 0.6, "eastWalk", [98.1, -30], [100.05, 63.5])),
  bedNorth: list(hedge(2.5, 0.5, "eastBush", [102, 119], [102, 141])),
  bedSouth: list(hedge(2.4, 0.5, "eastBush", [102.3, 165], [101.7, 174], [101.6, 183], [102.2, 197])),
  red: list(Object.freeze({ ...hedge(1.0, 0.6, "eastRust", [94.3, -76.4], [94.7, -71], [95.4, -65], [95.8, -57]), tint: 0x563422 })),
  north: list(hedge(2.6, 0.82, "eastBush", [97.7, -96], [97.9, -80]), hedge(2.0, 0.56, "eastBush", [98.2, -80], [98.4, -60])),
  island: list(hedge(1.8, 0.62, "eastBush", [100, 255.6], [99.9, 265.4]), hedge(1.4, 0.55, "eastBush", [99.3, 264.8], [92, 264.8]), hedge(1.3, 0.75, "eastBush", [100.6, 251.4], [93, 250.4])),
  shade: list(Object.freeze({ ...hedge(2.6, 0.2, "eastShade", [100.9, -47.4], [100.4, -34]), tint: 0x1b2410 }), Object.freeze({ ...hedge(1.5, 1.35, "eastSlope", [98.1, -48.2], [98.3, -56.4]), tint: 0x1a2410 })),
  grove: list(hedge(1.2, 0.6, "eastSlope", [92.1, 215], [93, 221], [90.6, 229.5]), hedge(2.3, 0.42, "eastSlope", [95.9, 217.4], [96.9, 221], [95.6, 227], [93.4, 233.6]), raised(0.62, hedge(0.6, 0.2, "eastBloom", [95.4, 236.7], [101, 236.6]))),
});

const tree = (x, z, kit, scale, squash, dim, extra) => Object.freeze({ at: at(x, z), kit, scale, squash, dim, free: true, boxed: true, ...extra });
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
  tree(97.2, -43.2, "banyan", 1.15, 1, 0.24),
  tree(94.6, -51.8, "banyan", 1.2, 1, 0.24),
  tree(100.6, -42.2, "staked", 0.95, 0.95, 0.7, Object.freeze({ leaf: 0xc4cca0 })),
  tree(101, -53.5, "round", 1.7, 1, 0.3),
  tree(94.2, -35.6, "banyan", 1.05, 0.9, 0.22),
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
  tree(92.4, 211.6, "banyan", 1.0, 1, 0.34),
  tree(98.3, 209.2, "banyan", 0.95, 1, 0.34),
  tree(96, 217.6, "staked", 1.45, 0.95, 0.6, Object.freeze({ stake: true, leaf: 0xc4d09c })),
  tree(88.6, 231, "canopy", 1.4, 1.1, 0.34),
  tree(91.8, 224.6, "tall", 0.7, 0.9, 0.36),
  tree(87.6, 220.5, "round", 1.5, 1, 0.45),
  tree(86, 231.5, "banyan", 1.2, 1, 0.4),
  tree(91.6, 235.6, "round", 1.5, 1, 0.42),
  tree(93.6, 260.8, "canopy", 1.08, 1, 0.6),
  tree(93.8, 256.2, "canopy", 0.85, 1.1, 0.6),
  tree(90, 264, "banyan", 0.85, 1, 0.45),
  tree(98, 246.2, "tall", 0.82, 0.8, 0.5, SEA_OAK),
  tree(94.2, 241.4, "tall", 0.74, 0.85, 0.5, SEA_OAK),
  tree(91.4, 239.8, "round", 1.65, 0.9, 0.4, SEA_OAK),
  tree(89.5, 247.5, "canopy", 1.2, 0.9, 0.5),
  tree(122, 243.4, "canopy", 1.7, 1, 0.6),
  tree(119.6, 285.8, "spread", 0.8, 0.95, 0.38),
  tree(103.3, 282.6, "spread", 0.8, 1, 0.36),
  tree(103.2, 277.6, "spread", 0.78, 1, 0.36),
  ...[[133.5, 247], [132.4, 256.5], [133, 268], [132.2, 279.5], [133, 291]].map(([x, z], index) => tree(x, z, index % 2 ? "round" : "canopy", 1.15 + (index % 3) * 0.12, 1, 0.6)),
]);

const skip = (x, z) => Object.freeze({ at: at(x, z), radius: 1 });
export const EAST_TREE_SKIP = Object.freeze([skip(120.6, 76), skip(112.9, 77.6), skip(123, 93.4), skip(91.6, 33), skip(91.6, 39.9), skip(87.4, -38.3), skip(89.7, -42.7), skip(97.4, 158.4), skip(97.4, 167), skip(97.4, 182.6), skip(97.4, 191)]);
export const EAST_TREE_DIMS = list({ rect: rect(72, -66, 90, -46), dim: 0.55 });
export const EAST_ABSENT = Object.freeze([at(86.3, -61.4), at(86, 155)]);

const crown = (x, z, low, high, radius, look) => Object.freeze({ at: at(x, z), y: at(low, high), radius, look: Object.freeze(look) });
const INNER = Object.freeze({ sides: 20, tiers: 6, shrink: 0.7, color: 0x060d03 });
const NEEDLES = { core: Object.freeze({ ...INNER, shrink: 0.55, color: 0x141c10 }), depth: at(0.5, 1.1), density: 165, size: at(0.19, 0.4), stretch: 2.8, flat: 0.5, lump: 0.16, bump: 0.08, lowBias: 0.9, turn: 1.15, tint: row(0.2, 0.205, 0.75), shades: at(0.45, 1.2), jitter: 0.8 };
const DOME = { core: Object.freeze({ ...INNER, shrink: 0.62 }), depth: at(0.6, 1.1), density: 108, size: at(0.48, 0.92), flat: 0.72, lump: 0.13, bump: 0.09, tint: row(0.16, 0.175, 0.36), shades: at(0.3, 1.2), jitter: 0.7 };
const BROAD = { ...DOME, size: at(0.5, 0.95), density: 92, depth: at(0.6, 1.0), core: Object.freeze({ ...INNER, shrink: 0.42 }), tint: row(0.4, 0.5, 0.55), shades: at(0.8, 1.3) };
const SPRAY = { ...DOME, density: 62, size: at(0.42, 0.8), flat: 0.5, underShade: 1, underEvery: 5, core: Object.freeze({ ...INNER, shrink: 0.12 }), tint: row(0.3, 0.36, 0.5), shades: at(0.7, 1.2) };
const SHADE = { core: INNER, depth: at(0.74, 1.04), underEvery: 3, underShade: 0.5, density: 80, size: at(0.6, 1.2), flat: 0.7, lump: 0.1, tint: 0x3c4e2a, shades: at(0.3, 0.8) };
export const EAST_CROWNS = Object.freeze({
  plaza: list(
    crown(98.8, 249.2, 2.1, 11.8, 3.3, NEEDLES), crown(98, 246, 1.9, 13.6, 3.5, NEEDLES), crown(97, 242.6, 2.4, 12.4, 3.5, NEEDLES), crown(94.4, 240.8, 2.4, 11.6, 3.2, { ...NEEDLES, tint: row(0.13, 0.14, 0.45) }),
    crown(93.6, 260.8, 2.2, 9.2, 4.6, DOME), crown(93.8, 256.2, 2.3, 7, 2.9, DOME), crown(122, 243.4, 2.3, 13, 5.6, BROAD),
    crown(119.6, 285.8, 2.6, 6.2, 2.9, SPRAY), crown(103.3, 282.6, 2.6, 6.2, 2.9, SPRAY), crown(103.2, 277.6, 2.6, 5.9, 2.8, SPRAY),
  ),
  shade: list(crown(97.4, -43.6, 2.7, 9, 4.9, SHADE), crown(96.4, -53.5, 2.75, 9, 5, SHADE), crown(96.6, -34.4, 1.7, 8, 4, { ...SHADE, density: 64 })),
});
