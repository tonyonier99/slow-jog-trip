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
  // 見 docs/技術規範.md 第 9 節第 163 條「分隔島靠右標誌」。
  signBlue: 0x1d5aa8,
  signWhite: 0xf1f1ec,
  signBack: 0x8c9092,
  // 見 docs/技術規範.md 第 9 節第 163 條「東北巷米色浪板」（H02）。
  tinCream: 0xdbd3bb,
  // 見 docs/技術規範.md 第 9 節第 166 條「禁止迴轉牌」「停車場導桿」「導盲磚」。
  noTurnRed: 0xc8262b,
  signInk: 0x1b1b1b,
  bollardOrange: 0xec6a1e,
  tactile: 0xc9b98a,
});

// 見 docs/技術規範.md 第 9 節第 166 條「禁止迴轉牌」。
export const NO_U_TURN = Object.freeze({
  sign: Object.freeze({ radius: 0.3, ring: 0.055, thick: 0.02, lift: 4.1, sides: 24 }),
  arrow: Object.freeze({ outer: 0.11, inner: 0.06, leg: 0.12, head: 0.05, headLength: 0.07, proud: 0.004 }),
  slash: Object.freeze({ width: 0.05, turn: Math.PI / 4, proud: 0.008 }),
  bracket: Object.freeze({ size: Object.freeze([0.06, 0.06, 0.3]) }),
});

// 見 docs/技術規範.md 第 9 節第 166 條「號誌柱導標」。
export const POLE_BOARD = Object.freeze({ size: Object.freeze([0.3, 1.25, 0.03]), lift: 0.95, out: 0.2 });

// 見 docs/技術規範.md 第 9 節第 166 條「停車場導桿」。
export const BOLLARD = Object.freeze({ radius: 0.05, height: 0.8, base: Object.freeze([0.2, 0.04]), bands: Object.freeze([0.55, 0.65]), bandGrow: 0.004, sides: 10, every: 1.1, stop: 0.15 });

// 見 docs/技術規範.md 第 9 節第 166 條「導盲磚」。
export const TACTILE = Object.freeze({ width: 0.3, lift: 0.085 });

// 見 docs/技術規範.md 第 9 節第 163 條「分隔島靠右標誌」（H08：藍底白色斜箭頭圓牌＋下方黃黑導標，尺寸推測）。
export const KEEP_RIGHT = Object.freeze({
  pole: Object.freeze({ radius: 0.035, height: 2.25, sides: 8 }),
  sign: Object.freeze({ radius: 0.3, thick: 0.02, lift: 1.95, out: 0.05, sides: 20 }),
  arrow: Object.freeze({ length: 0.42, shaft: 0.075, head: 0.2, headLength: 0.15, turn: -Math.PI / 4, proud: 0.004 }),
  back: Object.freeze({ thick: 0.01, gap: 0.015 }),
  board: Object.freeze({ size: Object.freeze([0.3, 0.42, 0.03]), lift: 0.55 }),
  radius: 0.25,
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

// 見 docs/技術規範.md 第 9 節第 222 條「米色浪板圍籬」：真的有肋的浪板，沒有外露立柱；底下一排各自歪一點的路緣石。
export const RIB_FENCE = Object.freeze({
  sheet: "tinCream", smooth: 0.02, height: 2.65, pitch: 0.24, profile: Object.freeze([[0, 0], [0.13, 0], [0.15, 0.05], [0.215, 0.05]].map((spot) => Object.freeze(spot))),
  rows: Object.freeze([0, 0.3, 0.62, 1]), dent: Object.freeze({ out: 0.035, long: 1.9, tall: 2.2 }), lift: 0.12,
  stones: Object.freeze({ every: 1.02, size: Object.freeze([0.96, 0.15, 0.3]), out: 0.16, tilt: 0.035, turn: 0.05 }),
});

export const STREET_SKINS = Object.freeze({ props: Object.freeze({ texture: "white_stucco_02", meters: 2.5, roughness: 0.7 }), tin: Object.freeze({ texture: "corrugated_iron", roughness: 0.55 }) });

// 規則見 docs/技術規範.md 第 9 節第 125 條（民權路分隔島雙臂路燈，照 D01）。
// 見 docs/技術規範.md 第 9 節第 155 條「場地自己的路燈也發光」：drop 是燈頭底面比臂尾低多少公尺。
export const LAMP_LIGHT = Object.freeze({ share: 1, medianShare: 1.8, drop: 0.2 });
export const MEDIAN_LAMP = Object.freeze({ height: 12 });

export const SCHOOL_STREET = Object.freeze({
  meilun: Object.freeze({
    cones: Object.freeze([at(113.57, -259.88), at(114.83, -258.90), at(110.77, -256.61), at(112.28, -255.30), at(113.80, -253.99), at(115.32, -252.69), at(262.09, -317.24)]),
    chevrons: list({ at: at(101.03, -261.3), yaw: -2.232 }),
    // 見 docs/技術規範.md 第 9 節第 163 條「分隔島靠右標誌」（位置推測：校門口號誌柱往路口中心 1.6 公尺）。
    keepRight: list({ at: at(85.38, -260.96), yaw: 2.479 }, { at: at(102.91, -283.34), yaw: -0.667 }),
    lamps: list({ at: at(99.69, -259.42), yaw: 2.48, plain: true }, { at: at(165.98, -97.87), yaw: -0.749 }, { at: at(133.97, -63.47), yaw: -0.749 }, ...[at(-118.0, -0.4), at(-96.4, -27.9), at(-74.8, -55.4), at(-53.2, -82.9)].map((spot) => ({ at: spot, yaw: 2.47, plain: true, median: true }))),
    // 公園側那排路燈見 docs/技術規範.md 第 9 節第 163 條「193 縣道車道寬」。
    lampRows: list({ from: at(200.03, -134.47), to: at(297.41, -239.15), every: 32, yaw: -0.749 }, { from: at(143.44, -54.7), to: at(306.68, -230.58), every: 32, yaw: 2.393 }),    boxes: list({ at: at(91.6, -249.1), yaw: 2.48 }),
    // 見 docs/技術規範.md 第 9 節第 166 條（位置與朝向推測）。
    noUturn: list({ at: at(103.9, -284.6), yaw: -1.377 }),
    poleBoards: list({ at: at(103.9, -284.6), yaw: -1.377 }, { at: at(84.4, -259.7), yaw: -0.67 }),
    bollards: list({ from: at(61.32, -207.63), to: at(61.79, -205.97) }),
    tactile: Object.freeze([line([44.75, -190.34], [50.20, -197.17]), line([54.95, -194.02], [70.80, -213.89]), line([63.61, -207.85], [65.06, -206.69]), line([66.68, -217.82], [85.45, -241.44])]),
    // 第一條見 docs/技術規範.md 第 9 節第 171 條「H02 巷子加寬」。
    tins: Object.freeze([line([248.36, -318.2], [250.21, -316.67], [264.53, -334.02]), line([-116.22, 70.36], [-92.67, 88.87], [-49.62, 123.15], [-49.63, 128.82], [-73.13, 147.47], [-78.55, 140.25])]),
    tinSheets: Object.freeze(["tinCream", "tinGreen"]),
    palmPits: Object.freeze({ rows: Object.freeze([0, 1, 4]), yaw: 0.824 }),
  }),
});
