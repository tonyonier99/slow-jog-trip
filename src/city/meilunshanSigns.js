// 地點 meilunshan 照街景補的牌子與路邊小物（位置與尺寸）。規則見 docs/技術規範.md 第 9 節第 75、78、81、92 條。
import { ROW_HOUSES } from "./meilunshanRow.js";
import { PATH_LAMPS } from "./hillLampConfig.js";
const point = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const text = (value, ink, share = 1) => Object.freeze({ value, ink, share });

const DEER_BASE = Object.freeze([0.5, 0.12, 0.95]);
const limb = (from, to, radius) => Object.freeze({ from: Object.freeze(from), to: Object.freeze(to), radius: Object.freeze(radius) });
const spots = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const DEER = Object.freeze({
  segments: 8,
  body: Object.freeze({ radius: 0.22, scale: Object.freeze([0.8, 0.85, 1.75]), height: 0.86 }),
  neck: limb([0, 1.0, 0.3], [0, 1.38, 0.47], [0.085, 0.06]),
  head: Object.freeze({ radius: 0.1, scale: Object.freeze([0.85, 0.9, 1.6]), at: Object.freeze([0, 1.43, 0.56]) }),
  ears: Object.freeze({ spots: spots([0.05, 1.5, 0.48], [-0.05, 1.5, 0.48]), length: 0.11, spread: 1.8, lean: 0.03, radius: Object.freeze([0.025, 0.01]) }),
  legs: Object.freeze({ spots: spots([0.28, 0.09], [0.28, -0.09], [-0.28, 0.09], [-0.28, -0.09]), top: 0.8, lean: 0, radius: Object.freeze([0.04, 0.025]) }),
  tail: limb([0, 0.95, -0.37], [0, 0.85, -0.45], [0.035, 0.02]),
});
const HORSE = Object.freeze({
  segments: 10,
  body: Object.freeze({ radius: 0.36, scale: Object.freeze([0.85, 0.95, 1.75]), height: 1.32 }),
  neck: limb([0, 1.5, 0.45], [0, 2.05, 0.78], [0.2, 0.13]),
  head: Object.freeze({ radius: 0.15, scale: Object.freeze([0.8, 0.95, 2.0]), at: Object.freeze([0, 2.08, 0.98]) }),
  ears: Object.freeze({ spots: spots([0.06, 2.2, 0.78], [-0.06, 2.2, 0.78]), length: 0.12, spread: 1.4, lean: 0.02, radius: Object.freeze([0.035, 0.012]) }),
  legs: Object.freeze({ spots: spots([0.45, 0.14], [0.45, -0.14], [-0.45, 0.14], [-0.45, -0.14]), top: 1.2, lean: 0.06, radius: Object.freeze([0.075, 0.05]) }),
  tail: limb([0, 1.45, -0.6], [0, 0.75, -0.78], [0.07, 0.03]),
});

// C28 左前民宅院子路邊那道擋土牆的牆線（見 docs/技術規範.md 第 9 節第 132 條）。
export const C28_WALL = Object.freeze([point(88.1, 72.4), point(98.5, 84.8)]);

const INK = Object.freeze({ black: 0x1d1d1d, red: 0xc8202a, white: 0xf4f2ec, navy: 0x203a6e });

export const SIGN_FACES = Object.freeze({
  rowPixels: 256,
  width: 1024,
  pad: 6,
  frame: 0.07,
  fill: 0.84,
  weight: 800,
  font: '"PingFang TC", "Heiti TC", "Noto Sans CJK TC", sans-serif',
  roughness: 0.55,
  back: 0x9a9c9e,
  thick: 0.03,
  roundSides: 16,
});

export const HILL_SIGNS = list(
  { id: "accident", at: point(100.2, 57.2), facing: point(0.8, 0.6), size: point(0.5, 1.6), bottom: 1.0, posts: 1, ground: 0xf0b02c, frame: INK.red, columns: Object.freeze([text("易肇事路段", INK.black), text("請減速慢行", INK.red)]) },
  { id: "slowWalk", at: point(88.5, 55.5), facing: point(0.95, 0.3), size: point(0.8, 0.9), bottom: 1.2, posts: 2, ground: INK.white, frame: INK.red, rows: Object.freeze([text("車輛慢行", INK.red), text("注意行人", INK.red)]) },
  // 見 docs/技術規範.md 第 9 節第 167 條。
  { id: "slowWalkCurve", at: point(76.3, 60.2), facing: point(-0.12, -0.99), size: point(1.5, 1.0), bottom: 0.9, posts: 2, ground: INK.white, frame: INK.red, rows: Object.freeze([text("車輛慢行", INK.red), text("注意行人", INK.red)]) },
  { id: "slow", at: point(82, 46.4), facing: point(0.99, 0.12), size: point(0.6, 0.6), bottom: 1.6, posts: 1, round: true, ground: INK.white, frame: INK.red, rows: Object.freeze([text("慢", INK.black)]) },
  { id: "signalAhead", at: point(58.3, 89.6), facing: point(-0.835, 0.551), size: point(0.5, 1.6), bottom: 1.9, posts: 1, postHeight: 5.4, ground: 0xf2c230, frame: INK.black, columns: Object.freeze([text("前方路口號誌", INK.black)]) },
  { id: "notice", at: point(-11.6, 30), facing: point(-0.6, 0.8), size: point(2.0, 1.3), bottom: 0.7, posts: 2, ground: 0x2f7d55, frame: INK.white, panel: Object.freeze({ color: INK.white, from: 0.42 }) },
  { id: "banner", at: point(-10.4, 32.6), facing: point(-0.6, 0.8), size: point(0.62, 1.7), bottom: 0.35, posts: 1, ground: INK.white, frame: 0x2a62b8, panel: Object.freeze({ color: 0x2a62b8, from: 0.78 }) },
  { id: "islandBoard", at: point(-12.8, 53.4), facing: point(-0.63, -0.77), size: point(1.6, 1.15), bottom: 0.75, posts: 2, ground: INK.white, frame: 0xd2d3cf },
  { id: "billboard", at: point(-12.4, 145), facing: point(-0.85, 0.53), size: point(6, 2.8), bottom: 1.6, posts: 2, ground: 0xf3d64a, frame: 0x2a62b8, rows: Object.freeze([text("土地買賣 用心守護", INK.navy, 0.9), text("建地・農地・廠房", INK.red, 0.9), text("專人服務 歡迎洽詢", INK.navy, 0.7)]) },
  // C28 雕塑前兩支圓牌：照片只看得到牌背，牌面不明，做成不帶圖案的紅圈白底圓牌（見 docs/技術規範.md 第 9 節第 126 條）。
  { id: "roundA", at: point(90.9, 60.7), facing: point(-0.3, -0.95), size: point(0.6, 0.6), bottom: 1.5, posts: 1, round: true, ground: INK.white, frame: INK.red },
  { id: "roundB", at: point(92.1, 60.3), facing: point(-0.3, -0.95), size: point(0.6, 0.6), bottom: 1.5, posts: 1, round: true, ground: INK.white, frame: INK.red },
  { id: "hillRed", at: point(4, -76), facing: point(-0.2, 0.98), size: point(0.4, 0.6), bottom: 0.8, posts: 1, ground: 0xb3262a, frame: INK.white },
  // C03／C04 花台後的三角警告牌：照片牌面是行人圖，不畫圖，做成紅框白底空牌（見 docs/技術規範.md 第 9 節第 137 條）。
  // 第 140 條：C28 路口往東南分岔口的單行道牌（藍底白箭頭方牌＋下方白底「單行道」直牌，照 E1、E2）與高島上的解說牌（照 E3）。
  { id: "onewayArrow", at: point(87.9, 71.4), facing: point(-0.647, -0.763), size: point(0.6, 0.6), bottom: 2.05, posts: 1, ground: 0x1f5fb0, frame: INK.white, rows: Object.freeze([text("↑", INK.white)]) },
  { id: "onewayPlate", at: point(87.9, 71.4), facing: point(-0.647, -0.763), size: point(0.26, 0.82), bottom: 1.15, posts: 1, ground: INK.white, frame: INK.black, columns: Object.freeze([text("單行道", INK.black)]) },
  { id: "islandSign", at: point(103.9, 66.8), facing: point(-0.8, 0.6), size: point(1.3, 0.95), bottom: 0.55, posts: 2, ground: INK.white, frame: 0x2f7d55, panel: Object.freeze({ color: 0x2f7d55, from: 0.8 }) },
  // 見 docs/技術規範.md 第 9 節第 158 條。
  // 第 165 條：涼亭轉向後掛到正面中段那根柱。
  // 見 docs/技術規範.md 第 9 節第 170 條。
  { id: "pavilionBoard", at: point(-66.55, 73.85), facing: point(-0.49, 0.87), size: point(0.34, 1.05), bottom: 0.95, posts: 1, ground: INK.white, frame: 0xd2d3cf },
  { id: "warnC03",at: point(-21.6, 63), facing: point(0, -1), size: point(1.0, 1.0), bottom: 1.5, posts: 1, triangle: true, ground: INK.white, frame: INK.red },
);

export const STATUE_SIGN = Object.freeze({
  node: "statue_sign_face",
  pixels: Object.freeze([1024, 482]),
  ground: 0xf6f4ee,
  frame: 0xc8202a,
  rows: Object.freeze([text("歡迎光臨", INK.red, 0.58), text("花蓮港區扶輪社", INK.navy, 0.22), text("HUALIEN HARBOR ROTARY CLUB", INK.navy, 0.14)]),
});

// 見 docs/技術規範.md 第 9 節第 174 條。
const WOOD_LAMP = Object.freeze({ height: 3.5, radius: 0.17, sides: 7, sink: 0.3, head: Object.freeze({ radius: 0.17, height: 0.42, cap: 0.24, capHeight: 0.07 }), colors: Object.freeze({ pole: 0x5b4734, head: 0x262728 }) });
const GLOBE_LAMP = Object.freeze({ height: 4.2, radius: 0.05, sides: 8, sink: 0.3, head: Object.freeze({ radius: 0.2, height: 0.36, cap: 0.12, capHeight: 0.05 }), colors: Object.freeze({ pole: 0x2b2c2e, head: 0x1f2022 }) });
const SHRINE_LAMPS = Object.freeze([Object.freeze({ ...WOOD_LAMP, at: point(-68.7, 107.4) }), Object.freeze({ ...GLOBE_LAMP, at: point(-75.3, 45.7) })]);

const BENCH_SLAB =Object.freeze({ top: 0.09, leg: 0.16, inset: 0.25 });
// 見 docs/技術規範.md 第 9 節第 174 條。
const RED_RAIL_CURB = Object.freeze({ height: 0.12, thick: 0.3, sink: 0.25, piece: 1, color: 0xa9aaa5 });

export const HILL_PROPS = Object.freeze({
  colors: Object.freeze({ wood: 0x6b5138, slatDark: 0x2b2a28, slatLight: 0xe9e7e0, pole: 0x8f9396, mirrorRim: 0xe8742a, mirror: 0xc9d3d8, box: 0xd9dad5, hutWall: 0x5b4a3c, hutRoof: 0x2f3133, gauge: 0xc8ccd0, gaugePost: 0xeeeeea, bench: 0x8d8b84, signal: 0x2b2d2f, lampGreen: 0x5ee08a, lampOff: 0x3a3c3a, bollard: 0xe8792b, bollardBand: 0xeeeeea, wallParapet: 0x9a9b96, benchFrame: 0x3b3d3e, tire: 0x1e1e1f, lotPost: 0xe2b524, railing: 0x3e4447, redRail: 0x7d3a2a, stump: 0xb4b4ab, shedDark: 0x2c2621 }),
  post: Object.freeze({ radius: 0.04, sides: 8, sink: 0.3 }),
  mirrors: list({ at: point(93.7, 59.8), height: 2.5, radius: 0.4, faces: Object.freeze([point(-0.75, 0.66), point(0.9, 0.43)]) }, { at: point(-4, -71), height: 2.4, radius: 0.4, faces: Object.freeze([point(0.2, 0.98)]) }),
  // 第 153 條：凸面鏡鏡面往外鼓（推測 0.45 弧度）。
  mirror: Object.freeze({ rim: 0.06, depth: 0.12, arm: 0.25, sides: 14, bulge: 0.45 }),
  boxes: list({ at: point(89.8, 61.1), yaw: point(0.933, -0.359), size: Object.freeze([0.6, 0.95, 0.35]), color: "box" }),
  // 第 153 條（推測）：小屋正面一扇鐵門；石椅改椅面板＋兩塊椅腳。
  huts: list({ at: point(4.5, -167.5), yaw: point(0.8, 0.6), size: Object.freeze([3.2, 2.3, 2.6]), roof: 0.5, overhang: 0.25, door: Object.freeze({ width: 0.9, height: 1.95, depth: 0.05, color: 0x6f7a7c }) }),
  gauges: list({ at: point(10, -167.2), post: Object.freeze([0.32, 1.15, 0.28]), drum: Object.freeze([0.2, 0.45]) }),
  benches: list(
    { at: point(-66.5, -64), yaw: point(0.05, 1), size: Object.freeze([0.45, 0.42, 1.8]), slab: BENCH_SLAB },
    { at: point(-66, -69.5), yaw: point(0.1, 1), size: Object.freeze([0.45, 0.42, 1.8]), slab: BENCH_SLAB },
    { at: point(-67.5, -75.5), yaw: point(0, 1), size: Object.freeze([0.45, 0.42, 1.8]), slab: BENCH_SLAB },
  ),
  // 第 140 條：高島上的長條灰色石雕與一顆圓石（照 E3，位置是從 C28 拍攝點往東北看推的）。
  rocks: list(
    { at: point(8.5, 88.5), size: Object.freeze([1.9, 1.3, 1.5]), sink: 0.35, turn: 0.6, color: 0x86847c },
    { at: point(106.8, 69.4), size: Object.freeze([5.2, 1.1, 1.3]), sink: 0.2, turn: 0.35, color: 0x7b7e80, detail: 3, bend: 0.7 },
    { at: point(109.6, 73.6), size: Object.freeze([1.4, 1.2, 1.3]), sink: 0.25, turn: 1.1, color: 0x55524c, detail: 2 },
  ),
  statues: list(
    { at: point(-30, -104), facing: point(-0.98, 0.2), scale: 1, base: DEER_BASE, colors: Object.freeze({ body: 0xe6e0d0, back: 0xc39466, base: 0x9c9a94 }), shape: DEER },
    // 見 docs/技術規範.md 第 9 節第 158 條。
    { at: point(-16.9, 79.4), facing: point(0.34, 0.94), scale: 1.15, base: DEER_BASE, colors: Object.freeze({ body: 0xc79a45, back: 0xb3863a, base: 0x8e8b82 }), shape: DEER },
    { at: point(-16.0, 81.6), facing: point(0.9, 0.42), scale: 0.85, base: DEER_BASE, colors: Object.freeze({ body: 0xe9e2cf, back: 0xddd3bb, base: 0x8e8b82 }), shape: DEER },
    // 第 165 條：銅馬搬到新台階腳右側（從停車場看），馬頭朝西南（照 C18）；位置見第 174 條。
    { at: point(-76.5, 66.7), facing: point(-0.81, 0.59), scale: 1, base: Object.freeze([1.1, 0.6, 2.6]), colors: Object.freeze({ body: 0x3d3a33, back: 0x35322c, base: 0x5c5d5b }), shape: HORSE, stop: 1.4, plinth: Object.freeze({ out: 0.12, foot: 0.22, color: 0x9c9a94, lip: 0.06, cap: 0.1 }) },
  ),
  // 見 docs/技術規範.md 第 9 節第 170 條。
  gantries: list({ posts: Object.freeze([point(-67.1, 107.1), point(-67.5, 112.0)]), height: 3.4, post: 0.12, beam: 0.1, sink: 0.3 }),
  slatBoards: list({ at: point(-11.2, 54.9), facing: point(-0.63, -0.77), size: point(1.5, 1.1), bottom: 0.5, slats: 7, fill: 0.86, depth: 0.05, post: 0.09, sink: 0.3 }),
  // C28：路口南側分岔的中線一排橘色車阻；位置照 C28 校正後的拍攝點（96.5, 79）看過去推的，見 docs/技術規範.md 第 9 節第 116 條。
  // 第 140 條（照 E2、E3）：沿斜紋槽化區西南緣（分岔中線）延長到 20 公尺、約 1.8 公尺一支，槽化區沿新興路那一緣再一排。
  // 第 147 條：E2 沿槽化區邊數得約 14 支、間距約 1.4～1.6 公尺（原 1.9），這一排 11→13 支；位置沒有新證據不動。
  bollards: list(
    { from: point(90.8, 68.8), to: point(97.4, 76.6), count: 6, height: 0.8, radius: 0.05, sides: 6, bandOut: 1.08, bands: Object.freeze([Object.freeze([0.56, 0.05]), Object.freeze([0.68, 0.05])]) },
    // 見 docs/技術規範.md 第 9 節第 167 條。
    { from: point(102.6, 82.4), via: point(99.4, 78.6), to: point(101.4, 75.6), count: 8, height: 0.8, radius: 0.05, sides: 6, bandOut: 1.08, bands: Object.freeze([Object.freeze([0.56, 0.05]), Object.freeze([0.68, 0.05])]) },
    // 第 161 條：照 E3 沿新興路那一緣約 1.2 公尺一支（5→7 支）；照 F3、C28 槽化區尖端也有導桿，補 2 支把兩排接起來。
    { from: point(93.0, 65.9), to: point(100.4, 64.4), count: 7, height: 0.8, radius: 0.05, sides: 6, bandOut: 1.08, bands: Object.freeze([Object.freeze([0.56, 0.05]), Object.freeze([0.68, 0.05])]) },
    { from: point(91.4, 67.9), to: point(92.3, 66.7), count: 2, height: 0.8, radius: 0.05, sides: 6, bandOut: 1.08, bands: Object.freeze([Object.freeze([0.56, 0.05]), Object.freeze([0.68, 0.05])]) },
  ),
  // C28：左前民宅院子擋土牆頂的水泥矮牆與短柱欄杆，沿路邊白線外 1 公尺；擋土牆本身是墊高地（C28_YARD）的牆面，矮牆坐在院子地面上（perch：往院子裡取地面高的距離，inset：矮牆中心離牆面）。見 docs/技術規範.md 第 9 節第 126、132 條。
  // 照片：矮牆是灰色水泥，上緣一排密集的短圓柱（柱比縫寬），總高不變 0.68（第 132 條）：見第 135 條。
  // 牆頂空心磚：見 docs/技術規範.md 第 9 節第 153 條。
  stoneWalls: list({ from: C28_WALL[0], to: C28_WALL[1], piece: 2, stop: 0.55, perch: 2.6, inset: 0.16, parapet: Object.freeze({ height: 0.45, thick: 0.22 }), blocks: Object.freeze({ size: Object.freeze([0.4, 0.2]), joint: 0.012, recess: 0.015, mortar: 0x6e6f6a, tones: Object.freeze([0.9, 1.07]) }), baluster: Object.freeze({ size: 0.07, height: 0.16, every: 0.2, depth: 0.22 }), cap: Object.freeze({ height: 0.07, thick: 0.22 }) }),
  signals: list({ pole: point(58.3, 89.6), facing: point(-0.835, 0.551), height: 4.6, head: Object.freeze([0.32, 0.95, 0.25]), lamp: 0.11 }),
  // C03 花台後約 3 公尺的藍灰色庭園燈（見 docs/技術規範.md 第 9 節第 137 條）。
  gardenLamps: list({ at: point(-22.3, 46.5), height: 3.0, radius: 0.055, sides: 8, sink: 0.3, head: Object.freeze({ radius: 0.13, height: 0.34, cap: 0.17, capHeight: 0.06 }), colors: Object.freeze({ pole: 0x6c8492, head: 0xe2e5e3 }) }, ...SHRINE_LAMPS, ...PATH_LAMPS),
  // 第 140 條：位置是從 C17～C20（2018 年上傳者環景，朝向不準）與 C13、E8 的角度推的，誤差約 2～4 公尺；見 docs/技術規範.md 第 9 節第 140 條。
  // 第 153 條（推測，沒有近照）：屋頂坡度 0.6→0.95、屋面改漆面浪板（PROP_SKINS.roof）、石桌改桌面＋桌腳、四張石凳、柱腳水泥墩、兩端與中間橫樑。
  // 位置、朝向、rise 見 docs/技術規範.md 第 9 節第 158 條。
  // 第 165 條：facing 是正面（短邊）方向，長邊在它的垂直方向；長軸改順著停車場東北緣 (0.57, 0.82)（照 C19 長邊朝鏡頭、C20 長邊往前延伸）。
  // 位置見 docs/技術規範.md 第 9 節第 170 條。
  pavilions: list({ at: point(-67.8, 71.4), facing: point(-0.49, 0.87), size: point(4.6, 2.6), bay: 2.3, post: 0.15, height: 2.5, sink: 0.3, rise: 0.35, eave: 0.5, roof: 0.08, shed: Object.freeze({ back: 0.55, rails: Object.freeze([0.62, 0.3]), panel: 1.9, bench: Object.freeze([0.45, 0.4]) }), beam: 0.16, table: Object.freeze([1.4, 0.75, 0.8]), roofSkin: "roof", tableTop: Object.freeze({ top: 0.1, leg: Object.freeze([0.45, 0.4]) }), stools: Object.freeze({ at: Object.freeze([-0.4, 0.4]), gap: 0.35, radius: 0.19, height: 0.42, sides: 12 }), footings: Object.freeze({ size: 0.3, height: 0.25 }), ties: Object.freeze([-0.5, 0, 0.5]) }),
  parkBenches: list({ at: point(66.2, 67.4), facing: point(0.5, 0.87), length: 1.6, seat: 0.43, depth: 0.45, slats: 5, slat: 0.035, leg: 0.05, back: Object.freeze({ slats: 3, height: 0.38, from: 0.08, tilt: 0.2, lean: 0.03 }) }),
  // 見 docs/技術規範.md 第 9 節第 170 條。
  tirePosts: list({ at: point(-76.5, 76.5), block: Object.freeze([0.4, 0.22, 0.4]), radius: 0.04, height: 1.25 }, { at: point(-71.9, 81.2), tire: 0.3, tube: 0.1, radius: 0.04, height: 1.25 }, { at: point(-68.1, 85.4), tire: 0.3, tube: 0.1, radius: 0.04, height: 1.25 }),
  railings: list(
    { from: point(-74.3, 101.0), to: point(-70.4, 98.4), height: 0.9, post: 2.0, postSize: 0.06, picket: 0.16, bar: 0.025, bars: Object.freeze([0.12, 0.96]) },
    // 見 docs/技術規範.md 第 9 節第 170 條。
    { from: point(-76.1, 68.9), to: point(-80.7, 72.4), height: 0.55, post: 1.5, postSize: 0.05, picket: 0.26, bar: 0.025, bars: Object.freeze([0.08, 0.53]), color: "redRail", curb: RED_RAIL_CURB },
    { from: point(-84.1, 79.6), to: point(-86.2, 84.0), height: 0.55, post: 1.5, postSize: 0.05, picket: 0.26, bar: 0.025, bars: Object.freeze([0.08, 0.53]), color: "redRail" },
    { from: point(-86.2, 84.0), to: point(-81.0, 91.9), height: 0.55, post: 1.5, postSize: 0.05, picket: 0.26, bar: 0.025, bars: Object.freeze([0.08, 0.53]), color: "redRail" },
    { from: point(-81.0, 91.9), to: point(-74.8, 101.1), height: 0.9, post: 2.0, postSize: 0.05, picket: 0.2, bar: 0.025, bars: Object.freeze([0.12, 0.86]), color: "redRail" },
  ),
  // 見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
  stumps: list(...[[-72.8, 70.7], [-71.0, 71.9], [-69.3, 73.1], [-68.0, 73.75], [-67.2, 74.2]].map(([x, z]) => ({ at: point(x - 0.25, z + 0.35), radius: 0.17, height: 0.42, sides: 12 }))),
  obstacle: 0.35,
  // 見 docs/技術規範.md 第 9 節第 167 條。
  rowHouses: ROW_HOUSES,
});
