// 規則見 docs/技術規範.md 第 9 節第 191 條：兩棟的零件清單、外框與整面實牆設定。
import { steps } from "./adminHallParts.js";
import { COMMS, HUMANITIES, TWIN_LINK } from "./twinHallsConfig.js";
import { COMMS_PLACE, commsWalls, HUM_PLACE, humanitiesWalls } from "./twinHallFaces.js";
import { linkQuads } from "./twinLink.js";

const world = (place, quads) => Object.freeze({ kind: "world", near: place.at(10, 0), span: Object.freeze([0, 0]), fixed: true, boxes: Object.freeze([]), quads: Object.freeze(quads) });
const split = (place, quads) => Object.freeze({ mass: Object.freeze([world(place, quads.filter((item) => !item.fine))]), fine: Object.freeze([world(place, quads.filter((item) => item.fine))]) });

export const HUMANITIES_HALL = split(HUM_PLACE, [...humanitiesWalls(), ...linkQuads()]);
export const COMMS_HALL = split(COMMS_PLACE, commsWalls());

function outline({ size: [long, deep], back, blocks: { west, east } }) {
  return [[0, 0], [0, deep], [west[1], deep], [west[1], back], [east[0], back], [east[0], deep], [east[1], deep], [long, 0]];
}
const [, v1] = TWIN_LINK.v;
const HUM_LINE = [...outline(HUMANITIES).slice(0, -1), [HUMANITIES.blocks.east[1], v1], [TWIN_LINK.u[1], v1], [TWIN_LINK.u[1], TWIN_LINK.v[0]], [HUMANITIES.size[0], TWIN_LINK.v[0]], [HUMANITIES.size[0], 0]];
export const HUMANITIES_RING = HUM_PLACE.ring(HUM_LINE);
export const COMMS_RING = COMMS_PLACE.ring(outline(COMMS));

// 見第 191 條「外框」：通用牆往內縮、不畫窗，外觀全由專屬零件畫。
const BLANK = Object.freeze({ within: 0.5, wide: 0, inset: 1.2 });
const blankEdges = (ring) => Object.freeze(steps([...ring, ring[0]]).map(([a, b]) => Object.freeze({ at: Object.freeze([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), ...BLANK })));
export const HUMANITIES_EDGES = blankEdges(HUMANITIES_RING);
export const COMMS_EDGES = blankEdges(COMMS_RING);
