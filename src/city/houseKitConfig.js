// 規則見 docs/技術規範.md 第 9 節第 67 條。
const list = (...items) => Object.freeze(items);

export const HOUSE_KIT = Object.freeze({
  folder: "assets/models/house_kit",
  layout: "house_kit.json",
  models: "house_kit.glb",
  texture: "house_kit",
  alphaCut: 0.5,
  signSurface: Object.freeze({ rough: 0.55, glow: 2.3 }),
  stretchEdge: 0.003,
  legacyTile: "paint",
  homeUses: list("house", "terrace", "apartments", "residential", "detached", "semidetached_house", "yes"),
  frame: Object.freeze({ light: "aluminum", dark: "darkFrame", tint: 0xffffff }),
  cage: Object.freeze({ depth: 0.3, margin: 0.08, lightShare: 0.7, hoodRise: 0.22, hoodReach: 0.12, plate: 0.03, hoodTints: list(0xe8e8e4, 0x9aa3a8, 0x4f7a96, 0xb8b2a6) }),
  cooler: Object.freeze({ drop: 0.22, gap: 0.04, tints: list(0xffffff, 0xf4f2ec, 0xe6e6e2), side: Object.freeze({ gap: 0.12, lift: -0.08 }) }),
  hood: Object.freeze({ tile: "awning", bracket: 0.03 }),
  balcony: Object.freeze({ solidShare: 0.45, rail: 1.05, slab: 0.14, post: 0.06, cap: 0.08, wallTile: "mosaic", railTile: "railing", slabTile: "concrete" }),
  awning: Object.freeze({ tile: "awning" }),
  pipe: Object.freeze({ size: 0.11, inset: 0.25, gap: 0.03, tile: "pvc", tints: list(0xffffff, 0xd8d6cc, 0x9aa0a4), elbow: 0.25 }),
  meter: Object.freeze({ share: 0.65, lift: 1.3, from: 0.35, minEdge: 3.2, span: 1.2 }),
  door: Object.freeze({
    share: 0.85,
    left: 0.08,
    right: 0.74,
    height: 2.2,
    proud: 0.05,
    unitWidth: 5,
    shopTop: 0.72,
    shopInset: 0.05,
    housing: Object.freeze({ height: 0.36, depth: 0.3, widen: 0.08 }),
    guide: Object.freeze({ width: 0.06, depth: 0.08 }),
    pull: Object.freeze({ size: list(0.16, 0.035), lift: 0.42, deep: 0.03 }),
    tile: "shutter",
    housingTile: "galvanized",
    tints: list(0xffffff, 0xe8ecee, 0xc8ccd0, 0xb9c4c8, 0xd8d2c4, 0x9aa4a8),
    minUnit: 2.6,
    shopRaise: Object.freeze({ share: 0.5, low: 0.4 }),
  }),
  canopy: Object.freeze({ share: 0.55, top: 3.05, drop: 0.45, reach: 0.95, tile: "roofTile", tints: list(0xffffff, 0xc9b8a6, 0x9fa6a2, 0x8a6f5c), edge: 0.06 }),
  plinth: Object.freeze({ tile: "terrazzo", height: 0.45, out: 0.03 }),
  roof: Object.freeze({ tankTint: 0xffffff, hutTile: "paint", copingTile: "concrete" }),
  shed: Object.freeze({ wallTile: "tin", rustTile: "tinRust", rustShare: 0.4 }),
  tank: Object.freeze({ model: "tank", legs: 0.42 }),
  salts: Object.freeze({ cageTone: 1201, hoodTone: 1202, coolerTone: 1203, solid: 1204, door: 1205, doorTone: 1206, canopy: 1207, canopyTone: 1208, meter: 1209, pipeTone: 1210, rust: 1211, raise: 1212 }),
});

// 見 docs/技術規範.md 第 9 節第 210 條：minerals 是粉刷、水泥類的格子；tiled 近看改用算出來的磁磚分割（圖集一格只有 128 像素）。
export const KIT_LOOK = Object.freeze({
  minerals: list("paint", "concrete", "terrazzo", "stain"),
  tiled: Object.freeze({
    mosaic: Object.freeze({ color: 0xe1ddd4, grout: 0.62, size: list(0.05, 0.05), joint: 0.0022, offset: 0, tone: 0.05 }),
    floorTile: Object.freeze({ color: 0xbcaf9c, grout: 0.4, size: list(0.3, 0.3), joint: 0.004, offset: 0, tone: 0.05 }),
  }),
});
