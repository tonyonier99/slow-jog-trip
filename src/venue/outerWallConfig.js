// 逢甲外圈圍牆與校門的專屬設定。規則見 docs/技術規範.md 第 9 節第 168 條「逢甲外圈圍牆與校門」。
// 座標 x 往東、z 往南；每段 line 由西往東（或由北往南）排，out 是牆外（街道那一側）的方向。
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
});

export const WALL_SHADELESS = Object.freeze(["wallIron", "wallDisc", "laneTile"]);

const bars = (from, to) => Object.freeze({ from, to, rail: 0.05, look: "wallIron" });
const post = (size, height, every, postLook, extra = {}) => Object.freeze({ size, height, every, look: postLook, cap: 0, ...extra });
const base = (height, thick, baseLook) => Object.freeze({ height, thick, look: baseLook });

// 尺寸都是照片目測（以機車座高約 1.1、人高 1.7 當尺規），推測。
export const WALL_STYLES = Object.freeze({
  // A29：灰水泥矮牆約 0.95＋方柱＋黑鐵欄，牆內九重葛類綠籬蓋過鐵欄。
  xianHedge: Object.freeze({ base: base(0.95, 0.32, "wallGrey"), post: post(0.42, 2.3, 3.6, "wallGrey"), bars: bars(0.95, 2.15), green: Object.freeze({ scale: 1.15, lift: 0.75, inset: 0.75 }) }),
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
  // 見 docs/技術規範.md 第 9 節第 172 條「文華路東側」。
  gatePlanter: Object.freeze({ base: base(0.5, 0.35, "wallSand"), coping: Object.freeze({ over: 0.04, height: 0.06 }), green: Object.freeze({ scale: 0.7, lift: 0.35, inset: 0.6 }) }),
  nightWall: Object.freeze({ base: base(1.5, 0.32, "wallSand"), coping: Object.freeze({ over: 0.05, height: 0.1 }), green: Object.freeze({ scale: 1.6, lift: 0.9, inset: 1.1 }) }),
  lanePier: Object.freeze({ batter: Object.freeze({ height: 1.45, foot: 0.8, top: 0.45, gap: 0.04, look: "wallPier" }), post: post(0.6, 2.3, 3.3, "wallSpeck", { cap: 0.05, proud: 0.12, disc: Object.freeze({ radius: 0.17, thick: 0.04, lift: 1.95, look: "wallDisc", sides: 16 }) }), bars: bars(1.45, 2.2) }),
});

// 爬藤：A56～A58、A64 從牆內蓋過鐵欄、往街道垂下（用既有綠籬植栽素材）。
export const WALL_VINES = Object.freeze({ scale: 1.5, lift: 0.55, inset: -0.2, tint: 0x5a7444 });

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

// 南側巷道鋪面（A55～A64 淺色長方磚），從圍牆量到巷子對面。
const laneRing = (x0, x1, z0, z1) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);

export const OUTER_WALL_SITES = Object.freeze({
  fengchia: list(
    { view: 115, walls: list({ style: "xianHedge", out: NORTH, line: line([-276.4, -109.6], [-262, -108.4], [-240, -108.15]) }) },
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
      walls: list({ style: "laneSpeck", out: SOUTH, line: line([-129.8, 316.16], [-62, 314.66]) }, { style: "laneStone", out: SOUTH, line: line([-62, 314.66], [0, 313.28], [32, 312.57]), vines: true }),
      pavings: list({ ring: laneRing(-133.5, 32, 312.9, 323.5), look: "laneTile" }),
    },
    {
      view: 115,
      walls: list({ style: "laneStone", out: SOUTH, line: line([32, 312.57], [92, 311.24]) }),
      pavings: list({ ring: laneRing(32, 118, 311.2, 321), look: "laneTile" }),
    },
    { view: 120, hipKiosks: list({ at: at(101.6, 266.3), yaw: WEST }) },
    { view: 115, walls: list({ style: "gatePlanter", out: WEST_SIDE, line: line([-270.6, 251.2], [-270.0, 272]) }, { style: "nightWall", out: WEST_SIDE, line: line([-270.0, 272], [-268.6, 300], [-268.3, 318.9]) }) },
  ),
});

// 文華路96巷、逢大路南段可站的範圍（cities.js 的 walkBeyond）：圍牆到巷子對面約 9 公尺。
export const LANE_WALK = Object.freeze([
  Object.freeze([-268, 300, -133.5, 326.5]),
  Object.freeze([-133.5, 300, 32, 323.5]),
  Object.freeze([32, 285, 118, 321]),
]);
