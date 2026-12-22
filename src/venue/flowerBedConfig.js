// 規則見 docs/技術規範.md 第 9 節第 104 條「花圃」：圖集取自 Poly Haven periwinkle_plant、flower_gazania（CC0），見 tools/make_flower_atlas.py。
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));

export const FLOWER_LOOK = Object.freeze({
  atlas: "assets/models/flower_bed/flowers.webp",
  grid: Object.freeze([4, 2]),
  flowers: Object.freeze([0, 0, 1, 1, 2, 3]),
  leaves: Object.freeze([4, 5, 6, 7]),
  leafSize: Object.freeze([0.12, 0.2]),
  flowerKind: Object.freeze({ size: Object.freeze([0.06, 0.1]), density: 18 }),
  leafHeight: Object.freeze([0.04, 0.34]),
  flowerHeight: Object.freeze([0.26, 0.4]),
  leafTilt: Object.freeze([0.2, 0.9]),
  flowerTilt: Object.freeze([1.1, 1.45]),
  leafDensity: 36,
  alphaTest: 0.45,
  roughness: 0.8,
  salt: 31,
});

const bed = (points, extra = {}) => Object.freeze({ ring: points, lift: 0, cluster: "main", ...extra });

const ROSES = Object.freeze({
  leaf: Object.freeze({ density: 70, sizes: Object.freeze([0.14, 0.26]), heights: Object.freeze([0.06, 0.95]) }),
  flowers: Object.freeze({ density: 3, size: Object.freeze([0.07, 0.12]), heights: Object.freeze([0.6, 1.02]) }),
});

// 見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」：B73 右側高花台一片黃花、平台後方花台紅紫花（cells 沒設照舊混四種）。
const GOLDEN = Object.freeze({ density: 45, size: Object.freeze([0.12, 0.22]), heights: Object.freeze([0.85, 1.4]), cells: Object.freeze([2, 3]) });
const MAGENTA = Object.freeze({ density: 60, size: Object.freeze([0.14, 0.24]), heights: Object.freeze([0.3, 0.9]), cells: Object.freeze([0, 1]) });
const yardBed = (points, lift, flowers) => bed(points, { lift, cluster: "renyan", view: 120, leaf: Object.freeze({ density: 20 }), flowers });

export const FLOWER_BEDS = Object.freeze({
  fengchia: Object.freeze([
    bed(ring([21.6, 228.6], [24, 228.6], [24, 238.4], [21.6, 238.4])),
    // 見 docs/技術規範.md 第 9 節第 180 條「東面第三輪」：B66 前景一整排及腰玫瑰叢。
    bed(ring([19.6, 245.4], [24.8, 245.4], [24.8, 259.2], [19.6, 259.2]), ROSES),
    bed(ring([33, 255.2], [47.5, 254.6], [47.5, 256.8], [33, 257.4])),
    // 見 docs/技術規範.md 第 9 節第 182 條「西門南花台」。
    bed(ring([-270.4, 251.8], [-269.85, 251.8], [-269.25, 271.4], [-269.8, 271.4]), { lift: 0.5, cluster: "westGate", view: 115, flowers: Object.freeze({ size: Object.freeze([0.11, 0.16]), density: 50 }) }),
    yardBed(ring([-40, 199.8], [-23.4, 199.8], [-23.4, 202.2], [-40, 202.2]), 2.05, GOLDEN),
    yardBed(ring([-46.8, 186.2], [-41.2, 186.2], [-41.2, 188.2], [-46.8, 188.2]), 1.4, MAGENTA),
    yardBed(ring([-35.8, 186.2], [-30.2, 186.2], [-30.2, 188.2], [-35.8, 188.2]), 1.4, MAGENTA),
  ]),
});
