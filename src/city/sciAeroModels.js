import { SCI } from "./sciAeroConfig.js";
import { steps } from "./adminHallParts.js";
import { sciNorth } from "./sciAeroNorth.js";
import { SCI_PLACE, sciSouth } from "./sciAeroSouth.js";

const world = (quads) => Object.freeze({ kind: "world", near: SCI_PLACE.at(20, SCI.size[1]), span: Object.freeze([0, 0]), fixed: true, boxes: Object.freeze([]), quads: Object.freeze(quads) });
const ALL = [...sciSouth(), ...sciNorth()];
export const SCI_HALL = Object.freeze({ mass: Object.freeze([world(ALL.filter((item) => !item.fine))]), fine: Object.freeze([world(ALL.filter((item) => item.fine))]) });

const [LONG, DEEP] = SCI.size;
const { tower, notch, signWall, lobby, porchBox } = SCI;
export const SCI_RING = SCI_PLACE.ring([[0, tower.v[0]], [0, DEEP], [LONG, DEEP], [LONG, lobby.v], [lobby.u[0], lobby.v], [lobby.u[0], 0], [signWall.u[0], 0], [signWall.u[0], notch.v], [notch.u[0], notch.v], [notch.u[0], tower.v[0]]]);
export const SCI_PORCH_RING = SCI_PLACE.ring([[porchBox.u[0], porchBox.v[0]], [porchBox.u[0], porchBox.v[1]], [porchBox.u[1], porchBox.v[1]], [porchBox.u[1], porchBox.v[0]]]);

const blankEdges = (ring, inset) => Object.freeze(steps([...ring, ring[0]]).map(([a, b]) => Object.freeze({ at: Object.freeze([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), within: 0.5, wide: 0, inset })));
export const SCI_EDGES = blankEdges(SCI_RING, 1.6);
export const SCI_PORCH_EDGES = blankEdges(SCI_PORCH_RING, 0.4);
