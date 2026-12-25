import { box } from "../city/landmarkParts.js";
import { HALF, INNER_TOP, L, M, PLAZA_TOP } from "./mosGateKit.js";
import { slab, tileFloor, tileRiser } from "./mosParts.js";

function innerSteps() {
  const { count, rise, run, front, back } = M.inner;
  const steps = Array.from({ length: count }, (_, step) => box(L.step, [M.gap, PLAZA_TOP + rise * (step + 1), run], [0, 0, front - run * (step + 0.5)]));
  const inside = front - run * count;
  return [
    ...steps,
    box(L.step, [M.gap, INNER_TOP, inside - back], [0, 0, (inside + back) / 2]),
  ];
}

function innerTiles() {
  const { count, rise, run, front, back, band, skin } = M.inner;
  const x = [-HALF, HALF];
  const treads = Array.from({ length: count }, (_, step) => ({ z: front - run * step, y: PLAZA_TOP + rise * (step + 1) }));
  return [
    ...treads.flatMap(({ z, y }) => [
      tileFloor(M.plaza.look, x, [z - run, z - band], y + skin),
      tileFloor(L.inlay, x, [z - band, z + skin], y + skin),
      tileRiser(M.steps.riser, x, [y - rise, y], z + skin),
    ]),
    tileFloor(M.plaza.look, x, [back, front - run * count], INNER_TOP + skin),
  ];
}

function guardWindow() {
  const { z, y, frame, sill, out } = M.guard;
  const face = HALF - M.sides.wall;
  const [low, high] = y.map((value) => INNER_TOP + value);
  const mid = (z[0] + z[1]) / 2;
  return [
    slab(L.hole, [face - out / 2, face], [low, high], z),
    ...[z[0], mid, z[1]].map((at) => slab(L.white, [face - out, face], [low, high], [at - frame / 2, at + frame / 2])),
    slab(L.white, [face - out, face], [high, high + frame], [z[0] - frame / 2, z[1] + frame / 2]),
    slab(L.concrete, [face - sill, face], [low - frame, low], [z[0] - frame, z[1] + frame]),
  ];
}

function shutter() {
  const { box: [deep, tall], guide, skirt, column } = M.shutter;
  const door = M.walls.door;
  const top = M.bridge.low - tall;
  const z = M.shutter.z - deep / 2;
  return [
    box(L.soffit, [door + guide * 2, tall, deep], [0, top, z]),
    box(L.soffit, [door, skirt, guide], [0, top - skirt, z]),
    ...[-1, 1].map((side) => box(L.white, [guide, top, guide], [side * (door / 2 + guide / 2), 0, M.shutter.z])),
    ...[-1, 1].map((side) => box(L.concrete, [column, M.bridge.low, column], [side * (HALF - column / 2), 0, M.shutter.z])),
  ];
}

function sideFaces() {
  const { wall } = M.sides;
  const deep = Math.abs(M.inner.back);
  return [-1, 1].map((side) => box(L.brick, [wall, M.bridge.low - PLAZA_TOP, deep], [side * (HALF - wall / 2), PLAZA_TOP, -deep / 2]));
}

function slats() {
  const { every, deep, tall, from, to } = M.slats;
  const count = Math.floor((from - to) / every);
  return Array.from({ length: count }, (_, index) => box(L.soffit, [M.gap, tall, deep], [0, M.bridge.low - tall, from - every * (index + 0.5)]));
}

export function innerPieces() {
  return [...innerSteps(), ...innerTiles(), ...guardWindow(), ...shutter(), ...sideFaces(), ...slats()];
}
