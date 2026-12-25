import { QUALITY } from "../quality.js";
import { HILL_LOT } from "./meilunshanLook.js";

const point = (x, z) => Object.freeze([x, z]);
const line = (...points) => Object.freeze(points.map(([x, z]) => point(x, z)));

const XINXING_WEST = Object.freeze([line([-45.5, 161.1], [-58.1, 163.3], [-68.8, 156.9], [-71.1, 153.9]), line([-74.9, 149], [-78.5, 144.3], [-89.4, 128.8])]);

export const XINXING_DITCH = Object.freeze({ line: line([71.6, 75.7], [50.1, 89.9], [28.4, 106.0]), floor: Object.freeze([3.85, 4.55]), bank: 4.75, bankLine: line([42.39, 95.62], [28.4, 106.0]) });

function offsetAt(path, index, distance) {
  const [a, b] = [path[Math.max(0, index - 1)], path[Math.min(path.length - 1, index + 1)]];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
  return point(path[index][0] + nx * distance, path[index][1] + nz * distance);
}

export function stripRing(path, [near, far]) {
  const inner = path.map((_, index) => offsetAt(path, index, near));
  const outer = path.map((_, index) => offsetAt(path, index, far)).reverse();
  return Object.freeze([...inner, ...outer, inner[0]]);
}

export const DITCH_LOOK = Object.freeze({ color: 0x4d4a40, lift: 0.03, dense: 0.5, texture: "river_small_rocks", tile: 1.1, tint: 0x8a8676, matte: true });
export const DITCH_AREA = Object.freeze({ kind: "ditch", name: "新興路南側亂石溝", ring: stripRing(XINXING_DITCH.line, XINXING_DITCH.floor), bare: true });

const PLANTER_BODY = 0xc4d3e3;
const PLANTER_TRIM = Object.freeze({ cap: Object.freeze({ height: 0.1, lip: 0.1, color: 0xb8765c }), band: Object.freeze({ height: 0.07, color: PLANTER_BODY }) });
const PLANTER_LINE = line([-17, 72], [-18, 61], [-17, 48], [-16, 28], [-15.6, 14]);
const PLANTER_NORTH = line([-15.6, 14], [-12, -30], [-11, -36]);

const RAGGED = QUALITY.id === "low" ? null : Object.freeze({ step: 0.42, up: 0.11, salt: 5 });

export const ROADSIDE = Object.freeze({
  batch: true,
  step: 1.5,
  sink: 0.25,
  kinds: Object.freeze({
    planter: Object.freeze({ shape: "box", width: 0.7, height: 0.55, color: PLANTER_BODY, roughness: 0.9, soil: 0x3b2f22, trim: PLANTER_TRIM, segment: Object.freeze({ step: 0.45, on: 4, off: 2 }) }),
    brickBed: Object.freeze({ shape: "box", width: 0.9, height: 0.45, color: 0x9b4e3c, roughness: 0.9, soil: 0x3b2f22 }),
    rubbleWall: Object.freeze({ shape: "box", width: 0.5, height: 0.45, ragged: RAGGED, color: 0x7a7264, roughness: 0.92, skin: "rubble" }),
    ditchBank: Object.freeze({ shape: "box", width: 0.4, height: 0.6, color: 0x6f6c63, roughness: 0.95, skin: "stone" }),
    parapet: Object.freeze({ shape: "box", width: 0.22, height: 0.75, color: 0x8f8b80, roughness: 0.85, ...(QUALITY.id === "high" ? { skin: "parapet" } : {}) }),
    curb: Object.freeze({ shape: "box", width: 0.18, height: 0.14, color: 0xb1aea6, roughness: 0.9 }),
    islandCurb: Object.freeze({ shape: "box", width: 0.2, height: 0.42, color: 0x6f6b61, roughness: 0.9 }),
    pipeRail: Object.freeze({ shape: "rail", skin: "metal", post: Object.freeze({ size: 0.07, height: 0.95, spacing: 2.2 }), bars: Object.freeze([0.5, 0.9]), radius: 0.03, sides: 6, color: 0xe6e6e2, roughness: 0.4 }),
    woodRail: Object.freeze({ shape: "rail", skin: "wood", post: Object.freeze({ size: 0.1, height: 0.95, spacing: 2.0 }), bars: Object.freeze([0.45, 0.85]), radius: 0.045, sides: 4, color: 0x8a7660, roughness: 0.85 }),
  }),
  runs: Object.freeze([
    Object.freeze({ kind: "woodRail", side: 1, offset: 4.15, line: line([28.4, 106.0], [5.1, 123.3]) }),
    ...XINXING_WEST.map((part) => Object.freeze({ kind: "woodRail", side: 1, offset: 4.15, line: part })),
    Object.freeze({ kind: "planter", side: 1, offset: 3.2, line: PLANTER_LINE }),
    Object.freeze({ kind: "planter", side: 1, offset: 3.2, line: PLANTER_NORTH }),
    Object.freeze({ kind: "woodRail", side: 1, offset: 4.4, line: PLANTER_LINE }),
    Object.freeze({ kind: "curb", side: 1, offset: 2.65, line: line([-16.5, 72], [-11.7, 81.5], [-7.3, 89.5]) }),
    ...[HILL_LOT.island, ...HILL_LOT.banks].map((edge) => Object.freeze({ kind: "islandCurb", side: 1, offset: 0, line: edge })),
    Object.freeze({ kind: "brickBed", side: -1, offset: 0.7, line: line([-84.4, 79.2], [-86.9, 84.3]) }),
    Object.freeze({ kind: "brickBed", side: -1, offset: 0.7, line: line([-86.9, 84.3], [-81.5, 92.6]) }),
    Object.freeze({ kind: "rubbleWall", side: -1, offset: 4.3, line: line([-45.5, 161.1], [-52.5, 162.3]) }),
    Object.freeze({ kind: "ditchBank", side: 1, offset: XINXING_DITCH.bank, line: XINXING_DITCH.bankLine }),
    Object.freeze({ kind: "rubbleWall", side: -1, offset: 4.3, line: line([-63.9, 159.8], [-68.8, 156.9], [-78.5, 144.3], [-89.4, 128.8]) }),
    Object.freeze({ kind: "parapet", side: 1, offset: 3.0, line: line([-10.6, -38], [-7, -58], [-2, -66], [1, -74], [9, -112], [14.9, -142.9], [14.4, -155]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 2.65, line: line([-18.3, 61.3], [-17.5, 54.2]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 2.65, line: line([-15, 17.5], [-13.5, 0], [-11.8, -29.7]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 1.95, line: line([-75, -80.1], [-74.1, -72.5], [-74.6, -61.8], [-76, -48]) }),
    Object.freeze({ kind: "curb", side: 1, offset: 0, line: line([-86.4, 71], [-95.5, 77.07]) }),
    Object.freeze({ kind: "curb", side: 1, offset: 0, line: line([-75.9, 68.7], [-81, 72.6], [-84.4, 79.2]) }),
    Object.freeze({ kind: "islandCurb", side: 1, offset: 0, line: line([-75.9, 68.7], [-65.6, 75.9], [-61.5, 83.5], [-63.6, 94.7]) }),
    Object.freeze({ kind: "curb", side: -1, offset: 2.75, line: line([-86.1, 92.5], [-64.9, 130]) }),
    Object.freeze({ kind: "pipeRail", side: -1, offset: 2.2, line: line([14, -162], [-1, -153], [-17, -140], [-30, -113]) }),
  ]),
});

const SHRINE_LOT_POLE_FREE = Object.freeze([-92, 92, -50, 138]);
const UPPER_LANE_POLE_FREE = Object.freeze([Object.freeze([-30, 58, 4, 102]), Object.freeze([-25, -42, -2, 27])]);
export const HILL_POLE_FREE = Object.freeze([Object.freeze([-25, 25, -5, 60]), Object.freeze([0, 88, 16, 99]), Object.freeze([51, 89, 59, 98]), Object.freeze([38, 67, 48, 77]), Object.freeze([-60, -185, 40, -40]), Object.freeze([-90, -95, -40, -20]), Object.freeze([-117, 51, -86.4, 82.6]), SHRINE_LOT_POLE_FREE, ...UPPER_LANE_POLE_FREE]);

export const NARROW_LANES = Object.freeze([
  Object.freeze({ start: point(87.7, 65.1), next: point(109.9, 91.3), oneway: true, lanes: 2, laneShift: Object.freeze({ car: 1.0, bike: 1.6 }) }),
  Object.freeze({ start: point(-92.9, -88.9), next: point(-79.9, -88.5), width: 3.6 }), Object.freeze({ start: point(-98.9, -44.6), next: point(-93.3, -78.7), width: 3.6 })]);
