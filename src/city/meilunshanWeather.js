// 地點 meilunshan 的材質風化數字（擋土牆、路面、地表、小物）。規則見 docs/技術規範.md 第 9 節第 84、87、92 條。
const pair = (a, b) => Object.freeze([a, b]);

export const WALL_WEATHER = Object.freeze({
  streak: Object.freeze({ columns: 1.6, stretch: 0.18, from: 0.45, to: 0.8, reach: 1.4, patch: 0.3, depth: 0.9, color: 0x66625a }),
  splash: Object.freeze({ height: 0.75, rag: 0.35, depth: 0.45, color: 0x7a7060 }),
  moss: Object.freeze({ foot: 0.55, top: 0.3, scale: 1.3, from: 0.55, to: 0.78, depth: 0.55, color: 0x3f4a2a }),
  blot: Object.freeze({ scale: 0.22, range: pair(0.74, 1.02) }),
});

export const WALL_SKIN = Object.freeze({
  plaster: Object.freeze({ texture: "white_stucco_02", tile: 4.5, mean: 0.62, depth: 0.3 }),
  pebble: Object.freeze({ texture: "river_small_rocks", tile: 1.2, mean: 0.36, contrast: 1.0 }),
  stone: Object.freeze({ texture: "japanese_stone_wall", tile: 2.2, tint: 0x9c9a94, gain: 2.2 }),
  bands: Object.freeze({
    period: 18, segment: 9, paint: 0.92, chip: 0.05, chipDepth: 0.16,
    blue: pair(0.05, 0.17), sage: pair(0.05, 0.16), sageFrom: 0.62,
    wash: Object.freeze({ at: 0.66, tilt: 0.4, width: 0.16, from: 0.4 }),
    colors: Object.freeze({ blue: 0x7488c4, sage: 0xa9b2bd, sand: 0xd6c4a2, blush: 0xd8b3a3 }),
  }),
  deep: Object.freeze({ foot: 0.38, swing: 0.5, blue: pair(0.03, 0.08), color: 0x3d4245 }),
  rubble: Object.freeze({ tile: 3.4, tint: 0x857d70, gain: 1.75, calm: Object.freeze({ size: 0.05, from: 0.25, to: 0.9, share: 0.6, wide: 2.6, bump: 0.08 }), growth: Object.freeze({ scale: 0.32, top: 0.45, from: 0.68, edge: 0.3, leaf: 2.4, leafGain: 1.5, relief: 0.25, dark: 0x27321b, light: 0x56683a }) }),
  dim: pair(0.86, 1.0),
  dimScale: 0.12,
  bump: Object.freeze({ depth: 0.5, fade: pair(5, 14) }),
  relief: Object.freeze({ plaster: 0, pebble: 0.6, stone: 1.2, grout: -0.3 }),
});

export const RAIL_SKIN = Object.freeze({
  post: Object.freeze({ texture: "white_stucco_02", tint: 0xf4f2ea }),
  bar: Object.freeze({ texture: "painted_metal_004", tint: 0xa8574f, roughness: 0.5 }),
});

export const HILL_ASPHALT = Object.freeze({
  narrow: pair(2.6, 3.4),
  street: 0.35,
  fade: pair(14, 40),
  grey: 0.35,
  oxide: 0xb4b0a6,
  edge: Object.freeze({ rag: 1.6, ragWidth: 0.5 }),
  alligator: Object.freeze({ scale: 2.6, line: 0.09, patch: 0.3, from: 0.55, to: 0.8, edge: 1.2, depth: 0.6 }),
  damp: Object.freeze({ scale: 0.18, depth: 0.16 }),
  leaves: Object.freeze({ texture: "scattered_leaves_009", tile: 2.2, tint: 0xd2c8ae, edge: 1.4, scale: 0.7, from: 0.52, to: 0.85, inner: 0.85, innerBy: Object.freeze({ low: 0.3 }), street: 0.3, roughness: 0.95 }),
  clear: Object.freeze([Object.freeze({ at: pair(-102, 40), radius: 19 }), Object.freeze({ at: pair(-97, 71), radius: 15 }), Object.freeze({ at: pair(-75, 89), radius: 12 })]),
  moss: Object.freeze({ scale: 0.6, depth: 0.55, color: 0x4b5530 }),
});

export const PAINT_WEAR = Object.freeze({ scale: 0.9, wornFrom: 0.25, wornTo: 0.6, worn: 0.85, dirt: 0.3 });

const layer = (texture, tile, far, tint, extra = {}) => Object.freeze({ texture, tile, far, tint, ...extra });
const floor = ({ grass, grassTint, grassFrom, dirtFrom, leafTint }) => Object.freeze({
  leaves: layer("scattered_leaves_009", 2.6, 2.9, leafTint),
  dirt: layer("ground_102", 3.2, 3.1, 0x857563, { scale: 0.09, from: dirtFrom, to: dirtFrom + 0.18 }),
  grass: layer(grass, 2.3, 2.7, grassTint, { scale: 0.11, from: grassFrom, to: grassFrom + 0.3, share: 0.9 }),
  tuft: Object.freeze({ scale: 1.6, from: 0.55, depth: 0.5 }),
  shade: pair(0.72, 1.06),
  shadeScale: 0.05,
  roughness: 0.96,
  bump: Object.freeze({ depth: 0.35, fade: pair(3, 10) }),
});

export const FOREST_FLOOR = floor({ grass: "leafy_grass", grassTint: 0x8f9a72, grassFrom: 0.5, dirtFrom: 0.56, leafTint: 0x8a8670 });
const PATCHY = Object.freeze({
  bare: Object.freeze({ scale: 0.16, from: 0.6, share: 0.85, tint: 0x8c7b66 }),
  dry: Object.freeze({ scale: 0.22, from: 0.45, share: 0.7, tint: 0xc8b98a }),
  clump: Object.freeze({ scale: 0.9, from: 0.62, depth: 0.55, relief: 1.5, color: 0x3e4a26 }),
  roll: Object.freeze({ scale: 0.12, step: 0.5, depth: 0.16, light: pair(0.6, -0.8) }),
});
export const VERGE_FLOOR = Object.freeze({ ...floor({ grass: "grass_004", grassTint: 0x9aa684, grassFrom: 0.28, dirtFrom: 0.64, leafTint: 0x9a9678 }), patchy: PATCHY });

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

// 小物四種材質：見 docs/技術規範.md 第 9 節第 87 條。
export const PROP_SKINS = Object.freeze({
  concrete: Object.freeze({ ...SURFACE_GRIME, roughness: 0.85, metalness: 0 }),
  wood: skin("props-wood", { texture: "dark_wooden_planks", tile: 1.1, mean: 0.29, depth: 0.85, relief: 0.6, upright: true }, { roughness: 0.8, metalness: 0, topMoss: 0.35, weather: calmer(0.45) }),
  stone: skin("props-stone", { texture: "rock_tile_floor", tile: 2.6, mean: 0.55, depth: 0.7, relief: 0.8 }, { roughness: 0.78, metalness: 0, topMoss: 0.45 }),
  metal: skin("props-metal", { texture: "painted_metal_004", tile: 0.9, mean: 0.45, depth: 0.22, relief: 0.15 }, { roughness: 0.38, metalness: 0.25, topMoss: 0, weather: calmer(0.3) }),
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
export const LOT_SLAB = Object.freeze({ ...slab(4, 0.06), weeds: Object.freeze({ width: 0.04, scale: 0.5, from: 0.62, color: 0x6a7449 }), bump: Object.freeze({ depth: 0.05, fade: pair(3, 10) }) });
// 殿前石板：花崗石小塊錯縫（貼圖自己的縫），不再另畫 1.6 公尺格線；深淺改成大片斑駁（見 docs/技術規範.md 第 9 節第 98 條）。
export const PLAZA_SLAB = Object.freeze({ ...slab(2.4, 0), joint: 0.001, tone: pair(0.97, 1.03), blot: pair(0.8, 1.06), blotScale: 0.14, weeds: Object.freeze({ width: 0.004, scale: 0.5, from: 2, color: 0x4f5a31 }), bump: Object.freeze({ depth: 0, fade: pair(3, 9) }) });

// 忠烈祠白色台基與台階：細紋淡、凹凸小，斜看台階不會變成雜訊（見 docs/技術規範.md 第 9 節第 96 條）。
// 牌樓柱與柱座：街景 C13、C16 是亮白色，不加石紋髒污；主殿台基是草坡（照 C18、C19；見 docs/技術規範.md 第 9 節第 98、102 條）。
export const SHRINE_PLASTER = Object.freeze({
  plaster: Object.freeze({ texture: "white_stucco_02", tint: 0xf2efe8, meters: 2.4, grime: skin("shrine-stone", { texture: "concrete_wall_007", tile: 2.4, mean: 0.5, depth: 0.25, relief: 0.15 }, { bump: Object.freeze({ depth: 0.12, fade: pair(3, 9) }) }) }),
  gatePost: Object.freeze({ texture: "white_stucco_02", tint: 0xffffff, meters: 3 }),
  lawnBank: Object.freeze({ texture: "grass_006", tint: 0xb2c27c, meters: 1.1, grime: skin("shrine-lawn", { texture: "grass_004", tile: 5.5, mean: 0.5, depth: 0.5, relief: 0.3 }, { weather: calmer(0), topMoss: 0.3, bump: Object.freeze({ depth: 0.2, fade: pair(3, 9) }) }) }),
});

export const HOUSE_WEAR_LOOK = Object.freeze({
  homeWalls: Object.freeze(["rectangular_facade_tiles", "white_stucco_02", "beige_wall_001", "tw_small_tile"]),
  home: Object.freeze({
    streak: Object.freeze({ from: 0.45, to: 0.82, columns: 2.6, stretch: 0.09, depth: 0.42, reach: 2.6 }),
    splash: Object.freeze({ height: 0.6, rag: 0.3, depth: 0.38 }),
    repaint: Object.freeze({ share: 0.4, reach: 6, width: 2.2, height: 2.6, tone: pair(0.86, 1.06) }),
  }),
});
