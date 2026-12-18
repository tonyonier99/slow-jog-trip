// 規則見 docs/技術規範.md 第 9 節第 76 條（學思湖邊的垂柳與南洋杉；位置照照片推測）、第 79 條（大草坪邊的大樹）。
const tree = (x, z, kit, scale = 1) => Object.freeze({ at: Object.freeze([x, z]), kit, scale });

export const CAMPUS_TREES = Object.freeze({
  fengchia: Object.freeze([
    tree(-133.5, -67.5, "willow", 1.05),
    tree(-147.5, -65.5, "willow", 0.95),
    tree(-182, -84.5, "willow", 0.9),
    tree(-172.5, -37.4, "araucaria", 1.0),
    tree(-154.5, -37.2, "araucaria", 1.08),
    tree(-128, -38.6, "araucaria", 0.95),
    tree(-140, -38.4, "araucaria", 0.9),
    tree(-180.5, 41, "round", 1.75),
    tree(-180, 74, "round", 1.6),
    tree(-158, 100.5, "round", 1.7),
    tree(-117, 100, "round", 1.55),
    tree(-101.5, 58, "round", 1.65),
  ]),
});
