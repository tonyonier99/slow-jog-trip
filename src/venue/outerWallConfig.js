import { SOUTH_TREES, SOUTH_TREE_SWAP } from "./southLaneConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const look = (tint, roughness, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather: null, ...extra });
const NORTH = Object.freeze([0, -1]);
const WEST_SIDE = Object.freeze([-1, 0]);

export const WALL_LOOK = Object.freeze({
  wallGrey: look(0xb3b1aa, 0.9, { texture: "concrete_wall_008", meters: 2.2, gain: 1.0, weather: "masonry" }),
  wallDark: look(0x8a8984, 0.9, { texture: "concrete_wall_008", meters: 2.2, gain: 0.95, weather: "masonry" }),
  wallWhite: look(0xf2f1ec, 0.85, { texture: "white_stucco_02", meters: 2.5, gain: 1.15, weather: "masonry" }),
  wallSand: look(0xc6c6c2, 0.85, { texture: "granite_tile_04", meters: 2.2, gain: 1.45, weather: "masonry" }),
  wallIron: look(0x1d1e20, 0.5, { metalness: 0.35 }),
  wallTile: look(0xb35a3e, 0.8, { texture: "clay_roof_tiles_02", meters: 2.4, gain: 1.05 }),
  wallGlass: look(0x4c5a62, 0.15, { metalness: 0.4 }),
  wallBlock: look(0xe6dac4, 0.9, { texture: "large_sandstone_blocks", meters: 2.0, gain: 2.7, weather: "masonry" }),
  boothStone: look(0xf3d5c4, 0.9),
  boothSlab: look(0xcfcdc8, 0.9),
  meshGrey: look(0x9a9d9f, 0.55, { metalness: 0.3 }),
});

export const WALL_MESH = Object.freeze({ color: 0x9aa0a3, pitch: 0.1, wire: 0.16, far: Object.freeze([0.25, 0.6]), opacity: 0.85, roughness: 0.5, metalness: 0.3, diagonal: false, bars: true });

export const WALL_SHADELESS = Object.freeze(["wallIron", "meshGrey", "greyMesh", "wallBlock"]);

const bars = (from, to) => Object.freeze({ from, to, rail: 0.05, look: "wallIron" });
const post = (size, height, every, postLook, extra = {}) => Object.freeze({ size, height, every, look: postLook, cap: 0, ...extra });
const base = (height, thick, baseLook) => Object.freeze({ height, thick, look: baseLook });

export const WALL_STYLES = Object.freeze({
  xianHedge: Object.freeze({ base: base(0.8, 0.32, "wallGrey"), post: post(0.72, 1.95, 3.6, "wallGrey"), bars: bars(0.8, 2.15) }),
  xianIron: Object.freeze({ base: base(0.5, 0.3, "wallGrey"), post: post(0.72, 2.05, 3.9, "wallDark"), bars: Object.freeze({ ...bars(0.5, 2.18), panel: "xianRail" }) }),
  xianLow: Object.freeze({ base: base(0.28, 0.28, "wallGrey"), post: post(0.62, 1.54, 4.7, "wallGrey"), bars: Object.freeze({ ...bars(0.28, 1.7), panel: "xianRail" }) }),
  northCurve: Object.freeze({ base: base(1.22, 0.25, "northWall") }),
  gatePlanter: Object.freeze({ base: base(0.69, 0.3, "westCurb"), coping: Object.freeze({ over: 0.02, height: 0.06 }) }),
  nightWall: Object.freeze({ base: base(2.28, 0.3, "nightBrick"), coping: Object.freeze({ over: 0.03, height: 0.06 }) }),
  xianMesh: Object.freeze({ base: base(0.25, 0.25, "meshGrey"), post: post(0.1, 2.6, 2.5, "meshGrey", { cap: 0 }), bars: Object.freeze({ from: 0.25, to: 2.5, rail: 0.06, look: "meshGrey", panel: "greyMesh" }) }),
});

const XIAN_HEM = list(at(-275, 0.75), at(-271, 0.6), at(-267, 0.7));
const XIAN_VINES = list(
  { skin: "vine", drape: "xian", inset: 0, scale: 1, lift: 0, hem: XIAN_HEM },
  { cards: "vineFine", cardsOnly: true, inset: 0, scale: 1, lift: 0, box: Object.freeze({ width: 1.14, height: 1.0, lift: 1.28 }) },
);

export const WALL_STOPS = Object.freeze({ every: 0.9, pad: 0.12 });


export const OUTER_WALL_SITES = Object.freeze({
  fengchia: list(
    {
      view: 115,
      walls: list(
        { style: "xianHedge", out: NORTH, line: line([-274.9, -109.48], [-266.9, -108.8]), vines: XIAN_VINES },
        { style: "xianHedge", out: NORTH, line: line([-266.9, -108.8], [-262, -108.4], [-240, -108.15]) },
      ),
    },
    { view: 115, walls: list({ style: "xianIron", out: NORTH, line: line([-240, -108.15], [-226, -108], [-185, -107.75], [-160, -107.6]) }) },
    {
      view: 115,
      walls: list(
        { style: "xianLow", out: NORTH, line: line([-160, -107.6], [-150, -107.55], [-127, -107.6]) },
      ),
    },
    {
      view: 115,
      walls: list(
        { style: "gatePlanter", out: WEST_SIDE, line: line([-270.6, 251.2], [-270.0, 272]) },
        { style: "nightWall", out: WEST_SIDE, line: line([-270.0, 272], [-269.3, 286]) },
      ),
    },
    {
      view: 115,
      walls: list({ style: "xianMesh", out: NORTH, line: line([9.2, -104.6], [29.3, -102.3]) }, { style: "xianMesh", out: NORTH, line: line([43.4, -102], [45.6, -102]) }),
    },
  ),
});

const WALL_TREE_DIM = 0.7;
const tree = (x, z, kit, scale) => Object.freeze({ at: at(x, z), kit, scale, dim: WALL_TREE_DIM });
export const WALL_TREES = list(
  tree(-241, 211.5, "round", 2.4),
  tree(-236, 212.5, "banyan", 2.0),
  tree(-228, 213.5, "banyan", 2.1),
  tree(-237, 224.5, "banyan", 2.3),
  tree(-236, 236, "banyan", 2.3),
  tree(-229, 230, "banyan", 2.2),
  tree(-221, 225, "banyan", 2.1),
  tree(-220, 236, "banyan", 2.2),
  tree(-214, 230, "banyan", 2.1),
  tree(-237.5, 248.5, "banyan", 2.0),
  Object.freeze({ ...tree(-268.3, 258.6, "canopy", 1.4), dim: 1, leaf: 0xfff0a0, squash: 0.88, free: true, boxed: true }),
  ...SOUTH_TREES.slice(0, SOUTH_TREE_SWAP),
);
