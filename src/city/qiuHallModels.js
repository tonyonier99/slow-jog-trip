// 規則見 docs/技術規範.md 第 9 節第 193 條：丘逢甲紀念館的全部零件、外框與整面實牆設定。
import { QIU_HALL } from "./qiuHallConfig.js";
import { steps } from "./adminHallParts.js";
import { QIU_PLACE } from "./qiuHallFaces.js";
import { qiuNorth } from "./qiuHallNorth.js";
import { qiuSouth } from "./qiuHallSouth.js";

const world = (quads) => Object.freeze({ kind: "world", near: QIU_PLACE.at(QIU_HALL.size[0] / 2, 0), span: Object.freeze([0, 0]), fixed: true, boxes: Object.freeze([]), quads: Object.freeze(quads) });
const ALL = [...qiuNorth(), ...qiuSouth()];
export const QIU_PARTS = Object.freeze({ mass: Object.freeze([world(ALL.filter((item) => !item.fine))]), fine: Object.freeze([world(ALL.filter((item) => item.fine))]) });

const [LONG, DEEP] = QIU_HALL.size;
export const QIU_RING = QIU_PLACE.ring([[0, 0], [0, DEEP], [LONG, DEEP], [LONG, 0]]);
export const QIU_EDGES = Object.freeze(steps([...QIU_RING, QIU_RING[0]]).map(([a, b]) => Object.freeze({ at: Object.freeze([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), within: 0.5, wide: 0, inset: 1.6 })));
