// 地點 meilunshan（顯示名稱在 src/config.js 的 SESSION.scenes）的地面高低與入口設定。規則見 docs/技術規範.md 第 9 節第 71、72、92 條。
import { C28_WALL, STATUE_SIGN } from "./meilunshanSigns.js";

const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => point(x, z)));

const XINXING_EDGE = line([106, 54.5], [86, 62.2], [48.1, 87.1], [20, 107.9], [-29.8, 145], [-47.6, 158.4]);

export const NORTH_CURVE_EDGE = line([73.4, 47.6], [19.5, 89.0]);

// 楔形地南牆、牆前柏油路肩、公園與林地外框讓開牆腳：見 docs/技術規範.md 第 9 節第 124 條；西段兩點貼近路面：第 144 條。
export const WEDGE_EDGE = line([106, 54.5], [85.86, 61.93], [70.88, 71.78], [59.68, 78.79], [47.79, 86.63], [20, 107.9]);
export const WEDGE_SHOULDER = line([106, 54.5], [85.77, 61.75], [70.79, 71.6], [59.59, 78.61], [47.67, 86.47], [20, 107.9], [48.1, 87.1], [60, 79.28], [71.04, 72.03], [86, 62.2]);
// 楔形地東端（雕塑前白牆）圓弧端頭與端頭高度（照 C28、C35、C36、E4）：見 docs/技術規範.md 第 9 節第 144 條。
const WEDGE_TIP = Object.freeze({
  arc: line([100.1, 52.82], [100.84, 53.21], [101.35, 53.86], [101.55, 54.67], [101.41, 55.49], [100.95, 56.18], [100.25, 56.62]),
  ends: Object.freeze([Object.freeze({ at: point(101.5, 54.7), flat: 5, reach: 14, rise: 0.95, inset: 0.45 })]),
});
// 第 165 條：楔形地南牆深色大彩繪的東端（牆線上，照 F1、F2、E7 推）；新興路擋土牆牆頂平滑（沿 XINXING_EDGE 前後 10 公尺平均，雕塑前那段不動）；west 接 wedge 那端牆高。
const MURAL_FROM = point(40.3, 92.36);
const XINXING_SMOOTH = Object.freeze({ window: 10, from: 60, ramp: 8 });
const CURVE_SMOOTH = Object.freeze({ window: 6, from: 0, ramp: 1 });
const WEST_JOIN =Object.freeze([Object.freeze({ at: point(20, 107.9), flat: 0, reach: 20, rise: 2.3 })]);
const PARK_TOP = line([84.61, 59.46], [69.63, 69.31], [58.43, 76.3], [46.11, 84.39]);
export const WEDGE_AREA_EDITS = Object.freeze([
  Object.freeze({ at: point(23.4, 101.9), with: line([23.03, 101.49]) }),
  Object.freeze({ at: point(18.6, 96.6), with: line([20.54, 99.13]) }),
  Object.freeze({ at: point(36.6, 83.1), with: line([38.38, 85.41]) }),
  Object.freeze({ at: point(68.1, 57.1), with: line([70.74, 60.54]) }),
  Object.freeze({ at: point(71.9, 54.8), with: line([74.24, 57.85]) }),
  Object.freeze({ at: point(82, 51.5), with: line([82.23, 54.62]) }),
  Object.freeze({ at: point(46.9, 84.6), with: line(PARK_TOP[3]) }),
  Object.freeze({ at: point(70.4, 69.0), with: line(PARK_TOP[2], PARK_TOP[1]) }),
]);
// 新興路路面寬：見 docs/技術規範.md 第 9 節第 144 條。
export const STREET_LANES = Object.freeze({ laneWidth: 3.5, width: 7.5 });

// 路肩與路口旁柏油空地改跟路面同一條柏油帶（接縫消失）；C28 路口東南側照片是柏油不是裸土：見 docs/技術規範.md 第 9 節第 126 條。
const WEDGE_APRON = line([106, 54.5], [85.9, 62.02], [70.92, 71.87], [59.73, 78.87], [47.85, 86.71], [20, 107.9], [48.1, 87.1], [60, 79.28], [71.04, 72.03], [86, 62.2]);
// 第 140 條：路口東北角照 E2～E4 是斑馬紋槽化區＋石砌高島，柏油空地縮到高島前緣。
const C28_APRON = line([93.0, 66.4], [105.6, 80.9], [106.2, 79.6], [100.9, 70.3], [101.1, 64.0], [96.4, 65.0]);

// 路口東北角石砌高島（照 E3、E4：亂石砌矮牆圍起、上面大榕樹與石雕）：見 docs/技術規範.md 第 9 節第 140 條。
// 外框沿新興路南緣與往東南分岔的東北緣各退約 1 公尺，前緣（面向路口）、兩條路邊立亂石砌牆，背後兩邊接草坡不立牆。
export const BANYAN_ISLAND = Object.freeze({
  // 臨路兩邊離路中心線 4.1 公尺（路面 3.75＋路緣）：見 docs/技術規範.md 第 9 節第 144 條。
  ring: line([101.6, 63.6], [111.32, 59.19], [120.2, 55.55], [126, 66], [116, 82], [111.59, 86.95], [105.79, 80.11], [101.4, 70.2]),
  base: line([120.2, 55.55], [111.32, 59.19], [101.6, 63.6], [101.4, 70.2], [105.79, 80.11], [111.59, 86.95]),
  // 亂石砌（masonry）並補背後東北邊那段（照 E3、E4；原本露出拉長的土面）：見 docs/技術規範.md 第 9 節第 144 條。
  faces: Object.freeze(["masonry", "masonry", "masonry", "none", "none", "masonry", "masonry", "masonry"]),
  // 第 150 條：照 E3 用旁邊 0.8 公尺導桿比，石牆約 1.25 公尺（原 1.5）。
  rise: 1.25,
});
export const ROAD_APRONS = Object.freeze([
  Object.freeze({ ring: WEDGE_APRON, wall: WEDGE_EDGE, lift: 0.04 }),
  Object.freeze({ ring: C28_APRON, open: 6, lift: 0.04 }),
]);

// 北彎道東口北側的「美崙山公園」字牆（照 E5：約 1.2 公尺白牆、中段五個字、兩側藍色圓樹）：見 docs/技術規範.md 第 9 節第 140 條。
// 中間那段長度要等於 meilunshanArt.js 的 WALL_ART.nameLength；離預覽路線（北彎道中線）至少 3 公尺；背後兩邊在林子裡不立牆。
export const PARK_NAME = Object.freeze({
  ring: line([92.5, 44.6], [104.6, 47.9], [110.6, 49.3], [117.2, 47.2], [121, 43.5], [108, 42.5], [98, 37], [88, 38]),
  base: line([92.5, 44.6], [104.6, 47.9], [110.6, 49.3], [117.2, 47.2]),
  faces: Object.freeze(["mural", "named", "mural", "none", "none", "none", "none", "none"]),
  rise: 1.2,
});

// 楔形地上林間空地的紅磚鋪面與長椅（照 E8）：見 docs/技術規範.md 第 9 節第 140 條。
export const PARK_BRICKS = Object.freeze({
  ring: line([60.8, 62.2], [68.2, 61.4], [69.8, 68.6], [62.4, 69.8], [60.8, 62.2]),
  look: Object.freeze({ color: 0x8a5444, lift: 0.03, texture: "brick_4", tile: 1.4, tint: 0xc98f7c, matte: true }),
});

// 見 docs/技術規範.md 第 9 節第 92、96、167 條。
export const START_SLOPE = Object.freeze({
  ring: line([75.8, 78.0], [52.63, 93.74], [47.0, 98.75], [54.75, 108.95], [54.6, 109.9], [56.3, 111.0], [62.4, 106.4], [68.0, 99.9], [74.3, 95.6], [80.5, 91.6], [83.4, 89.5]),
  base: line([77.4, 76.7], [52.4, 93.2], [44.45, 99.07]),
  faces: Object.freeze(["masonry", "masonry", "masonry", "masonry", "none", "none", "none", "none", "none", "none", "rubble"]),
  rise: 0.9,
  flat: 15,
  blend: 1,
  gone: line([68.2, 92.0], [75.4, 85.6]),
});

// C28 左前民宅院子墊高與亂石砌擋土牆：見 docs/技術規範.md 第 9 節第 132 條。
export const C28_YARD = Object.freeze({
  wall: C28_WALL,
  // 第 147 條：東角切一道 0.85 公尺斜角（[98.11, 84.34]→[98.06, 85.21]），直角上量不到墊高面而露出的 V 形斜草坡不再出現。
  ring: line(C28_WALL[0], [98.11, 84.34], [98.06, 85.21], [87.6, 95.0], [83.4, 89.5], [75.8, 78.0]),
  // 東南邊墊高 1.8 公尺後露出土面，補亂石砌：見 docs/技術規範.md 第 9 節第 144 條。
  faces: Object.freeze(["masonry", "masonry", "masonry", "masonry", "none", "none"]),
  // 院牆含牆頂石欄杆總高照 C28 約 2.4 公尺：見 docs/技術規範.md 第 9 節第 144 條。
  rise: 1.8,
  // 東角兩面牆接起來（原本角上露出一塊斜草坡）：見 docs/技術規範.md 第 9 節第 144 條。
  ends: Object.freeze([Object.freeze({ at: point(98.5, 84.8), flat: 3, reach: 1, rise: 1.8, inset: 0.45 })]),
  // 院子上的民宅西北端縮 2.5 公尺：見 docs/技術規範.md 第 9 節第 132 條。
  gone: point(84.0, 78.6),
  house: Object.freeze({ use: "yes", levels: null, name: null, ring: line([80.5, 83.0], [86.2, 78.4], [89.3, 77.4], [94.9, 84.5], [86.7, 91.0], [80.5, 83.0]) }),
});

// 新興路南側倉庫：前緣往後退 1.5 公尺，木欄杆放在牆前（見 docs/技術規範.md 第 9 節第 92 條）；gone 是原本那棟裡面、新的外面的一點。
export const WAREHOUSE_TRIM = Object.freeze({
  gone: point(29.47, 112.44),
  building: Object.freeze({ use: "yes", levels: null, name: null, ring: line([32.1, 111.7], [33.9, 114.4], [30.8, 116.4], [34.2, 121.4], [22.4, 129.3], [20.7, 126.7], [12.5, 132.2], [9.6, 127.8], [18.5, 121.9], [19.1, 122.9], [27.1, 117.5], [26.0, 115.7], [32.1, 111.7]) }),
});

// 草地與空地的真高低（見 docs/技術規範.md 第 9 節第 92、96 條）：雕塑東側草地、新興路西段鐵皮屋前空地。height 是起伏幅度（公尺），離路與房子 clear 公尺內不動，再 edge 公尺漸變。
const swell = (ring, height, scale, seed) => Object.freeze({ ring, height, scale, seed, clear: 1.2, edge: 3 });
const SWELLS = Object.freeze([
  swell(line([106, 60], [111, 56], [150, 40], [134, 66], [110, 90], [104, 80], [110, 72]), 1.4, 8, 3),
  swell(line([-30, 152], [-8, 137], [6, 127], [10, 131], [-4, 146], [-22, 160]), 1.0, 7, 7),
]);

const lowered = (...points) => Object.freeze(points.map((item) => Object.freeze(item)));
const NORTH_DIPS = Object.freeze([Object.freeze({ reach: 1.5, line: lowered([111.8, 54.5, 0], [94.8, 47.7, 1.0], [75.2, 50, 2.1], [60, 61.7, 2.65], [45, 73.2, 2.75], [30, 84.7, 1.65], [15, 96.3, 0.6], [4.6, 98, 0]) })]);

export const MOSAIC_WALL = Object.freeze({
  tiles: Object.freeze({ broken: 0.045, square: 0.1 }),
  grout: 0.012,
  coping: 0.12,
  colors: Object.freeze({
    white: 0xdedbd2,
    ink: 0x2a2b2d,
    slate: 0x8d9195,
    mint: 0x9cc3d6,
    navy: 0x48525f,
    stone: Object.freeze([0x4b4a47, 0x5f5d58]),
    mortar: 0x34332f,
    blue: 0x3a6ea8,
    sand: 0xcfc3a6,
    grout: 0xc9c7c0,
  }),
  wave: Object.freeze({ scale: 7, navy: 0.3, swing: 0.1 }),
  stone: Object.freeze({ size: 0.34, mortar: 0.035 }),
  mural: Object.freeze({ spacing: 4.2, radius: 0.38, at: 0.62, band: 0.22, grey: 0.8 }),
  speckle: 0.035,
  roughness: 0.55,
  fillTint: 0x55663a,
});

export const WALL_RAIL = Object.freeze({
  // 第 150 條：照 E7、C31、C34 柱距約 2 公尺（原 1.2，同一段牆柱子多了將近一倍）。
  post: Object.freeze({ size: 0.24, height: 0.64, spacing: 2, merge: 2.5 }),
  bar: Object.freeze({ radius: 0.028, sides: 8, at: 0.51 }),
});

// 上山車道東側那排停車格：地形橫向約 20 度坡，整平成沿車道方向的斜面（車不再前高後低、懸空）：見 docs/技術規範.md 第 9 節第 150 條。
// 第二塊是忠烈祠下停車場的黃線車位：見 docs/技術規範.md 第 9 節第 153 條。
const LOT_PADS = Object.freeze([
  Object.freeze({ ring: line([-8.3, 21.2], [-1.9, 21.2], [-1.9, 55.2], [-8.3, 55.2]), along: point(0, 1), apron: 0, blend: 1.5 }),
  Object.freeze({ ring: line([-75.64, 79.02], [-66.52, 92.14], [-71.28, 95.45], [-80.4, 82.33]), along: point(0.57, 0.82), apron: 0, blend: 1.5 }),
]);
// 見 docs/技術規範.md 第 9 節第 158 條（新興路 1280～1300 公尺路面）。
const XINXING_BEND_PAD = Object.freeze({ ring: line([-86.32, 124.38], [-94.28, 131.08], [-117.48, 103.55], [-109.52, 96.85]), along: point(-0.645, -0.765), apron: 0, blend: 2 });
// 同一個停車場（OSM 範圍，西緣收到整平區內）鋪水泥：原本埋在林地底下只露出碎片。
// gone、island 見 docs/技術規範.md 第 9 節第 158 條。
export const HILL_LOT = Object.freeze({ ring: line([-8.0, 19.5], [4.8, 20.2], [23.7, 21.9], [23, 29.2], [20.4, 57.8], [3.7, 56.4], [-8.3, 55.2], [-8.0, 19.5]), gone: point(8.1, 40), island: line([-14, 40], [-9, 39], [-9.5, 52], [-14, 53], [-14, 40]) });

// 岔路草地島（照 C01～C03 島面平、四周水泥矮牆）只整島內、不動旁邊路面：見 docs/技術規範.md 第 9 節第 161 條。
const ISLAND_PAD = Object.freeze({ ring: line([-13.3, 41.2], [-9.7, 40.5], [-10.1, 50.9], [-13.3, 51.7], [-13.3, 41.2]), along: point(0, 1), apron: 0, blend: 1.4, inward: true });

export const MEILUNSHAN_GROUND = Object.freeze({
  grid: "assets/city/meilunshan/ground",
  pads: Object.freeze([...LOT_PADS, XINXING_BEND_PAD, ISLAND_PAD]),
  swells: SWELLS,
  grade: Object.freeze({ sample: 1, passes: 700, join: 1.5, maxGrade: 0.13, limit: Object.freeze(["lane", "street"]), segment: 4, apron: 2.5, blend: 6, maxSlope: 0.5, reach: 12, bucket: 10, area: Object.freeze([-125, -170, 120, 170]), areaFade: 25, dips: NORTH_DIPS }),
  wall: MOSAIC_WALL,
  rail: WALL_RAIL,
  // 畫面裁切用周圍地面的實際高低（每 8 公尺一格），涵蓋超過 64 格的大物件照舊；見 docs/技術規範.md 第 9 節第 116 條。
  // most 由 64 提高到 1024，讓切塊後的大網格（BIG_TILES）也用周圍地面高低裁切：見 docs/技術規範.md 第 9 節第 135 條。
  cull: Object.freeze({ cell: 8, most: 1024 }),
  ledges: Object.freeze([
    // 第 140 條：楔形地南牆西段與 west 第一段改成程式畫的大彩繪（painted，照 E7 的主題）。
    // 東端圓弧與端頭變矮：見 docs/技術規範.md 第 9 節第 144 條。
    // 第 165 條：深色大彩繪與淺色牆分界從 x 32 移到 MURAL_FROM（照 F1、F2、E7、C31、C34），中間那段改 deep；牆頂沿新興路平滑（XINXING_SMOOTH）。
    Object.freeze({ id: "wedge", ring: line(...WEDGE_TIP.arc, ...WEDGE_EDGE.slice(1, 5), MURAL_FROM, WEDGE_EDGE[5], [15.3, 100], [77.1, 52.5], [94.4, 51.2]), base: XINXING_EDGE, rise: 2.3, flat: 30, blend: 1, smooth: XINXING_SMOOTH, rail: true, railless: Object.freeze(["stone"]), ends: WEDGE_TIP.ends, faces: Object.freeze([...WEDGE_TIP.arc.slice(1).map(() => "wave"), "wave", "wave", "wave", "deep", "deep", "painted", "none", "stone", "stone", "tip"]) }),
    // 第 165 條：西端封口不立牆（坡地取樣假牆），接 wedge 那端牆高漸變到 2.3。
    Object.freeze({ id: "west", ring: line([20, 107.9], [0, 122.8], [-29.8, 145], [-47.6, 158.4], [-56, 147.2], [-38.2, 133.8], [11.6, 96.7]), base: XINXING_EDGE, rise: 2.0, flat: 3, blend: 9, smooth: XINXING_SMOOTH, ends: WEST_JOIN, rail: true, faces: Object.freeze(["painted", "wave", "wave", "none", "none", "none", "none"]) }),
    // 第 147 條：字牆不加壓頂（壓頂浮在牆頂後上方約 0.3 公尺、一條白線）。
    Object.freeze({ id: "parkName", ring: PARK_NAME.ring, base: PARK_NAME.base, rise: PARK_NAME.rise, flat: 30, blend: 1, rail: false, coping: false, faces: PARK_NAME.faces }),
    // 第 165 條：背面那邊不立牆（原本 (72, 100) 朝北看到的歪白板）。
    Object.freeze({ id: "slope", ring: START_SLOPE.ring, base: START_SLOPE.base, rise: START_SLOPE.rise, flat: START_SLOPE.flat, blend: START_SLOPE.blend, coping: false, faces: START_SLOPE.faces }),
    Object.freeze({ id: "c28yard", ring: C28_YARD.ring, base: C28_YARD.wall, rise: C28_YARD.rise, flat: 30, blend: 1, coping: false, faces: C28_YARD.faces, ends: C28_YARD.ends }),
    Object.freeze({ id: "banyanIsland", ring: BANYAN_ISLAND.ring, base: BANYAN_ISLAND.base, rise: BANYAN_ISLAND.rise, flat: 30, blend: 1, coping: false, faces: BANYAN_ISLAND.faces }),
    // 見 docs/技術規範.md 第 9 節第 158 條。
    // 第 165 條：背面與兩端不立牆（林子裡一道素白假牆）；牆頂平滑（原本一片片錯開）。
    Object.freeze({ id: "northCurve", ring: line([73.4, 47.6], [19.5, 89.0], [12.2, 79.5], [66.1, 38.1]), base: NORTH_CURVE_EDGE, rise: 1.3, flat: 2, blend: 7, smooth: CURVE_SMOOTH, faces: Object.freeze(["mural", "none", "none", "none"]) }),
  ]),
});

export const STATUE = Object.freeze({
  at: point(72.8, 64.7),
  facing: point(0.55, 0.84),
  base: Object.freeze({ width: 9, depth: 5.5, height: 0.45, sink: 0.3, tint: 0xa7a59e }),
  model: Object.freeze({ high: "assets/city/meilunshan/statue_fine.glb", low: "assets/city/meilunshan/statue_lite.glb" }),
  obstacle: 4.5,
  sign: Object.freeze({ board: "statue_sign", face: "statue_sign_face", wall: Object.freeze([WEDGE_EDGE[1], WEDGE_EDGE[2]]), out: 0.04, gap: 0.22, reach: 1.2, size: point(3.38, 1.53), height: 1.65, depth: 0.05, look: STATUE_SIGN }),
});

const HOME_DETAIL = Object.freeze({ balcony: 0.3, cage: 0.6, cageBays: 0.45, juliet: 0, shutter: 0, cooler: 0.55, awning: 0, laundry: 0.3, tank: false, hood: 0.45 });
const tin = (roof, tint, tones) => Object.freeze({ roof, tint, tones: Object.freeze(tones) });

const one = (value) => Object.freeze([value]);
const pickHome = (at, look, kind = "home") => Object.freeze({ at: point(...at), kind, look: Object.freeze(look) });
const pickShed = (at, tinLook, extra = {}) => Object.freeze({ at: point(...at), kind: "shed", tin: tinLook, look: Object.freeze(extra) });
const QUIET = Object.freeze({ ...HOME_DETAIL, balcony: 0, cage: 0, laundry: 0 });
const pickPlain = (at, look) => Object.freeze({ at: point(...at), kind: "plain", look: Object.freeze(look) });
const FAR_EAST = Object.freeze({ levels: Object.freeze([3, 3]), wallTextures: one("white_stucco_02"), tones: one(0xe8e5dc), roofColor: 0x9a9c9c, pitchedRoof: null });

// C28 路口民宅（照片：白色橫向壁板平房、深灰牆腳、灰綠斜屋頂、屋簷外伸）：見 docs/技術規範.md 第 9 節第 132、135、137 條。
const C28_HOME = Object.freeze({ bright: 1, lift: 1.8, windows: false, levels: Object.freeze([1, 1]), wallTextures: one("white_planks_clean"), tones: one(0xe6eef0), roofColor: 0x5d6b63, roofTint: 0x8a9a90, pitchedRoof: Object.freeze({ gable: true, inset: 0.3, rise: 1.6, overhang: 0.6 }), detail: Object.freeze({ ...QUIET, cooler: 0.5, hood: 0 }) });

// C28 民宅鋁窗（白框、淺灰百葉）：牆面不畫著色器窗（windows: false），改由 cottage 零件放實體窗框；見 docs/技術規範.md 第 9 節第 137 條。
// 第 140 條（照 E1）：9 公尺以上的牆面改成四扇相連的大窗（每扇寬 1.2、高 1.5、中心距 1.32），排在牆面 55% 處。
export const COTTAGE_WINDOWS = Object.freeze({ bay: 4.4, minEdge: 3, width: 1.5, sill: 1.6, height: 1.25, bar: 0.06, proud: 0.05, pane: 0.02, frame: 0xeef0ef, louver: 0xc4c9c9, bank: Object.freeze({ minEdge: 9, count: 4, width: 1.2, pitch: 1.32, sill: 1.55, height: 1.5, at: 0.55 }) });

// 逐棟指定：見 docs/技術規範.md 第 9 節第 87、92 條（起跑點遠處兩棟大樓改淺色）。
// 見 docs/技術規範.md 第 9 節第 167 條。
const PICKS = Object.freeze([
  pickHome([86.9, 83.2], C28_HOME, "cottage"),
  pickShed([21.5, 121.3], tin(0xa3adb2, 0xb4bec3, [0xc6d6df]), { rise: 1.8 }),
  pickPlain([291.1, -9.8], FAR_EAST),
  pickPlain([318.6, -34.0], FAR_EAST),
]);

export const XINXING_SOUTH = Object.freeze({
  picks: PICKS,
  pickMatch: 4,
  ring: line([120, 55], [140, 110], [100, 150], [40, 190], [-20, 215], [-70, 215], [-95, 185], [-60, 165], [-28, 150], [50, 90], [88, 66]),
  salt: 811,
  keyScale: point(31, 17),
  shedShare: 0.55,
  shedLevels: Object.freeze([1, 1]),
  shedWalls: Object.freeze(["corrugated_iron"]),
  shedRise: 1.0,
  tins: Object.freeze([tin(0x3f6f9e, 0x5f86ac, [0xcdd2d4, 0xc4cacd, 0xbcc4c9]), tin(0x8e4a35, 0xa0583f, [0xd8d0bf, 0xc9bfae, 0xd2c4b0]), tin(0x6f8780, 0x8aa098, [0xd2dbd6, 0xc3ccc6, 0xdfe4e0]), tin(0x4e5a58, 0x66726f, [0xb9bfc2, 0xaeb4b6, 0xc4c8c6]), tin(0xa7abad, 0xb7bbbd, [0xc9cbc8, 0xbfc2c2, 0xcfccc3])]),
  homeLevels: Object.freeze([1, 2]),
  homeWalls: Object.freeze(["white_stucco_02", "beige_wall_001", "tw_small_tile", "rectangular_facade_tiles"]),
  homeTones: Object.freeze([0xf2efe6, 0xe8e2d4, 0xd9d6cf, 0xe6d6c2, 0xd8cfc6]),
  windowWide: Object.freeze([0.42, 0.62]),
  windowTall: Object.freeze([0.42, 0.52]),
  homeRoof: 0x8e8c86,
  homeDetail: HOME_DETAIL,
  dressed: Object.freeze(["high"]),
  lowHomes: Object.freeze([point(86.6, 81.7)]),
  lowMatch: 4,
  lowRise: 1.4,
  // 見 docs/技術規範.md 第 9 節第 161 條。
  yard: Object.freeze({ items: false, townhouse: Object.freeze({ yard: false, life: false, sideYard: false }), dress: Object.freeze({ pots: false, mailColors: Object.freeze([0xa9adaf, 0x6d7174, 0xc2c4c3]) }) }),
});

// 民宅舊化（雨痕、窗下水痕、牆面髒污加深）：見 docs/技術規範.md 第 9 節第 126 條。
export const HOUSE_AGE = Object.freeze({ weather: Object.freeze({ dripDepth: 0.48, dripReach: 2.4, topDepth: 0.4, topReach: 3.2, patchDepth: 0.17, streakDepth: 0.34, ledgeDirt: 0.42, seamShade: 0.74 }) });

// 精緻版停車最細模型只畫到 5 公尺（花台機位三角形）：見 docs/技術規範.md 第 9 節第 132 條。
const tiers = (...list) => Object.freeze(list.map(([level, upTo = Infinity]) => Object.freeze({ level, upTo })));
// 路邊停車傾斜上限（弧度，約 6 度）：見 docs/技術規範.md 第 9 節第 144 條。
export const HILL_CAR_TILT = Object.freeze({ most: 0.1 });
export const HILL_VEHICLE_LEVELS = Object.freeze({
  car: Object.freeze({ high: tiers([0, 5], [1, 45], [2]), low: tiers([1, 8], [2]) }),
  // 最細那級的車用第 1 級模型投影（第 147 條）。
  shadowProxy: Object.freeze({ level: 1 }),
});

// 民宅立面網格依朝向與位置分塊，背對或在鏡頭後的塊被視錐剔除：見 docs/技術規範.md 第 9 節第 135 條。
export const HOUSE_KIT_SPLIT = Object.freeze({ minTriangles: 4000, chunk: 30, minPiece: 400 });
// 整張圖一塊的地面、路面、電線網格切成 150 公尺一塊（只在精緻版）：見 docs/技術規範.md 第 9 節第 135 條。
// 第 137 條：電線整條不切（切了每塊一次繪製）、切完不到 1200 三角形的小塊併成一塊（花台、主殿斜前繪製數）。
// 第 147 條：離玩家水平超過 reach 公尺（扣包圍半徑）的靜態網格不投影；雕塑不動（keep）。
export const HILL_SHADOW_FAR = Object.freeze({ reach: 55, biggest: 60, keep: Object.freeze(["statue_fine", "statue_lite", "statue_sign", "statue_sign_face"]) });
export const BIG_TILES = Object.freeze({ size: 150, minTriangles: 12000, tiers: Object.freeze(["high"]), keepWhole: Object.freeze(["MeshBasicMaterial"]), minPiece: 2500 });
// 成批物件的扇形數只在精緻版改為 4：見 docs/技術規範.md 第 9 節第 153 條。
export const HILL_INSTANCE_SECTORS = Object.freeze({ high: 4 });
// C28 民宅白色橫向壁板：見 docs/技術規範.md 第 9 節第 132 條。
// 第 135 條改用直條白木板貼圖轉 90 度當橫向壁板（exterior_wall_cladding 有錯縫直縫，遠看像磚）：每格 3.6 公尺（一格約 20 片、每片約 0.18 公尺）；
// 牆腳深灰帶高 1.45（牆底在院子地面下約 0.7，露出約 0.75，照片牆腳約占露出牆高三成）。
export const HOUSE_SIDING_GAIN = Object.freeze({ white_planks_clean: 1.45 });
export const HOUSE_SIDING_TILE = Object.freeze({ white_planks_clean: 3.6 });
export const HOUSE_SIDING_TURN = Object.freeze(["white_planks_clean"]);
export const HOUSE_PLINTH = Object.freeze({ white_planks_clean: Object.freeze({ height: 1.15, color: 0x4e5357, mottle: 0.12 }) });

export const HILL_NIGHT =Object.freeze({ sunIntensity: 0.6, environment: 0.06, sunColor: 0x9db0d8 });
