// 規則見 docs/技術規範.md 第 9 節第 88、91、99、114、115 條。
const span = (from, to) => Object.freeze([from, to]);

// 圖資大樓的牆色、深藍窗框、藍玻璃、紅磚壁柱：規則見 docs/技術規範.md 第 9 節第 141 條（照 campus_2）。
// 窗框改白、牆色見 docs/技術規範.md 第 9 節第 157 條「圖資大樓窗框與牆色」。
const LIB_PAINT = Object.freeze({ frame: "frameWhite", glass: "glassBlue" });

export const BLOCK_COLORS = Object.freeze({
  libGrey: 0xa3a8ad,
  frameNavy: 0x26365a,
  glassBlue: 0x58799b,
  brickTile: 0xbb7056,
  frameWhite: 0xf3f2ee,
  glassPale: 0x8597a2,
  roofGrey: 0x80868a,
  arcBeige: 0xc6b29c,
  arcBay: 0xc47c5d,
  arcCoping: 0xb4aa9e,
  louver: 0x9a9fa2,
  louverSlat: 0x6c7276,
  pipe: 0xb4b4ae,
  hexFrame: 0xd6c1a8,
  glassGreen: 0x9cc4b5,
  tileColumn: 0xefeeea,
  pinkWall: 0xd9b2a8,
  courtLawn: 0xb3c98a,
  courtGravel: 0xd0c9b9,
  flagstone: 0xc2beb4,
  kerbBrick: 0x8a5444,
  redColumn: 0xb0544a,
  hexInfill: 0xb07a63,
  hexGlass: 0x3e4b52,
});

// 第 143 條：綜合大樓淺綠玻璃圓柱樓梯間（不投影）、入口白色小磁磚圓柱。
export const BLOCK_SKINS = Object.freeze({
  brickTile: Object.freeze({ texture: "brick_4", meters: 0.75, gain: 1.05, normal: 2.4 }),
  glassGreen: Object.freeze({ texture: null, meters: 1, roughness: 0.22, gain: 1.0, shadow: false }),
  hexGlass: Object.freeze({ texture: null, meters: 1, roughness: 0.25, gain: 1.0, shadow: false }),
  tileColumn: Object.freeze({ texture: "tw_small_tile", meters: 0.9, gain: 1.25 }),
  // 第 143 條：中庭草地、樹穴碎石、亂石鋪面（貼地、不投影）。
  courtLawn: Object.freeze({ texture: "grass_006", meters: 2.4, roughness: 0.95, shadow: false }),
  courtGravel: Object.freeze({ texture: "river_small_rocks", meters: 0.9, roughness: 0.9, shadow: false }),
  flagstone: Object.freeze({ texture: "japanese_stone_wall", meters: 1.6, roughness: 0.85, shadow: false }),
});

export const LIBRARY_BLOCK = Object.freeze({
  storey: 3.6,
  storeys: 3,
  wall: 11.2,
  // 見 docs/技術規範.md 第 9 節第 157 條「圖資大樓平屋頂」。
  roof: Object.freeze({ out: 1.25, fascia: 0.5, rise: 1.6, thick: 0.16, flat: Object.freeze({ parapet: 0.9, coping: Object.freeze({ out: 0.08, thick: 0.14 }) }) }),
  brick: Object.freeze({ z: span(3.6, 9.8), out: 0.78, top: 12.1 }),
  stair: Object.freeze({ x: span(9.5, 16), z: span(0, 6.5), top: 14.4, brickFrom: 11.2, out: 0.25 }),
  bay: Object.freeze({ z: span(18.4, 25.6), out: 1.15, low: 3.4, high: 10.9, cap: Object.freeze({ out: 0.35, thick: 0.25 }), columns: 0.55 }),
  pilotis: Object.freeze({ z: span(17.6, 26.3), height: 3.4, proud: 0.02 }),
  entrance: Object.freeze({
    wall: Object.freeze({ proud: 0.02, top: 3.4 }),
    doors: Object.freeze({ u: 22, width: 2.6, height: 2.4, low: 0.02, frame: 0.1, mullion: 0.06, proud: Object.freeze([0.05, 0.06, 0.08]), paint: LIB_PAINT }),
    lites: Object.freeze({ us: Object.freeze([19.55, 24.45]), width: 1.7, height: 2.4, low: 0.02, frame: 0.1, mullion: 0.05, proud: Object.freeze([0.05, 0.06, 0.08]), paint: LIB_PAINT }),
    transom: Object.freeze({ low: 2.6, height: 0.5, width: 6.6 }),
  }),
  window: Object.freeze({ width: 1.6, height: 2.1, sill: 0.85, frame: 0.12, mullion: 0.07, proud: Object.freeze([0.06, 0.08, 0.1]), paint: LIB_PAINT }),
  piers: Object.freeze({ everyOther: 2, width: 1.1, out: 0.14 }),
  longEvery: 3.6,
  longInset: 2.2,
  endColumns: Object.freeze([1.8, 11.9, 15.3]),
  bayColumns: Object.freeze([20.4, 23.6]),
});

export const ARCADE_BLOCK = Object.freeze({
  height: 12.4,
  every: 4.4,
  pier: 1.5,
  out: 0.35,
  arch: Object.freeze({ top: 10.6, segments: 16, lowSegments: 8 }),
  floors: Object.freeze([0, 3.6, 7.2]),
  window: Object.freeze({ width: 1.05, height: 1.25, sill: 1.0, frame: 0.08, proud: 0.05, slats: 6, slat: 0.035 }),
  pipes: Object.freeze({ every: 3, radius: 0.09, low: 0.4, out: 0.2 }),
  endWindows: 2,
  // 規則見 docs/技術規範.md 第 9 節第 143 條（科學館校內面照 campus_7：四排蜂巢六角框，每三格一格實心板、兩格開窗）。
  hex: Object.freeze({
    top: 12.05,
    rows: 4,
    pitch: 3.1,
    // 規則見 docs/技術規範.md 第 9 節第 146 條（科學館六角窗板）。
    base: 1.4,
    width: 3.4,
    height: 2.5,
    tip: 0.55,
    peak: 0.32,
    every: 3.8,
    margin: 2.2,
    thick: 0.45,
    panelEvery: 3,
    infill: Object.freeze({ material: "hexInfill", proud: 0.02 }),
    window: Object.freeze({ width: 2.4, height: 1.5, frame: 0.07, mullions: 2, proud: 0.05, glass: "hexGlass" }),
  }),
});

// 規則見 docs/技術規範.md 第 9 節第 143 條（科學館館名：深色方牌金字，照 campus_7 由右往左讀「科學館」）。
export const ARCADE_NAME = Object.freeze({ text: "館學科", at: Object.freeze([36, 44, 52]), size: 0.9, lift: 11.85, gap: 0.03, ground: 0x2d2723, ink: 0xc9a24e, roughness: 0.45, metalness: 0.4 });
