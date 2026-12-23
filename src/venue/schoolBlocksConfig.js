// 規則見 docs/技術規範.md 第 9 節第 88、91、99、114、115 條。
const span = (from, to) => Object.freeze([from, to]);

// 圖資大樓的牆色、深藍窗框、藍玻璃、紅磚壁柱：規則見 docs/技術規範.md 第 9 節第 141 條（照 campus_2）。
// 窗框改白、牆色見 docs/技術規範.md 第 9 節第 157 條「圖資大樓窗框與牆色」。
const LIB_PAINT = Object.freeze({ frame: "frameWhite", glass: "glassBlue" });

export const BLOCK_COLORS = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 169 條「圖資大樓」（campus_9、campus_11：白到淺藍灰）。
  libGrey: 0xc8cdd1,
  libJoint: 0x9ba1a6,
  libFin: 0xb9bfc4,
  frameNavy: 0x26365a,
  glassBlue: 0x58799b,
  brickTile: 0xbb7056,
  frameWhite: 0xf3f2ee,
  glassPale: 0x8597a2,
  roofGrey: 0x80868a,
  arcBeige: 0xc4b3a1,
  arcBay: 0xde9670,
  arcBayStain: 0xb5785a,
  arcCoping: 0x9f978d,
  arcStain: 0x9b8f83,
  arcStainPale: 0xb0a294,
  arcPipe: 0x9a6650,
  arcLedge: 0xb1aba0,
  arcRib: 0xb87d6b,
  arcPier: 0xd8cfc3,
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
  // 見 docs/技術規範.md 第 9 節第 163 條「科學館西南段」。
  sciPink: 0xebaa8a,
  // 見 docs/技術規範.md 第 9 節第 227 條「科學館臨路面」。
  sciStain: 0x9d7a69,
  sciTin: 0x77726d,
  sciVent: 0x5c6164,
  // 見 docs/技術規範.md 第 9 節第 171 條「第三輪」（旅館主樓、弧形玻璃樓）。
  hotelWall: 0xefe5d5,
  hotelShade: 0xd2c6b5,
  hotelCoping: 0xe6e1d8,
  hotelStone: 0xb99c88,
  hotelTile: 0xa8806e,
  hotelSash: 0x3b4144,
  // 見 docs/技術規範.md 第 9 節第 214 條「第二輪：深灰樓」。
  greyTimber: 0x46484a,
  greyBatten: 0x24272a,
  greySkirt: 0x9a9d8e,
  canopyTeal: 0x3f8d92,
  canopyBlue: 0x5fa6cf,
  hallPurple: 0xaaa2ab,
  hallWhite: 0xeceae4,
  hallCream: 0xd9cdb8,
  hallShade: 0x8b8f8e,
  hallSoffit: 0xd2cdbd,
  hallBrick: 0x8e6a5c,
  hallGlobe: 0xe8dfc4,
  pergolaWood: 0x4a3930,
  vineDark: 0x3a5229,
  vineOlive: 0x6d7a45,
  lampBlack: 0x24282a,
  lampGlass: 0xcfd2cc,
  gateSheet: 0x9aa4ac,
  pipeGrey: 0xb9bdbd,
  poolGreen: 0x9fb291,
  poolFilm: 0xb6c3b4,
  poolDark: 0x33302c,
  glassHotel: 0x55656e,
  glassHotelSky: 0x65808f,
  glassHotelDark: 0x3c474d,
  glassHotelTeal: 0x587074,
  glassHotelCurtain: 0x95aea8,
  glassAqua: 0x4d9c93,
  glassAquaPale: 0x6fb3a9,
  glassAquaDeep: 0x357a7d,
  glassAquaSky: 0x4c8ea8,
});

// 第 143 條：綜合大樓淺綠玻璃圓柱樓梯間（不投影）、入口白色小磁磚圓柱。
export const BLOCK_SKINS = Object.freeze({
  brickTile: Object.freeze({ texture: "brick_4", meters: 0.75, gain: 1.05, normal: 2.4 }),
  // also 見 docs/技術規範.md 第 9 節第 171 條「第三輪：玻璃分色」。
  glassGreen: Object.freeze({ texture: null, pane: true, meters: 1, roughness: 0.22, gain: 1.0, shadow: false, also: Object.freeze(["glassHotel", "glassHotelSky", "glassHotelDark", "glassHotelTeal", "glassHotelCurtain", "glassAqua", "glassAquaPale", "glassAquaDeep", "glassAquaSky", "glassBlue", "glassPale"]) }),
  // 科學館的粉色牆整組提亮，見 docs/技術規範.md 第 9 節第 227 條「科學館臨路面」。
  sciPink: Object.freeze({ gain: 1.5, also: Object.freeze(["arcBay", "arcRib", "arcBayStain>arcBay", "sciStain>sciPink"]) }),
  hexGlass: Object.freeze({ texture: null, pane: true, meters: 1, roughness: 0.25, gain: 1.0, shadow: false }),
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
  // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：圖資大樓」（H08、H09、campus_9：緩坡四坡頂、薄出簷；紅磚板在臨路面靠轉角；樓梯間灰面紅側）。
  roof: Object.freeze({ out: 1.35, fascia: 0.34, rise: 1.5, soffit: "hallSoffit" }),
  brick: Object.freeze({ u: span(0.3, 6.1), low: 0.4, out: 0.55 }),
  stair: Object.freeze({ x: span(9.5, 16.5), z: span(0, 6.5), top: 16.4, out: 0.5, side: 0.12, slot: Object.freeze({ from: 14.4, to: 15.6, inset: 0.8 }) }),
  joints: Object.freeze({ levels: Object.freeze([3.3, 6.9, 10.4]), height: 0.07, out: 0.03, material: "libJoint" }),
  // 樓梯間東北那一段：每層直立遮陽板（H08、campus_9 左側）。
  fins: Object.freeze({ from: 17.4, every: 1.55, width: 0.14, out: 0.75, storeyGap: 0.55, glass: "glassHotel", slab: 0.9, material: "libFin" }),
  bay: Object.freeze({ z: span(18.4, 25.6), out: 1.15, low: 3.4, high: 10.9, cap: Object.freeze({ out: 0.35, thick: 0.25 }), columns: 0.55 }),
  pilotis: Object.freeze({ z: span(17.6, 26.3), height: 3.4, proud: 0.02 }),
  entrance: Object.freeze({
    wall: Object.freeze({ proud: 0.02, top: 3.4 }),
    doors: Object.freeze({ u: 22, width: 2.6, height: 2.4, low: 0.02, frame: 0.1, mullion: 0.06, proud: Object.freeze([0.05, 0.06, 0.08]), paint: LIB_PAINT }),
    lites: Object.freeze({ us: Object.freeze([19.55, 24.45]), width: 1.7, height: 2.4, low: 0.02, frame: 0.1, mullion: 0.05, proud: Object.freeze([0.05, 0.06, 0.08]), paint: LIB_PAINT }),
    transom: Object.freeze({ low: 2.6, height: 0.5, width: 6.6 }),
  }),
  // 窗型、遮陽板、拿掉長向紅磚壁柱見 docs/技術規範.md 第 9 節第 169 條「圖資大樓」。
  window: Object.freeze({ width: 2.6, height: 1.6, sill: 1.0, frame: 0.12, mullion: 0.07, proud: Object.freeze([0.06, 0.08, 0.1]), paint: LIB_PAINT }),
  shade: Object.freeze({ over: 0.25, gap: 0.14, thick: 0.12, out: 0.6, material: "frameWhite" }),
  piers: null,
  longEvery: 3.6,
  longInset: 2.2,
  endColumns: Object.freeze([2.6, 6.6, 11.9, 15.3]),
  bayColumns: Object.freeze([20.4, 23.6]),
});

export const ARCADE_BLOCK = Object.freeze({
  height: 12.4,
  // 見 docs/技術規範.md 第 9 節第 166 條「科學館高拱」。
  every: 6.1,
  pier: 1.5,
  out: 0.35,
  arch: Object.freeze({ top: 10.6, segments: 16, lowSegments: 8 }),
  floors: Object.freeze([0, 3.6, 7.2]),
  window: Object.freeze({ width: 1.05, height: 1.25, sill: 1.0, frame: 0.08, proud: 0.05, slats: 6, slat: 0.035 }),
  pipes: Object.freeze({ every: 3, radius: 0.09, low: 0.4, out: 0.2 }),
  endWindows: 2,
  // 見 docs/技術規範.md 第 9 節第 171 條「第三輪：科學館」（wing＝西南挑簷格子段，main＝東北圓角長拱段；零件在 scienceFront.js）。
  road: Object.freeze({ wing: Object.freeze([Object.freeze({ kind: "eaves", to: null })]), main: Object.freeze([Object.freeze({ kind: "jars", to: null })]) }),
  // 見 docs/技術規範.md 第 9 節第 163 條「科學館西南段」（H11）、第 169 條「科學館立面分段」。
  grid: Object.freeze({
    every: 4.1,
    column: 0.55,
    pier: "frameWhite",
    wall: "sciPink",
    rows: Object.freeze([0, 3.1, 6.2, 9.3, 12.4]),
    slabs: Object.freeze([3.1, 6.2, 9.3]),
    slab: Object.freeze({ half: 0.16, material: "frameWhite" }),
    infill: 0.12,
    window: Object.freeze({ width: 2.3, height: 1.45, sill: 1.05, frame: 0.08, mullion: 0.06, proud: Object.freeze([0.05, 0.06, 0.08]), paint: Object.freeze({ frame: "frameWhite", glass: "glassPale" }) }),
    cooler: Object.freeze({ width: 0.82, low: 0.22, high: 0.8, out: 0.42, material: "louver" }),
    // campusFace 見 docs/技術規範.md 第 9 節第 171 條「科學館頂樓校內面」。
    attic: Object.freeze({ span: Object.freeze([14.74, 27.16]), rise: 3.7, back: 1.2, coping: 0.2, campusFace: true }),
  }),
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
    // 見 docs/技術規範.md 第 9 節第 171 條「科學館六角窗板接縫」（拆兩段後從接縫兩邊各半格起排，窗板節奏接續）。
    parts: Object.freeze({ wing: Object.freeze({ edge: "end", phase: 0 }), main: Object.freeze({ edge: "start", phase: 1 }) }),
  }),
});

// 規則見 docs/技術規範.md 第 9 節第 143 條（科學館館名：深色方牌金字，照 campus_7 由右往左讀「科學館」）。
// 第 169 條：科學館拆成兩段，館名只掛在 main 段，位置改從 main 段西南端量（原本 36、44、52）。
export const ARCADE_NAME = Object.freeze({ text: "館學科", at: Object.freeze([3, 11, 19]), size: 0.9, lift: 11.85, gap: 0.03, ground: 0x2d2723, ink: 0xc9a24e, roughness: 0.45, metalness: 0.4 });
