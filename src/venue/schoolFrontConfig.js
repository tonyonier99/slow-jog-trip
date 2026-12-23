import { coastPoint } from "./coastLine.js";
import { LANE_EAST_SOLIDS, LANE_WEST_SOLIDS } from "./laneHomesConfig.js";
import { XINYI_HALL } from "./xinyiBackConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 41、91、94、114 條。
const at = (x, z) => Object.freeze([x, z]);
const span = (from, to) => Object.freeze([from, to]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));

export const SCHOOL_PAINT = Object.freeze({
  texture: "white_stucco_02",
  meters: 2.5,
  roughness: 0.82,
  colors: Object.freeze({
    salmon: 0xe6c2b6,
    gymWhite: 0xe6e5df,
    porchBrown: 0x93625a,
    concrete: 0xbdbab2,
    white: 0xe9e8e3,
    metal: 0x5a5e62,
    glass: 0x4a5a66,
    roofGreen: 0xb9cdc2,
    poolPanel: 0xe4e3de,
    brick: 0x6e4036,
    pillarBase: 0x313a35,
    plaqueDark: 0x2f2e2c,
    woodBrown: 0x7b3f2d,
    stone: 0x8f8f8a,
    wallGrey: 0xc9c7c0,
    tile: 0xf6f5f1,
    sash: 0x596167,
    soil: 0x4a3f33,
    grout: 0x5e3a31,
    bannerWhite: 0xe6e4dc,
    bannerRed: 0xb5574a,
    bannerTeal: 0x6f9c94,
    bannerPaleBlue: 0x8fa9c9,
    bannerCream: 0xe4dcc4,
    signRed: 0xb3392f,
    bannerNavy: 0x2f4a7a,
    bannerGold: 0xd9b25a,
    steel: 0xc3c7ca,
    drainPipe: 0x8c9094,
    // 見 docs/技術規範.md 第 9 節第 160 條「海岸路圍牆、伸縮門、藤架」。
    gateGrey: 0x9ea2a3,
    vine: 0x56743c,
    whitewash: 0xeeede8,
    // 見 docs/技術規範.md 第 9 節第 171 條「白色玻璃樓前草坡」。
    bermGreen: 0x6b8146,
    // 見 docs/技術規範.md 第 9 節第 171 條「游泳館臨海岸路面」。
    stoneBeige: 0xc8b496,
    pierGrey: 0x8f8d86,
  }),
  skins: Object.freeze({ tile: Object.freeze({ texture: "rectangular_facade_tiles", meters: 1.6, gain: 3.0 }), glass: Object.freeze({ texture: null, meters: 1, roughness: 0.3, gain: 1.7, pane: true }) }),
});

export const SCHOOL_BARS = Object.freeze({ color: 0xc9cdd1, pitch: 0.12, wire: 0.28, far: Object.freeze([0.25, 0.6]), opacity: 0.97, roughness: 0.55, metalness: 0.2, diagonal: false, bars: true });

// 見 docs/技術規範.md 第 9 節第 166 條「民權路深色矮欄杆」。
export const SCHOOL_BARS_DARK = Object.freeze({ ...SCHOOL_BARS, color: 0x4d5458, pitch: 0.13, wire: 0.3 });

// 規則見 docs/技術規範.md 第 9 節第 141 條（照 campus_3：白牆、深出簷加斜撐、長向上段直條窗）。
export const GYM_HALL = Object.freeze({
  base: 0.6,
  plinth: 0.1,
  wall: 10,
  rise: 2.2,
  eave: 2.4,
  roofThick: 0.18,
  body: "gymWhite",
  gutter: Object.freeze([0.28, 0.3]),
  ridge: Object.freeze([0.18, 0.5]),
  pilaster: Object.freeze({ every: 6.2, width: 0.6, out: 0.3 }),
  struts: Object.freeze({ drop: 2.6, reach: 0.85, size: Object.freeze([0.28, 0.32]), material: "white" }),
  // 直條材質見 docs/技術規範.md 第 9 節第 157 條「體育館」。
  slits: Object.freeze({ low: 4.0, high: 9.1, width: 0.75, perBay: 3, out: 0.08, sill: Object.freeze([0.12, 0.14]), material: "woodBrown" }),
  clerestory: Object.freeze({ low: 6.4, high: 8.6, inset: 1.2, out: 0.06, mullionEvery: 2, mullion: 0.09 }),
  windows: Object.freeze({ low: 1.3, high: 2.8, width: 3, out: 0.05, every: 6.2 }),
  doors: Object.freeze({ width: 3.2, height: 3.1, out: 0.06 }),
  // 規則見 docs/技術規範.md 第 9 節第 138 條（體育館兩端山牆：門兩側一樓窗、上段一條高窗帶、門框與窗框）。
  ends: Object.freeze({ windows: Object.freeze({ low: 1.3, high: 2.8, width: 3, every: 6.2, doorClear: 3.5 }), band: Object.freeze({ low: 6.4, high: 8.6, inset: 3.1, mullionEvery: 2 }), frame: 0.1, out: 0.06 }),
});

export const POOL_HALL = Object.freeze({
  wall: 1.2,
  wallThick: 0.25,
  eave: 12.4,
  rise: 2.6,
  bay: 14.5,
  out: 0.6,
  roofThick: 0.12,
  column: 0.3,
  columnEvery: 6,
  panel: Object.freeze({ low: 1.2, high: 12.4, out: 0.08 }),
  // 規則見 docs/技術規範.md 第 9 節第 131 條（r07）。
  rows: Object.freeze({ lifts: Object.freeze([2.2, 5.9, 9.6]), height: 2.6, width: 3.6, every: 4.2, out: 0.06, mullion: 0.08, light: 1.15, transom: 0.72, curtain: Object.freeze([0.72, 1]) }),
  girt: Object.freeze({ at: 4.6, size: 0.14 }),
  valley: Object.freeze([0.4, 0.3]),
  // 規則見 docs/技術規範.md 第 9 節第 134 條（附屬棟一樓加一條帶狀窗、游泳館兩端開窗）。
  annex: Object.freeze({ height: 7.2, bands: Object.freeze([Object.freeze([1.3, 2.5]), Object.freeze([4.2, 5.6])]), out: 0.05, cap: 0.2 }),
  ends: Object.freeze({ curtain: Object.freeze([0.86, 1]) }),
  shed: Object.freeze({ height: 4.2, fall: 0.6, out: 0.5, thick: 0.15, windows: Object.freeze({ low: 1.2, high: 2.5, width: 2.4, out: 0.05, every: 4.5, frame: Object.freeze({ bar: 0.07, depth: 0.06, sill: Object.freeze([0.12, 0.07]) }) }) }),
});

export const SCHOOL_FENCE = Object.freeze({
  curb: Object.freeze([0.25, 0.5]),
  height: 1.8,
  postEvery: 2.5,
  post: 0.09,
  rail: 0.06,
  stopEvery: 1,
  radius: 0.35,
  low: Object.freeze({ wall: Object.freeze([0.3, 1.32]), cap: Object.freeze([0.38, 0.06]), color: "wallGrey" }),
  planter: Object.freeze({ wall: Object.freeze([0.22, 0.7]), width: 1.3, soil: 0.55, color: "wallGrey" }),
  hedge: Object.freeze({ inset: 0.75 }),
  bed: Object.freeze({ curb: Object.freeze([0.15, 0.22]), color: "concrete" }),
  // 見 docs/技術規範.md 第 9 節第 160 條：沒列在這裡的種類才沿圍牆內側種綠籬（原本是「不是 bars 就種」）。
  bare: Object.freeze(["bars", "panel", "wave", "solid", "pipeRail"]),
  // 見 docs/技術規範.md 第 9 節第 171 條「海岸路灰牆」。
  solid: Object.freeze({ wall: Object.freeze([0.25, 2.2]), cap: Object.freeze([0.32, 0.08]), color: "wallGrey", capColor: "concrete" }),
  // 見 docs/技術規範.md 第 9 節第 160 條「民權路科學館段圍欄」（H10、H11：矮緣石上約 0.9 公尺欄杆）。
  // 顏色與高度見 docs/技術規範.md 第 9 節第 166 條「民權路深色矮欄杆」。
  lowBars: Object.freeze({ curb: Object.freeze([0.25, 0.35]), height: 0.8, post: 0.07, rail: 0.05, postEvery: 2.5, frame: "metal", bars: "barsDark", pier: Object.freeze({ every: 3.05, size: Object.freeze([0.36, 1.12, 0.32]), foot: Object.freeze([0.62, 0.42, 0.4]), cap: Object.freeze([0.05, 0.07]), material: "pierGrey" }) }),
  // 見 docs/技術規範.md 第 9 節第 160 條「海岸路圍牆」（H12、H13：白牆頂起伏、牆面零星馬賽克花）。
  wave: Object.freeze({ thick: 0.24, mid: 0.8, swing: 0.13, period: 5.4, step: 0.45, color: "whitewash", mosaic: Object.freeze({ every: 6.5, span: 2.8, height: 0.3, lift: 0.45, proud: 0.012 }) }),
  // 見 docs/技術規範.md 第 9 節第 160 條「海岸路伸縮門」（H03：灰色整片門板）。
  // 高度、顏色、分片見第 171 條「第三輪：圍籬」（H03 反推約 2 公尺高、灰藍鐵皮）。
  panel: Object.freeze({ lift: 0.08, height: 1.9, thick: 0.06, frame: 0.07, color: "gateSheet", frameColor: "pipeGrey" }),
  pipeRail: Object.freeze({ height: 1.65, post: 0.08, postEvery: 3.0, shares: Object.freeze([0.05, 0.52, 0.98]), pipe: 0.05, color: "pipeGrey" }),
  gatePier: Object.freeze({ size: Object.freeze([0.5, 2.15, 0.5]), cap: Object.freeze([0.06, 0.06]), material: "wallGrey", radius: 0.4 }),
});

// 見 docs/技術規範.md 第 9 節第 166 條「科學館前停車場」（第 171 條「第三輪」起花中不再使用，零件保留）。
export const SCHOOL_LOT = Object.freeze({ lift: 0.025, color: "concrete", line: Object.freeze({ width: 0.1, lift: 0.006, color: "white" }), stall: Object.freeze({ width: 2.5, depth: 5 }) });

export const SCHOOL_BANNERS = Object.freeze({
  low: 0.78,
  high: Object.freeze([1.55, 1.8]),
  width: Object.freeze([1.8, 3.2]),
  gap: 0.25,
  thick: 0.02,
  out: -0.12,
  post: Object.freeze([0.05, 1.95]),
  patterns: Object.freeze([
    Object.freeze({ body: "bannerWhite", head: "bannerRed", foot: "bannerRed", block: null }),
    Object.freeze({ body: "bannerPaleBlue", head: "bannerNavy", foot: null, block: "bannerWhite" }),
    Object.freeze({ body: "bannerWhite", head: "bannerNavy", foot: "bannerNavy", block: "bannerPaleBlue" }),
    Object.freeze({ body: "bannerCream", head: "bannerRed", foot: null, block: "bannerGold" }),
    Object.freeze({ body: "bannerRed", head: "bannerGold", foot: "bannerGold", block: null }),
    Object.freeze({ body: "bannerWhite", head: "bannerTeal", foot: "bannerTeal", block: "bannerCream" }),
    Object.freeze({ body: "bannerNavy", head: "bannerWhite", foot: null, block: "bannerPaleBlue" }),
  ]),
  layout: Object.freeze({ head: 0.24, foot: 0.08, block: Object.freeze({ low: 0.16, high: 0.68, inset: 0.12, split: 0.5, gap: 0.06 }), proud: 0.006 }),
});

export const GATE_PILLAR = Object.freeze({
  // 第 143 條照 campus_9、campus_12：深紅褐石材柱身、深色石座約一成二、寬高比約 1:6；高度與石座見第 157 條「校名柱」。
  // 寬、厚、高與石座見 docs/技術規範.md 第 9 節第 169 條「校名柱」。
  size: Object.freeze([1.4, 9.0, 0.8]),
  base: Object.freeze({ height: 1.35, grow: 0.08, material: "pillarBase" }),
  // 規則見 docs/技術規範.md 第 9 節第 131 條（校門門柱）；第 143 條石材分塊改 1.9 公尺一道。
  joints: Object.freeze({ every: 1.9, columns: 1, width: 0.012, proud: 0.004 }),
  radius: 0.8,
});

// 尺寸見 docs/技術規範.md 第 9 節第 94 條（照 1.7 公尺人物尺規縮小）。
// 校門右側伸縮門收納端的白色門柱，規則見 docs/技術規範.md 第 9 節第 105 條（照街景 r02）。
export const GATE_POST = Object.freeze({ size: Object.freeze([0.55, 1.85, 0.55]), cap: 0.08, material: "white", capMaterial: "concrete", radius: 0.4 });

export const GUARD_HUT = Object.freeze({ size: Object.freeze([1.7, 1.6]), base: 0.8, glass: 1.35, band: 0.3, roof: Object.freeze({ out: 0.15, thick: 0.12 }), color: "white" });

export const SCHOOL_SIGN = Object.freeze({ panel: Object.freeze([0.95, 1.7, 0.08]), lift: 0.45, leg: Object.freeze([0.07, 0.45]), color: "signRed", radius: 0.45 });

// 升旗台細節見 docs/技術規範.md 第 9 節第 99 條（台階照一般樓梯級高、旗桿座、頂球、升旗繩）。
export const FLAG_STAND = Object.freeze({
  podium: Object.freeze([7.2, 0.75, 3.6]),
  slab: Object.freeze({ out: 0.1, thick: 0.08 }),
  steps: Object.freeze({ count: 4, tread: 0.3 }),
  pole: Object.freeze({ base: 0.07, top: 0.045, sides: 10 }),
  collar: Object.freeze({ radius: 0.16, height: 0.3, sides: 10 }),
  finial: Object.freeze({ radius: 0.08, height: 0.16, top: 0.03, sides: 8 }),
  halyard: Object.freeze({ out: 0.09, width: 0.012, cleat: 1.2 }),
  poles: Object.freeze([Object.freeze({ x: -2.4, tall: 9 }), Object.freeze({ x: 0, tall: 11, flag: true }), Object.freeze({ x: 2.4, tall: 9 })]),
  cloth: Object.freeze({ size: Object.freeze([1.8, 1.2]), gap: 0.05, drop: 0.25 }),
  stops: Object.freeze({ radius: 1.9, shares: Object.freeze([-1, -0.5, 0, 0.5, 1]) }),
});

// 草地路緣石見 docs/技術規範.md 第 9 節第 99 條。
export const LAWN_KERB = Object.freeze({ width: 0.15, height: 0.12 });

export const PARKED_GATE = Object.freeze({ height: 1.5, tube: 0.07, clearance: 0.12, stile: 0.1, stand: Object.freeze([0.35, 1.7, 0.35]), stopEvery: 0.6, radius: 0.15, pickets: Object.freeze({ height: 1.05, width: 0.075, every: 0.13, thick: 0.035, rail: Object.freeze([0.07, 0.05]), rails: Object.freeze([0.3, 0.85]), material: "woodBrown" }) });

// 見 docs/技術規範.md 第 9 節第 171 條「第三輪」：玻璃樓碰撞圈（區域座標：x 往西南、z 往校內）。
const GLASS_SOLIDS = Object.freeze([Object.freeze([at(1.3, 0), at(-2.2, -9.5), at(-4.6, -15.2), at(-11.6, -14.5), at(-10.6, 3), at(1.3, 3)]), Object.freeze([at(0, 1.2), at(4.6, 1.2), at(4.6, 15.5), at(0, 15.5)])]);
const COAST_YAW = 0.824;

export const SCHOOL_FRONT = Object.freeze({
  meilun: Object.freeze({
    halls: Object.freeze([
      Object.freeze({ kind: "gym", at: at(127.8, -154.7), toward: at(165.8, -203.5), depth: 31.15 }),
      Object.freeze({ kind: "library", at: at(115.6, -270), toward: at(145.9, -308.5), depth: 26.3, front: 1.15 }),
      // 第 119 條：照 r02 尺規，拱窗樓臨路面往校內退 8 公尺（原本 at(46.4, -179.2)、toward(104.1, -248.7)，貼著 OSM 科學館臨路邊）。
      // 第 169 條「科學館立面分段」：原本一棟 at(52.5, -174.1)～(110.2, -243.6)、深 9.45；拆成西南格子段往校內退 3 公尺、東北拱段往路邊出 3 公尺，朝校內那面仍對齊。
      Object.freeze({ kind: "arcade", part: "wing", at: at(54.81, -172.18), toward: at(75.89, -197.57), depth: 6.45 }),
      Object.freeze({ kind: "arcade", part: "main", named: true, at: at(71.27, -201.41), toward: at(107.89, -245.52), depth: 12.45 }),
      // 見 docs/技術規範.md 第 9 節第 171 條「第三輪」：弧形玻璃樓與旅館主樓，外框不是長方形的自己列碰撞圈。
      Object.freeze({ kind: "glass", at: coastPoint(90, 33), toward: coastPoint(60, 33), solids: GLASS_SOLIDS }),
      Object.freeze({ kind: "hotel", at: coastPoint(9.8, 18.2), toward: coastPoint(-44.1, 18.2), depth: 16, front: 0 }),
      // 見 docs/技術規範.md 第 9 節第 214 條「第二輪：深灰樓」。
      Object.freeze({ kind: "grey", at: at(-51.2, -117.7), toward: at(-89.5, -68.9), depth: 14, front: 0 }),
      // 見 docs/技術規範.md 第 9 節第 222 條「民權九街2巷兩棟磁磚樓」。
      Object.freeze({ kind: "laneEast", at: at(253.9, -302.6), toward: at(274.7, -327.8), solids: LANE_EAST_SOLIDS }),
      Object.freeze({ kind: "laneWest", at: at(259.83, -332.72), toward: at(248.53, -319.03), solids: LANE_WEST_SOLIDS }),
      // 見 docs/技術規範.md 第 9 節第 226 條「民權八街校園側」。
      XINYI_HALL,
      Object.freeze({ kind: "pool", at: at(175.1, -123.7), toward: at(108.4, -45.3), hall: Object.freeze({ x: span(6.7, 64.8), z: span(0, 27.8) }), annex: Object.freeze({ x: span(0, 6.7), z: span(0, 18.3) }), shed: Object.freeze({ x: span(64.8, 103), z: span(0, 13.4) }) }),
    ]),
    fences: Object.freeze([
      Object.freeze({ kind: "bed", line: line([1.6, -133.6], [18.1, -155.8], [45.3, -189.9]) }),
      // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：科學館」（H10、H11 反推：圍籬在牆前約 5.5 公尺，外側整片人行道，沒有停車場）。
      // 水泥柱與灌木見第 227 條「科學館臨路面」（H10、H11：欄杆間有水泥柱，後面是零星灌木，不是整排綠籬）。
      Object.freeze({ kind: "lowBars", hedge: false, piers: true, line: line([45.3, -189.9], [51.6, -187.0], [88.6, -231.3], [86, -241]) }),
      // 見 docs/技術規範.md 第 9 節第 166 條「校門口綠籬」。
      Object.freeze({ kind: "bed", line: line([86, -241], [101.4, -260.8], [110.4, -253.9]) }),
      Object.freeze({ kind: "bed", line: line([115.05, -260.8], [106.9, -267.8], [111.8, -274.1]) }),
      Object.freeze({ kind: "bed", line: line([111.8, -274.33], [137.71, -307.62]) }),
      Object.freeze({ kind: "planter", line: line([138.2, -308], [160.8, -337]), banners: true }),
      // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：圍籬」（位置由 H03、H12、H04、H13 反推）。
      Object.freeze({ kind: "pipeRail", line: Object.freeze([coastPoint(115.6, 14.3), coastPoint(87.3, 14.3)]) }),
      Object.freeze({ kind: "panel", line: Object.freeze([coastPoint(86.8, 14.3), coastPoint(83.1, 14.3)]) }),
      Object.freeze({ kind: "panel", line: Object.freeze([coastPoint(82.6, 14.3), coastPoint(81.3, 14.3)]) }),
      Object.freeze({ kind: "lowBars", hedge: false, line: Object.freeze([coastPoint(80.8, 14.3), coastPoint(76.5, 14.3)]) }),
      Object.freeze({ kind: "wave", line: Object.freeze([coastPoint(76.5, 14.3), coastPoint(18, 14.3), coastPoint(17.8, 18.2)]) }),
      Object.freeze({ kind: "solid", height: 3.3, line: Object.freeze([coastPoint(17.8, 18.35), coastPoint(9.8, 18.35)]) }),
      Object.freeze({ kind: "wave", line: Object.freeze([coastPoint(-64, 10.2), coastPoint(-126, 10.2)]) }),
      // 見 docs/技術規範.md 第 9 節第 171 條「民權八街圍牆」；西段改弧形矮牆，見第 226 條「矮牆與雜物」（xinyiBackYard.js）。
      Object.freeze({ kind: "lowBars", hedge: false, line: Object.freeze([at(223.84, -310.29), coastPoint(115.7, 14.3)]) }),
    ]),
    huts: Object.freeze([Object.freeze({ at: at(113.5, -250.5), yaw: 2.478 })]),
    // 長度見 docs/技術規範.md 第 9 節第 169 條「圖資大樓」（campus_9 木柵門從校名柱一路到樓前灰柱）。
    parked: Object.freeze([Object.freeze({ from: at(115.2, -260.0), to: at(119.42, -256.33) })]),
    pillars: Object.freeze([Object.freeze({ at: at(115.5, -260.4), yaw: 2.478 })]),
    posts: Object.freeze([Object.freeze({ at: at(110.9, -254.4), yaw: 2.478 })]),
    signs: Object.freeze([Object.freeze({ at: at(114.9, -279.4), yaw: 0.9 })]),
    flags: Object.freeze([Object.freeze({ at: at(158.1, -254.1), yaw: -2.255 })]),
    // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：藤架與廣場」。
    pergolas: Object.freeze([Object.freeze({ from: coastPoint(75.5, 15.9), to: coastPoint(18.8, 15.9) })]),
    corridors: Object.freeze([Object.freeze({ from: coastPoint(74.5, 20.6), to: coastPoint(21, 20.6) })]),
    plazaLamps: Object.freeze([72.6, 62.3, 52, 41.7, 31.4].map((s) => coastPoint(s, 9.2))),
    gatePiers: Object.freeze([87.05, 82.85, 81.05].map((s) => Object.freeze({ at: coastPoint(s, 14.3), yaw: COAST_YAW })).concat(Object.freeze({ at: coastPoint(17.8, 18.35), yaw: COAST_YAW, size: Object.freeze([0.6, 3.7, 0.6]) }))),
    // 玻璃樓前草坡、旅館西南端與泳池前的草帶，見第 171 條「第三輪：草坡」。
    berms: Object.freeze([
      Object.freeze({ from: coastPoint(114, 14.3), to: coastPoint(87.4, 14.3), offset: span(0.3, 4.2), rise: span(0.25, 1.5), color: "bermGreen" }),
      Object.freeze({ from: coastPoint(-64.2, 10.2), to: coastPoint(-126, 10.2), offset: span(0.25, 7.4), rise: span(0.55, 1.0), color: "bermGreen" }),
    ]),
    lawnKerbs: true,
  }),
});

// 第 143 條：小零件（包圍球半徑 < radius）按 cell 公尺分格各自合併，離鏡頭超過 view 公尺收起；沒設照舊整批一個網格。
// 第 155 條「起點繪製」：streetMerged 為真時路邊零件併進大零件那一塊網格（同一種材質）；沒設照舊各一塊。
// 見 docs/技術規範.md 第 9 節第 166 條「起點挪額度」；radius 1.6 → 2.4 見第 171 條「第三輪：效能」。
export const SCHOOL_FINE = Object.freeze({ meilun: Object.freeze({ radius: 2.4, cell: 160, view: 160, streetMerged: true, fineShadow: false }) });

export const SCHOOL_REPLACES =Object.freeze({ meilun: Object.freeze(["體育館", "亞緻會館游泳池", "圖資大樓", "科學館", "海岸路白色玻璃樓", "海岸路旅館主樓", "民權路對面深灰樓", "民權九街2巷粉紅樓", "民權九街2巷東側粉紅樓"]) });
