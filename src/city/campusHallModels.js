// 規則見 docs/技術規範.md 第 9 節第 89 條（逢甲 8 棟教學大樓的立體細節）。
import { RAMP_RAIL_BARS } from "./campusMassConfig.js";
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" && !Array.isArray(item) ? Object.freeze(item) : item)));
const pair = (a, b) => Object.freeze([a, b]);
const at = (x, z) => Object.freeze([x, z]);
const storeyTops = (count, first, offset) => Object.freeze(Array.from({ length: count }, (_, index) => (first + index) * 3.2 + offset));

const C = Object.freeze({
  steel: 0xc8cdd0, darkSteel: 0x3c4043, step: 0xb5b3ad, ramp: 0xb9b8b2, tank: 0xc3c7c9, tankLeg: 0x6d7072,
  brick: 0xa4473c, canopyDark: 0x45494c, canopyGrey: 0xa9aaa5, white: 0xe7e5df, sill: 0xf1eee6,
  frame: 0xb4b5b0, glass: 0x5c6870,
});

const RAIL = Object.freeze({ height: 0.9, every: 1.5, post: 0.05, bar: 0.05, inset: 0.08, color: C.steel });
const RAMP_RAIL = Object.freeze({ ...RAIL, bars: RAMP_RAIL_BARS });

const tank = (near, s, t, y, size = pair(2.4, 1.5)) => ({ kind: "tank", near, span: pair(s, s), t, y, size: Object.freeze([size[0], size[1], size[0]]), legs: 0.7, leg: 0.14, color: C.tank, legColor: C.tankLeg, fullOnly: true });
const steps = (near, span, count, from, run = 0.34) => ({ kind: "steps", near, span, count, rise: 0.15, run, from, color: C.step });
const ramp = (near, span, rise, reach) => ({ kind: "ramp", near, span, rise, out: reach, color: C.ramp, rail: RAMP_RAIL });
const panel = (near, span, y, reach, color, extra = {}) => ({ kind: "panel", near, span, y, out: reach, color, ...extra });
// 見 docs/技術規範.md 第 9 節第 93 條「入口雨遮」：入口雨遮與柱照實際公尺（一層高），不跟樓高換算。
const canopy = (near, span, y, reach, color) => panel(near, span, y, reach, color, { fixed: true });

// 理學大樓的零件搬到 scienceHallModels.js（docs/技術規範.md 第 9 節第 183 條）。


// 見 docs/技術規範.md 第 9 節第 101 條「立面元素」：照片有、遊戲原本沒有的凸出物（位置推測的在規範表裡註明）。
const F = Object.freeze({ plant: 0xd6d5cf, roseTile: 0x9a4a3a, porchPost: 0x3a3330 });
const plantRoom = (near, span, reach, roof, height = 2.8) => panel(near, span, pair(roof, roof + height), reach, F.plant, { fullOnly: true });
const slabLines = (near, span, count, color, reach = pair(0, 0.5)) => ({ kind: "ledges", near, span, levels: storeyTops(count, 1, -0.3), thick: 0.16, out: reach, color });

// 見 docs/技術規範.md 第 9 節第 104 條「立面元素補完」：頂層半圓拱窗用階梯方塊拼出拱頂（牆色底塊蓋住原本的方窗、外圈淺色框、內圈深色玻璃）；位置對齊立面著色器的窗格（邊長 41.7 公尺切 16 格，見 facadeLayout.js baysOf）。
const ARCH_WINDOW = Object.freeze({ sill: 7.36, top: 9.02, radius: 0.72, frame: 0.1, steps: 5, glass: 0x34393d, trim: 0xe7e4dd, patch: 0x8a6253, patchHalf: 0.9, patchOut: pair(0, 0.03), trimOut: pair(0, 0.05), out: pair(0, 0.07) });
const archShape = (near, centre, radius, spring, out, color) => [
  panel(near, pair(centre - radius, centre + radius), pair(ARCH_WINDOW.sill - (ARCH_WINDOW.radius + ARCH_WINDOW.frame - radius), spring), out, color),
  ...Array.from({ length: ARCH_WINDOW.steps }, (_, index) => {
    const [y0, y1] = [index, index + 1].map((step) => (step / ARCH_WINDOW.steps) * radius);
    const half = Math.sqrt(radius * radius - y0 * y0);
    return panel(near, pair(centre - half, centre + half), pair(spring + y0, spring + y1), out, color);
  }),
];
const archWindow = (near, centre) => {
  const { sill, top, radius, frame, glass, trim, patch, patchHalf, patchOut, trimOut, out } = ARCH_WINDOW;
  const spring = top - radius;
  return [
    panel(near, pair(centre - patchHalf, centre + patchHalf), pair(sill - frame, top + frame), patchOut, patch),
    ...archShape(near, centre, radius + frame, spring, trimOut, trim),
    ...archShape(near, centre, radius, spring, out, glass),
  ];
};
const INNO_BAYS = Object.freeze({ bay: 41.7 / 16, offset: 9.5, count: 16 });

const INNO_N = at(78, -110.75);
export const INNO_EXTRA = list(
  panel(INNO_N, pair(-2.25, 2.25), pair(3.0, 3.5), pair(0, 1.4), F.roseTile),
  panel(INNO_N, pair(-2.15, -2.05), pair(0, 3.0), pair(1.25, 1.35), F.porchPost),
  panel(INNO_N, pair(2.05, 2.15), pair(0, 3.0), pair(1.25, 1.35), F.porchPost),
  ...Array.from({ length: INNO_BAYS.count }, (_, index) => archWindow(INNO_N, (index + 0.5) * INNO_BAYS.bay - INNO_BAYS.offset)).flat(),
);

