// 規則見 docs/技術規範.md 第 9 節第 43 條。
const list = (...items) => Object.freeze(items);

const SIGN_BAND = Object.freeze({ share: 0.8, low: 0.03, high: 0.24, inset: 0.04, rim: 0.05, glow: 0.35, colors: list(0xc7332b, 0x2a5aa8, 0xe0b52a, 0x2f7d4a, 0xeeeee8, 0xe06d2a, 0x7a3a8a, 0x1f2f45) });
const BLADE = Object.freeze({ share: 0.4, thick: 0.14, out: list(0.25, 1.05), from: 3.5, reach: 0.62, colors: list(0xc7332b, 0x2a5aa8, 0xe0b52a, 0x2f7d4a, 0xeeeee8, 0xe06d2a) });

const FENGCHIA_ROW = Object.freeze({
  uses: list("house", "terrace", "apartments"),
  splitUses: list("house", "terrace", "apartments"),
  maxLevels: 5,
  longShare: 0.6,
  unitTarget: 5,
  unitTargets: Object.freeze({ house: 5, terrace: 5, apartments: 7.5 }),
  unitRange: list(3.5, 8),
  maxUnits: 12,
  frontFlag: 0.25,
  pilaster: Object.freeze({ width: 0.12, shade: 0.84 }),
  tints: list(list(1, 1, 1), list(1.2, 0.78, 0.74), list(0.74, 0.88, 1.2), list(0.45, 0.46, 0.48), list(0.66, 0.48, 0.34), list(1.12, 1.06, 0.7), list(0.98, 1.05, 1.18), list(0.78, 1.02, 0.8)),
  wide: list(1, 0.78, 1.15),
  tall: list(1, 1.1, 0.9),
  maxWide: 0.9,
  maxTall: 0.62,
  garage: Object.freeze({ share: 0.75, left: 0.08, right: 0.74, high: 0.8 }),
  shopShutter: 0.55,
  shutterTones: list(0x8d9194, 0x6f7477, 0xa8aaa8, 0x47604f, 0x5d6e80),
  sign: SIGN_BAND,
  canopy: Object.freeze({ skip: 0.2, lift: list(-0.15, 0.3), gap: 0.08, colors: list(0x9ea3a5, 0x7d8f86, 0x5f7489, 0xd4d3cc, 0x8a6a52, 0xb8bcb8, 0x3f6e8c) }),
  blade: BLADE,
});

const FENGCHIA_LIT = Object.freeze({
  ...FENGCHIA_ROW,
  sign: Object.freeze({ ...SIGN_BAND, glow: 1.3 }),
  blade: Object.freeze({ ...BLADE, share: 0.7, glow: Object.freeze({ glow: 1.3, roughness: 0.4 }) }),
  arcadeLamps: Object.freeze({ every: 2.4, size: Object.freeze([1.2, 0.04, 0.12]), color: 0xfff2d6 }),
  shopGlow: Object.freeze({ bay: 3.2, gap: 0.35, low: 0.15, high: 2.55, inset: 0.3, color: 0x2f3439, material: Object.freeze({ glow: 1.1, roughness: 0.2, warm: 0xffd29a }) }),
});

const MEILUN_USES = list("house", "yes");

export const ROW_LOOK = Object.freeze({
  fengchia: FENGCHIA_LIT,
  meilun: Object.freeze({ ...FENGCHIA_ROW, uses: MEILUN_USES, splitUses: MEILUN_USES, unitTargets: Object.freeze({ house: 5, yes: 5 }), skipNamed: true, maxArea: 400 }),
});
