// 逢甲外圈圍牆與校門的專屬設定。規則見 docs/技術規範.md 第 9 節第 168 條「逢甲外圈圍牆與校門」。
// 座標 x 往東、z 往南；每段 line 由西往東（或由北往南）排，out 是牆外（街道那一側）的方向。
import { hash } from "../city/planMath.js";

const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const look = (tint, roughness, extra = {}) => Object.freeze({ tint, roughness, metalness: 0, weather: null, ...extra });
const NORTH = Object.freeze([0, -1]);
const SOUTH = Object.freeze([0, 1]);
const WEST_SIDE = Object.freeze([-1, 0]);
const WEST = -Math.PI / 2;

export const WALL_LOOK = Object.freeze({
  wallGrey: look(0xb3b1aa, 0.9, { texture: "concrete_wall_008", meters: 2.2, gain: 1.0, weather: "masonry" }),
  wallDark: look(0x8a8984, 0.9, { texture: "concrete_wall_008", meters: 2.2, gain: 0.95, weather: "masonry" }),
  wallWhite: look(0xf2f1ec, 0.85, { texture: "white_stucco_02", meters: 2.5, gain: 1.15, weather: "masonry" }),
  wallSand: look(0xc6c6c2, 0.85, { texture: "granite_tile_04", meters: 2.2, gain: 1.45, weather: "masonry" }),
  wallSpeck: look(0xbdbcb8, 0.85, { texture: "granite_tile_04", meters: 0.9, gain: 1.35, weather: "masonry" }),
  wallPier: look(0xaaa69b, 0.95, { texture: "brushed_concrete", meters: 2.0, gain: 1.2, weather: "masonry" }),
  wallIron: look(0x1d1e20, 0.5, { metalness: 0.35 }),
  wallDisc: look(0x8d8a84, 0.6, { metalness: 0.3 }),
  wallTile: look(0xb35a3e, 0.8, { texture: "clay_roof_tiles_02", meters: 2.4, gain: 1.05 }),
  wallGlass: look(0x4c5a62, 0.15, { metalness: 0.4 }),
  laneTile: look(0xcdd1d6, 0.9, { texture: "concrete_pavers", meters: 2.0, gain: 1.5, flat: true }),
  // 見 docs/技術規範.md 第 9 節第 182 條「塗鴉牆」「西門警衛亭」「北側空地圍網」。
  wallBlock: look(0xe6dac4, 0.9, { texture: "large_sandstone_blocks", meters: 2.0, gain: 2.7, weather: "masonry" }),
  muralPink: look(0xd98fa5, 0.8),
  muralRed: look(0xb85a50, 0.8),
  muralYellow: look(0xd8c070, 0.8),
  muralWhite: look(0xe8e4dc, 0.8),
  muralBlack: look(0x2c2c2f, 0.8),
  muralBlue: look(0x8aa3bb, 0.8),
  boothStone: look(0xf3d5c4, 0.9),
  boothSlab: look(0xcfcdc8, 0.9),
  meshGrey: look(0x9a9d9f, 0.55, { metalness: 0.3 }),
  cabinWhite: look(0xeef0ef, 0.9),
});

export const WALL_MESH = Object.freeze({ color: 0x9aa0a3, pitch: 0.1, wire: 0.16, far: Object.freeze([0.25, 0.6]), opacity: 0.85, roughness: 0.5, metalness: 0.3, diagonal: false, bars: true });

const MURAL_LOOKS =Object.freeze(["muralPink", "muralRed", "muralYellow", "muralWhite", "muralBlack", "muralBlue"]);
export const WALL_SHADELESS = Object.freeze(["wallIron", "wallDisc", "laneTile", "meshGrey", "greyMesh", "wallBlock", ...MURAL_LOOKS]);

const bars = (from, to) => Object.freeze({ from, to, rail: 0.05, look: "wallIron" });
const post = (size, height, every, postLook, extra = {}) => Object.freeze({ size, height, every, look: postLook, cap: 0, ...extra });
const base = (height, thick, baseLook) => Object.freeze({ height, thick, look: baseLook });

// 尺寸都是照片目測（以機車座高約 1.1、人高 1.7 當尺規），推測。
export const WALL_STYLES = Object.freeze({
  // A29：灰水泥矮牆約 0.95＋方柱＋黑鐵欄，牆內九重葛類綠籬蓋過鐵欄。
  // 見 docs/技術規範.md 第 9 節第 182 條「西安街西段爬藤」。
  xianHedge: Object.freeze({ base: base(0.95, 0.32, "wallGrey"), post: post(0.42, 2.3, 3.6, "wallGrey"), bars: bars(0.95, 2.15) }),
  // A30、A31：深灰方柱約 2.4、柱距約 4、矮牆約 0.5、黑鐵欄到約 2.15。
  xianIron: Object.freeze({ base: base(0.5, 0.3, "wallGrey"), post: post(0.5, 2.4, 4.0, "wallDark"), bars: bars(0.5, 2.15) }),
  // A32：比較矮：柱約 1.95、柱距約 3.3、欄到約 1.8。
  xianLow: Object.freeze({ base: base(0.45, 0.28, "wallGrey"), post: post(0.45, 1.95, 3.3, "wallGrey"), bars: bars(0.45, 1.8) }),
  // A33～A35：北門兩側白色矮牆約 1.1，壓頂略寬。
  northWhite: Object.freeze({ base: base(1.1, 0.28, "wallWhite"), coping: Object.freeze({ over: 0.04, height: 0.08 }) }),
  // A55～A58、A64：米黃石材矮牆約 0.72（下有 0.15 踢腳）＋0.56 方柱約 1.95、柱距約 3、欄到約 1.8，柱比牆面凸出。
  laneStone: Object.freeze({ plinth: Object.freeze({ height: 0.15, over: 0.05 }), base: base(0.72, 0.4, "wallSand"), post: post(0.56, 1.95, 3.0, "wallSand", { cap: 0.07, proud: 0.1 }), bars: bars(0.72, 1.8) }),
  // A59：花崗石方柱約 0.6×2.0、柱距約 3.2、矮牆約 0.42。
  laneSpeck: Object.freeze({ base: base(0.42, 0.34, "wallSpeck"), post: post(0.6, 2.0, 3.2, "wallSpeck", { cap: 0.05, proud: 0.08 }), bars: bars(0.42, 1.85) }),
  // A60～A62：每格一塊斜面水泥牆墩（高約 1.3、底深約 0.85、頂深約 0.4，斜面朝街）＋石柱約 2.3、柱上圓牌、欄 1.3～2.2。
  // 見 docs/技術規範.md 第 9 節第 172 條「文華路東側」、第 182 條「西門南花台」。
  gatePlanter: Object.freeze({ base: base(0.5, 0.35, "wallSand"), coping: Object.freeze({ over: 0.04, height: 0.06 }), green: Object.freeze({ scale: 1.75, lift: 0.3, inset: 1.25 }) }),
  // 見 docs/技術規範.md 第 9 節第 182 條「塗鴉牆」。
  nightWall: Object.freeze({ base: base(2.3, 0.32, "wallBlock"), coping: Object.freeze({ over: 0.05, height: 0.1 }), green: Object.freeze({ scale: 1.7, lift: 1.75, inset: 1.1 }) }),
  // 見 docs/技術規範.md 第 9 節第 182 條「北側空地圍網」。
  xianMesh: Object.freeze({ base: base(0.25, 0.25, "meshGrey"), post: post(0.1, 2.6, 2.5, "meshGrey", { cap: 0 }), bars: Object.freeze({ from: 0.25, to: 2.5, rail: 0.06, look: "meshGrey", panel: "greyMesh" }) }),
  lanePier: Object.freeze({ batter: Object.freeze({ height: 1.45, foot: 0.8, top: 0.45, gap: 0.04, look: "wallPier" }), post: post(0.6, 2.3, 3.3, "wallSpeck", { cap: 0.05, proud: 0.12, disc: Object.freeze({ radius: 0.17, thick: 0.04, lift: 1.95, look: "wallDisc", sides: 16 }) }), bars: bars(1.45, 2.2) }),
});

// 見 docs/技術規範.md 第 9 節第 182 條「爬藤幕」「葉叢卡片」。
const curtain = (lift, height, tint, cards) => list({ scale: 1, lift: 0, inset: -0.3, tint, cards, box: Object.freeze({ width: 0.3, height, lift }) });
export const WALL_VINES = curtain(0.85, 1.3, 0x3c5426, "vine");
// 見 docs/技術規範.md 第 9 節第 182 條「西安街西段爬藤」。
const XIAN_VINES = curtain(1.0, 1.35, 0x4e6a2e, "vineLight");

export const WALL_STOPS = Object.freeze({ every: 0.9, pad: 0.12 });

// 見 docs/技術規範.md 第 9 節第 179 條「東門警衛亭」（取代第 168 條的高度、窗格與屋頂高）。
export const HIP_KIOSK = Object.freeze({
  size: Object.freeze([4.4, 3.2]),
  plinth: Object.freeze({ height: 0.22, grow: 0.35, look: "eastKerb" }),
  base: 0.8,
  glass: 1.2,
  band: 0.45,
  frame: 0.07,
  pane: 1.3,
  roof: Object.freeze({ out: 0.5, rise: 0.85, fascia: 0.14 }),
  finial: Object.freeze({ radius: 0.07, height: 0.35, sides: 8 }),
  looks: Object.freeze({ wall: "eastKioskWall", base: "eastKioskBase", glass: "wallGlass", frame: "white", roof: "eastKioskRoof", fascia: "eastKioskWall" }),
  stop: 0.5,
});

// 見 docs/技術規範.md 第 9 節第 182 條「塗鴉牆」。
const pair = (low, high) => Object.freeze([low, high]);
const MURAL = Object.freeze({
  gap: 0.006,
  layers: 6,
  step: 0.004,
  top: 1.65,
  bottoms: Object.freeze([pair(0.02, 0.4), pair(0.55, 1.05)]),
  width: pair(0.3, 2.6),
  aspect: pair(0.6, 1.3),
  advance: pair(0.12, 0.4),
  sides: pair(6, 11),
  wobble: 0.32,
  looks: Object.freeze(["muralWhite", "muralPink", "muralRed", "muralYellow", "muralWhite", "muralBlue", "muralPink", "muralBlack", "muralRed"]),
  salt: 61,
});

const share = (low, high, t) => low + (high - low) * t;

function muralPanel(along, index, seed) {
  const roll = (salt) => hash(seed + index, MURAL.salt + salt);
  const width = share(...MURAL.width, roll(0) ** 2);
  const bottom = share(...MURAL.bottoms[index % MURAL.bottoms.length], roll(1));
  const height = Math.min(width * share(...MURAL.aspect, roll(2)), MURAL.top - bottom);
  const sides = Math.round(share(...MURAL.sides, roll(3)));
  return Object.freeze({ along, width, bottom, height, sides, seed: seed + index, look: MURAL.looks[Math.floor(roll(4) * MURAL.looks.length)] });
}

function muralOf(length, seed) {
  const next = (done) => (done.length === 0 ? 0 : done.at(-1).along + done.at(-1).width * share(...MURAL.advance, hash(seed + done.length, MURAL.salt + 5)));
  const grow = (done) => (next(done) >= length ? done : grow([...done, muralPanel(next(done), done.length, seed)]));
  const panels = grow([]).filter(({ along, width }) => along + width <= length);
  return Object.freeze({ gap: MURAL.gap, layers: MURAL.layers, step: MURAL.step, wobble: MURAL.wobble, salt: MURAL.salt, panels: Object.freeze(panels) });
}

const CABIN = Object.freeze({ size: Object.freeze([11, 2.8, 3.2]), roof: Object.freeze([11.3, 0.12, 3.5]) });
const cabinRing = (x, z) => line([x - CABIN.size[0] / 2, z - CABIN.size[2] / 2], [x + CABIN.size[0] / 2, z - CABIN.size[2] / 2], [x + CABIN.size[0] / 2, z + CABIN.size[2] / 2], [x - CABIN.size[0] / 2, z + CABIN.size[2] / 2]);

// 南側巷道鋪面（A55～A64 淺色長方磚），從圍牆量到巷子對面。
const laneRing = (x0, x1, z0, z1) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);

export const OUTER_WALL_SITES = Object.freeze({
  fengchia: list(
    {
      view: 115,
      walls: list(
        { style: "xianHedge", out: NORTH, line: line([-276.4, -109.6], [-264, -108.57]), vines: XIAN_VINES },
        { style: "xianHedge", out: NORTH, line: line([-264, -108.57], [-262, -108.4], [-240, -108.15]) },
      ),
    },
    { view: 115, walls: list({ style: "xianIron", out: NORTH, line: line([-240, -108.15], [-226, -108], [-185, -107.75], [-160, -107.6]) }) },
    {
      view: 115,
      walls: list(
        { style: "xianLow", out: NORTH, line: line([-160, -107.6], [-150, -107.55], [-127, -107.4]) },
        { style: "northWhite", out: NORTH, line: line([-127, -107.4], [-110.6, -107.3]) },
        { style: "northWhite", out: NORTH, line: line([-103.4, -107.25], [-98.4, -107.25]) },
      ),
    },
    {
      view: 115,
      walls: list(
        { style: "lanePier", out: SOUTH, line: line([-262, 319.09], [-200, 317.71], [-145, 316.5]) },
        { style: "laneSpeck", out: SOUTH, line: line([-145, 316.5], [-133.5, 316.24]) },
      ),
      pavings: list({ ring: laneRing(-268, -133.5, 316.5, 326.5), look: "laneTile" }),
    },
    {
      view: 115,
      walls: list({ style: "laneSpeck", out: SOUTH, line: line([-129.8, 316.16], [-62, 314.66]) }, { style: "laneStone", out: SOUTH, line: line([-62, 314.66], [0, 313.28], [32, 312.57]), vines: WALL_VINES }),
      pavings: list({ ring: laneRing(-133.5, 32, 312.9, 323.5), look: "laneTile" }),
    },
    {
      view: 115,
      walls: list({ style: "laneStone", out: SOUTH, line: line([32, 312.57], [92, 311.24]) }),
      pavings: list({ ring: laneRing(32, 118, 311.2, 321), look: "laneTile" }),
    },
    { view: 120, hipKiosks: list({ at: at(101.6, 266.3), yaw: WEST }) },
    {
      view: 115,
      walls: list(
        { style: "gatePlanter", out: WEST_SIDE, line: line([-270.6, 251.2], [-270.0, 272]) },
        { style: "nightWall", out: WEST_SIDE, line: line([-270.0, 272], [-269.3, 286]) },
        { style: "nightWall", out: WEST_SIDE, line: line([-269.3, 286], [-268.6, 300]), mural: muralOf(14, 100) },
        { style: "nightWall", out: WEST_SIDE, line: line([-268.6, 300], [-268.3, 318.9]), mural: muralOf(18.9, 300) },
      ),
      // 見 docs/技術規範.md 第 9 節第 182 條「西門警衛亭」。
      cubes: list({ at: at(-263.2, 236.85), yaw: 0, parts: list({ material: "boothSlab", size: Object.freeze([4.6, 0.16, 2.5]), from: Object.freeze([0, 2.55, 0]) }) }),
    },
    // 見 docs/技術規範.md 第 9 節第 182 條「北側空地圍網」。
    {
      view: 115,
      walls: list({ style: "xianMesh", out: NORTH, line: line([9.2, -104.6], [45.6, -104.6]) }),
      cubes: list({ at: at(28, -100.4), yaw: 0, parts: list({ material: "cabinWhite", size: CABIN.size, from: Object.freeze([0, 0, 0]) }, { material: "boothSlab", size: CABIN.roof, from: Object.freeze([0, CABIN.size[1], 0]) }) }),
      solids: list(cabinRing(28, -100.4)),
    },
  ),
});

// 見 docs/技術規範.md 第 9 節第 182 條「西門內的樹」。
const WALL_TREE_DIM = 0.7;
const tree = (x, z, kit, scale) => Object.freeze({ at: at(x, z), kit, scale, dim: WALL_TREE_DIM });
export const NORTH_RAIN_TREE_SCALE = 2.1;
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
  tree(-268.9, 258, "round", 2.2),
  tree(-265.8, 295, "round", 1.35),
  tree(-265.5, 303.5, "banyan", 1.1),
  tree(-265.8, 310, "round", 1.25),
  tree(-29.4, 306.4, "spread", 0.82),
  tree(-14.5, 306.2, "spread", 0.72),
  tree(1.5, 306.0, "spread", 0.75),
);

// 文華路96巷、逢大路南段可站的範圍（cities.js 的 walkBeyond）：圍牆到巷子對面約 9 公尺。
export const LANE_WALK = Object.freeze([
  Object.freeze([-268, 300, -133.5, 326.5]),
  Object.freeze([-133.5, 300, 32, 323.5]),
  Object.freeze([32, 285, 118, 321]),
]);
