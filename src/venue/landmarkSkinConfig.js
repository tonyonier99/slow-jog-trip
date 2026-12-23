// 規則見 docs/技術規範.md 第 9 節第 27、29、30、32 條。
export const SKIN_KEYS = Object.freeze({
  brick: "skinBrick",
  podium: "skinPodium",
  cream: "skinCream",
  window: "skinWindow",
  pane: "skinPane",
  curtain: "skinCurtain",
  shopfront: "skinShopfront",
  stained: "skinStained",
  lobby: "skinLobby",
  tall: "skinTall",
});

const WEATHER = Object.freeze({ streak: 0.16, streakScale: 0.9, streakStretch: 0.08, base: 0.3, baseReach: 1.2, patch: 0.1, patchScale: 0.08 });
// 樓層與窗台高跟 renyanTowerConfig.js 的 floor、wall.window 同一組。
const SILL_DRIPS = Object.freeze({ every: 3.82, sill: 1.4, reach: 0.9, depth: 0.22, columns: 2.2 });

// 見 docs/技術規範.md 第 9 節第 216 條「人言大樓」：米色長條小磚，尺寸與分割縫是推測（照片看得到是磁磚面，數不出塊數）。
const SCAN_TILE = Object.freeze({
  tint: 0xd8e0e6,
  every: SILL_DRIPS.every,
  tile: Object.freeze({ size: Object.freeze([0.23, 0.06]), joint: 0.0045, grout: 0.7, tone: 0.07, offset: 0 }),
  seams: Object.freeze({ wide: 4.6, width: 0.009, shade: 0.5 }),
  lite: Object.freeze({ patch: 0.16, dirt: 0xb0a48c, reach: 0.8 }),
});

export const LANDMARK_SKINS = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 175 條「人言米色」：條紋紅往粉紅、淺條往白（B73、B22）。
  brick: Object.freeze({ texture: "rectangular_facade_tiles", tint: 0xffffff, meters: 1.1, gain: 3.4, weather: Object.freeze({ ...WEATHER, drips: SILL_DRIPS }), stripes: Object.freeze({ red: 0xd08c8c, light: 0xf2dcd6, every: 0.55, lightShare: 0.1, soft: 0.04 }) }),
  // 見 docs/技術規範.md 第 9 節第 159 條「人言米色」：B73 中段是淡米白，原本偏土黃；兩種米色一起調淡（推測）。
  podium: Object.freeze({ texture: "white_stucco_02", tint: 0xe3d6ba, meters: 2.5, gain: 1.06, weather: WEATHER }),
  // 見 docs/技術規範.md 第 9 節第 151 條「人言米色外牆」：粗顆粒灰泥在雨遮底板、近看滿是黑點，換成較平的米色牆面貼圖（推測）。
  // 見 docs/技術規範.md 第 9 節第 175 條「人言米色」：B73、B72 的端塔與中段是近白的米白，0xefe4cc 在遊戲裡偏卡其；第二輪再往冷白。
  cream: Object.freeze({ texture: "beige_wall_001", tint: 0xcadfff, meters: 3.5, gain: 2.7, weather: Object.freeze({ ...WEATHER, drips: Object.freeze({ ...SILL_DRIPS, depth: 0.16 }) }), scan: SCAN_TILE }),
// 見 docs/技術規範.md 第 9 節第 228 條「體育館水泥」：drips 的 sill 是每道水泥帶的上緣，水痕從那裡往下流。
  stained: Object.freeze({
    texture: "concrete_wall_008", tint: 0xb8bfc9, meters: 3, gain: 1.85,
    weather: Object.freeze({
      under: 0.6, streak: 0.42, streakScale: 0.9, streakStretch: 0.05, base: 0.25, baseReach: 1.2, patch: 0.2, patchScale: 0.12,
      clump: Object.freeze({ scale: 0.12, stretch: 0.6, from: 0.15, to: 0.55 }),
      moss: Object.freeze({ tint: 0xb9b48c, share: 0.35 }),
      drips: Object.freeze([[20.3, 3.0, 0.92], [19, 2.2, 0.88], [13.9, 1.1, 0.8], [9.6, 1.0, 0.8]].map(([sill, reach, depth]) => Object.freeze({ every: 100, sill, reach, depth, columns: 1.35 }))),
    }),
  }),
  window: Object.freeze({ cell: Object.freeze([1.4, 3.6]), clear: 0x3c4246, coated: 0x5e6e78, coatedShare: 0.35, roughness: Object.freeze([0.03, 0.18]), tilt: 0.05, blinds: 0.2, curtains: 0.12, curtainTone: 0xa8a090, room: 0.05, slats: 14, litGroup: Object.freeze([2, 1]), litGlow: 1 }),
  pane: Object.freeze({ clear: 0x6a7276, coated: 0x8d9ba3, coatedShare: 0.3, roughness: Object.freeze([0.03, 0.16]), tilt: 0.05, blinds: 0.55, curtains: 0.3, curtainTone: 0xe6e1d6, room: 0.05, slats: 14, litGroup: Object.freeze([1, 1]), litGlow: 1, frame: Object.freeze({ color: 0xe8e8e2, side: 0.07, top: 0.05, mullion: 0.03, transom: 0.68, headShade: 0.25 }) }),
  // 見 docs/技術規範.md 第 9 節第 159 條「體育館玻璃分格」：G4 一樓玻璃牆直框約 1.4 公尺一道、框是銀灰色（原本 1.8 公尺、近白）；人言中段玻璃同一組材質，一起變。
  curtain: Object.freeze({ cell: Object.freeze([1.4, 3.6]), clear: 0x9aa6ab, coated: 0xb7c0c3, coatedShare: 0.45, roughness: Object.freeze([0.04, 0.1]), tilt: 0.03, blinds: 0.06, curtains: 0, curtainTone: 0xd8d0c0, room: 0.02, slats: 14, litGroup: Object.freeze([3, 4]), litGlow: 0.45, frame: Object.freeze({ color: 0xa9adaf, side: 0.05, top: 0.06, mullion: 0, transom: 0.64, headShade: 0.1 }) }),
  // 見 docs/技術規範.md 第 9 節第 175 條「第三輪：北面」：B22 大窗由上到下是淺藍綠捲簾、一段亮帶、深色室內（bands：高度比例、顏色、反光）。
  tall: Object.freeze({ clear: 0x2b3431, coated: 0x38433f, coatedShare: 0.4, roughness: Object.freeze([0.03, 0.08]), tilt: 0.02, blinds: 0, curtains: 0, curtainTone: 0xd8d0c0, room: 0.06, slats: 14, litGroup: Object.freeze([1, 1]), litGlow: 0.8, bands: Object.freeze([Object.freeze({ from: 0.44, to: 0.6, color: 0x9fbcc8, metal: 0.25 }), Object.freeze({ from: 0.6, to: 1, color: 0x6e929c, metal: 0.45 })]), frame: Object.freeze({ color: 0xbfc3c8, side: 0.025, top: 0.012, mullion: 0.01, transom: 0.09, headShade: 0.2 }) }),
  shopfront: Object.freeze({ cell: Object.freeze([2.4, 6.5]), clear: 0x353b3e, coated: 0x3f474c, coatedShare: 0.2, roughness: Object.freeze([0.02, 0.06]), tilt: 0.02, blinds: 0, curtains: 0, curtainTone: 0xd8d0c0, room: 0.09, slats: 14, litGroup: Object.freeze([2, 1]), litGlow: 0.7 }),
  lobby: Object.freeze({ clear: 0x2c3236, coated: 0x343c41, coatedShare: 0.3, roughness: Object.freeze([0.02, 0.06]), tilt: 0.01, blinds: 0, curtains: 0, curtainTone: 0xd8d0c0, room: 0.1, slats: 14, litGroup: Object.freeze([1, 1]), litGlow: 0.8, frame: Object.freeze({ color: 0x3c3f41, side: 0.035, top: 0.03, mullion: 0.012, transom: 0.78, headShade: 0.1 }) }),
  night: Object.freeze({ share: 0.4, glow: 1.4 }),
  glassTrim: Object.freeze({ frameRoughness: 0.6, coveredNight: 1.8 }),
});
