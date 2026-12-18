// 規則見 docs/技術規範.md 第 9 節第 86 條。
const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const STREET_COLORS = Object.freeze({
  cone: 0xe8622a,
  coneBand: 0xf2f1ec,
  coneFoot: 0x2b2b2b,
  chevronYellow: 0xf0c419,
  chevronBlack: 0x1e1e1e,
  cabinet: 0xe9bd22,
  poleYellow: 0xe8c021,
  poleGrey: 0xb7bbbd,
  lampHead: 0x8e9396,
  tin: 0xc3c6c6,
  tinPost: 0x8b9092,
  pitCurb: 0xbab6ad,
});

export const CONE = Object.freeze({ foot: Object.freeze([0.38, 0.03]), height: 0.7, base: 0.15, top: 0.025, band: Object.freeze([0.28, 0.42]), bandGrow: 0.006, sides: 12, radius: 0.22 });

export const CHEVRON = Object.freeze({
  cabinet: Object.freeze([0.6, 0.85, 0.42]),
  cabinetShift: -0.6,
  panel: Object.freeze([0.48, 1.05, 0.04]),
  lift: 0.2,
  stripe: 0.11,
  slope: 1,
  proud: 0.004,
  leg: 0.05,
  radius: 0.45,
});

export const LAMP_POST = Object.freeze({ height: 8, yellow: 2.6, radius: Object.freeze([0.1, 0.07]), sides: 10, arm: Object.freeze({ reach: 1.6, rise: 0.35, thick: 0.06 }), head: Object.freeze([0.75, 0.14, 0.3]), radiusStop: 0.25 });

export const TIN_FENCE = Object.freeze({ height: 2.4, thick: 0.04, curb: Object.freeze([0.3, 0.15]), postEvery: 2.6, post: 0.07, meters: 1.2, gain: 1.15, stopEvery: 1, radius: 0.3 });

export const STREET_SKINS = Object.freeze({ props: Object.freeze({ texture: "white_stucco_02", meters: 2.5, roughness: 0.7 }), tin: Object.freeze({ texture: "corrugated_iron", roughness: 0.55 }) });

export const PALM_PIT = Object.freeze({ size: 1.4, curb: Object.freeze([0.12, 0.16]), soilLift: 0.1, grass: Object.freeze({ texture: "grass_004", tint: 0x8fae5a, meters: 1.2, roughness: 0.95 }) });

export const SCHOOL_STREET = Object.freeze({
  meilun: Object.freeze({
    cones: Object.freeze([at(106.67, -265.78), at(107.93, -264.8), at(103.87, -262.51), at(105.38, -261.2), at(106.9, -259.89), at(108.42, -258.59)]),
    chevrons: list({ at: at(101.03, -261.3), yaw: -2.232 }),
    lamps: list({ at: at(99.69, -259.42), yaw: 2.48 }, { at: at(165.98, -97.87), yaw: -0.749 }, { at: at(133.97, -63.47), yaw: -0.749 }),
    tins: Object.freeze([line([246.28, -311.42], [262.77, -331.52])]),
    palmPits: Object.freeze({ rows: Object.freeze([0, 1]), yaw: -0.749 }),
  }),
});
