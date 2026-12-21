// 規則見 docs/技術規範.md 第 9 節第 90、93 條（逢甲校內各棟樓層數與每層樓高：唯一來源）。
import { liftOf } from "./storeyLift.js";

// 見 docs/技術規範.md 第 9 節第 130 條「門高」：照片量到校舍門 1.94～2.2，著色器畫的門上緣（0.66 層）換算成 2.2（原本 2.4）。
const DOOR_TOP = Object.freeze([0.66, 2.2]);
export const CAMPUS_STOREYS = Object.freeze({ drawn: 3.2, upper: 3.6, ground: Object.freeze([DOOR_TOP, Object.freeze([1, 4.2])]) });
// 見 docs/技術規範.md 第 9 節第 128 條「育樂館一樓」：照片用門高當尺規量到一樓 4.7～5.4，取 5.0；二三樓 3.6 不變。
const REC_STOREYS = Object.freeze({ ...CAMPUS_STOREYS, ground: Object.freeze([DOOR_TOP, Object.freeze([1, 5.0])]) });
export const CAMPUS_STOREYS_FOR = Object.freeze({ 育樂館: REC_STOREYS, 育樂館北段: REC_STOREYS, 育樂館南段: REC_STOREYS });
// 見 docs/技術規範.md 第 9 節第 133 條「育樂館北移」：整棟（外框、分段、一樓金屬板帶與店面）往北（−z）移 3 公尺。
export const REC_NORTH = 3.0;
export const recNorth = ([x, z]) => Object.freeze([x, z - REC_NORTH]);
// 見 docs/技術規範.md 第 9 節第 139 條「坡道扶手」：建築物無障礙設施設計規範第 207 條雙道扶手上緣 0.85 與 0.65 公尺。
export const RAMP_RAIL_BARS = Object.freeze([0.85, 0.65]);
const HUMAN_TOP = 2.9;
const campusLift = liftOf(CAMPUS_STOREYS);

// 逐棟層數的來源見 docs/技術規範.md 第 90 條的表。
export const CAMPUS_LEVELS = Object.freeze({
  商學大樓: 11,
  資訊電機館: 6,
  資訊電機館北側圓筒: 3,
  育樂館: 2,
  逢甲大學圖書館: 4,
  語文大樓: 5,
  理學大樓: 5,
  天主教立德中心: 1,
  土木水利館: 5,
  學思樓: 12,
  學思樓南翼一: 9,
  學思樓南翼二: 9,
  學思樓南翼三: 7,
  人文社會館: 4,
  電子通訊館: 5,
  逢甲智慧創新港: 4,
  第一招待所: 1,
  丘逢甲紀念館: 5,
  // 見 docs/技術規範.md 第 9 節第 159 條「科航層數」。
  科學與航太館: 10,
  行政大樓: 3,
  文華創意中心: 3,
  文華創意中心北段: 4,
  建築館: 5,
  忠勤樓: 6,
  工學館: 4,
  行政二館: 4,
  共善樓: 2,
  忠勤樓北段: 10,
  忠勤樓北弧: 8,
  忠勤樓西塔: 8,
  忠勤樓東塔: 8,
  忠勤樓西南角: 7,
  忠勤樓東南角: 7,
  工學館主段: 5,
  育樂館北段: 3,
  育樂館南段: 3,
  資訊電機館西北翼: 2,
});

// 放大規則見 docs/技術規範.md 第 90 條「模型高度跟著樓高」與第 93 條（一樓 4.2；設 fixed 的零件照寫的公尺不換算）。
export const liftHeight = (y) => (y >= HUMAN_TOP ? campusLift(y) : y);
const liftAll = (values) => Object.freeze(values.map(liftHeight));
const liftPoint = ([s, y, t]) => Object.freeze([s, liftHeight(y), t]);

const LIFTERS = Object.freeze({
  y: (value) => (Array.isArray(value) ? liftAll(value) : liftHeight(value)),
  levels: liftAll,
  low: liftHeight,
  high: liftHeight,
  rows: (rows) => (Array.isArray(rows) ? Object.freeze(rows.map((row) => (Array.isArray(row) ? liftAll(row) : liftHeight(row)))) : rows),
  profile: (points) => Object.freeze(points.map(([share, y]) => Object.freeze([share, liftHeight(y)]))),
  struts: (struts) => Object.freeze(struts.map(({ from, to }) => Object.freeze({ from: liftPoint(from), to: liftPoint(to) }))),
  windows: (windows) => liftSpec(windows),
});

export function liftSpec(spec) {
  if (spec.fixed) return spec;
  return Object.freeze(Object.fromEntries(Object.entries(spec).map(([key, value]) => [key, LIFTERS[key] && value !== null ? LIFTERS[key](value) : value])));
}

export const lifted = (specs) => Object.freeze(specs.map(liftSpec));
