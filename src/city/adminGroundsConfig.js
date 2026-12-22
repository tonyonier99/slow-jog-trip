// 規則見 docs/技術規範.md 第 9 節第 189 條「樓前」：兩棟四周的樹、草地、矮籬、花缽（館內座標，adminHallParts.js 的 placeOf 換成遊戲座標；位置由 B61、B69、B70 與維基共享資源的兩張正面照反推）。
import { ADMIN, ANNEX } from "./adminHallConfig.js";
import { placeOf } from "./adminHallParts.js";

const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const A = placeOf(ADMIN.place);
const N = placeOf(ANNEX.place);
const tree = (place, u, v, kit, scale, extra = {}) => ({ free: true, at: place.at(u, v), kit, scale, dim: 0.62, ...extra });
const line = (place, ...points) => place.ring(points);

const GREEN = 0x44602c;
const GOLD = 0x9aa63a;
export const ADMIN_GROUNDS = Object.freeze({
  view: 120,
  trees: list(
    tree(A, 14.0, -2.6, "round", 2.2, { squash: 0.85, dim: 0.5 }),
    tree(A, 22.0, -2.4, "canopy", 1.2, { squash: 0.8, dim: 0.5 }),
    tree(A, 39.6, -2.4, "round", 2.3, { squash: 0.7, dim: 0.5 }),
    tree(A, 47.0, -2.6, "round", 2.1, { squash: 0.7, dim: 0.5 }),
    tree(A, 53.0, -2.5, "round", 2.2, { squash: 0.7, dim: 0.5 }),
    tree(N, 14.9, -2.6, "banyan", 1.65),
    tree(N, 3.6, -2.8, "banyan", 1.8),
    tree(N, 31.2, -2.6, "banyan", 1.6),
    tree(N, 36.4, -2.8, "banyan", 1.75),
    ...[8, 14, 21, 28].map((v, index) => tree(N, -3.4, v, "juniper", 2.3 + (index % 2) * 0.35, { squash: 0.9, dim: 1.0 })),
  ),
  treeSkip: list(...[[-237.5, 247.5], [-143, 244], [-163.3, 243.8], [-138.6, 243.3], [-172.8, 243.4], [-220, 235.1], [-221, 225], [-214, 230], [-229, 230], [-150.1, 230.7]].map((spot) => ({ at: Object.freeze(spot), radius: 1 }))),
  lawns: list(
    { name: "行政大樓前草地西", ring: A.ring([[0.4, -0.2], [0.4, -5.6], [21.4, -5.6], [22.6, -3.6], [22.6, -0.2]]) },
    { name: "行政大樓前草地東", ring: A.ring([[39.0, -0.2], [39.0, -3.6], [40.2, -5.6], [62.2, -5.6], [62.6, -1.2], [61.9, 6.0], [61.9, -0.2]]) },
    { name: "行政大樓西端草地北", ring: A.ring([[-3.6, 0.2], [-0.2, 0.2], [-0.2, 8.3], [-3.6, 8.3]]) },
    { name: "行政大樓西端草地南", ring: A.ring([[-3.6, 11.6], [-0.2, 11.6], [-0.2, 19.6], [-3.6, 19.6]]) },
    { name: "行政二館前草地西", ring: N.ring([[-0.6, -0.2], [-0.6, -5.2], [14.6, -5.2], [15.4, -0.2]]) },
    { name: "行政二館前草地東", ring: N.ring([[26.7, -0.2], [27.5, -5.2], [39.7, -5.2], [39.7, -0.2]]) },
    { name: "行政二館西側草地", ring: N.ring([[-4.6, 2], [-0.3, 2], [-0.3, 34], [-4.6, 34]]) },
  ),
  hedge: Object.freeze({
    green: Object.freeze({ box: Object.freeze({ width: 0.9, height: 0.55 }), tint: GREEN, lines: list(line(A, [1.2, -1.5], [12.6, -1.5]), line(A, [15.4, -1.7], [21.2, -1.7]), line(A, [40.8, -1.7], [58.2, -1.7]), line(N, [0.4, -1.5], [2.4, -1.5]), line(N, [5.0, -1.4], [13.4, -1.4]), line(N, [27.6, -1.4], [30.0, -1.4]), line(N, [32.6, -1.4], [35.0, -1.4]), line(N, [37.6, -1.5], [39.4, -1.5])) }),
    gold: Object.freeze({ box: Object.freeze({ width: 0.7, height: 0.34 }), tint: GOLD, lines: list(line(A, [2.4, -4.6], [12.4, -4.6]), line(A, [15.6, -4.4], [20.4, -4.4]), line(A, [42.0, -4.6], [57.4, -4.6])) }),
  }),
  // 花缽：u、v、半徑、高、植栽色（B61 的兩個灰圓筒，2014 年正面照的白圓缽）。
  pots: list(
    { at: [10.0, -5.8], radius: 0.42, height: 0.95, leaf: 0x4d6a35 }, { at: [11.1, -5.8], radius: 0.42, height: 0.95, leaf: 0x4d6a35 },
    { at: [30.2, -5.8], radius: 0.42, height: 0.95, leaf: 0x4d6a35 }, { at: [31.4, -5.8], radius: 0.42, height: 0.95, leaf: 0x4d6a35 },
    { at: [1.0, -5.9], radius: 0.6, height: 0.8, leaf: 0x86903f }, { at: [38.6, -5.9], radius: 0.6, height: 0.8, leaf: 0x86903f },
  ),
  // 東北角大葉植栽（B69 龜背芋一類）：放射狀的葉片。
  ferns: list({ at: A.at(62.0, -3.2), radius: 1.9, height: 1.7, blades: 34 }, { at: A.at(60.0, -4.0), radius: 1.5, height: 1.2, blades: 28 }, { at: A.at(63.0, -0.8), radius: 1.2, height: 1.0, blades: 24 }, { at: A.at(57.4, -3.6), radius: 1.3, height: 1.1, blades: 24 }),
  paveZones: list([-250, 235.6, -108, 258], [-181, 258, -108, 300]),
  benchSkip: list({ at: Object.freeze([-151, 243]), radius: 4 }),
  // 導盲磚那條線在圖資是 2.5 公尺寬的步道，縮成一條磚寬，不蓋掉草地。
  roadWidths: list({ start: Object.freeze([-260.6, 253.7]), next: Object.freeze([-254.7, 253.6]), width: 0.3 }),
  // 行政二館西側身障停車格（B60，行政二館館內座標；位置與格數推測）。
  stalls: Object.freeze({ u: Object.freeze([-10.2, -5.2]), marks: Object.freeze([24.6, 27.9, 29.4, 32.7]), hatch: 1, line: 0.12, lift: 0.075, blue: 0x2f7fb8, white: 0xd8d8d4, stripes: 5, signs: Object.freeze([26.2, 31.0]), post: Object.freeze({ u: -4.9, high: 2.1, size: 0.05 }), plate: Object.freeze({ wide: 0.5, y: Object.freeze([1.45, 2.1]), blue: 0x2a3f9a }) }),
});
