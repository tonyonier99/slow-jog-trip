import { QUALITY } from "../quality.js";
import { eighthPoint } from "./eighthStreetConfig.js";

const f = Object.freeze;
const TINT = 0x2e4420;
const TO_STREET = f([0.6144, -0.789]);
const ROWS = f([[85, 91.4, 9.5, 2.2, 4.3], [91, 97.6, 9.2, 2.4, 5], [97.2, 103.8, 9.5, 2.2, 4.6], [103.4, 110, 9.2, 2.4, 5.2], [109.6, 116.4, 9.5, 2.3, 4.7], [116, 122.6, 9.3, 2.4, 4.9]]);
const hedge = ([from, to, u, width, height]) => f({ line: f([eighthPoint(from, u), eighthPoint(to, u)]), box: f({ width, height, lift: 0 }), scale: 1, lift: 0, tint: TINT, cards: "coastWoods", out: TO_STREET });
export const EIGHTH_IVY = f(QUALITY.id === "low" ? [] : [f({ view: 95, hedges: f(ROWS.map(hedge)) })]);
