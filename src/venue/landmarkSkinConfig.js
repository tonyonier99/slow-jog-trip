// 規則見 docs/技術規範.md 第 9 節第 27、29、30 條。
export const SKIN_KEYS = Object.freeze({
  brick: "skinBrick",
  podium: "skinPodium",
  cream: "skinCream",
  window: "skinWindow",
  pane: "skinPane",
  curtain: "skinCurtain",
  shopfront: "skinShopfront",
  stained: "skinStained",
});

const WEATHER = Object.freeze({ streak: 0.16, streakScale: 0.9, streakStretch: 0.08, base: 0.3, baseReach: 1.2, patch: 0.1, patchScale: 0.08 });

export const LANDMARK_SKINS = Object.freeze({
  brick: Object.freeze({ texture: "rectangular_facade_tiles", tint: 0xffffff, meters: 1.1, gain: 1.7, weather: WEATHER, stripes: Object.freeze({ red: 0xa25c4c, light: 0xd9c8b4, every: 0.9, lightShare: 0.44, soft: 0.03 }) }),
  podium: Object.freeze({ texture: "brick_wall_001", tint: 0x9c5044, meters: 1.4, gain: 1.5, weather: WEATHER }),
  cream: Object.freeze({ texture: "white_stucco_02", tint: 0xd2b88c, meters: 2.5, gain: 1, weather: WEATHER }),
  stained: Object.freeze({ texture: "concrete_wall_008", tint: 0xbcc0bf, meters: 3, gain: 1.4, weather: Object.freeze({ streak: 0.55, streakScale: 0.55, streakStretch: 0.05, base: 0.25, baseReach: 1.2, patch: 0.16, patchScale: 0.07 }) }),
  window: Object.freeze({ cell: Object.freeze([1.4, 3.6]), clear: 0x3c4246, coated: 0x5e6e78, coatedShare: 0.35, roughness: Object.freeze([0.03, 0.18]), tilt: 0.05, blinds: 0.2, curtains: 0.12, curtainTone: 0xa8a090, room: 0.05, slats: 14, litGroup: Object.freeze([2, 1]), litGlow: 1 }),
  pane: Object.freeze({ clear: 0x464c50, coated: 0x6a7a84, coatedShare: 0.3, roughness: Object.freeze([0.03, 0.16]), tilt: 0.05, blinds: 0.22, curtains: 0.2, curtainTone: 0xc9c2b2, room: 0.05, slats: 14, litGroup: Object.freeze([1, 1]), litGlow: 1, frame: Object.freeze({ color: 0xe8e8e2, side: 0.07, top: 0.05, mullion: 0.03, transom: 0.68, headShade: 0.25 }) }),
  curtain: Object.freeze({ cell: Object.freeze([1.7, 0.9]), clear: 0x55636c, coated: 0x6a7c88, coatedShare: 0.25, roughness: Object.freeze([0.02, 0.06]), tilt: 0.008, blinds: 0.06, curtains: 0, curtainTone: 0xd8d0c0, room: 0.035, slats: 14, litGroup: Object.freeze([3, 4]), litGlow: 0.45 }),
  shopfront: Object.freeze({ cell: Object.freeze([2.4, 6.5]), clear: 0x353b3e, coated: 0x3f474c, coatedShare: 0.2, roughness: Object.freeze([0.02, 0.06]), tilt: 0.02, blinds: 0, curtains: 0, curtainTone: 0xd8d0c0, room: 0.09, slats: 14, litGroup: Object.freeze([2, 1]), litGlow: 0.7 }),
  night: Object.freeze({ share: 0.4, glow: 1.4 }),
  glassTrim: Object.freeze({ frameRoughness: 0.6, coveredNight: 1.8 }),
});
