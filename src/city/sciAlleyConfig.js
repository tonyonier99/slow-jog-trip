// 規則見 docs/技術規範.md 第 9 節第 193 條「巷道」：圖書館與科航館之間、科航館與丘逢甲紀念館之間的草帶、木平台、樹、植栽帶與欄杆（世界座標；由 B01、B68 的像素方向換算）。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const rect = (west, north, east, south) => Object.freeze([west, north, east, south]);
const ringOf = ([west, north, east, south]) => Object.freeze([at(west, north), at(east, north), at(east, south), at(west, south)]);
const tree = (x, z, kit, scale, extra = {}) => ({ free: true, at: at(x, z), kit, scale, dim: 0.55, ...extra });

const DARK = 0x33471f;
const BED = rect(-28.7, 283.9, -8.3, 292.2);

export const SCI_ALLEY = Object.freeze({
  view: 36,
  // 依序套用，後面的蓋掉前面的：巷道灰磚、紅磚橫帶、木平台、排水溝蓋、紅磚廣場。
  zones: list(
    { kind: "alleyBrick", rect: rect(-58, 277, 9, 286.5) },
    { kind: "redPaver", rect: rect(-60.5, 278, -44.6, 299) },
    ...[-41.5, -29.6, -17].map((x) => ({ kind: "redPaver", rect: rect(x, 279.3, x + 1.1, 282.9) })),
    { kind: "libLight", rect: rect(-50.8, 279.3, -0.2, 279.65) },
    { kind: "planks", rect: rect(-44.4, 283.4, -29.2, 286.3) },
    { kind: "drainGrate", rect: rect(-44.4, 282.95, -8.3, 283.4) },
  ),
  lawns: list(
    { name: "圖書館南側草帶", ring: ringOf(rect(-50.8, 277.3, -0.2, 279.3)) },
    { name: "科航玻璃塔前草地", ring: ringOf(rect(-38.2, 284.1, -35.8, 286.0)) },
    { name: "科航西端草地", ring: ringOf(rect(-43.6, 288.5, -40.2, 299)) },
  ),
  trees: list(
    tree(-9.4, 278.3, "juniper", 2.5, { squash: 0.95 }), tree(-6.4, 278.2, "juniper", 2.7, { squash: 0.9 }), tree(-3.4, 278.3, "juniper", 2.2, { squash: 0.95 }),
    tree(-31.6, 278.2, "canopy", 0.85, { dim: 0.4 }), tree(-36.2, 278.3, "canopy", 0.9, { dim: 0.4 }), tree(-41.0, 278.2, "canopy", 0.8, { dim: 0.4 }),
    // 見第 193 條「樓前樹」：r15、B67 樓前兩側深色濃密的高樹與草地上那棵大樹。
    tree(-64.6, 272.2, "juniper", 3.4, { squash: 1.05 }), tree(-68.8, 272.4, "juniper", 3.1, { squash: 1.05 }), tree(-117.0, 273.4, "juniper", 3.3, { squash: 1.05 }), tree(-123.2, 273.4, "juniper", 3.0, { squash: 1.05 }),
    tree(-112.3, 260.6, "canopy", 1.75, { dim: 0.4 }),
  ),
  treeSkip: list(...[[-121.8, 274.4], [-113.9, 274.3], [-74.3, 273.5]].map((spot) => ({ at: Object.freeze(spot), radius: 1 }))),
  // 圖資那條巷道步道 6 公尺寬，照 B01 縮到 4.2，兩側讓給草帶與植栽。
  roadWidths: list({ start: at(-55.9, 282), next: at(8.6, 280.8), width: 4.2 }),
  hedges: list({ line: Object.freeze([at(-28.2, 285.1), at(-8.8, 285.1)]), box: Object.freeze({ width: 2.0, height: 0.75 }), tint: DARK }),
  // 見第 193 條「棟間通道」：z 291～300 在地圖邊緣留白裡，兩條棟間空地列為可走。
  walk: list(rect(-61.5, 288, -39.8, 301), rect(22.7, 288, 28.8, 301)),
  bed: BED,
});
