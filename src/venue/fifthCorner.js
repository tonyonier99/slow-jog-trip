import { QUALITY } from "../quality.js";
import { hash } from "../city/planMath.js";
import { faceOn, platePiece } from "./laneHomes.js";
import { junctionPieces } from "./fifthJunction.js";
import { BRICK, FAR_FLATS, fifthLocal } from "./fifthCornerConfig.js";
import { around, block, facesOf, lifted, mid, ringOf } from "./seventhParts.js";

const LOW = QUALITY.id === "low";
const PANES = ["glassHotelDark", "glassHotelDark", "glassHotel", "glassHotelTeal"];
const glassAt = (seed) => PANES[Math.floor(hash(seed, 1201) * PANES.length)];
const marks = ([from, to], every) => { const count = Math.max(1, Math.round((to - from) / every)); return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count); };

function sunkWindow(face, hole, y, seed) {
  const { recess, mullion } = BRICK;
  const glass = face.pane(glassAt(seed), hole, y, LOW ? 0.02 : 0.03);
  if (LOW) return [glass];
  const rim = [[hole[0] - 0.08, hole[0]], [hole[1], hole[1] + 0.08]].map((edge) => face.pane("bkBand", edge, [y[0] - 0.08, y[1] + 0.08], recess * 0.4));
  const bars = marks(hole, mullion).map((at) => face.pane("bkFrame", around(at, 0.06), y, 0.06));
  return [glass, ...rim, ...bars, face.pane("bkFrame", hole, [y[1] - 0.12, y[1]], 0.07), face.pane("bkBand", hole, [y[0] - 0.1, y[0]], recess * 0.4)];
}

function brickFace(from, to, flip = false) {
  const { rows, repeat, base, top, storey, sill, tall } = BRICK;
  const face = faceOn(from, to);
  const runs = Math.max(1, Math.round(face.length / repeat));
  const place = ([a, b]) => (flip ? [face.length - b, face.length - a] : [a, b]);
  const holes = Array.from({ length: runs }, (_, run) => rows.flatMap(([row, windows]) => windows.map((window) => ({ row, hole: place(window.map((at) => at * Math.min(1, face.length / runs / repeat) + (run * face.length) / runs)) })))).flat();
  return [face.pane("bkRed", [0, face.length], [base, top]), ...holes.flatMap(({ row, hole }, index) => sunkWindow(face, hole, lifted([sill, sill + tall], base + row * storey), index))];
}

function arcadeSide(from, to) {
  const { base, open, pier } = BRICK;
  const face = faceOn(from, to);
  const inner = (at, t) => face.pane("bkGrey", around(at, pier.wide), [0, open], t);
  const stops = marks([pier.wide / 2, face.length - pier.wide / 2], pier.every);
  return [face.pane("bkGrey", [0, face.length], [open, base], 0.12), face.lid("bkGrey", [0, face.length], base, [0, 0.12], 1), ...stops.map((at) => inner(at, 0.12)), ...stops.flatMap((at) => [[at - pier.wide / 2, -1], [at + pier.wide / 2, 1]].map(([edge, side]) => face.cheek("bkGreyDeep", edge, [0, open], [-pier.wide, 0.12], side)))];
}

const shrink = ([from, to], by) => [from + by, to - by];
function bodyPieces({ x, z }, sides) {
  const { top, open, pier, coping } = BRICK;
  const core = facesOf({ x: shrink(x, sides.both ? pier.back : 0.5), z: [z[0] + pier.back, z[1] - 0.5] });
  return [platePiece("concrete", ringOf({ x, z }), top - 0.5, 1), platePiece("bkSoffit", ringOf({ x, z }), open, -1), ...core.map((face) => face.pane("bkDark", [0, face.length], [0, open])), block("bkGrey", [x[0] - coping.out, x[1] + coping.out], [top, top + coping.high], around(z[0], 0.3))];
}

function brickPieces() {
  const { leg, wing } = BRICK;
  const legFront = [[leg.x[0], 0], [leg.x[1], 0]];
  const legRoad = [[leg.x[1], 0], [leg.x[1], leg.z[1]]];
  const legRear = [[leg.x[1], leg.z[1]], [leg.x[0], leg.z[1]]];
  const legInner = [[leg.x[0], leg.z[1]], [leg.x[0], wing.z[1]]];
  const wingFront = [[wing.x[0], wing.z[0]], [wing.x[1], wing.z[0]]];
  const wingRear = [[wing.x[1], wing.z[1]], [wing.x[0], wing.z[1]]];
  const wingEnd = [[wing.x[0], wing.z[1]], [wing.x[0], wing.z[0]]];
  const all = [legFront, legRoad, legRear, legInner, wingFront, wingRear, wingEnd];
  const near = new Set([legFront, wingFront]);
  return [...all.flatMap((line) => [...brickFace(...line, near.has(line)), ...arcadeSide(...line)]), ...bodyPieces(leg, { both: true }), ...bodyPieces(wing, {})];
}

function towerPieces() {
  const { x, z, top, slot } = BRICK.tower;
  const faces = facesOf({ x, z });
  const front = faces[0];
  const hole = slot.x.map((at) => at - x[0]);
  const rungs = LOW ? [] : marks(slot.y, slot.every).map((level) => front.pane("bkFrame", hole, around(level, 0.1), 0.05));
  return [...faces.map((face) => face.pane("bkGrey", [0, face.length], [0, top])), platePiece("concrete", ringOf({ x, z }), top, 1), front.pane("glassHotelSky", hole, slot.y, 0.03), ...rungs, ...hole.map((at) => front.pane("bkFrame", around(at, 0.1), slot.y, 0.05)), front.pane("bkDark", [hole[0] - 0.4, hole[1] + 0.4], [0, 2.6], 0.03)];
}

function flatFace(face, seed) {
  const { floors, storey, base, window, band } = FAR_FLATS;
  const stops = marks([window.every / 2, face.length - window.every / 2], window.every);
  return Array.from({ length: floors }, (_, floor) => base + floor * storey).flatMap((level, floor) => [
    face.pane("ftPale", [0, face.length], around(level, band), 0.03),
    ...stops.map((at, index) => face.pane(glassAt(seed + floor * 9 + index), around(at, window.wide), lifted(window.y, level), 0.03)),
  ]);
}

function flatPieces() {
  const { x, z, top, tower } = FAR_FLATS;
  const faces = facesOf({ x, z });
  const stair = block("ftBrown", tower.x, [0, tower.top], [z[0] - tower.out, z[0] + 4]);
  const slits = LOW ? [] : Array.from({ length: 7 }, (_, index) => 4 + index * 3.05).map((level) => block("bkDark", around(mid(tower.x), 1), [level, level + 1], [z[0] - tower.out - 0.03, z[0] - tower.out]));
  return [...faces.map((face) => face.pane("ftTan", [0, face.length], [0, top])), platePiece("concrete", ringOf({ x, z }), top - 0.4, 1), stair, ...slits, ...faces.slice(0, LOW ? 2 : 4).flatMap((face, index) => flatFace(face, index * 100))];
}

export const fifthCornerPieces = () => [...brickPieces(), ...towerPieces(), ...flatPieces(), ...junctionPieces(fifthLocal)];
