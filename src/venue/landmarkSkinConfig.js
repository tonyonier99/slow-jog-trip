// 規則見 docs/技術規範.md 第 9 節第 26 條。
export const SKIN_KEYS = Object.freeze({
  brick: "skinBrick",
  cream: "skinCream",
  window: "skinWindow",
  curtain: "skinCurtain",
  shopfront: "skinShopfront",
});

export const LANDMARK_SKINS = Object.freeze({
  brick: Object.freeze({ texture: "rectangular_facade_tiles", tint: 0xc8785a, meters: 1.1, gain: 1.8 }),
  cream: Object.freeze({ texture: "white_stucco_02", tint: 0xe8d6b0, meters: 2.5, gain: 1 }),
  weather: Object.freeze({ streak: 0.16, streakScale: 0.9, streakStretch: 0.08, base: 0.3, baseReach: 1.2, patch: 0.1, patchScale: 0.08 }),
  window: Object.freeze({ cell: Object.freeze([1.4, 3.6]), clear: 0x3c4246, coated: 0x5e6e78, coatedShare: 0.35, roughness: Object.freeze([0.03, 0.18]), tilt: 0.05, blinds: 0.2, curtains: 0.12, curtainTone: 0xa8a090, room: 0.05, slats: 14 }),
  curtain: Object.freeze({ cell: Object.freeze([1.6, 1.8]), clear: 0x6d7f8c, coated: 0x748896, coatedShare: 0, roughness: Object.freeze([0.02, 0.04]), tilt: 0.006, blinds: 0.03, curtains: 0, curtainTone: 0xd8d0c0, room: 0.035, slats: 14 }),
  shopfront: Object.freeze({ cell: Object.freeze([2.4, 6.5]), clear: 0x353b3e, coated: 0x3f474c, coatedShare: 0.2, roughness: Object.freeze([0.02, 0.06]), tilt: 0.02, blinds: 0, curtains: 0, curtainTone: 0xd8d0c0, room: 0.09, slats: 14 }),
});
