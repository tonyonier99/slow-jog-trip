export const STAND_DETAIL = Object.freeze({
  aisle: Object.freeze({ width: 1.1, lift: 0.03, stepsPerRow: 2, treadShare: 0.65, color: 0xdcdbd3, shade: 0xa9a9a1 }),
  handrail: Object.freeze({ height: 0.95, bar: 0.05, postEvery: 2.4 }),
  topRail: Object.freeze({ height: 0.9, bar: 0.05, postEvery: 2 }),
  frontFace: -0.3,
  campus: Object.freeze({
    aisleEvery: 10,
    doors: Object.freeze({ wing: 3, centre: 2 }),
    stairs: Object.freeze({ width: 1.4, rise: 0.2, tread: 0.32, gap: 0.15, rail: 1, bar: 0.05, posts: 4 }),
    underside: Object.freeze({ color: 0xe9e8e1, sheet: 0x9a9993, thick: 0.02, gap: 0.01 }),
    crossBeams: Object.freeze({ shares: Object.freeze([0.1, 0.5]), size: Object.freeze([0.3, 0.5]) }),
    speakers: Object.freeze({ every: 7.5, size: Object.freeze([0.45, 0.65, 0.4]), hang: 0.25, rod: 0.06, color: 0x34373a }),
  }),
  county: Object.freeze({
    doors: Object.freeze({ wing: 2 }),
    roofLip: 1.5,
    backWall: Object.freeze({ rail: 0.15, windows: 0.3 }),
    // 規則見 docs/技術規範.md 第 9 節第 148 條（看台最上排護欄 1.1、走道扶手 0.9）。
    topRail: Object.freeze({ height: 1.1, bar: 0.05, postEvery: 2 }),
    handrail: Object.freeze({ height: 0.9, bar: 0.05, postEvery: 2.4 }),
    entrance: Object.freeze({ side: -1, from: 2.4, to: 6.4 }),
    ribs: Object.freeze({ every: 2.6, size: Object.freeze([0.32, 1.05]), crossEvery: 3 }),
    backWindows: Object.freeze({ every: 4.2, size: Object.freeze([1.35, 1.5]), lifts: Object.freeze([1.4]), proud: 0.03, bars: 4, bar: 0.035 }),
    truss: Object.freeze({ color: 0xd2d3cf, depth: 1.5, member: 0.12 }),
  }),
});

export const FLOOD_TOWER = Object.freeze({
  pole: Object.freeze({ base: 0.2, top: 0.11, sides: 12 }),
  arm: Object.freeze({ drop: 0.35, thick: 0.1, reach: 0.35 }),
  lamps: Object.freeze({ columns: 3, rows: 2, size: Object.freeze([0.55, 0.45, 0.12]), housing: 0.24, gap: 0.16, color: 0x2e3134 }),
  frame: 0.07,
  tipDeg: 16,
  plinth: Object.freeze([0.8, 0.35]),
  cabinet: Object.freeze({ size: Object.freeze([0.4, 0.9, 0.22]), lift: 0.6, color: 0x7d8a86 }),
});

export const SCOREBOARD = Object.freeze({
  width: 9,
  height: 4.2,
  depth: 0.6,
  lift: 3.4,
  leg: 0.35,
  legInset: 1.6,
  frame: 0.18,
  title: Object.freeze({ height: 1.2, gap: 0.15 }),
  panel: 0x1d2124,
  rule: Object.freeze({ color: 0x3c4348, shares: Object.freeze([0.37]), thick: 0.05 }),
  digits: Object.freeze({
    pixels: Object.freeze([512, 160]),
    font: '700 128px "DIN Alternate", "Helvetica Neue", Arial, sans-serif',
    ink: "#ffb03a",
    ground: "#15181a",
    glow: 0.85,
    led: Object.freeze({ pitch: 6, radius: 0.36, soft: 0.12, unlit: 0.12, fade: Object.freeze([0.35, 0.8]) }),
    roughness: 0.5,
    scores: Object.freeze({ texts: Object.freeze(["0", "0"]), height: 1, share: 0.55 }),
    clock: Object.freeze({ text: "12:00", height: 0.9, share: 0.19 }),
  }),
  footing: Object.freeze({ size: 0.9, height: 0.3 }),
  labels: Object.freeze({ texts: Object.freeze(["主隊", "客隊"]), height: 0.5, inset: 0.35, across: 0.27 }),
  face: 0.04,
});
