// 見 docs/技術規範.md 第 9 節第 182 條「葉叢卡片」：core 是葉子底下實心塊的亮度，0 不畫（爬藤看得到後面欄杆）。
const pair = (low, high) => Object.freeze([low, high]);

export const LEAF_CARD_ATLAS = Object.freeze({ grid: Object.freeze([3, 3]), cells: Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8]) });

const style = (values) => Object.freeze({ ...values, face: Object.freeze(values.face), top: Object.freeze(values.top), hang: Object.freeze(values.hang), patch: Object.freeze(values.patch) });

const VINE_FACE = { step: 0.21, row: 0.2, size: pair(0.24, 0.4), out: pair(0.0, 0.14), tilt: pair(-0.2, 0.4), turn: 0.55, bare: pair(0.0, 0.42) };
const VINE_TOP = { step: 0.13, across: 1, size: pair(0.24, 0.42), rise: pair(-0.12, 0.2), turn: 0.8 };

export const LEAF_CARD_STYLES = Object.freeze({
  hedge: style({
    core: 0.3,
    tint: 0x748250,
    face: { step: 0.25, row: 0.23, size: pair(0.28, 0.48), out: pair(0.0, 0.16), tilt: pair(-0.25, 0.35), turn: 0.45 },
    top: { step: 0.2, across: 5, size: pair(0.28, 0.46), rise: pair(-0.14, 0.1), turn: 0.7 },
    hang: { share: 0.4, edge: "top", size: pair(0.2, 0.34), stretch: 3, out: pair(0.12, 0.22), drop: pair(0.7, 1.3) },
    patch: { along: 0.9, up: 0.4, shades: pair(0.4, 1.25), jitter: 0.32 },
    normalLift: 1.6,
    salt: 41,
  }),
  vine: style({
    core: 0,
    tint: 0x64803a,
    face: VINE_FACE,
    top: VINE_TOP,
    hang: { share: 0.5, edge: "bottom", size: pair(0.16, 0.3), stretch: 3, out: pair(0.06, 0.16), drop: pair(-0.1, 0.55) },
    patch: { along: 0.8, up: 0.45, shades: pair(0.35, 1.25), jitter: 0.35 },
    normalLift: 0.35,
    salt: 47,
  }),
  vineLight: style({
    core: 0,
    tint: 0x7a9646,
    face: VINE_FACE,
    top: VINE_TOP,
    hang: { share: 0.3, edge: "bottom", size: pair(0.16, 0.28), stretch: 2.4, out: pair(0.06, 0.16), drop: pair(-0.15, 0.3) },
    patch: { along: 0.8, up: 0.45, shades: pair(0.45, 1.25), jitter: 0.35 },
    normalLift: 0.35,
    salt: 53,
  }),
});
