// 規則見 docs/技術規範.md 第 9 節第 44 條（七腳川溪第二輪：護岸、步道、草地、農地、植物、夜晚）。

export const BANK_WEAR = Object.freeze({
  panel: 6,
  joint: 0.025,
  jointDepth: 0.45,
  panelTone: Object.freeze([0.9, 1.06]),
  fade: Object.freeze([18, 70]),
  wetBand: 0.55,
  wetRag: 0.35,
  wetTone: Object.freeze([0.5, 0.48, 0.42]),
  wetRough: 0.55,
  tideLines: Object.freeze([0.9, 1.35, 1.8]),
  tideDepth: 0.14,
  tideWidth: 0.05,
  moss: Object.freeze({ scale: 0.55, from: 0.5, to: 0.72, reach: 1.4, joint: 0.35, strength: 0.75, color: Object.freeze([0.08, 0.1, 0.04]) }),
  streak: Object.freeze({ along: 2.6, down: 0.22, from: 0.58, to: 0.86, depth: 0.28, reach: 2.4 }),
  blotch: Object.freeze({ scale: 0.3, tone: Object.freeze([0.82, 1.05]) }),
});

export const PATH_LOOK = Object.freeze({
  tint: 0xc9c6bd,
  tile: 3,
  lift: 0.028,
  joint: 4,
  jointWidth: 0.012,
  jointDepth: 0.5,
  slabTone: Object.freeze([0.9, 1.05]),
  edgeLine: Object.freeze({ inset: 0.12, width: 0.1, color: Object.freeze([0.62, 0.62, 0.6]), worn: 0.55 }),
  edgeDirt: Object.freeze({ width: 0.35, depth: 0.22 }),
  track: Object.freeze({ offset: 0.45, width: 0.22, depth: 0.08 }),
  crack: Object.freeze({ scale: 0.6, width: 0.02, depth: 0.45 }),
  stain: Object.freeze({ scale: 0.25, depth: 0.18 }),
  fade: Object.freeze([10, 45]),
});

export const RAIL_DRESS = Object.freeze({
  foot: Object.freeze({ size: 0.16, height: 0.05, color: 0x8f9396 }),
  rust: Object.freeze({ color: 0x7a4a32, dark: 0x4e3a2c, footHeight: 0.07, spotShare: 0.35, spotLength: Object.freeze([0.04, 0.12]), proud: 0.004 }),
  salts: Object.freeze({ spot: 951, length: 952, place: 953 }),
});

export const GRASS_VARIETY = Object.freeze({
  hue: Object.freeze({ meters: 28, warm: Object.freeze([1.1, 1.04, 0.78]), cool: Object.freeze([0.88, 1.0, 0.95]) }),
  bald: Object.freeze({ meters: 4.5, fine: 1.1, from: 0.76, to: 0.86, color: Object.freeze([0.13, 0.1, 0.06]) }),
  weed: Object.freeze({ meters: 0.7, from: 0.62, to: 0.8, dark: 0.72 }),
  dry: Object.freeze({ meters: 2.3, from: 0.7, to: 0.9, color: Object.freeze([0.17, 0.15, 0.06]) }),
  fade: Object.freeze([6, 40]),
});

export const REEDS = Object.freeze({
  spacing: 0.55,
  jitter: 0.8,
  height: Object.freeze([1.2, 2.1]),
  width: 0.9,
  tint: 0x8c935a,
  plume: Object.freeze([1.2, 1.1, 0.85]),
  alphaTest: 0.4,
  meanLight: 0.0975,
  detail: Object.freeze([0.5, 1.7]),
  rootShade: 0.45,
  blades: 3,
  clumps: Object.freeze({ high: 4, low: 2 }),
});

