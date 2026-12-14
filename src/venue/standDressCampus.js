import { box } from "../city/landmarkParts.js";
import { DRESS, DRESS_LOOK } from "./standDressConfig.js";
import { doorway, downpipe, onWall, openSpans } from "./standDressParts.js";
import { frontStairSpan } from "./standStops.js";
import { blocksOf, slopeRail, spread } from "./standDetailParts.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { STANDS } from "./venueKitConfig.js";
import { ATHLETES } from "./venueConfig.js";
import { paintKey } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);
const STYLE = STANDS.campus;
const DRESSING = DRESS.campus;
const FACE = STAND_DETAIL.frontFace;
const DOOR_HALF = DRESS.doorway.width / 2 + DRESS.doorway.jamb;

export function campusSections(spec) {
  const wingAt = (side) => side * (spec.centre / 2 + spec.wing / 2);
  return [
    { x: 0, length: spec.centre, doors: STAND_DETAIL.campus.doors.centre, leaf: DRESSING.centreLeaves },
    ...SIDES.map((side) => ({ x: wingAt(side), length: spec.wing, doors: STAND_DETAIL.campus.doors.wing, leaf: "shutter", side })),
  ];
}

function piersOf(length, gaps) {
  const [width] = DRESSING.pier;
  const count = Math.round(length / DRESSING.pierEvery);
  const clear = (x) => gaps.every(([from, to]) => x + width / 2 < from || x - width / 2 > to);
  return spread(count + 1, -length / 2 + width / 2, length / 2 - width / 2).filter(clear);
}

function grille(spans, piers, from, to) {
  const { every, bar, depth, back } = DRESSING.grille;
  const z = -back - depth / 2;
  const free = (x) => piers.every((pier) => Math.abs(pier - x) > DRESSING.pier[0] / 2 + bar);
  const levels = spread(Math.max(2, Math.round((to - from) / every) + 1), from, to - bar);
  return spans.flatMap(([left, right]) => [
    ...levels.map((y) => box("lattice", [right - left, bar, depth], [(left + right) / 2, y, z])),
    ...spread(Math.max(2, Math.round((right - left) / every) + 1), left + bar / 2, right - bar / 2)
      .filter(free)
      .map((x) => box("lattice", [bar, to - from, depth], [x, from, z])),
  ]);
}

export function campusBase(spec) {
  const length = spec.centre + 2 * spec.wing;
  const [copingHeight, copingDepth] = DRESSING.coping;
  const top = STYLE.base - copingHeight;
  const doors = campusSections(spec).flatMap((section) => blocksOf(section.x, section.length, section.doors).middles.map((x) => ({ x, leaf: section.leaf })));
  const gaps = doors.map(({ x }) => [x - DOOR_HALF, x + DOOR_HALF]);
  const piers = piersOf(length, gaps);
  const solid = openSpans(-length / 2, length / 2, gaps);
  return [
    box(paintKey(DRESS_LOOK.recess), [length, STYLE.base, DRESSING.recess], [0, 0, -DRESSING.recess / 2]),
    ...solid.map(([left, right]) => box("brick", [right - left, STYLE.brick, -FACE], [(left + right) / 2, 0, FACE / 2])),
    ...grille(solid, piers, STYLE.brick, top),
    ...piers.map((x) => box("beige", [DRESSING.pier[0], top, DRESSING.pier[1]], [x, 0, -DRESSING.pier[1] / 2])),
    box("beige", [length, copingHeight, copingDepth], [0, top, -copingDepth / 2]),
    ...doors.flatMap(({ x, leaf }) => doorway(x, FACE, { leaf, frame: "beige" })),
  ];
}

const surface = (z) => STYLE.base + (z / STANDS.tread) * STYLE.riser;

function vomitorySpot(spec) {
  return SIDES.map((side) => side * (spec.centre / 2 + spec.wing / 2));
}

function seatSpans(section, row, vomitories) {
  const { aisleGap, endGap } = DRESSING.seats;
  const edges = blocksOf(section.x, section.length, Math.max(1, Math.round(section.length / STAND_DETAIL.campus.aisleEvery))).edges;
  const [first, last] = DRESSING.vomitory.rows;
  const hatch = DRESSING.vomitory.width / 2 + DRESSING.vomitory.wall + aisleGap;
  const blocked = row >= first && row < last ? vomitories.map((x) => [x - hatch, x + hatch]) : [];
  return openSpans(section.x - section.length / 2 + endGap, section.x + section.length / 2 - endGap, [...edges.map((x) => [x - aisleGap, x + aisleGap]), ...blocked]);
}

function seatRow([left, right], row) {
  const { pan, back, lift, pedestal } = DRESSING.seats;
  const z = (row + 1) * STANDS.tread - ATHLETES.seat.in;
  const seatTop = STYLE.base + (row + 1) * STYLE.riser + lift;
  const floor = surface(z - pan[0] / 2);
  const [x, length, material] = [(left + right) / 2, right - left, paintKey(DRESSING.seats.color)];
  return [
    box(material, [length, pan[1], pan[0]], [x, seatTop - pan[1], z]),
    box(material, [length, back[0], back[1]], [x, seatTop, z + pan[0] / 2 - back[1] / 2]),
    box(paintKey(DRESS_LOOK.recess), [length, seatTop - pan[1] - floor, pedestal], [x, floor, z]),
  ];
}

export function campusSeats(spec) {
  const vomitories = vomitorySpot(spec);
  return campusSections(spec).flatMap((section) => Array.from({ length: spec.rows }, (_, row) => seatSpans(section, row, vomitories).flatMap((span) => seatRow(span, row))).flat());
}

export function vomitories(spec) {
  const { width, rows, wall, parapet, roof } = DRESSING.vomitory;
  const [front, back] = rows.map((row) => row * STANDS.tread);
  const [bottom, top] = [surface(front), surface(back) + parapet];
  const depth = back - front;
  return vomitorySpot(spec).flatMap((x) => [
    ...SIDES.map((side) => box("beige", [wall, top - bottom, depth], [x + side * (width / 2 + wall / 2), bottom, front + depth / 2])),
    box("beige", [width + 2 * wall, top - surface(back) + wall, wall], [x, surface(back) - wall, back - wall / 2]),
    box("beige", [width + 2 * wall, roof, depth], [x, top, front + depth / 2]),
    box(paintKey(DRESS_LOOK.recess), [width, top - bottom, wall], [x, bottom, front + depth * 0.4]),
  ]);
}

export function campusFascia(spec) {
  const { front, overhang } = STYLE.roof;
  const { height, thick, drop } = DRESSING.fascia;
  return [box("beige", [spec.centre + 2, height, thick], [0, front - drop, -overhang - thick / 2])];
}

export function campusBackWall(spec) {
  const run = spec.rows * STANDS.tread;
  const deck = STYLE.base + spec.rows * STYLE.riser;
  const { windows, window, lift, doors } = DRESSING.backWall;
  return [
    ...windows.map((x) => box("glassDoor", [window[0], window[1], DRESS.doorway.leaf], [x, lift, run - DRESS.doorway.leaf / 2])),
    ...doors.flatMap((x) => doorway(x, onWall(run), { leaf: "shutter", frame: "beige", level: deck })),
    ...SIDES.flatMap((side) => downpipe(side * (spec.centre / 2 - DRESS.pipe.size), STYLE.centreWall, run, paintKey(DRESS_LOOK.pipe))),
  ];
}

export function campusFrontStairs(spec) {
  const { width, rise, tread, gap, rail, bar, posts } = DRESSING.frontStairs;
  const { count, top, bottom } = frontStairSpan(spec);
  const z = -gap - width / 2;
  return SIDES.flatMap((side) => [
    ...Array.from({ length: count }, (_, index) => box("concrete", [tread, rise * (index + 1), width], [side * (bottom - tread * (index + 0.5)), 0, z])),
    ...slopeRail([side * bottom, 0, -gap - width + bar], [side * top, STYLE.base, -gap - width + bar], { height: rail, bar }, posts),
  ]);
}
