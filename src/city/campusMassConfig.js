// 規則見 docs/技術規範.md 第 9 節第 90、93 條（逢甲校內各棟樓層數與每層樓高：唯一來源）。
import { liftOf } from "./storeyLift.js";

// 見 docs/技術規範.md 第 9 節第 130 條「門高」：照片量到校舍門 1.94～2.2，著色器畫的門上緣（0.66 層）換算成 2.2（原本 2.4）。
const DOOR_TOP = Object.freeze([0.66, 2.2]);
export const CAMPUS_STOREYS = Object.freeze({ drawn: 3.2, upper: 3.6, ground: Object.freeze([DOOR_TOP, Object.freeze([1, 4.2])]) });
// 見 docs/技術規範.md 第 9 節第 128 條「育樂館一樓」：照片用門高當尺規量到一樓 4.7～5.4，取 5.0；二三樓 3.6 不變。
const REC_STOREYS = Object.freeze({ ...CAMPUS_STOREYS, ground: Object.freeze([DOOR_TOP, Object.freeze([1, 5.0])]) });
// 見 docs/技術規範.md 第 9 節第 183 條「第二輪」：地下半層＋四層、屋頂 17.6（四張照片帶俯仰反推）。
export const SCIENCE_STOREYS = Object.freeze({ ...CAMPUS_STOREYS, upper: 3.5, ground: Object.freeze([DOOR_TOP, Object.freeze([1, 3.6])]) });
// 見 docs/技術規範.md 第 9 節第 186 條「樓高」：資電主樓 5 層到屋頂 24.2、圓筒 6.3、西北翼 11.2（外觀由專屬零件畫，這裡只定量體高）。
const eecsStoreys = (upper) => Object.freeze({ ...CAMPUS_STOREYS, upper });
// 見 docs/技術規範.md 第 9 節第 190 條「樓高」：地勢高的東翼、北翼到 20 公尺，南翼、西翼 18.6，四層的兩角 15.3、16.7。
const engStoreys = (upper) => Object.freeze({ ...CAMPUS_STOREYS, upper });
const ENG_STOREYS = Object.freeze({ 工學館: engStoreys(3.9), 工學館主段: engStoreys(3.55), 工學館西北角: engStoreys(3.65), 工學館東北角: engStoreys(4.1) });
// 見 docs/技術規範.md 第 9 節第 196 條「第一招待所」：平房外框藏在專屬模型裡，簷高 2.5。
const GUEST_STOREYS = Object.freeze({ ...CAMPUS_STOREYS, ground: Object.freeze([Object.freeze([0.66, 1.65]), Object.freeze([1, 2.4])]) });
export const CAMPUS_STOREYS_FOR = Object.freeze({ 育樂館: REC_STOREYS, 育樂館北段: REC_STOREYS, 育樂館南段: REC_STOREYS, 理學大樓: SCIENCE_STOREYS, 資訊電機館: eecsStoreys(5.0), 資訊電機館北側圓筒: eecsStoreys(2.1), 資訊電機館西北翼: eecsStoreys(7.0), 第一招待所: GUEST_STOREYS, 丘逢甲紀念館: eecsStoreys(4.2), ...ENG_STOREYS });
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
  商學大樓東翼: 10,
  資訊電機館: 5,
  資訊電機館北側圓筒: 2,
  育樂館: 2,
  逢甲大學圖書館: 4,
  // 見 docs/技術規範.md 第 9 節第 188 條「樓高」。
  語文大樓: 4,
  // 見 docs/技術規範.md 第 9 節第 183 條「第二輪」。
  理學大樓: 5,
  天主教立德中心: 1,
  土木水利館: 5,
  學思樓: 9,
  學思樓南翼一: 7,
  學思樓南翼二: 7,
  學思樓南翼三: 5,
  人文社會館: 4,
  電子通訊館: 5,
  // 見 docs/技術規範.md 第 9 節第 196 條「樓高」。
  逢甲智慧創新港: 3,
  第一招待所: 1,
  丘逢甲紀念館: 5,
  // 見 docs/技術規範.md 第 9 節第 159 條「科航層數」。
  科學與航太館: 10,
  科學與航太館門廊: 2,
  行政大樓: 3,
  文華創意中心: 3,
  文華創意中心北段: 4,
  建築館: 4,
  建築館南段: 4,
  忠勤樓: 6,
  工學館: 5,
  工學館西北角: 4,
  工學館東北角: 4,
  行政二館: 4,
  共善樓: 2,
  忠勤樓北段: 8,
  忠勤樓東側: 2,
  忠勤樓西塔: 9,
  忠勤樓東塔: 9,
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
