// 出處：docs/技術規範.md 第 9 節第 12 條（美崙椰子樹）。
export const FAN_PALM = Object.freeze({
  trunk: Object.freeze({ height: Object.freeze([10, 14]), base: 0.32, foot: 0.08, mid: 0.2, top: 0.18, lean: Object.freeze([0, 0.5]), sides: 9, rings: 14, color: 0x8b8173, scar: 0.8 }),
  boot: Object.freeze({ length: 1.1, radius: 0.27, color: 0x6e5c46 }),
  crown: Object.freeze({
    leaves: 34,
    petiole: Object.freeze([0.8, 1.35]),
    fan: Object.freeze([0.85, 1.15]),
    spreadDeg: 210,
    rays: 14,
    fold: 0.07,
    inner: 0.5,
    outer: 0.82,
    droop: 0.32,
    tipDroop: 0.18,
    elevationDeg: Object.freeze([72, -48]),
    young: 0x58803a,
    old: 0x8a8a44,
    valley: 0.8,
    jitter: 0.12,
    petioleWidth: 0.07,
  }),
  low: Object.freeze({ leaves: 16, rays: 9, sides: 7 }),
  far: Object.freeze({ rays: 7, sides: 5 }),
  roughness: 0.82,
});

// 出處：docs/技術規範.md 第 9 節第 57 條（海岸路邊的椰子樹）。
export const COCONUT_PALM = Object.freeze({
  trunk: Object.freeze({ height: Object.freeze([8, 12.5]), base: 0.26, foot: 0.06, mid: 0.17, top: 0.14, lean: Object.freeze([1.2, 4.2]), sides: 8, rings: 18, color: 0x8d8576, scar: 0.84 }),
  crown: Object.freeze({
    fronds: 20,
    length: Object.freeze([4.2, 5.6]),
    elevationDeg: Object.freeze([58, -22]),
    droop: 0.55,
    hang: 0.55,
    segments: 8,
    leaflets: 3,
    leaflet: Object.freeze({ length: 1.05, width: 0.07, hang: 0.62 }),
    young: 0x4d7533,
    old: 0x8d8a45,
    under: 0.78,
    jitter: 0.14,
    rachis: 0x9a9a55,
  }),
  nuts: Object.freeze({ count: 7, radius: 0.13, drop: 0.35, spread: 0.32, color: 0x6f6a2c }),
  low: Object.freeze({ fronds: 9, segments: 4, leaflets: 1, sides: 5 }),
  far: Object.freeze({ segments: 4, sides: 5 }),
  roughness: 0.8,
  radius: 0.3,
});

// 規則見 docs/技術規範.md 第 9 節第 70 條。
export const PALM_LOD = Object.freeze({ near: 40, band: 6, margin: 4, refreshStep: 4, shadowReach: 110 });

const row = (from, to, count, scale = 1, fullOnly = false) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), count, scale, fullOnly });

export const PALM_ROWS = Object.freeze({
  fengchia: Object.freeze({
    coconut: Object.freeze([row([-183, -51.6], [-151, -51.2], 5)]),
    fan: Object.freeze([]),
    jitter: 0.8,
  }),
  meilun: Object.freeze({
    coconut: Object.freeze([row([209.4, -122.6], [-15.3, 119.1], 30)]),
    fan: Object.freeze([row([191.8, -127.9], [153.0, -86.2], 6, 0.42, true), row([-115.2, 49.6], [-52.3, 99.0], 4, 1, true)]),
    jitter: 2.6,
  }),
});
