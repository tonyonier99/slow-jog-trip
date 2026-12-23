// 規則見 docs/技術規範.md 第 9 節第 215 條「第二輪：地圖外圍的街道」。不可匯入三維零件，cities.js 載入時就要用。
import { QUALITY } from "../quality.js";

const f = Object.freeze;
const line = (...points) => f(points.map((point) => f(point)));
const list = (...items) => f(items.map(f));
const road = (kind, points, extra = {}) => ({ class: kind, line: line(...points), ...extra });

// 逢甲：平面圖切在正負 300 公尺，路在邊緣斷掉；照原本的路名與方向往外接。
export const FENGCHIA_OUTER_ROADS = list(
  road("avenue", [[110.4, 284.3], [110.7, 289.8], [112.4, 299], [113, 308]], { name: "逢大路", noPaint: true }),
  road("avenue", [[113, 308], [113, 440]], { name: "逢大路" }),
  road("street", [[113, 308], [190, 308], [267.4, 308]]),
  road("street", [[267.4, 308], [279, 308], [440, 308]]),
  road("street", [[267.1, 296.6], [267.4, 308], [267.6, 440]], { name: "凱旋路", oneway: true }),
  road("street", [[279, 440], [279, 308], [278.8, 219.8]], { name: "凱旋路", oneway: true }),
  road("street", [[292, -122.9], [330, -123], [440, -123.4]], { name: "凱旋七路" }),
  road("lane", [[262, -122.7], [292, -122.9]], { width: 8, noPaint: true }),
  road("street", [[268.1, -293.6], [268.2, -440]], { name: "凱旋路", oneway: true }),
  road("street", [[281, -440], [280.9, -294]], { name: "凱旋路", oneway: true }),
  road("lane", [[290.7, 207.5], [340, 207.6]], { name: "凱旋二街" }),
  road("lane", [[289.7, 113.3], [340, 113.4]], { name: "凱旋三街" }),
  road("lane", [[291.6, 64.8], [340, 64.6]], { name: "凱旋五街" }),
  road("lane", [[291, -26.5], [340, -26.4]], { name: "凱旋六街" }),
);

// 東門外這兩支燈跟廣場的燈擠在一起。
export const FENGCHIA_OUTER_LAMP_SKIP = list({ name: "逢大路", rect: f([100, 282, 126, 296]) });

export const FENGCHIA_OUTER_POINTS = list(
  { kind: "crossing", at: f([113, 317]) }, { kind: "crossing", at: f([122.5, 308]) },
  { kind: "crossing", at: f([258.5, 308]) }, { kind: "crossing", at: f([267.4, 317]) }, { kind: "crossing", at: f([279, 317]) },
  { kind: "traffic_signals", at: f([113, 320]) }, { kind: "traffic_signals", at: f([126, 308]) },
);

// 逢大路與福星路口東南角的停車場：每列從 from 沿 along 排 count 格，車頭朝 depth。
const EAST = f([1, 0]);
const [NORTH, SOUTH] = [f([0, -1]), f([0, 1])];
const bays = (x, z, depth, count) => ({ from: f([x, z]), along: EAST, depth, count, width: 2.5, length: 5 });
const PARKED = f({ low: 0.08, high: 0.42 });
export const FENGCHIA_OUTER_STALLS = f({ salt: 2150, share: PARKED[QUALITY.id], rows: list(bays(131, 317.5, SOUTH, 48), bays(131, 335, NORTH, 48), bays(131, 335, SOUTH, 48), bays(131, 352, NORTH, 48)) });

// 花蓮：平面圖邊緣斷掉的路，順著原方向再往外畫這麼長（公尺）；snap 是離邊緣多近才算被切斷。
export const MEILUN_ROAD_REACH = f({ length: 95, snap: 2 });
