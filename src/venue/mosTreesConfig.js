// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」：校門左側大樹、兩側花台的樹、門內深處的樹（位置用照片角度反推，種類與大小推測）。座標是世界座標。
const tree = (x, z, kit, scale, extra = {}) => Object.freeze({ at: Object.freeze([x, z]), kit, scale, dim: 0.7, boxed: true, ...extra });

const GATE = Object.freeze([tree(-285.6, -48.7, "canopy", 1.35)]);
const NORTH = Object.freeze([[-287.85, -59.5, 1.0], [-288.45, -71.0, 1.1], [-289.2, -86.0, 1.0]].map(([x, z, scale]) => tree(x, z, "canopy", scale)));
const SOUTH = Object.freeze([[-284.7, -15.9, 1.0], [-284.35, -6.0, 0.95], [-284.0, 4.5, 1.0]].map(([x, z, scale]) => tree(x, z, "canopy", scale)));
const INSIDE = Object.freeze([[-270.9, -35.3, 1.15], [-267.6, -42.6, 1.1], [-252.5, -37.0, 1.3]].map(([x, z, scale]) => tree(x, z, "canopy", scale, { dim: 0.55 })));

export const MOS_TREES = Object.freeze([...GATE, ...NORTH, ...SOUTH, ...INSIDE]);
