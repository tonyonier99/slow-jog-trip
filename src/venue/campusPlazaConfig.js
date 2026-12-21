// 規則見 docs/技術規範.md 第 9 節第 89 條。
import { daisEdges, daisPads } from "./daisPlan.js";
import { RENYAN_FRONT } from "./renyanFrontConfig.js";
import { civilStepPad, civilTowerSolid } from "./civilHall.js";
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const EAST = Math.PI / 2;
const NORTH = Math.PI;
const SOUTH = 0;

export const PLAZA_KIT = Object.freeze({
  bench: Object.freeze({ length: 1.8, seat: 0.43, depth: 0.45, slats: 4, slat: Object.freeze([0.09, 0.035]), back: Object.freeze([0.62, 0.8]), leg: Object.freeze([0.07, 0.4]), legInset: 0.15, frame: "metal", wood: "timber", stops: Object.freeze([0.55, 0.45]) }),
  bin: Object.freeze({ radius: 0.24, height: 0.85, lid: 0.04, sides: 12, body: "metal", top: "steel", stop: 0.35 }),
  lamp: Object.freeze({
    height: 4.2,
    pole: Object.freeze([0.075, 0.05]),
    plinth: line([0.14, 0], [0.14, 0.3], [0.13, 0.42], [0.001, 0.5]),
    cup: line([0.001, 0], [0.07, 0], [0.12, 0.05], [0.25, 0.2], [0.36, 0.34], [0.38, 0.4], [0.34, 0.4], [0.06, 0.12]),
    glow: Object.freeze([0.09, 0.02]),
    sides: 18,
    look: "metal",
    stop: 0.25,
  }),
  edge: Object.freeze({ every: 0.8, radius: 0.3 }),
  treeRing: Object.freeze({ radius: 1.7, height: 0.42, soil: 1.48, sides: 28, look: "granite", soilLook: "trodden", stop: 1.75 }),
  stud: Object.freeze({ profile: line([0.15, 0], [0.15, 0.5], [0.135, 0.56], [0.09, 0.6], [0.001, 0.615]), sides: 16, look: "granite", stop: 0.3 }),
  // 見 docs/技術規範.md 第 9 節第 123 條「理學南面車阻」：B54 步道口的黑色矮柱。
  post: Object.freeze({ profile: line([0.06, 0], [0.06, 0.68], [0.045, 0.72], [0.001, 0.73]), sides: 12, look: "darkPost", stop: 0.22 }),
  pot: Object.freeze({ stop: 0.35 }),
  stopRadius: 0.35,
});

// 見 docs/技術規範.md 第 9 節第 90 條「長椅、垃圾桶換模型」：設了的種類改用模型檔（plazaModels.js），沒設的照舊畫零件。
export const PLAZA_MODELS = Object.freeze({
  folder: "assets/models",
  kinds: Object.freeze({
    benches: Object.freeze({ file: "campus_bench/campus_bench", scale: 1 }),
    bins: Object.freeze({ file: "campus_bin/campus_bin", scale: 1 }),
    pots: Object.freeze({ file: "potted_plant_04/potted_plant_04_lite", scale: 3.5 }),
  }),
});

// 見 docs/技術規範.md 第 9 節第 89 條「入口可走」。
const pad = (x, z, yaw, xs, zs, low, high, steps, lowSide) => Object.freeze({ at: at(x, z), yaw, x: Object.freeze(xs), z: Object.freeze(zs), low, high, steps, lowSide });
const ACROSS_X = Math.PI / 2;

// 見 docs/技術規範.md 第 9 節第 97 條「圖書館北面台階」：下段 4 級到 0.6 的平台、上段 15 級到 2.85 的台基、兩側坡道從平台到台基（與 campusModelConfig.js 的 LIB_STAIR 同一組尺寸）。
// 見 docs/技術規範.md 第 9 節第 133 條「坡道」：兩側坡道改折返（外道 0.6→2.0、轉折平台、內道 2.0→2.85、頂端平台），與 campusModelConfig.js 的 LIB_RAMP 同一組尺寸。
const LIBRARY_RAMP_PADS = list(
  pad(-43.75, 215.05, ACROSS_X, [-0.65, 0.65], [-8.75, 8.75], 0.6, 2.0, 0, -1),
  pad(-40.3, 216.35, ACROSS_X, [-0.65, 0.65], [-5.3, 5.3], 2.0, 2.85, 0, 1),
  pad(-34.2, 215.7, 0, [-0.8, 0.8], [-1.3, 1.3], 2.0, 2.0, 0, 1),
  pad(-46.4, 216.35, 0, [-0.8, 0.8], [-0.65, 0.65], 2.85, 2.85, 0, 1),
  pad(-8.25, 215.05, ACROSS_X, [-0.65, 0.65], [-8.75, 8.75], 0.6, 2.0, 0, 1),
  pad(-11.7, 216.35, ACROSS_X, [-0.65, 0.65], [-5.3, 5.3], 2.0, 2.85, 0, -1),
  pad(-17.8, 215.7, 0, [-0.8, 0.8], [-1.3, 1.3], 2.0, 2.0, 0, 1),
  pad(-5.6, 216.35, 0, [-0.8, 0.8], [-0.65, 0.65], 2.85, 2.85, 0, 1),
);
const LIBRARY_NORTH_PADS = list(
  ...LIBRARY_RAMP_PADS,
  // 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：上段 17 級、下段級深 0.30、平台延到 209.74（與 campusModelConfig.js 的 LIB_STAIR 同一組）。
  pad(-26, 214.45, 0, [-6.2, 6.2], [-2.55, 2.55], 0.6, 2.85, 17, -1),
  pad(-26, 219.25, 0, [-26.5, 26.5], [-2.3, 2.3], 2.85, 2.85, 0, 1),
  pad(-26, 213.37, 0, [-26.5, 26.5], [-3.63, 3.63], 0.6, 0.6, 0, 1),
  pad(-26, 209.14, 0, [-11.5, 11.5], [-0.6, 0.6], 0, 0.6, 4, -1),
);

// 見 docs/技術規範.md 第 9 節第 95 條「台階要能走」：原本只有外觀、走上去會穿過去的台階補上高度（尺寸與 campusHallModels.js、campusModelConfig.js 同一組）。
const STAIR_PADS = list(
  civilStepPad(),
  // 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：忠勤 6 級×0.30、平台延到 213.72（與 campusModelConfig.js 的 ZQ_STAIR 同一組）。
  pad(-225, 214.62, 0, [-7, 7], [-0.9, 0.9], 0, 0.9, 6, 1),
  pad(-225, 211.04, 0, [-9.2, 9.2], [-2.68, 2.68], 0.9, 0.9, 0, 1),
  pad(-132.86, 266.4, ACROSS_X, [-1.8, 1.8], [-0.34, 0.34], 0, 0.3, 2, 1),
  pad(-93.5, 276.9, 0, [-5.5, 5.5], [-0.5, 0.5], 3.3, 3.3, 0, 1),
  pad(-93.5, 274.3, 0, [-5.5, 5.5], [-2.1, 2.1], 1.2, 3.3, 14, -1),
  pad(-93.5, 271.2, 0, [-12, 12], [-1, 1], 1.2, 1.2, 0, 1),
  pad(-93.5, 269, 0, [-12, 12], [-1.2, 1.2], 0, 1.2, 8, -1),
);

// 見 docs/技術規範.md 第 9 節第 97 條「理學北入口可走」：尺寸與 campusGroundsConfig.js 的 ENTRANCE 同一組（台基 0.6、3 階、西側坡道 7.5 公尺）。
const SCIENCE_NORTH_PADS = list(
  pad(-114.5, -33.73, 0, [-6.25, 6.25], [-1.7, 1.7], 0.6, 0.6, 0, 1),
  pad(-114.5, -35.88, 0, [-5.85, 5.85], [-0.45, 0.45], 0, 0.6, 4, -1),
  pad(-124.5, -32.98, ACROSS_X, [-0.75, 0.75], [-3.75, 3.75], 0.04, 0.6, 0, -1),
);

// 見 docs/技術規範.md 第 9 節第 130 條「台階要能走」：行政大樓北面兩階台座（campusModelConfig.js 的 ADMIN_MODELS 最後兩塊 step）與學思湖木棧平台（lakeDress 的 deck，高 0.14）。
// 見 docs/技術規範.md 第 9 節第 156 條「行政大樓門廊」：門廊縮窄（半寬 4.6、出挑到離牆 5.6），台座跟著縮。
const ADMIN_PADS = list(
  pad(-219.9, 246.3, 0, [-4.6, 4.6], [-2.1, 2.1], 0.3, 0.3, 0, 1),
  pad(-219.9, 244.0, 0, [-4.9, 4.9], [-0.2, 0.2], 0.15, 0.15, 0, 1),
  pad(-224.65, 246.1, 0, [-0.15, 0.15], [-2.3, 2.3], 0.15, 0.15, 0, 1),
  pad(-215.15, 246.1, 0, [-0.15, 0.15], [-2.3, 2.3], 0.15, 0.15, 0, 1),
);
const LAKE_DECK_PADS = list(pad(-193.4, -66.3, 0, [-4.2, 4.2], [-3.8, 3.8], 0.14, 0.14, 0, 1));
// 見 docs/技術規範.md 第 9 節第 156 條「圖書館東面入口」：跟 campusBrickFaces.js 的 LIB_EAST_STAIR 同一組（牆在 x 0.55）。
const LIB_EAST_PADS = list(
  pad(2.26, 250, ACROSS_X, [-4.1, 4.1], [-1.29, 1.29], 0.9, 0.9, 0, 1),
  pad(4.45, 250, ACROSS_X, [-2.6, 2.6], [-0.9, 0.9], 0, 0.9, 6, 1),
  pad(4.45, 246.65, ACROSS_X, [-0.75, 0.75], [-0.9, 0.9], 0.9, 0.9, 0, 1),
  pad(4.45, 253.35, ACROSS_X, [-0.75, 0.75], [-0.9, 0.9], 0.9, 0.9, 0, 1),
);

const ENTRY_PADS = list(
  // 見 docs/技術規範.md 第 9 節第 154 條「台階級深」：學思樓東面門前平台 1.0＋10 級×0.30（與 campusHallModels.js 的 XUESI_STAIR 同一組）。
  pad(-238.2, -65.9, ACROSS_X, [-8, 8], [-0.5, 0.5], 1.5, 1.5, 0, 1),
  pad(-236.25, -65.9, ACROSS_X, [-8, 8], [-1.5, 1.5], 0, 1.5, 10, 1),
  pad(-192.1, -14.9, 0, [-1.3, 1.3], [-3, 3], 0.45, 0.45, 0, 1),
  pad(-193.91, -14.9, ACROSS_X, [-2.5, 2.5], [-0.51, 0.51], 0, 0.45, 3, -1),
  pad(-191.55, -7.4, 0, [-0.75, 0.75], [-4.5, 4.5], 0, 0.45, 0, 1),
  pad(10, 111.04, 0, [-9, 9], [-1.3, 1.3], 0.75, 0.75, 0, 1),
  pad(10, 108.94, 0, [-3.2, 3.2], [-0.8, 0.8], 0, 0.75, 5, -1),
  pad(-14.2, 168, 0, [-1.1, 1.1], [-3.8, 3.8], 0.75, 0.75, 0, 1),
  pad(-16.1, 168, ACROSS_X, [-3.2, 3.2], [-0.8, 0.8], 0, 0.75, 5, -1),
  pad(-13.8, 176.4, 0, [-0.75, 0.75], [-4.6, 4.6], 0, 0.75, 0, 1),
  // 見 docs/技術規範.md 第 9 節第 130 條「台階對齊」：工學館東面 3 階往東移一階深，跟看得到的台階對齊。
  pad(-89.75, 176.3, ACROSS_X, [-3.5, 3.5], [-0.53, 0.53], 0, 0.45, 3, 1),
  pad(91.1, 177.8, ACROSS_X, [-3, 3], [-0.51, 0.51], 0, 0.45, 3, 1),
  // 見 docs/技術規範.md 第 9 節第 123 條「圖書館西面台階」：跟 campusModelConfig.js 的 LIB_WEST_STEPS 一起改（6 階、寬 16）。
  pad(-52.15, 250, ACROSS_X, [-8, 8], [-0.15, 0.15], 0.9, 0.9, 0, 1),
  pad(-53.2, 250, ACROSS_X, [-8, 8], [-0.9, 0.9], 0, 0.9, 6, -1),
  ...ADMIN_PADS,
  ...LAKE_DECK_PADS,
  ...LIB_EAST_PADS,
  ...LIBRARY_NORTH_PADS,
  ...STAIR_PADS,
  ...SCIENCE_NORTH_PADS,
);

// 見 docs/技術規範.md 第 9 節第 89 條「擋邊」。
const ENTRY_EDGES = list(
  line([-192.4, -11.9], [-192.4, -3.2]),
  line([-190.9, -17.9], [-193.4, -17.9], [-193.4, -17.5]),
  line([1, 112.2], [1, 109.6], [6.7, 109.6]),
  line([13.3, 109.6], [19, 109.6], [19, 112.2]),
  line([-13.2, 164.2], [-15.3, 164.2], [-15.3, 164.7]),
  line([-14.65, 172], [-14.65, 180.6]),
  line([-239, -74.2], [-234.6, -74.2]),
  line([-238.6, -57.6], [-234.6, -57.6]),
  // 見 docs/技術規範.md 第 9 節第 133 條「坡道」：折返坡道的擋邊（台基前緣留頂端平台的口、兩道之間、外道外緣）。
  line([-52.5, 221.3], [-52.5, 217.25], [-47.2, 217.25]),
  line([-45.6, 217.25], [-33.4, 217.25], [-33.4, 211.9]),
  line([-35.0, 215.7], [-47.2, 215.7], [-47.2, 217.25]),
  line([-51.5, 214.4], [-33.4, 214.4]),
  line([0.5, 221.3], [0.5, 217.25], [-4.8, 217.25]),
  line([-6.4, 217.25], [-18.6, 217.25], [-18.6, 211.9]),
  line([-17.0, 215.7], [-4.8, 215.7], [-4.8, 217.25]),
  line([-0.5, 214.4], [-18.6, 214.4]),
  line([-234.2, 208.6], [-234.2, 213.2], [-232.2, 213.2]),
  line([-217.8, 213.2], [-215.8, 213.2], [-215.8, 208.6]),
  line([-105.6, 267.8], [-105.6, 272.2], [-99.6, 272.2], [-99.6, 277.4]),
  line([-81.4, 267.8], [-81.4, 272.2], [-87.4, 272.2], [-87.4, 277.4]),
  line([-128.3, -33.8], [-120.8, -33.8], [-120.8, -35.45]),
  line([-108, -32], [-108, -36.5]),
  // 見 docs/技術規範.md 第 9 節第 130 條「圖書館北面平台兩端」：0.6 平台在下段台階兩側是直立面，擋住不讓人直接跳上去。
  line([-46.3, 209.6], [-52.8, 209.6], [-52.8, 217.25]),
  line([-5.7, 209.6], [0.8, 209.6], [0.8, 217.25]),
  // 見 docs/技術規範.md 第 9 節第 130 條「春雨塘疊石」：campusGroundsConfig.js 那 5 顆塊石原本走得穿。
  line([25.6, 239.2], [24.3, 242.1], [25.0, 243.0], [26.2, 244.6]),
);

const ZHONGQIN_COLUMNS = [-7.3, -6.2, -2.1, -1.0, 1.0, 2.1, 6.2, 7.3].map((s) => at(-225 + s, 212.56));
const ENTRY_STOPS = list(at(-87.7, 172.05), at(-87.7, 180.55), at(93.55, 174.05), at(93.55, 181.55), ...ZHONGQIN_COLUMNS);
// 見 docs/技術規範.md 第 9 節第 130 條「文華北段長花台」：campusModelConfig.js 的 WENHWA_NORTH_MODELS 第一塊（高 1.05、寬 1.9），原本走得穿。
const WENHWA_PLANTER = line([-276.09, -97.25], [-274.19, -97.25], [-272.42, -47.45], [-274.32, -47.45]);
const rect = (x0, z0, x1, z1) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
// 見 docs/技術規範.md 第 9 節第 142 條「圖書館北面入口」：台階收窄後兩側台階牆（6.2～7.4）與下段兩側花台（11.5～20，台階前 1.3 公尺）不能走進去；與 campusModelConfig.js 的 LIB_STEPS 同一組。
const LIBRARY_STEP_SOLIDS = list(rect(-33.4, 211.9, -32.2, 217.0), rect(-19.8, 211.9, -18.6, 217.0), rect(-46.0, 208.6, -37.5, 209.9), rect(-14.5, 208.6, -6.0, 209.9));
// 見 docs/技術規範.md 第 9 節第 133 條「走得穿的物件」：田徑場兩座足球門、北側小球場兩座足球門（含門口，整座不能進）、理學東攀岩塔 1.1 公尺高的台座。
const GOAL_SOLIDS = list(rect(47.3, -4.75, 49.4, 2.75), rect(-49.4, -2.75, -47.3, 4.75), rect(-78.5, 58.4, -71.0, 60.9), rect(-64.4, 58.3, -56.9, 60.9));
const CLIMB_PLINTH = rect(-89.8, -39.3, -81.7, -31.3);
const ENTRY_SOLIDS = Object.freeze([line([90.6, 189.8], [92.2, 189.8], [92.2, 194.8], [90.6, 194.8]), civilTowerSolid(), WENHWA_PLANTER, ...GOAL_SOLIDS, CLIMB_PLINTH, ...LIBRARY_STEP_SOLIDS]);

const bench = (x, z, yaw) => Object.freeze({ at: at(x, z), yaw });

// 見 docs/技術規範.md 第 9 節第 136 條「人言下沉廣場」：紅磚廣場整片墊高 0.9（B73 從南邊低處往北約 6 階上到廣場、兩側紅磚擋土牆＋牆頂欄杆／綠籬）。
const span = (a, b) => Object.freeze([a, b]);
// 見 docs/技術規範.md 第 9 節第 175 條「人言前廣場」：平台南緣 195 → 206。
const RENYAN_SOUTH_EDGE = 206;
const RENYAN_EDGE_HEDGE = RENYAN_SOUTH_EDGE - 0.9;
export const RENYAN_DAIS = Object.freeze({
  rect: Object.freeze([-84, 140.6, -22, RENYAN_SOUTH_EDGE]),
  height: 0.9,
  walled: Object.freeze(["south", "west", "east"]),
  wall: Object.freeze({ look: "redTile", thick: 0.3 }),
  coping: Object.freeze({ look: "granite", height: 0.06, over: 0.03 }),
  // 見 docs/技術規範.md 第 9 節第 151 條「階梯尺寸」：級高 0.15、級深 0.35 → 0.30；「人言平台台階」：深灰 mosStep 的踢面背光時整條全黑，改跟壓頂同一種淺花崗石（推測）。
  // 見 docs/技術規範.md 第 9 節第 175 條「人言台階」。
  stair: Object.freeze({ rise: 0.15, run: 0.3, look: "renyanStep" }),
  stairs: list({ side: "south", span: span(-60.5, -49.5) }, { side: "west", span: span(172.6, 180) }, { side: "east", span: span(164.5, 171.5) }),
  // 平台邊高差 0.9 公尺屬開放邊，欄杆高度見 docs/技術規範.md 第 9 節第 149 條「欄杆高度」。
  rail: Object.freeze({ look: "railSteel", height: 1.1, every: 1.6, post: 0.03, sides: 8, bar: 0.045, bars: Object.freeze([0.5, 1]), inset: 0.18 }),
  railed: list({ side: "south", span: span(-84, -60.5) }, { side: "south", span: span(-49.5, -22) }, { side: "west", span: span(142, 172.6) }, { side: "west", span: span(180, RENYAN_SOUTH_EDGE) }, { side: "east", span: span(142, 164.5) }, { side: "east", span: span(171.5, RENYAN_SOUTH_EDGE) }),
  hedge: Object.freeze({ line: line([-48.3, RENYAN_EDGE_HEDGE], [-27.1, RENYAN_EDGE_HEDGE]), scale: 0.75, lift: 0 }),
  // 見 docs/技術規範.md 第 9 節第 139 條「人言平台」：B73 台階西側牆頂後是一整排綠籬（原本只有東側）。
  westHedge: Object.freeze({ line: line([-83, RENYAN_EDGE_HEDGE], [-61.8, RENYAN_EDGE_HEDGE]), scale: 0.85, lift: 0 }),
});
const planter = (x0, z0, x1, z1, look = "concrete") => Object.freeze({ look, capped: true, ring: line([x0, z0], [x0, z1], [x1, z1], [x1, z0]) });

export const PLAZA_SITES = Object.freeze({
  fengchia: list(
    { view: 140, stepPads: ENTRY_PADS, stops: ENTRY_STOPS, edgeStops: ENTRY_EDGES, solids: ENTRY_SOLIDS },
    {
      view: 110,
      benches: list(bench(100.5, 166, EAST), bench(100.5, 190, EAST)),
      bins: list(at(100.5, 171)),
      lamps: list(at(106, 160), at(106, 178), at(106, 196)),
      planters: list(planter(92.4, 158.6, 94.4, 172.2), planter(92.4, 184, 94.4, 189.4), planter(92.4, 195.2, 94.4, 197)),
    },
    {
      view: 110,
      benches: list(bench(160, 60, NORTH), bench(195, 60, NORTH), bench(230, 60, NORTH)),
      bins: list(at(177.5, 60), at(212.5, 60)),
      lamps: list(at(150, 79), at(170, 79), at(190, 79), at(210, 79), at(230, 79)),
      planters: list(planter(150, 81.6, 180, 83.6), planter(195, 81.6, 225, 83.6)),
    },
    {
      view: 100,
      benches: list(bench(-200.3, -18, EAST)),
      bins: list(at(-200.3, -22.5)),
      lamps: list(at(-197, -28), at(-197, -6)),
    },
    {
      view: 90,
      benches: list(bench(-178, -81.6, SOUTH), bench(-146, -81.6, SOUTH), bench(-170, -81.6, SOUTH), bench(-154, -81.6, SOUTH), bench(-138, -81.6, SOUTH)),
      bins: list(at(-162, -81.6), at(-142, -81.6)),
      pots: list(at(-174, -81.6), at(-150, -81.6), at(-134, -81.6)),
      lamps: list(at(-186, -84), at(-162, -84), at(-138, -84)),
    },
    // 見 docs/技術規範.md 第 9 節第 110 條「最假 8 處」W06：學思樓西南翼底層前（照片 B77 樓前有一排盆栽與座椅）。
    {
      view: 40,
      benches: list(bench(-251.5, -38.3, SOUTH), bench(-241.5, -38.3, SOUTH)),
      bins: list(at(-246.5, -38.3)),
      pots: list(at(-255, -38.3), at(-248.5, -38.3), at(-244.5, -38.3), at(-238, -38.3)),
    },
    { view: 90, stops: list(at(-155.3, -39.7), at(-153.7, -39.3), at(-154.6, -38.1)) },
    { view: 60, posts: list(at(-158.2, 24), at(-155.9, 24), at(-153.6, 24)) },
    {
      view: 90,
      benches: list(bench(47, 136.6, SOUTH), bench(59, 136.6, SOUTH)),
      pots: list(at(43.5, 136.6), at(50.5, 136.6), at(55.5, 136.6), at(62.5, 136.6)),
      bins: list(at(53, 136.6)),
    },
    {
      view: 120,
      treeRings: list(at(-46, 211), at(-38, 211), at(-14, 211), at(-6, 211)),
      studs: list(...RENYAN_FRONT.plaza.studs, at(-12, 204.5), at(-8, 204.5), at(-4, 204.5)),
    },
    { view: 140, daises: list(RENYAN_DAIS), stepPads: Object.freeze(daisPads(RENYAN_DAIS)), edgeStops: Object.freeze(daisEdges(RENYAN_DAIS).map((points) => line(...points))) },
  ),
});

// 見 docs/技術規範.md 第 9 節第 89 條「廣場」。
export const RENYAN_PLAZA_DRESS = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 142 條「人言廣場草地」：草地移到西半，長椅、垃圾桶、庭園燈以 x −55 鏡射到東半。
  benches: list(bench(-33, 177.3, SOUTH), bench(-44, 177.3, SOUTH), bench(-33, 185.1, NORTH), bench(-44, 185.1, NORTH)),
  bins: list(at(-49, 177.5), at(-28, 184)),
  lamps: list(at(-38.5, 170.5), at(-38.5, 181.2), at(-52, 181.2), at(-52, 192)),
});
