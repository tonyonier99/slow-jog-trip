// 規則見 docs/技術規範.md 第 9 節第 145 條「地面收邊」：五條常走動線（榕榕大道、通道東側、圖書館前、人言廣場、湖畔步道）的草地緣石、樹穴、排水溝蓋、伸縮縫；位置照 plan.json 的草地外框（學思園照 campusFloorConfig.js 的 LAWN_CUTS 留下的草地）與步道中線，尺寸是推測。
import { GYM_PALMS } from "./palmConfig.js";
import { RENYAN_DAIS } from "./campusPlazaConfig.js";

const at = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => at(x, z)));
const list = (...items) => Object.freeze(items.map((item) => Object.freeze(item)));

export const EDGING = Object.freeze({
  curb: Object.freeze({ wide: 0.15, high: 0.12, look: "granite" }),
  grate: Object.freeze({ size: Object.freeze([0.6, 0.35]), thick: 0.025, look: "grate" }),
  joint: Object.freeze({ wide: 0.05, thick: 0.006, lift: 0.002, look: "grate" }),
  pit: Object.freeze({ rim: 0.16, high: 0.14, look: "granite", soil: 0.04, soilLook: "trodden" }),
});

const BANYAN_PIT = 3.2;
const PALM_PIT = 1.4;
const pit = (size) => ([x, z]) => Object.freeze({ at: at(x, z), size });
// 見 docs/技術規範.md 第 9 節第 145 條「樹穴」：北門椰子樹列跟 palmConfig.js 的 GYM_PALMS 同一列。
const GATE_PALM_ROW = GYM_PALMS;
const rowSpots = ({ from, to, count }) => Array.from({ length: count }, (_, index) => [0, 1].map((axis) => from[axis] + ((to[axis] - from[axis]) * index) / (count - 1)));

// 東半段讓給工學館南草坪的紅磚收邊（第 190 條「南草坪」）。
const BANYAN_LAWN = line([-163.4, 221.8], [-174.7, 222], [-174.6, 237], [-163.4, 236.6]);
// 見 docs/技術規範.md 第 9 節第 145 條「地面收邊」：plan.json 這塊草地被二一步道（walk 寬 6）與小徑（path 寬 2.5）十字穿過，緣石在四個路口斷開。
const BANYAN_LAWN_EAST = list(
  { line: line([-86.55, 217.21], [-104.6, 217.3], [-106.34, 228.2]), closed: false },
  { line: line([-105.87, 234.2], [-104.8, 240.6], [-100.8, 246.1], [-95.5, 249.9], [-90.95, 250.14]), closed: false },
  { line: line([-88.46, 250.01], [-84.5, 249.4], [-82.3, 247.5], [-78, 243.5], [-77.27, 241.6]), closed: false },
  { line: line([-76.14, 235.8], [-75.9, 223.4], [-81.2, 217.2], [-84.05, 217.2]), closed: false },
);
// 見 docs/技術規範.md 第 9 節第 149 條「榕榕東草地步道緣石」：有鋪面的二一步道（中線往兩邊各 3）穿過草地的兩側；小徑（寬 2.5）在遊戲裡是草地，不加。
const BANYAN_PATH_SIDES = list(
  { line: line([-76.1, 235.75], [-85.59, 233.21]), closed: false },
  { line: line([-88.72, 232.4], [-106.0, 228.2]), closed: false },
  { line: line([-77.3, 241.55], [-87.12, 239.01]), closed: false },
  { line: line([-90.18, 238.22], [-106.4, 234.2]), closed: false },
);
const BANYAN_PITS = Object.freeze([
  [-178, 213.1],
  [-178, 227.2],
].map(pit(BANYAN_PIT)));
const LAKE_EDGE = line([-201, -80.5], [-201, -53.5], [-111, -53.5], [-111, -80.5]);
// 見 docs/技術規範.md 第 9 節第 145 條「地面收邊」：通道東側、學思樓前、圖書館台階前的鋪面面高 0.03（往下打射線量到），放在上面的溝蓋與伸縮縫跟著墊高。
const PAVED_TOP = 0.03;
// 見 docs/技術規範.md 第 9 節第 151 條「商學北草地緣石」：plan.json 春雨塘草地北緣（商學大樓前步道邊）到東邊斜穿的鋪面步道為止。
const BIZ_LAWN_NORTH = line([19.4, 260.3], [62.5, 259.7]);
// 見 docs/技術規範.md 第 9 節第 151 條「大草坪緣石」：plan.json 大草坪外框；育樂館東側紅磚步道與南側灰鋪面直接接草，補一圈緣石。
const BIG_LAWN = line([-103.2, 22], [-96, 103.1], [-185.5, 106.1], [-186.2, 24.3], [-105.1, 22.2]);
// 見 docs/技術規範.md 第 9 節第 175 條「人言前廣場」：草地南緣跟著平台南緣（第三輪 202.1）。
const RENYAN_LAWN = line([-83.4, 146], [-61.2, 146], [-61.2, 202.1], [-83.4, 202.1]);

// 見 docs/技術規範.md 第 9 節第 145 條「地面收邊」：學思園、學思樓前、通道東側這一組掛進 campusGroundsConfig.js 通道東側那個場地（那裡已有花崗石與溝蓋兩種材質），不多繪製。
export const XUESI_EDGING = Object.freeze({
  // 見 docs/技術規範.md 第 9 節第 151 條「學思園北緣」：草地北緣（z −80.5）原本沒緣石、草直接接鋪面，收成一圈。
  edgings: list({ line: LAKE_EDGE, closed: true }),
  drains: list({ line: line([-199, -52.8], [-113, -52.8]), every: 10 }, { line: line([-220.6, -60.5], [-220.9, -72.6]), every: 6, lift: PAVED_TOP }),
  joints: list({ line: line([-210, -43.8], [-155, -44.8]), width: 3, every: 6, lift: PAVED_TOP }, { line: line([-222.3, -59.9], [-222.9, -73.2], [-200, -74.1]), width: 2, every: 5, lift: PAVED_TOP }),
});

export const EDGING_SITES = list(
  {
    view: 120,
    edgings: list({ line: BANYAN_LAWN, closed: false }, ...BANYAN_LAWN_EAST, ...BANYAN_PATH_SIDES),
    pits: BANYAN_PITS,
    drains: list({ line: line([-173, 220.6], [-164.6, 220.4]), every: 8 }, { line: line([-104, 215.9], [-84, 215.9]), every: 7 }),
  },
  {
    view: 120,
    rise: RENYAN_DAIS.height,
    edgings: list({ line: RENYAN_LAWN, closed: true }),
    drains: list({ line: line([-60.4, 149], [-60.4, 201]), every: 8 }),
  },
  {
    view: 110,
    rise: PAVED_TOP,
    drains: list({ line: line([-37, 207.7], [-15, 207.7]), every: 5.5 }),
    edgings: list({ line: BIZ_LAWN_NORTH, closed: false }),
  },
  { view: 110, pits: Object.freeze(rowSpots(GATE_PALM_ROW).map(pit(PALM_PIT))) },
  { view: 110, edgings: list({ line: BIG_LAWN, closed: true }) },
);
