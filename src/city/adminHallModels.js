import { ADMIN, ANNEX } from "./adminHallConfig.js";
import { adminFront } from "./adminHallFront.js";
import { ADMIN_PLACE, adminTrim, adminWalls } from "./adminHallWalls.js";
import { ANNEX_PLACE, annexTrim, annexWalls } from "./annexHallFaces.js";
import { yardQuads } from "./adminHallYard.js";
import { fine, steps } from "./adminHallParts.js";

const world = (place, quads) => Object.freeze({ kind: "world", near: place.at(10, 0), span: Object.freeze([0, 0]), fixed: true, boxes: Object.freeze([]), quads: Object.freeze(quads) });
const split = (place, quads) => Object.freeze({ mass: Object.freeze([world(place, quads.filter((item) => !item.fine))]), fine: Object.freeze([world(place, quads.filter((item) => item.fine))]) });

export const ADMIN_HALL = split(ADMIN_PLACE, [...adminWalls(), ...adminFront(), ...adminTrim()]);
export const ANNEX_HALL = split(ANNEX_PLACE, [...annexWalls(), ...annexTrim(), ...fine(yardQuads())]);

const [LONG, DEEP] = ADMIN.size;
const [WIDE, LOW] = ANNEX.size;
const { u: [t0, t1], v: [, tailEnd] } = ANNEX.tail;
const WING = ADMIN.wing;
export const ADMIN_RING = ADMIN_PLACE.ring([[0, 0], [0, DEEP], [WING.u[1], DEEP], [WING.u[1], WING.v[0]], [LONG, WING.v[0]], [LONG, 0]]);
export const ANNEX_RING = ANNEX_PLACE.ring([[0, 0], [0, LOW], [t0, LOW], [t0, tailEnd], [t1, tailEnd], [t1, LOW], [WIDE, LOW], [WIDE, 0]]);

const BLANK = Object.freeze({ within: 0.5, wide: 0, inset: 1.6 });
const blankEdges = (ring) => Object.freeze(steps([...ring, ring[0]]).map(([a, b]) => Object.freeze({ at: Object.freeze([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), ...BLANK })));
export const ADMIN_EDGES = blankEdges(ADMIN_RING);
export const ANNEX_EDGES = blankEdges(ANNEX_RING);
