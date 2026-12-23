// 地點 meilunshan 的材質風化數字（擋土牆、路面、地表、小物）。規則見 docs/技術規範.md 第 9 節第 84、87、92 條。
import { WALL_ART } from "./meilunshanArt.js";

const pair = (a, b) => Object.freeze([a, b]);

export const WALL_WEATHER = Object.freeze({
  streak: Object.freeze({ columns: 1.6, stretch: 0.18, from: 0.45, to: 0.8, reach: 1.4, patch: 0.3, depth: 0.9, color: 0x66625a }),
  splash: Object.freeze({ height: 0.75, rag: 0.35, depth: 0.6, color: 0x6f675a }),
  moss: Object.freeze({ foot: 0.7, top: 0.3, scale: 1.3, from: 0.55, to: 0.78, depth: 0.55, color: 0x3f4a2a }),
  blot: Object.freeze({ scale: 0.22, range: pair(0.74, 1.02) }),
});

export const WALL_SKIN = Object.freeze({
  plaster: Object.freeze({ texture: "white_stucco_02", tile: 4.5, mean: 0.62, depth: 0.3 }),
  // 牆腳洗石子帶改用水泥嵌卵石貼圖（原本河石貼圖近看像塑膠顆粒）：見 docs/技術規範.md 第 9 節第 144 條。
  pebble: Object.freeze({ texture: "pebble_embedded_concrete", tile: 0.9, mean: 0.27, contrast: 0.8 }),
  // tint 見 docs/技術規範.md 第 9 節第 158、167 條。
  stone: Object.freeze({ texture: "pebble_embedded_concrete", tile: 0.9, tint: 0x9c9c99, gain: 3.6 }),
  bands: Object.freeze({
    period: 18, segment: 9, paint: 0.92, chip: 0.05, chipDepth: 0.16,
    blue: pair(0.05, 0.17), sage: pair(0.05, 0.16), sageFrom: 0.62,
    wash: Object.freeze({ at: 0.66, tilt: 0.4, width: 0.16, from: 0.4 }),
    colors: Object.freeze({ blue: 0x7488c4, sage: 0xa9b2bd, sand: 0xddd2bc, blush: 0xdcc8bb }),
  }),
  deep: Object.freeze({ foot: 0.38, swing: 0.5, blue: pair(0.03, 0.08), color: 0x3e4652 }),
  rubble: Object.freeze({ tile: 3.4, tint: 0x857d70, gain: 1.75, calm: Object.freeze({ size: 0.05, from: 0.25, to: 0.9, share: 0.6, wide: 2.6, bump: 0.08 }), growth: Object.freeze({ scale: 0.32, top: 0.45, from: 0.68, edge: 0.3, leaf: 2.4, leafGain: 1.5, relief: 0.25, dark: 0x27321b, light: 0x56683a }) }),
  // C28 民宅院子的亂石砌擋土牆（見 docs/技術規範.md 第 9 節第 132 條）。
  masonry: Object.freeze({
    // 第 150 條：照 E1、E3、C28 是深灰圓卵石砌在深色灰漿裡，改用卵石貼圖、層縫變細變暗（原本切石一層層像疊板）。
    texture: "cobblestone_floor_08", course: 0.42, tilt: 0.9, wander: 2.6, sizes: pair(1.5, 2.1), seam: 0.01, mortar: 0x4a4843,
    // 第 147 條：relief 0.25→0.1（路口石島在大太陽下近看一片黑白雜點）；第 150 條：0.1→0（層與層交界凹凸跳動成一道道亮白橫線）。
    // 第 161 條：照 E1、E3、F3 卵石本身偏淺灰褐（灰漿才是深色），tint 0x83817b→0x9a958a、gain 0.95→1.05。
    tint: 0x9a958a, gain: 1.05, patch: pair(0.82, 1.08), patchScale: 1.7, relief: 0.0,
    weep: Object.freeze({ every: 2.2, at: 0.38, radius: 0.045, color: 0x1b1a18, reach: 0.45, stain: 0.35 }),
    weeds: Object.freeze({ scale: 1.6, from: 0.35, edge: 0.12, reach: 0.9, dark: 0x2f3a20, light: 0x5d6b3a }),
  }),
  // 程式畫的彩繪（新興路北側大彩繪、美崙山公園字牆）：見 docs/技術規範.md 第 9 節第 140 條。
  art: WALL_ART,
  dim: pair(0.86, 1.0),
  dimScale: 0.12,
  bump: Object.freeze({ depth: 0.5, fade: pair(5, 14) }),
  // stone 凹凸減半（北側石牆斜看一片雜訊）：見 docs/技術規範.md 第 9 節第 144 條。
  relief: Object.freeze({ plaster: 0, pebble: 0.6, stone: 0.6, grout: -0.3 }),
  // 第二輪材質（見 docs/技術規範.md 第 9 節第 116 條）：施工縫每 10 公尺、牆頂崩角、牆腳濕痕、素面牆雨痕。
  aged: Object.freeze({
    joint: Object.freeze({ every: 10, width: 0.02, depth: 0.35, relief: 0.4, runWidth: 0.14, runReach: 1.1, runDepth: 0.3 }),
    edge: Object.freeze({ scale: 5, patch: 0.6, from: 0.62, reach: 0.035, color: 0x8e8b83, relief: -0.5 }),
    damp: Object.freeze({ height: 0.4, rag: 0.3, patch: 0.3, from: 0.35, depth: 0.22, roughness: 0.32 }),
    plain: Object.freeze({ columns: 2.4, from: 0.45, reach: 1.2, depth: 0.32 }),
  }),
});


export const HILL_ASPHALT = Object.freeze({
  narrow: pair(2.6, 3.4),
  // 新興路等大路的舊化與補丁加重（近看太新太勻）：見 docs/技術規範.md 第 9 節第 144 條。
  street: 0.55,
  fade: pair(14, 40),
  grey: 0.35,
  oxide: 0xaaaaa6,
  edge: Object.freeze({ rag: 1.6, ragWidth: 0.5 }),
  alligator: Object.freeze({ scale: 2.6, line: 0.09, patch: 0.3, from: 0.55, to: 0.8, edge: 1.2, depth: 0.5 }),
  damp: Object.freeze({ scale: 0.18, depth: 0.16 }),
  // 見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
  dark: Object.freeze({ zones: Object.freeze([Object.freeze({ at: pair(-84, 96), radius: 17 }), Object.freeze({ at: pair(-71, 118), radius: 20 }), Object.freeze({ at: pair(-60, 138), radius: 16 })]), blend: 4, tone: 0x4b4b4a, share: 0.92 }),
  leaves: Object.freeze({ texture: "scattered_leaves_009", tile: 2.2, tint: 0xaba595, edge: 1.4, scale: 0.7, from: 0.52, to: 0.85, inner: 0.5, innerBy: Object.freeze({ low: 0.3 }), street: 0.3, roughness: 0.95 }),
  clear: Object.freeze([Object.freeze({ at: pair(-102, 40), radius: 19 }), Object.freeze({ at: pair(-97, 71), radius: 15 }), Object.freeze({ at: pair(-75, 89), radius: 12 }), Object.freeze({ at: pair(-84, 96), radius: 14 }), Object.freeze({ at: pair(-71, 118), radius: 18 })]),
  moss: Object.freeze({ scale: 0.6, depth: 0.55, color: 0x4b5530 }),
  // 補丁（長方形、較新較黑、邊一圈接縫）與灌瀝青的裂縫（黑亮細線），見 docs/技術規範.md 第 9 節第 116 條。
  patches: Object.freeze({ cell: 9, size: pair(1.2, 3.2), share: 0.32, seam: 0.06, color: 0x4f4d49, depth: 0.5, seamDepth: 0.35 }),
  // 灌縫寬度與霧面：見 docs/技術規範.md 第 9 節第 126 條。
  sealed: Object.freeze({ scale: 0.32, width: 0.04, from: 0.55, patch: 0.07, lane: 1.3, color: 0x1c1c1c, depth: 0.8, roughness: 0.95 }),
});

export const PAINT_WEAR = Object.freeze({ scale: 0.9, wornFrom: 0.25, wornTo: 0.6, worn: 0.85, dirt: 0.3 });

const layer = (texture, tile, far, tint, extra = {}) => Object.freeze({ texture, tile, far, tint, ...extra });
const floor = ({ grass, grassTint, grassFrom, dirtFrom, leafTint }) => Object.freeze({
  leaves: layer("scattered_leaves_009", 2.6, 2.9, leafTint),
  dirt: layer("ground_102", 3.2, 3.1, 0x695f51, { scale: 0.09, from: dirtFrom, to: dirtFrom + 0.18 }),
  grass: layer(grass, 2.3, 2.7, grassTint, { scale: 0.11, from: grassFrom, to: grassFrom + 0.3, share: 0.9 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.55, depth: 0.5 }),
  shade: pair(0.72, 1.06),
  shadeScale: 0.05,
  roughness: 0.96,
  bump: Object.freeze({ depth: 0.35, fade: pair(3, 10) }),
});

// own：見 docs/技術規範.md 第 9 節第 217 條。
export const FOREST_FLOOR = Object.freeze({ ...floor({ grass: "leafy_grass", grassTint: 0x8f9a72, grassFrom: 0.5, dirtFrom: 0.56, leafTint: 0x6c6858 }), own: true });
const PATCHY = Object.freeze({
  bare: Object.freeze({ scale: 0.16, from: 0.6, share: 0.7, tint: 0x857a68 }),
  dry: Object.freeze({ scale: 0.22, from: 0.45, share: 0.7, tint: 0xb8b08c }),
  clump: Object.freeze({ scale: 0.9, from: 0.62, depth: 0.55, relief: 1.5, color: 0x3e4a26 }),
  roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.16, light: pair(0.6, -0.8) }),
});
export const VERGE_FLOOR = Object.freeze({ ...floor({ grass: "grass_004", grassTint: 0x9aa684, grassFrom: 0.28, dirtFrom: 0.64, leafTint: 0x7a7a68 }), patchy: PATCHY, own: true });

export const SURFACE_GRIME = Object.freeze({
  key: "props",
  grain: Object.freeze({ texture: "concrete_wall_007", tile: 1.6, mean: 0.5, depth: 0.55, relief: 0.4 }),
  weather: Object.freeze({ ...WALL_WEATHER, streak: Object.freeze({ ...WALL_WEATHER.streak, columns: 3.5, stretch: 0.5, reach: 1000, depth: 0.6 }) }),
  zoneless: 50,
  topMoss: 0.55,
  bump: Object.freeze({ depth: 0.4, fade: pair(3, 9) }),
});

const skin = (key, grain, extra = {}) => Object.freeze({ ...SURFACE_GRIME, key, grain: Object.freeze(grain), ...extra });
const calmer = (depth) => Object.freeze({ ...SURFACE_GRIME.weather, streak: Object.freeze({ ...SURFACE_GRIME.weather.streak, depth }) });

// 牆頂欄杆與壓頂：柱與壓頂加雨痕、青苔與髒污（見 docs/技術規範.md 第 9 節第 111、116 條）。
const RAIL_GRIME = Object.freeze({ texture: "concrete_wall_007", tile: 1.2, mean: 0.5, depth: 0.35, relief: 0.3 });
// 第 153 條：柱與壓頂近看滿是黑雜點，柱的細紋與凹凸調淡、壓頂細紋放大調淡。
const POST_GRIME = Object.freeze({ ...RAIL_GRIME, depth: 0.16, relief: 0.06 });
const COPING_GRIME = Object.freeze({ ...RAIL_GRIME, tile: 2.6, depth: 0.2, relief: 0.08 });
export const RAIL_SKIN = Object.freeze({
  // 第 150 條：照 C31、C34 柱子是刷白的，提亮、雨痕減淡。
  post: Object.freeze({ texture: "white_stucco_02", tint: 0xf4f2ec, grime: skin("rail-post", POST_GRIME, { weather: calmer(0.25), topMoss: 0.5, bump: Object.freeze({ depth: 0.06, fade: pair(3, 9) }) }) }),
  bar: Object.freeze({ texture: "painted_metal_004", tint: 0x94453e, roughness: 0.65 }),
  coping: skin("wall-coping", COPING_GRIME, { weather: calmer(0.35), topMoss: 0.6, bump: Object.freeze({ depth: 0.08, fade: pair(3, 9) }) }),
});

// 小物四種材質：見 docs/技術規範.md 第 9 節第 87 條。
export const PROP_SKINS = Object.freeze({
  concrete: Object.freeze({ ...SURFACE_GRIME, roughness: 0.85, metalness: 0 }),
  // 第 147 條：涼亭木料與石桌椅的細紋減淡、凹凸只在 3 公尺內且變小，中距離不再滿是雜點。
  wood: skin("props-wood", { texture: "dark_wooden_planks", tile: 1.8, mean: 0.29, depth: 0.4, relief: 0.2, upright: true }, { roughness: 0.8, metalness: 0, topMoss: 0.35, weather: calmer(0.45), bump: Object.freeze({ depth: 0.07, fade: pair(1.5, 3) }) }),
  stone: skin("props-stone", { texture: "rock_tile_floor", tile: 2.6, mean: 0.55, depth: 0.35, relief: 0.3 }, { roughness: 0.78, metalness: 0, topMoss: 0.45, bump: Object.freeze({ depth: 0.2, fade: pair(1.5, 3) }) }),
  // C28 院子擋土牆頂的水泥矮牆：細紋淡、凹凸小（見 docs/技術規範.md 第 9 節第 132 條）。
  parapet: skin("props-parapet", RAIL_GRIME, { roughness: 0.88, metalness: 0, topMoss: 0.4, weather: calmer(0.45), bump: Object.freeze({ depth: 0.15, fade: pair(3, 9) }) }),
  // 第 153 條：涼亭屋面（原本用木料，近看底面一片粗雜紋）：漆面浪板、細紋淡、不加凹凸。
  roof: skin("props-roof", { texture: "painted_metal_004", tile: 2.4, mean: 0.45, depth: 0.1, relief: 0 }, { roughness: 0.6, metalness: 0.2, topMoss: 0.2, weather: calmer(0.3), bump: Object.freeze({ depth: 0, fade: pair(1.5, 3) }) }),
  metal: skin("props-metal", { texture: "painted_metal_004", tile: 0.9, mean: 0.45, depth: 0.22, relief: 0.15 }, { roughness: 0.38, metalness: 0.25, topMoss: 0, weather: calmer(0.3), bump: Object.freeze({ depth: 0.1, fade: pair(1.5, 3) }) }),
});

const slab = (size, jointDepth) => Object.freeze({
  size,
  joint: 0.03,
  jointDepth,
  fade: pair(12, 45),
  tone: pair(0.88, 1.08),
  stain: Object.freeze({ scale: 0.35, from: 0.55, depth: 0.3 }),
  weeds: Object.freeze({ width: 0.05, scale: 0.5, from: 0.5, color: 0x4f5a31 }),
  blot: pair(0.82, 1.04),
  blotScale: 0.08,
  bump: Object.freeze({ depth: 0.3, fade: pair(3, 10) }),
});

// 停車場切割縫：近看不要發黑；街景 C17 的縫很淡（見 docs/技術規範.md 第 9 節第 92、98 條）。
export const LOT_SLAB = Object.freeze({ ...slab(4, 0.06), weeds: Object.freeze({ width: 0.04, scale: 0.5, from: 0.62, color: 0x6a7449 }), bump: Object.freeze({ depth: 0, fade: pair(3, 10) }) });
// 見 docs/技術規範.md 第 9 節第 170、174 條。
export const OLD_LOT_SLAB = Object.freeze({ ...LOT_SLAB, tone: pair(0.9, 1.06), stain: Object.freeze({ scale: 0.45, from: 0.25, depth: 0.7 }), blot: pair(0.45, 1.25), blotScale: 0.4, weeds: Object.freeze({ width: 0.07, scale: 0.45, from: 0.48, color: 0x5c6640 }) });
// 殿前石板：花崗石小塊錯縫（貼圖自己的縫），不再另畫 1.6 公尺格線；深淺改成大片斑駁（見 docs/技術規範.md 第 9 節第 98 條）；兩色方格沿祠堂軸線（第 120 條）。
export const PLAZA_SLAB = Object.freeze({ ...slab(2.4, 0), joint: 0.001, tone: pair(0.97, 1.03), blot: pair(0.8, 1.06), blotScale: 0.14, weeds: Object.freeze({ width: 0.004, scale: 0.5, from: 2, color: 0x4f5a31 }), bump: Object.freeze({ depth: 0, fade: pair(3, 9) }), checker: Object.freeze({ size: 0.9, angle: -0.9399, tone: pair(0.7, 1.05), each: pair(0.94, 1.05), joint: 0.025, seam: 0.4 }) });

// 忠烈祠白色台基與台階：細紋淡、凹凸小，斜看台階不會變成雜訊（見 docs/技術規範.md 第 9 節第 96 條）。
// 牌樓柱與柱座：街景 C13、C16 是亮白色，不加石紋髒污；主殿台基是草坡（照 C18、C19；見 docs/技術規範.md 第 9 節第 98、102 條）。
export const SHRINE_PLASTER = Object.freeze({
  // 第 135 條：主殿牆與台基照 C19、C22 是亮白色，雨痕調淡。
  // 第 137 條：env 提高主殿牆在出簷陰影下吃到的環境光（只這種材質，不動全圖）。
  // 第 140 條：env 1.9→2.5（簷下牆仍比照片暗）。
  plaster: Object.freeze({ texture: "white_stucco_02", tint: 0xffffff, meters: 2.4, env: 2.5, grime: skin("shrine-stone", { texture: "concrete_wall_007", tile: 2.4, mean: 0.5, depth: 0.15, relief: 0.15 }, { weather: calmer(0.2), topMoss: 0.2, bump: Object.freeze({ depth: 0.12, fade: pair(3, 9) }) }) }),
  // 第 153 條：一張貼圖 3 公尺時灰泥顆粒放大成約 3 公分（近看像爆米花），改 1.2 公尺。
  gatePost: Object.freeze({ texture: "white_stucco_02", tint: 0xffffff, meters: 1.2 }),
  // 第 147 條：中間御路石改白色花崗石＋近看石紋凹凸，不再是一片平的米色板。第 153 條：凹凸太深像一堆碎石，調淺。
  rampStone: Object.freeze({ texture: "white_stucco_02", tint: 0xe2ded3, meters: 2.4, grime: skin("shrine-ramp", { texture: "concrete_wall_007", tile: 3.2, mean: 0.5, depth: 0.15, relief: 0.1 }, { weather: calmer(0.3), topMoss: 0.25, bump: Object.freeze({ depth: 0.08, fade: pair(3, 10) }) }) }),
  // 見 docs/技術規範.md 第 9 節第 174 條。
  sideStone: Object.freeze({ texture: "white_stucco_02", tint: 0xb0ada3, meters: 2.4, grime: skin("shrine-side-steps", { texture: "concrete_wall_007", tile: 2.6, mean: 0.5, depth: 0.35, relief: 0.12 }, { weather: calmer(0.6), topMoss: 0.55, bump: Object.freeze({ depth: 0.08, fade: pair(3, 10) }) }) }),
  lacquer: Object.freeze({ texture: "painted_metal_004", tint: 0xb07a72, meters: 2.2 }),
  // 見 docs/技術規範.md 第 9 節第 170 條。
  glazeTile: Object.freeze({ texture: "grey_roof_tiles", tint: 0xff9a45, meters: 2.4 }),
  // 見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
  glazeEdge: Object.freeze({ texture: "white_stucco_02", tint: 0xc9652f, meters: 1.2 }),
  bracketRed: Object.freeze({ texture: "white_stucco_02", tint: 0x8c3426, meters: 1.2 }),
  doorDark: Object.freeze({ texture: "white_stucco_02", tint: 0x1b1a1a, meters: 1.2 }),
  windowGold: Object.freeze({ texture: "white_stucco_02", tint: 0x8f8455, meters: 1.2 }),
  lintelBlue: Object.freeze({ texture: "white_stucco_02", tint: 0x5f86ad, meters: 1.2 }),
  gableBlue: Object.freeze({ texture: "white_stucco_02", tint: 0x8eaac2, meters: 1.2 }),
  green: Object.freeze({ texture: "white_stucco_02", tint: 0x3f7a72, meters: 1.2 }),
  soffit: Object.freeze({ texture: "white_stucco_02", tint: 0x34504c, meters: 1.2 }),
  // 第 147 條：草坡的凹凸與深淺減半，近看不再像起毛的地毯。
  // 第 153 條：近看整片同一種鮮綠像絨布，色調降飽和、大片深淺加重。
  lawnBank: Object.freeze({ texture: "grass_006", tint: 0x8f9c66, meters: 1.1, grime: skin("shrine-lawn", { texture: "grass_004", tile: 5.5, mean: 0.5, depth: 0.65, relief: 0.15 }, { weather: calmer(0), topMoss: 0.3, bump: Object.freeze({ depth: 0.08, fade: pair(3, 9) }) }) }),
});

// 公園步道（path）照 E8 是灰色 I 形連鎖磚，不再是一片素面淺灰：見 docs/技術規範.md 第 9 節第 150 條。
export const PARK_PATHS = Object.freeze({
  paving: Object.freeze({ texture: "concrete_pavers", tile: 1.3, tint: 0xc2c4c3 }),
  path: Object.freeze({ surface: "paving" }),
});

// 坡地建築露出的地基（推測：清水模板混凝土、模板分割縫與繫件孔，頂上一道深色壓帶接牆，壓帶顏色壓暗也蓋住牆腳交界的閃爍）：見 docs/技術規範.md 第 9 節第 150 條。
export const HILL_FOOTING = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 158 條。
  texture: "cobblestone_floor_08", tile: 1.8, tint: 0x9a978e, roughness: 0.92,
  cap: Object.freeze({ height: 0.28, tint: 0x75736c, line: Object.freeze({ width: 0.02, depth: 0.45 }) }),
});

export const HOUSE_WEAR_LOOK = Object.freeze({
  homeWalls: Object.freeze(["rectangular_facade_tiles", "white_stucco_02", "beige_wall_001", "tw_small_tile"]),
  home: Object.freeze({
    streak: Object.freeze({ from: 0.45, to: 0.82, columns: 2.6, stretch: 0.09, depth: 0.55, reach: 2.6 }),
    splash: Object.freeze({ height: 0.6, rag: 0.3, depth: 0.38 }),
    repaint: Object.freeze({ share: 0.4, reach: 6, width: 2.2, height: 2.6, tone: pair(0.86, 1.06) }),
  }),
});
