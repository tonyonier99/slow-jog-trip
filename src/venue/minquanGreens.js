import { QUALITY } from "../quality.js";
import { spot } from "../city/minquanFrame.js";

const run = (cards, tint, from, to, [width, height, lift]) => Object.freeze({ line: Object.freeze([spot(...from), spot(...to)]), box: Object.freeze({ width, height, lift }), scale: 1, lift: 0, tint, cards });

const CORNER_VINES = Object.freeze({ view: 70, hedges: Object.freeze([run("wallVine", 0x4f6b2c, [64.5, -15.75], [87.5, -15.75], [0.5, 1.3, 0.05])]) });
const VINES = Object.freeze({ view: 80, hedges: Object.freeze([
  ...[[232, 238, 1.3], [243, 252, 0.9], [257, 262, 1.5], [268, 275, 1.1]].map(([a0, a1, height]) => run("wallVine", 0x4f6b2c, [a0, -18.95 + (a0 - 232) * 0.036], [a1, -18.95 + (a1 - 232) * 0.036], [0.4, height, 0.15])),
]) });
export const MINQUAN_GREENS = Object.freeze(QUALITY.id === "low" ? [] : [CORNER_VINES, VINES]);
