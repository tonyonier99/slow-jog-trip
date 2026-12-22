import * as THREE from "three";
import { box, piece } from "../city/landmarkParts.js";
import { R, SKIN, bars, faceBox, rows, steps } from "./recHallKit.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（北面：架空騎樓、鋸齒邊的梯間牆、上半牆）。
const N = R.north;
const n = (look, x, y, t) => faceBox("north", look, x, y, [t[0] - N.back, t[1] - N.back]);
const FRONT = [SKIN, SKIN + 0.05];
const atWall = (t) => t.map((value) => value - N.back);

export const indexed = (geometry) => geometry.setIndex([...Array(geometry.getAttribute("position").count).keys()]);

export function extruded(look, points, [z0, z1]) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return piece(look, indexed(new THREE.ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0)));
}

function stairBlock({ from, foot, far, z }) {
  const { steps: count, top, head } = N.block;
  const [run, rise] = [(far - foot) / count, top / count];
  const teeth = Array.from({ length: count }, (_, index) => [[foot + run * index, rise * (index + 1)], [foot + run * (index + 1), rise * (index + 1)]]).flat();
  const nook = n("recNook", [Math.min(foot, far), Math.max(foot, far)], [0, head], [0, SKIN / 2]);
  return [nook, extruded("recBlock", [[from, 0], [foot, 0], ...teeth, [far, head], [from, head]], z)];
}

function shop({ x }) {
  const { glass, sign, out, mullion, bar, ledge } = N.shop;
  return [
    n("recGlass", x, glass, [0, SKIN]),
    ...bars("north", "recWood", x, glass, atWall(FRONT), mullion, bar),
    ...rows("north", "recWood", x, [glass[0], glass[1]], atWall(FRONT), bar),
    n("recRed", x, sign, [0, out]),
    n("recOrange", [x[1] - ledge * 1.4, x[1] - bar], [glass[0], ledge], [SKIN, 0.2]),
  ];
}

function gridWindow({ x: [x0, x1], door }) {
  const { apron, y, cols, head, bar } = N.grid;
  return [
    n("recGlass", [x0, x1 + door], y, [0, SKIN]),
    ...bars("north", "recFrame", [x0, x1], y, atWall(FRONT), (x1 - x0) / cols, bar),
    ...rows("north", "recFrame", [x0, x1 + door], [y[0], head, y[1]], atWall(FRONT), bar),
    n("recOrange", [x0, x1], apron, [0, 0.1]),
    ...rows("north", "recSoffit", [x0, x1], steps(apron, 0.16), atWall([0.1, 0.11]), 0.02),
    n("recFrame", [x1 + bar, x1 + door], [0.05, y[0]], [0, 0.05]),
  ];
}

function vent({ x }) {
  const { y, size } = N.vent;
  return [n("recDark", [x - size / 2, x + size / 2], y, [0, 0.04]), ...rows("north", "recSteel", [x - size / 2, x + size / 2], steps(y, 0.1), atWall([0.04, 0.05]), 0.02)];
}

function pipe({ x }) {
  const { gap, thick } = N.pipe;
  return [-1, 1].map((side) => n("recSoffit", [x + (side * gap) / 2 - thick / 2, x + (side * gap) / 2 + thick / 2], [0, N.block.head], [0, thick]));
}

const GROUND_KINDS = Object.freeze({ shop, grid: gridWindow, vent, pipe });

function sideDoor() {
  const { x, z: [z0, z1], top } = N.sideDoor;
  return box("recDoor", [0.06, top, z1 - z0], [x, 0, (z0 + z1) / 2]);
}

function columns() {
  const { x, z, size } = N.columns;
  return [...x.map((at) => box("recWhite", [size, N.block.head, size], [at, 0, z])), box("recWhite", [N.post.size, N.block.head, N.post.size], [N.post.x, 0, N.post.z])];
}

function hallWall() {
  const { seams, wide, line, window: { x, y, every, bar, louvre }, pipes, pipe: thick } = N.upper;
  const wall = -R.hallRoof.z[0];
  const top = R.hallRoof.eave;
  const low = R.galleries[0].y[1];
  const front = [wall + SKIN, wall + SKIN + bar];
  return [
    ...seams.flatMap((at) => [faceBox("north", "recSeam", [at - wide / 2, at + wide / 2], [low, top + R.hallRoof.rise / 2], [wall, wall + 0.08]), faceBox("north", "recSteel", [at - wide / 2 - line, at - wide / 2], [low, top + R.hallRoof.rise / 2], [wall, wall + 0.05])]),
    faceBox("north", "recGlass", x, y, [wall, wall + SKIN]),
    ...bars("north", "recFin", x, y, front, every, bar),
    ...rows("north", "recFin", x, steps(y, louvre), front, bar / 2),
    ...pipes.map((at) => faceBox("north", "recFin", [at - thick / 2, at + thick / 2], [low, top], [wall, wall + thick])),
  ];
}

export function northPieces() {
  return [...N.blocks.flatMap(stairBlock), ...N.ground.flatMap((item) => GROUND_KINDS[item.kind](item)), n("recDark", [0, R.size[0]], [0, N.skirting], [0, 0.02]), sideDoor(), ...columns(), ...hallWall()];
}
