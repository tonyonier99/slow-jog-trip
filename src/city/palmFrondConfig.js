// 規則見 docs/技術規範.md 第 9 節第 59 條（葉片卡與它們的素材來源）。

export const LEAF_CARDS = Object.freeze({
  frond: Object.freeze({ texture: "assets/models/palm_frond/frond.webp", rachisU: 0.483, halfWidth: 0.26, alphaTest: 0.45, roughness: 0.75, anisotropy: 4, young: 0xffffff, old: 0xd9cf8a, gain: 1.75 }),
  banana: Object.freeze({ texture: "assets/models/banana_leaf/leaf.webp", rachisU: 0.4, halfWidth: 0.28, alphaTest: 0.4, roughness: 0.7, anisotropy: 4, young: 0xffffff, old: 0xd7cf8c, gain: 1.1 }),
});

export const LEAF_COVERAGE = 0.3;
