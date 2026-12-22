// 規則見 docs/技術規範.md 第 9 節第 89 條。
import { daisEdges, daisPads } from "./daisPlan.js";
import { DAIS_RISE, RAMP_GAP, STAIR_SPAN, YARD_EDGE, YARD_HEDGES, YARD_HEDGE_VIEW } from "./renyanYardConfig.js";
import { yardEdges, yardPads, yardSolids } from "./renyanYardPlan.js";
import { scienceEntryEdges, scienceEntryPads } from "./scienceEntry.js";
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

// 見 docs/技術規範.md 第 9 節第 130 條「台階要能走」：學思湖木棧平台（lakeDress 的 deck，高 0.14）。
const LAKE_DECK_PADS = list(pad(-193.4, -66.3, 0, [-4.2, 4.2], [-3.8, 3.8], 0.14, 0.14, 0, 1));

const ENTRY_PADS = list(
  // 見 docs/技術規範.md 第 9 節第 183 條「理學西北入口」：入口從西面搬到西北斜面（venue/scienceEntry.js）。
  ...scienceEntryPads(),
  ...LAKE_DECK_PADS,
  ...LIBRARY_NORTH_PADS,
  ...STAIR_PADS,
  ...SCIENCE_NORTH_PADS,
);

// 見 docs/技術規範.md 第 9 節第 89 條「擋邊」。
const ENTRY_EDGES = list(
  ...scienceEntryEdges(),
  // 見 docs/技術規範.md 第 9 節第 133 條「坡道」：折返坡道的擋邊（台基前緣留頂端平台的口、兩道之間、外道外緣）。
  line([-52.5, 221.3], [-52.5, 217.25], [-47.2, 217.25]),
  line([-45.6, 217.25], [-33.4, 217.25], [-33.4, 211.9]),
  line([-35.0, 215.7], [-47.2, 215.7], [-47.2, 217.25]),
  line([-51.5, 214.4], [-33.4, 214.4]),
  line([0.5, 221.3], [0.5, 217.25], [-4.8, 217.25]),
  line([-6.4, 217.25], [-18.6, 217.25], [-18.6, 211.9]),
  line([-17.0, 215.7], [-4.8, 215.7], [-4.8, 217.25]),
  line([-0.5, 214.4], [-18.6, 214.4]),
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

// 見 docs/技術規範.md 第 9 節第 130 條「文華北段長花台」：campusModelConfig.js 的 WENHWA_NORTH_MODELS 第一塊（高 1.05、寬 1.9），原本走得穿。
// 見 docs/技術規範.md 第 9 節第 164 條「第二輪比例」。
const WENHWA_PLANTER = line([-290.15, -97.25], [-289.25, -97.25], [-286.97, -52.55], [-287.87, -52.55]);
const rect = (x0, z0, x1, z1) => line([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
// 見 docs/技術規範.md 第 9 節第 142 條「圖書館北面入口」：台階收窄後兩側台階牆（6.2～7.4）與下段兩側花台（11.5～20，台階前 1.3 公尺）不能走進去；與 campusModelConfig.js 的 LIB_STEPS 同一組。
const LIBRARY_STEP_SOLIDS = list(rect(-33.4, 211.9, -32.2, 217.0), rect(-19.8, 211.9, -18.6, 217.0), rect(-46.0, 208.6, -37.5, 209.9), rect(-14.5, 208.6, -6.0, 209.9));
// 見 docs/技術規範.md 第 9 節第 133 條「走得穿的物件」：田徑場兩座足球門、北側小球場兩座足球門（含門口，整座不能進）。攀岩塔台座的碰撞在 landmarkFootprint.js（第 192 條）。
const GOAL_SOLIDS = list(rect(47.3, -4.75, 49.4, 2.75), rect(-49.4, -2.75, -47.3, 4.75), rect(-78.5, 58.4, -71.0, 60.9), rect(-64.4, 58.3, -56.9, 60.9));
const ENTRY_SOLIDS = Object.freeze([WENHWA_PLANTER, ...GOAL_SOLIDS, ...LIBRARY_STEP_SOLIDS]);

const bench = (x, z, yaw) => Object.freeze({ at: at(x, z), yaw });

// 見 docs/技術規範.md 第 9 節第 136 條「人言下沉廣場」：紅磚廣場整片墊高 0.9（B73 從南邊低處往北約 6 階上到廣場、兩側紅磚擋土牆＋牆頂欄杆／綠籬）。
const span = (a, b) => Object.freeze([a, b]);
// 見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」。
const RENYAN_SOUTH_EDGE = YARD_EDGE;
export const RENYAN_DAIS = Object.freeze({
  rect: Object.freeze([-84, 140.6, -22, RENYAN_SOUTH_EDGE]),
  height: DAIS_RISE,
  walled: Object.freeze(["south", "west", "east"]),
  wall: Object.freeze({ look: "redTile", thick: 0.3 }),
  coping: Object.freeze({ look: "granite", height: 0.06, over: 0.03 }),
  // 見 docs/技術規範.md 第 9 節第 151 條「階梯尺寸」：級高 0.15、級深 0.35 → 0.30；「人言平台台階」：深灰 mosStep 的踢面背光時整條全黑，改跟壓頂同一種淺花崗石（推測）。
  // 見 docs/技術規範.md 第 9 節第 175 條「人言台階」。
  stair: Object.freeze({ rise: 0.15, run: 0.3, look: "renyanStep" }),
  stairs: list({ side: "south", span: STAIR_SPAN }, { side: "west", span: span(172.6, 180) }, { side: "east", span: span(164.5, 171.5) }),
  gaps: list({ side: "south", span: RAMP_GAP }),
  // 平台邊高差 0.9 公尺屬開放邊，欄杆高度見 docs/技術規範.md 第 9 節第 149 條「欄杆高度」。
  rail: Object.freeze({ look: "renyanRail", height: 1.1, every: 1.6, post: 0.03, sides: 8, bar: 0.045, bars: Object.freeze([0.5, 1]), inset: 0.18 }),
  railed: list({ side: "south", span: span(-84, RAMP_GAP[0]) }, { side: "west", span: span(142, 172.6) }, { side: "west", span: span(180, RENYAN_SOUTH_EDGE) }, { side: "east", span: span(142, 164.5) }, { side: "east", span: span(171.5, RENYAN_SOUTH_EDGE) }),
});

export const PLAZA_SITES = Object.freeze({
  fengchia: list(
    { view: 140, stepPads: ENTRY_PADS, edgeStops: ENTRY_EDGES, solids: ENTRY_SOLIDS },
    {
      view: 110,
      benches: list(bench(100.5, 166, EAST), bench(100.5, 190, EAST)),
      bins: list(at(100.5, 171)),
      lamps: list(at(106, 160), at(106, 178), at(106, 196)),
    },
    {
      view: 100,
      benches: list(bench(-200.3, -18, EAST)),
      bins: list(at(-200.3, -22.5)),
      lamps: list(at(-197, -28), at(-197, -6)),
    },
    // 見 docs/技術規範.md 第 9 節第 192 條「草坡」：座椅、盆栽、路燈往北移到草坡腳，讓出湖北岸步道。
    {
      view: 90,
      benches: list(bench(-178, -83.1, SOUTH), bench(-146, -83.1, SOUTH), bench(-170, -83.1, SOUTH), bench(-154, -83.1, SOUTH), bench(-138, -83.1, SOUTH)),
      bins: list(at(-163.5, -83.1), at(-142, -83.1)),
      pots: list(at(-174, -83.1), at(-150, -83.1), at(-134, -83.1)),
      lamps: list(at(-186, -83.2), at(-162, -83.2), at(-138, -83.2)),
    },
    // 見 docs/技術規範.md 第 9 節第 110 條「最假 8 處」W06：學思樓西南翼底層前（照片 B77 樓前有一排盆栽與座椅）。
    {
      view: 40,
      benches: list(bench(-241.5, -38.6, SOUTH)),
      bins: list(at(-246.5, -38.6)),
      pots: list(at(-244.5, -38.6)),
    },
    { view: 90, stops: list(at(-155.3, -39.7), at(-153.7, -39.3), at(-154.6, -38.1)) },
    { view: 60, posts: list(at(-157.5, 24.4), at(-153.9, 24.4)) },
    {
      view: 120,
      treeRings: list(at(-46, 211), at(-38, 211), at(-14, 211), at(-6, 211)),
      studs: list(at(-12, 204.5), at(-8, 204.5), at(-4, 204.5)),
    },
    {
      view: 140,
      daises: list(RENYAN_DAIS),
      stepPads: Object.freeze([...daisPads(RENYAN_DAIS), ...yardPads()]),
      edgeStops: Object.freeze([...daisEdges(RENYAN_DAIS), ...yardEdges()].map((points) => line(...points))),
      renyanYards: list({}),
      solids: Object.freeze(yardSolids().map((points) => line(...points))),
    },
    { view: YARD_HEDGE_VIEW, hedges: YARD_HEDGES },
  ),
});

// 見 docs/技術規範.md 第 9 節第 89 條「廣場」。
export const RENYAN_PLAZA_DRESS = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 142 條「人言廣場草地」：草地移到西半，長椅、垃圾桶、庭園燈以 x −55 鏡射到東半。
  benches: list(bench(-33, 177.3, SOUTH), bench(-44, 177.3, SOUTH), bench(-33, 185.1, NORTH), bench(-44, 185.1, NORTH)),
  bins: list(at(-49, 177.5), at(-28, 184)),
  lamps: list(at(-38.5, 170.5), at(-38.5, 181.2), at(-52, 181.2), at(-52, 192), at(-60.3, 198.2), at(-47, 197.8)),
});
