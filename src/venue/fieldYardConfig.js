// 規則見 docs/技術規範.md 第 9 節第 198 條「立德中心」「小看台」：立德座標是東面牆自己的（s 沿牆往北、y 高、v 往操場），由 B53 反推。
const f = Object.freeze;
const pair = (a, b) => f([a, b]);
const list = (...items) => f(items.map((item) => f(item)));

export const LIDE = f({
  at: pair(-98.56, -1.8),
  yaw: 1.605,
  half: 13.1,
  looks: f({ wall: "whitewash", brick: f({ paint: 0xa24a38 }), trim: "white", glass: "window", step: "concrete", rail: "steel", door: f({ paint: 0x3d4247 }) }),
  eave: f({ y: pair(4.16, 4.44), out: 0.75, back: 0.4 }),
  frames: list({ s: pair(-13.0, -7.5), windows: 4 }, { s: pair(-6.7, -0.8), windows: 4 }, { s: pair(-0.6, 6.3), windows: 4 }, { s: pair(6.55, 9.35), windows: 2 }, { s: pair(9.6, 12.75), windows: 0 }),
  brick: f({ y: pair(0.5, 3.7), cut: 0.9, proud: 0.05 }),
  sash: f({ y: pair(1.05, 2.9), side: 0.35, proud: 0.09, bar: 0.07 }),
  hut: f({ s: pair(-4.6, 0), v: pair(-7, -4.4), y: pair(4.3, 6.9), roof: 0.2 }),
  steps: list({ s: pair(1.6, 18.2), v: pair(0.95, 3.75), high: 0.38 }, { s: pair(1.6, 18.2), v: pair(0.95, 2.35), high: 0.76 }),
  pillars: f({ s: f([5.3, 9.6, 13.7, 17.5, 21.1]), v: 4.1, size: pair(0.42, 2.1), cap: pair(0.52, 0.08) }),
});

export const BLEACHER = f({
  plank: f({ depth: 0.28, thick: 0.07 }),
  foot: f({ depth: 0.24, drop: 0.36 }),
  frame: f({ every: 1.9, size: 0.05 }),
  back: f({ height: 0.95, bars: 2, size: 0.045 }),
  look: "steel",
  stop: f({ step: 0.7, radius: 0.45 }),
});
