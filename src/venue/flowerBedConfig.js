// 規則見 docs/技術規範.md 第 9 節第 104 條「花圃」：圖集取自 Poly Haven periwinkle_plant、flower_gazania（CC0），見 tools/make_flower_atlas.py。
const ring = (...points) => Object.freeze(points.map((point) => Object.freeze(point)));

export const FLOWER_LOOK = Object.freeze({
  atlas: "assets/models/flower_bed/flowers.webp",
  grid: Object.freeze([4, 2]),
  flowers: Object.freeze([0, 0, 1, 1, 2, 3]),
  leaves: Object.freeze([4, 5, 6, 7]),
  leafSize: Object.freeze([0.12, 0.2]),
  flowerSize: Object.freeze([0.06, 0.1]),
  leafHeight: Object.freeze([0.04, 0.34]),
  flowerHeight: Object.freeze([0.26, 0.4]),
  leafTilt: Object.freeze([0.2, 0.9]),
  flowerTilt: Object.freeze([1.1, 1.45]),
  leafDensity: 36,
  flowerDensity: 18,
  alphaTest: 0.45,
  roughness: 0.8,
  salt: 31,
});

export const FLOWER_BEDS = Object.freeze({
  fengchia: Object.freeze([
    ring([21.6, 228.6], [24, 228.6], [24, 238.4], [21.6, 238.4]),
    ring([21.8, 245.2], [24.2, 245.2], [24.6, 251.4], [22.2, 251.4]),
    ring([33, 255.2], [47.5, 254.6], [47.5, 256.8], [33, 257.4]),
  ]),
});
