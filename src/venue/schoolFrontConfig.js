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
  }),
  skins: Object.freeze({ tile: Object.freeze({ texture: "rectangular_facade_tiles", meters: 1.6, gain: 3.0 }), glass: Object.freeze({ texture: null, meters: 1, roughness: 0.3, gain: 1.7 }) }),
});

export const SCHOOL_BARS = Object.freeze({ color: 0xc9cdd1, pitch: 0.12, wire: 0.28, far: Object.freeze([0.25, 0.6]), opacity: 0.97, roughness: 0.55, metalness: 0.2, diagonal: false, bars: true });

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
});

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
  size: Object.freeze([1.25, 8.6, 0.75]),
  base: Object.freeze({ height: 1.15, grow: 0.08, material: "pillarBase" }),
  // 規則見 docs/技術規範.md 第 9 節第 131 條（校門門柱）；第 143 條石材分塊改 1.9 公尺一道。
  joints: Object.freeze({ every: 1.9, columns: 1, width: 0.012, proud: 0.004 }),
  radius: 0.7,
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

export const SCHOOL_FRONT = Object.freeze({
  meilun: Object.freeze({
    halls: Object.freeze([
      Object.freeze({ kind: "gym", at: at(127.8, -154.7), toward: at(165.8, -203.5), depth: 31.15 }),
      Object.freeze({ kind: "library", at: at(115.6, -270), toward: at(145.9, -308.5), depth: 26.3, front: 1.15 }),
      // 第 119 條：照 r02 尺規，拱窗樓臨路面往校內退 8 公尺（原本 at(46.4, -179.2)、toward(104.1, -248.7)，貼著 OSM 科學館臨路邊）。
      Object.freeze({ kind: "arcade", at: at(52.5, -174.1), toward: at(110.2, -243.6), depth: 9.45 }),
      Object.freeze({ kind: "pool", at: at(175.1, -123.7), toward: at(108.4, -45.3), hall: Object.freeze({ x: span(6.7, 64.8), z: span(0, 27.8) }), annex: Object.freeze({ x: span(0, 6.7), z: span(0, 18.3) }), shed: Object.freeze({ x: span(64.8, 103), z: span(0, 13.4) }) }),
    ]),
    fences: Object.freeze([
      Object.freeze({ kind: "bed", line: line([1.6, -133.6], [18.1, -155.8], [45.3, -189.9]) }),
      Object.freeze({ kind: "low", line: line([45.3, -189.9], [72.5, -223.9], [101.4, -260.8], [110.4, -253.9]) }),
      Object.freeze({ kind: "low", line: line([115.05, -260.8], [106.9, -267.8], [111.8, -274.1]) }),
      Object.freeze({ kind: "bed", line: line([111.8, -274.33], [137.71, -307.62]) }),
      Object.freeze({ kind: "planter", line: line([138.2, -308], [160.8, -337]), banners: true }),
      Object.freeze({ kind: "bars", line: line([182.2, -117], [225.0, -163.1], [299.1, -243.2]) }),
      Object.freeze({ kind: "bars", line: line([192.2, -334.75], [303.9, -248.4], [299.1, -243.2]) }),
    ]),
    huts: Object.freeze([Object.freeze({ at: at(113.5, -250.5), yaw: 2.478 })]),
    parked: Object.freeze([Object.freeze({ from: at(115.2, -260.0), to: at(117.5, -258.0) })]),
    pillars: Object.freeze([Object.freeze({ at: at(115.5, -260.4), yaw: 2.478 })]),
    posts: Object.freeze([Object.freeze({ at: at(110.9, -254.4), yaw: 2.478 })]),
    signs: Object.freeze([Object.freeze({ at: at(114.9, -279.4), yaw: 0.9 })]),
    flags: Object.freeze([Object.freeze({ at: at(158.1, -254.1), yaw: -2.255 })]),
    lawnKerbs: true,
  }),
});

// 第 143 條：小零件（包圍球半徑 < radius）按 cell 公尺分格各自合併，離鏡頭超過 view 公尺收起；沒設照舊整批一個網格。
// 第 155 條「起點繪製」：streetMerged 為真時路邊零件併進大零件那一塊網格（同一種材質）；沒設照舊各一塊。
export const SCHOOL_FINE = Object.freeze({ meilun: Object.freeze({ radius: 1.6, cell: 160, view: 160, streetMerged: true }) });

export const SCHOOL_REPLACES =Object.freeze({ meilun: Object.freeze(["體育館", "亞緻會館游泳池", "圖資大樓", "科學館"]) });
