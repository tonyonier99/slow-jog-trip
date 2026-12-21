// 地點 meilunshan 擋土牆上用程式畫的彩繪（新興路北側大彩繪、美崙山公園字牆）的配色與比例。使用者特准的程式繪圖例外，規則見 docs/技術規範.md 第 9 節第 140 條。
const pair = (a, b) => Object.freeze([a, b]);
const spot = (x, h, size) => Object.freeze({ x, h, size });

// 新興路北側大彩繪（主題同街景 E7：人物側影、飛鳥、白浪；構圖與造型是自己設計的，不照街景描）。x 是一個循環裡的位置（0～1），h 是牆高比例（0 牆腳、1 牆頂）。
const MURAL = Object.freeze({
  period: 26,
  wallHeight: 2.3,
  // 方磚縫和磚面色差的強度（0 沒有、1 同一般馬賽克牆）與方磚邊長（公尺）：街景 E7 牆高約 2.3 公尺、直向約 11 塊磚。
  tiles: 0.5,
  tileSize: 0.21,
  // 磚縫顏色、人物大小、白浪帶：見 docs/技術規範.md 第 9 節第 144 條。
  grout: Object.freeze({ color: 0xc4c6c4, mix: 0.75 }),
  ground: 0x596064,
  blotch: Object.freeze({ count: 70, size: pair(0.02, 0.07), shades: Object.freeze([0x4f5559, 0x656c70, 0x5d6468]), alpha: 0.55 }),
  topBand: Object.freeze({ from: 0.93, color: 0xe2e0d8 }),
  waves: Object.freeze([
    Object.freeze({ level: 0.3, swing: 0.05, length: 0.23, phase: 0.1, fill: 0x8fb3c8, edge: 0xf2f1ea, edgeWidth: 0.05 }),
    Object.freeze({ level: 0.22, swing: 0.028, length: 0.31, phase: 0.55, fill: 0xebeae3, edge: 0xf7f6f0, edgeWidth: 0.02 }),
    Object.freeze({ level: 0.09, swing: 0.03, length: 0.11, phase: 0.3, fill: 0xd6e2e6, edge: 0xffffff, edgeWidth: 0.02 }),
  ]),
  curls: Object.freeze({ every: 0.085, radius: 0.045, width: 0.012, color: 0xf7f6f0, at: 0.31 }),
  figures: Object.freeze([
    Object.freeze({ x: 0.2, base: 0.1, height: 0.8, lean: 0.12, robe: 0xeee9dc, sash: 0xd98c72, hair: 0x2e2a28, skin: 0xe8c9a8 }),
    Object.freeze({ x: 0.64, base: 0.12, height: 0.76, lean: -0.1, robe: 0xf1ede2, sash: 0x7aa6c2, hair: 0x3a2f2a, skin: 0xe2c19e }),
  ]),
  birds: Object.freeze({
    colors: Object.freeze([0xf4f3ee, 0x9cc3d6, 0xdfe9ee]),
    width: 0.012,
    flock: Object.freeze([spot(0.32, 0.72, 0.03), spot(0.36, 0.8, 0.022), spot(0.4, 0.68, 0.026), spot(0.44, 0.78, 0.018), spot(0.47, 0.7, 0.02), spot(0.08, 0.82, 0.024), spot(0.11, 0.74, 0.017), spot(0.78, 0.76, 0.03), spot(0.83, 0.85, 0.021), spot(0.87, 0.71, 0.025), spot(0.92, 0.8, 0.018), spot(0.55, 0.86, 0.016)]),
  }),
});

// 美崙山公園字牆（街景 E5：白牆、五個深褐色字、牆腳淡藍波浪、兩側藍色圓樹）。x、h 同上，一面牆一個循環。
const NAMEPLATE = Object.freeze({
  wallHeight: 1.2,
  ground: 0xe7e5de,
  text: "美崙山公園",
  ink: 0x5a3d28,
  plaque: 0xd9d1bf,
  font: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", sans-serif',
  weight: 800,
  span: pair(0.24, 0.76),
  middle: 0.52,
  size: 0.38,
  wave: Object.freeze({ level: 0.14, swing: 0.035, length: 0.09, fill: 0x9bbfd3 }),
  trees: Object.freeze({ color: 0x3f74b0, trunk: 0x5c6b78, at: Object.freeze([0.07, 0.15, 0.85, 0.93]), crown: 0.11, top: 0.62, trunkWidth: 0.012 }),
});

export const WALL_ART = Object.freeze({
  pixels: Object.freeze([4096, 1024]),
  anisotropy: 8,
  seed: 140,
  mural: MURAL,
  nameplate: NAMEPLATE,
  // 名牌那面牆的長度（公尺）：字照這個長度排，見 MEILUNSHAN_GROUND.ledges 的 parkName。
  nameLength: 6.2,
  grain: 0.5,
});
