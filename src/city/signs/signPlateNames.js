// 規則見 docs/技術規範.md 第 9 節第 201 條（門牌與路名牌：路名用真的公共名稱，門牌號碼是隨便排的）。
import { ACTIVE_CITY } from "../cityConfig.js";

const list = (...items) => Object.freeze(items);
const STREETS = Object.freeze({
  fengchia: list("文華路", "西安街", "逢甲路"),
  meilun: list("民權路", "中美路", "府前路"),
  qijiaochuan: list("南濱路", "和平路", "中原路"),
});
const LATIN = Object.freeze({ 文華路: "Wenhua Rd.", 西安街: "Xi'an St.", 逢甲路: "Fengjia Rd.", 民權路: "Minquan Rd.", 中美路: "Zhongmei Rd.", 府前路: "Fuqian Rd.", 南濱路: "Nanbin Rd.", 和平路: "Heping Rd.", 中原路: "Zhongyuan Rd." });
const NUMBERS = list("8", "17", "36", "52", "61", "79", "88", "104", "115", "127", "143", "9");
const BLUE = list("#1f4f9a", "#1a4587");
const GREEN = list("#13703f", "#0f6237");

export const PLATE_WORDS = [...Object.values(STREETS).flat(), ...Object.values(LATIN)].join("") + "號";

const streets = STREETS[ACTIVE_CITY] ?? STREETS.fengchia;
const doors = NUMBERS.map((number, index) => Object.freeze({ title: streets[index % streets.length], number, font: "plain", make: "enamel", lay: "door", back: BLUE, ink: "#ffffff", wear: (index % 5) * 0.2 }));
const roads = [...streets, streets[0]].map((title, index) => Object.freeze({ title, en: LATIN[title], font: "plain", make: "enamel", lay: "road", back: GREEN, ink: "#ffffff", wear: index * 0.15 }));

export const PLATES = Object.freeze([...doors, ...roads]);
