import { XUESI_HALL } from "./xuesiHallConfig.js";
import { barExtras, barMass } from "./xuesiHallBar.js";
import { wingExtras, wingMass } from "./xuesiHallWing.js";
import { merge } from "./xuesiHallParts.js";

const world = (parts, extra = {}) => Object.freeze({ kind: "world", near: XUESI_HALL.near, span: Object.freeze([0, 0]), fixed: true, ...parts, ...extra });

export const XUESI_HALL_MODELS = Object.freeze([world(merge(barMass(), wingMass())), world(merge(barExtras(), wingExtras()), { fullOnly: true })]);
