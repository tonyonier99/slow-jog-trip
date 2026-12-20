// 規則見 docs/技術規範.md 第 9 節第 86、88、91、94、115 條。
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
  lampArm: 0xd8b545,
  tin: 0xc3c6c6,
  tinGreen: 0x7cc29a,
  tinPost: 0x8b9092,
  pitCurb: 0xbab6ad,
  utilityBox: 0x9fa4a2,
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

export const LAMP_POST = Object.freeze({ height: 8, yellow: 2.6, radius: Object.freeze([0.1, 0.07]), sides: 10, arm: Object.freeze({ reach: 2.4, rise: 1.1, thick: 0.08, segments: 6, lowSegments: 3 }), head: Object.freeze([1.1, 0.1, 0.26]), headTilt: 0.12, headShift: 0.3, radiusStop: 0.25 });

export const UTILITY_BOX = Object.freeze({ size: Object.freeze([0.9, 1.35, 0.45]), radius: 0.55 });

export const TIN_FENCE = Object.freeze({ height: 2.4, thick: 0.04, curb: Object.freeze([0.3, 0.15]), postEvery: 2.6, post: 0.07, meters: 1.2, gain: 1.15, stopEvery: 1, radius: 0.3 });

export const STREET_SKINS = Object.freeze({ props: Object.freeze({ texture: "white_stucco_02", meters: 2.5, roughness: 0.7 }), tin: Object.freeze({ texture: "corrugated_iron", roughness: 0.55 }) });

// 規則見 docs/技術規範.md 第 9 節第 125 條（民權路分隔島雙臂路燈，照 D01）。
export const MEDIAN_LAMP = Object.freeze({ height: 12 });
export const PALM_PIT =Object.freeze({ size: 1.4, curb: Object.freeze([0.12, 0.16]), soilLift: 0.1, grass: Object.freeze({ texture: "grass_004", tint: 0x8fae5a, meters: 1.2, roughness: 0.95 }) });

export const SCHOOL_STREET = Object.freeze({
  meilun: Object.freeze({
    cones: Object.freeze([at(113.57, -259.88), at(114.83, -258.90), at(110.77, -256.61), at(112.28, -255.30), at(113.80, -253.99), at(115.32, -252.69)]),
    chevrons: list({ at: at(101.03, -261.3), yaw: -2.232 }),
    lamps: list({ at: at(99.69, -259.42), yaw: 2.48, plain: true }, { at: at(165.98, -97.87), yaw: -0.749 }, { at: at(133.97, -63.47), yaw: -0.749 }, ...[at(-118.0, -0.4), at(-96.4, -27.9), at(-74.8, -55.4), at(-53.2, -82.9)].map((spot) => ({ at: spot, yaw: 2.47, plain: true, median: true }))),
    lampRows: list({ from: at(200.03, -134.47), to: at(297.41, -239.15), every: 32, yaw: -0.749 }, { from: at(142.8, -55.3), to: at(305.8, -231.4), every: 32, yaw: 2.393 }),
    boxes: list({ at: at(91.6, -249.1), yaw: 2.48 }),
    tins: Object.freeze([line([246.28, -311.42], [262.77, -331.52]), line([-116.22, 70.36], [-92.67, 88.87], [-49.62, 123.15], [-49.63, 128.82], [-73.13, 147.47], [-78.55, 140.25])]),
    tinSheets: Object.freeze([undefined, "tinGreen"]),
    palmPits: Object.freeze({ rows: Object.freeze([0, 1]), yaw: -0.749 }),
  }),
});
