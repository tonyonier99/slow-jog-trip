// 規則見 docs/技術規範.md 第 9 節第 187 條（忠勤樓專屬建模）。
import { ZQ } from "./zhongqinConfig.js";
import { cornerTowers, highTowers, stairTower } from "./zhongqinTowers.js";
import { eastAnnex, eastWing, middleSlab, northArc, westWing } from "./zhongqinWings.js";
import { southFront } from "./zhongqinFront.js";
import { flagPoles, northCourt } from "./zhongqinHall.js";
import { group, pair } from "./zhongqinParts.js";

const world = ({ boxes, quads }, near, extra = {}) => Object.freeze({ kind: "world", near, span: pair(0, 0), fixed: true, boxes, quads, ...extra });
const modelsOf = (made, near) => Object.freeze([world({ boxes: made.boxes, quads: made.quads }, near), world({ boxes: made.fineBoxes, quads: made.fine }, near, { fullOnly: true })]);

export const ZHONGQIN_HALL_MODELS = modelsOf(group(westWing(), middleSlab(), northArc(), eastWing(), eastAnnex(), stairTower(), highTowers(), cornerTowers(), southFront(), northCourt(), flagPoles()), ZQ.near);
