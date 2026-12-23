// 地點 meilunshan 路邊的野生草叢、姑婆芋、蕨類、藤蔓、小樹苗與落葉。規則見 docs/技術規範.md 第 9 節第 217 條。
import { QUALITY } from "../quality.js";

const HIGH = QUALITY.id === "high";
const range = (low, high) => Object.freeze([low, high]);
const list = (...items) => Object.freeze(items);
const box = (x0, z0, x1, z1) => list(range(x0, z0), range(x1, z0), range(x1, z1), range(x0, z1));

// 圖集 16 格的真實寬度（公尺），順序見 tools/hill_plants.json 的 hill_under。
const SPANS = list(2.0, 2.0, 1.95, 1.65, 1.35, 1.2, 1.3, 1.3, 1.25, 1.5, 1.5, 1.1, 1.0, 0.9, 0.9, 0.85);

// 每種群落分前、中、後三層，數字是圖集格號；重複代表機率高。keep 是留下的比例，其餘露出落葉土。
const KINDS = Object.freeze({
  fern: Object.freeze({ keep: list(0.75, 0.8, 0.85), layers: list(list(12, 15, 12, 14), list(11, 12, 11, 8, 6), list(8, 0, 1, 3, 7, 11)) }),
  taro: Object.freeze({ keep: list(0.7, 0.85, 0.9), layers: list(list(15, 6, 12, 15), list(4, 5, 6, 5, 11), list(4, 5, 0, 2, 9, 3)) }),
  vine: Object.freeze({ keep: list(0.85, 0.95, 0.95), layers: list(list(10, 15, 10, 12), list(10, 9, 5, 7, 10), list(9, 9, 3, 0, 1, 4)) }),
  grass: Object.freeze({ keep: list(0.8, 0.75, 0.75), layers: list(list(14, 15, 14, 13), list(13, 14, 7, 8, 11), list(13, 3, 7, 1, 0)) }),
  sapling: Object.freeze({ keep: list(0.4, 0.6, 0.9), layers: list(list(15, 12, 14), list(3, 7, 11, 1, 0), list(0, 1, 2, 0, 1, 3)) }),
  bare: Object.freeze({ keep: list(0.12, 0.25, 0.7), layers: list(list(15, 14, 12), list(15, 12, 1, 11), list(0, 1, 1, 2, 0, 5)) }),
});

export const HILL_THICKET = Object.freeze({
  atlas: "assets/trees/hill_under/atlas.webp",
  relief: HIGH ? "assets/trees/hill_under/atlas_nor.webp" : null,
  grid: range(4, 4),
  spans: SPANS,
  kinds: KINDS,
  // 沒列在 stretches 的路段，照雜訊一片一片換群落，每片約 patch 公尺。
  mix: list("fern", "grass", "vine", "sapling", "taro", "fern", "bare", "vine", "grass"),
  patch: 7,
  stretches: list(
    // C09、C10：東側是落葉土坡配細樹苗；C05、C06：大樹下只有落葉土。
    Object.freeze({ kind: "bare", ring: box(-15.8, 52, 2, 88) }),
    Object.freeze({ kind: "bare", ring: box(-15.8, 4, 2, 32) }),
    // C11、C12、C25：西側是藤蔓、蕨類、姑婆芋垂到路邊。
    Object.freeze({ kind: "vine", ring: box(-34, 66, -20, 74) }),
    Object.freeze({ kind: "taro", ring: box(-34, 74, -18, 92) }),
    // C21、C22：新興路南段是落葉土坡。
    Object.freeze({ kind: "bare", ring: box(-126, 112, -84, 150) }),
  ),
  rows: list(
    Object.freeze({ layer: 0, gap: range(-0.05, 0.75), spacing: HIGH ? 0.7 : 1.7, scale: range(0.55, 1.0) }),
    Object.freeze({ layer: 1, gap: range(0.7, 1.9), spacing: HIGH ? 0.85 : 1.8, scale: range(0.7, 1.2) }),
    Object.freeze({ layer: 2, gap: range(1.8, 4.4), spacing: HIGH ? 0.8 : 1.5, scale: range(0.8, 1.45) }),
    Object.freeze({ layer: 2, gap: range(4.4, 8), spacing: HIGH ? 1.2 : 2.2, scale: range(1.0, 1.7) }),
  ),
  jitter: 0.9,
  sink: 0.04,
  tilt: 0.12,
  squash: range(0.85, 1.2),
  rowCells: Object.freeze({ fern: list(11, 12), broad: list(4, 5), grow: 1.25 }),
  groveLayer: 2,
  buildingClear: 0.8,
  salt: 97,
  tints: list(0xc0c0b2, 0xb2b094, 0xa0a892, 0xc8bc94, 0xa6b0a0, 0x8e987c, 0xacb298),
  sectors: HIGH ? 4 : 1,
  range: HIGH ? 62 : 24,
  fade: 8,
  card: Object.freeze({ cards: HIGH ? 3 : 2, across: HIGH ? 2 : 1, up: HIGH ? 2 : 1, bend: HIGH ? 0.13 : 0, rootShade: 0.45, shadeTo: 0.5, outward: 0.55, inset: 0.004 }),
});

// 較高的野生灌木（實體葉叢）：只在精緻版，流暢版由上面的卡片補。
export const HILL_WILD_SHRUBS = Object.freeze({
  gap: range(2.2, 5.2),
  spacing: 4.6,
  jitter: 0.8,
  scale: range(0.65, 1.25),
  squash: range(0.8, 1.3),
  kits: Object.freeze({ hill_bush: 3, hill_scrub: 2 }),
  meshes: 9,
  salt: 43,
  // 林子深處（離路 bands 公尺）的灌木，同一批貼片。
  deep: Object.freeze({ bands: list(range(6, 13), range(13, 24), range(24, 40)), spacing: 4.2, jitter: 0.7, zones: list("pines", "hill") }),
  // 落葉土坡的路段不放灌木。
  skipKinds: list("bare"),
});

export const HILL_LITTER = Object.freeze({
  atlas: "assets/trees/hill_litter/atlas.webp",
  relief: "assets/trees/hill_litter/atlas_nor.webp",
  grid: range(2, 2),
  span: 1.6,
  qualities: list("high"),
  classes: list("lane", "path", "street"),
  rows: list(
    Object.freeze({ gap: range(-0.45, 0.15), spacing: 1.1, scale: range(0.4, 0.75), keep: 0.75, spill: true }),
    Object.freeze({ gap: range(0.1, 1.2), spacing: 0.95, scale: range(0.8, 1.15), keep: 0.95 }),
    Object.freeze({ gap: range(1.2, 2.6), spacing: 1.25, scale: range(0.9, 1.3), keep: 0.85 }),
  ),
  jitter: 0.9,
  lift: range(0.05, 0.075),
  tints: list(0xdcd6cc, 0xc8baa6, 0xb8aa98, 0xd0c2a8),
  salt: 131,
  range: 34,
  fade: 6,
  steps: 2,
});
