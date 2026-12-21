export const FURNITURE_METAL = Object.freeze({
  metal: Object.freeze({ color: 0x8d9296, roughness: 0.45, metalness: 0.7 }),
  darkMetal: Object.freeze({ color: 0x2d3033, roughness: 0.5, metalness: 0.5 }),
  glowRoughness: 0.4,
});

export const LAMP_SHAPE = Object.freeze({
  pole: Object.freeze({ top: 0.07, base: 0.1, sides: 8 }),
  arm: 0.07,
  armDrop: 0.05,
  head: Object.freeze([0.6, 0.1, 0.24]),
  headBack: 0.2,
  headDrop: 0.14,
  light: 0xfff0d0,
  lightGlow: 0.3,
});

// 見 docs/技術規範.md 第 9 節第 176 條「193 縣道路燈」：CITY.extraLamps 設 curve 的燈，燈臂是從桿頂往外彎的四分之一圓（半徑、段數），燈頭接在臂尾。
export const CURVED_LAMP = Object.freeze({ radius: 1.5, segments: 5, head: Object.freeze([0.55, 0.12, 0.22]), headTilt: 0.08 });

export const SIGNAL_SHAPE = Object.freeze({
  lens: Object.freeze({ radius: 0.13, depth: 0.05, sides: 12, front: 0.14 }),
  pole: Object.freeze({ top: 0.09, base: 0.11, sides: 8, extra: 0.4 }),
  arm: Object.freeze({ length: 3.2, thick: 0.09, rise: 0.25 }),
  housing: Object.freeze({ size: Object.freeze([1.25, 0.42, 0.24]), at: 2.6 }),
  lamps: Object.freeze([
    Object.freeze({ color: 0x2fd47a, glow: 1.6, at: 2.2 }),
    Object.freeze({ color: 0x6b5a1e, glow: 0.05, at: 2.6 }),
    Object.freeze({ color: 0x6b2420, glow: 0.05, at: 3.0 }),
  ]),
});

export const VENDING_SHAPE = Object.freeze({
  darkRoughness: 0.6,
  body: Object.freeze({ roughness: 0.4, metalness: 0.2 }),
  shelf: Object.freeze({ width: 0.84, height: 0.035, depth: 0.03, shift: -0.05, proud: 0.012 }),
  panel: Object.freeze({ width: 0.86, height: 0.5, depth: 0.02, shift: -0.04, at: 0.68, glow: 0.9 }),
  coinSlot: Object.freeze({ width: 0.14, height: 0.3, depth: 0.035, shift: 0.4, at: 0.36 }),
  tray: Object.freeze({ width: 0.6, height: 0.09, depth: 0.035, shift: -0.1, at: 0.12 }),
  price: Object.freeze({ width: 0.5, height: 0.035, depth: 0.04, shift: -0.1, at: 0.38, glow: 0.5 }),
});

export const EXPRESSWAY_LOOK = Object.freeze({
  laneShare: 0.5,
  parapet: 1,
  concrete: 0x8b8b88,
  roughness: 0.9,
});

export const FURNITURE_PLACING = Object.freeze({
  seed: Object.freeze({ area: 7919, snap: 3, column: 31, mapped: 104729 }),
  salt: Object.freeze({ bushSpot: 80, bushYaw: 84, bushScale: 85, bushTint: 86, treeSpot: 90, treeYaw: 5, treeScale: 6, treeTint: 8 }),
  bushScale: Object.freeze({ least: 0.7, spread: 0.8 }),
});
