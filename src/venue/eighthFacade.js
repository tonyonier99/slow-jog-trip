import * as THREE from "three";
import { box, grid, metricGrid, piece, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_FACADE as FACADE, EIGHTH_GALLERY as GALLERY } from "./eighthFacadeConfig.js";
import { faceOn, gapsOf, louverPieces, platePiece, slabFace } from "./laneHomes.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const { near, far } = FACADE;
const slope = (far[0] - near[0]) / (far[1] - near[1]);
const faceX = (z) => near[0] + slope * (z - near[1]);
const at = (z, inside = 0) => [faceX(z) + inside, z];
const wallOn = ([a, b], inside = 0) => faceOn(at(b, inside), at(a, inside));
const local = (z, [, b]) => (b - z) * Math.hypot(1, slope);
const holeIn = ([a, b], reach) => [local(b, reach), local(a, reach)];

function louverGroup(face, reach, { z, slats }, y) {
  const { deep, gap, rim } = FACADE.window;
  const [from, to] = holeIn(z, reach);
  const wide = (to - from) / slats.length;
  const lids = [face.lid(FACADE.tile, [from, to], y[0], [-deep, 0], 1), face.lid(FACADE.tile, [from, to], y[1], [-deep, 0], -1), face.cheek(FACADE.tile, from, y, [-deep, 0], 1), face.cheek(FACADE.tile, to, y, [-deep, 0], -1)];
  const leaves = slats.map((slat, index) => [slat, [from + index * wide + gap / 2, from + (index + 1) * wide - gap / 2]]);
  if (LOW) return leaves.map(([slat, hole]) => face.pane(slat, hole, y, 0.02));
  const frames = leaves.flatMap(([slat, [a, b]]) => [[a, a + rim], [b - rim, b]].map((edge) => face.pane(slat, edge, y, -deep / 3)));
  return [...lids, ...leaves.flatMap(([slat, hole]) => louverPieces(face, hole, y, { slat, t: -deep * 0.75 })), ...frames];
}

function wallWith(z, y, rows, groups, material = FACADE.tile) {
  const face = wallOn(z);
  const whole = [0, face.length];
  const holes = groups.map((group) => holeIn(group.z, z));
  if (LOW) return [face.pane(material, whole, y), ...rows.flatMap((row) => groups.flatMap((group) => louverGroup(face, z, group, row)))];
  const solid = gapsOf(y, rows).map((part) => face.pane(material, whole, part));
  const between = rows.flatMap((row) => gapsOf(whole, holes).map((part) => face.pane(material, part, row)));
  return [...solid, ...between, ...rows.flatMap((row) => groups.flatMap((group) => louverGroup(face, z, group, row)))];
}

function upperWalls() {
  const { upper, side, deck, corner, near: [, start] } = FACADE;
  const main = FACADE.groups.filter((group) => !group.side);
  const rest = FACADE.groups.filter((group) => group.side);
  const above = [side.z[0], side.z[1]];
  const cornerPart = [start, deck];
  return [
    ...wallWith(upper.z, upper.y, upper.rows, main), ...wallWith(above, [upper.y[0], upper.y[1]], side.rows, rest),
    ...wallWith(cornerPart, [corner, upper.y[0]], side.lower, rest.filter(({ z }) => z[1] < deck)), ...wallWith([deck, side.z[1]], [side.low, upper.y[0]], [], []),
  ];
}

function archLine() {
  const { z: [a, b], spring, crown, power, steps } = FACADE.arch;
  return Array.from({ length: steps + 1 }, (_, index) => {
    const turn = (Math.PI * index) / steps;
    const across = -Math.sign(Math.cos(turn)) * Math.abs(Math.cos(turn)) ** (2 / power);
    return [(a + b) / 2 + ((b - a) / 2) * across, spring + (crown - spring) * Math.sin(turn) ** (2 / power)];
  });
}

function archPieces() {
  const { deep } = FACADE.arch;
  const line = archLine();
  const top = FACADE.band.y[0];
  const flat = (z, y) => [y, -z];
  const front = grid(FACADE.tile, [line.map(([z, y]) => [faceX(z), y, z]), line.map(([z]) => [faceX(z), top, z])], [line.map(([z, y]) => flat(z, y)), line.map(([z]) => flat(z, top))], [-1, 0, 0]);
  const under = metricGrid("lanePale", [line.map(([z, y]) => [faceX(z), y, z]), line.map(([z, y]) => [faceX(z) + deep, y, z])], [0, -1, 0]);
  const heads = FACADE.heads.flatMap(({ z, y }) => { const face = wallOn(z); return [face.pane(FACADE.tile, [0, face.length], [y, top]), face.lid("lanePale", [0, face.length], y, [-deep, 0], -1)]; });
  return [front, under, ...heads];
}

function bandPieces() {
  const { z, y, out, rib, line, cap } = FACADE.band;
  const face = wallOn(z);
  const whole = [0, face.length];
  const skin = [face.pane("lanePale", whole, y, out, true), face.lid("lanePale", whole, y[0], [0, out], -1), face.lid("lanePale", whole, y[1], [0, out], 1), face.cheek("lanePale", face.length, y, [0, out], 1)];
  if (LOW) return skin;
  const count = Math.floor(face.length / rib);
  const seams = Array.from({ length: count }, (_, index) => rib * (index + 0.5)).map((s) => face.pane("laneSeam", [s - line / 2, s + line / 2], y, out + 0.006));
  const lid = [y[1], y[1] + cap.high];
  return [...skin, ...seams, face.pane("laneCope", whole, lid, cap.out), face.lid("laneCope", whole, lid[1], [0, cap.out], 1), face.lid("laneCope", whole, lid[0], [out, cap.out], -1)];
}

function graniteBox(x, z, y, seed) {
  const corners = [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]];
  return corners.map((from, index) => slabFace(faceOn(from, corners[(index + 1) % 4]), y, seed + index));
}

function pierPieces({ z, top }, index) {
  const { deep, foot, proud, notch, seam, joint, lamp, tap } = FACADE.pier;
  const front = faceX(z[0]) - 0.04;
  const x = [front, front + deep];
  const base = block("lowStone", [x[0] - proud, x[1] + proud], [0, foot], [z[0] - proud, z[1] + proud]);
  if (LOW) return [base, ...graniteBox(x, z, [foot, top], index * 9)];
  const split = z[1] - size(z) * 0.36;
  const shafts = [[x, [z[0], split]], [[x[0] + notch, x[1]], [split, z[1]]]].flatMap(([reach, part], turn) => [[foot, seam], [seam, top]].flatMap((y, row) => graniteBox(reach, part, y, index * 17 + turn * 8 + row * 4)));
  const cut = block("laneDark", [x[0] - 0.005, x[1]], [seam, seam + joint], [z[0] - 0.005, split + 0.005]);
  const lamps = lamp.ys.map((y) => box("laneBox", lamp.size, [x[0] - lamp.size[0] / 2, y, z[0] + 0.35]));
  const faucet = box("laneOrange", tap.size, [x[0] - proud - tap.size[0] / 2, tap.y, z[1] - 0.5]);
  return [base, ...shafts, cut, ...lamps, faucet];
}

function gatePieces(face, reach) {
  const { z, high, deep, bar, every, bars, sill } = FACADE.gate;
  const hole = [reach[1] - z[1], reach[1] - z[0]];
  const y = [0, high];
  const frame = [face.lid("laneFrame", hole, high, [-deep, 0], -1), face.cheek("laneFrame", hole[0], y, [-deep, 0], 1), face.cheek("laneFrame", hole[1], y, [-deep, 0], -1)];
  const panels = [face.pane("laneDark", hole, y, -deep), face.pane("laneFrame", hole, [0.1, sill], -deep + 0.04)];
  if (LOW) return panels;
  const count = Math.floor(size(hole) / every);
  const posts = Array.from({ length: count }, (_, index) => hole[0] + every * (index + 0.5)).map((s) => face.pane("laneCope", [s - bar / 2, s + bar / 2], bars, -deep + 0.06));
  const middle = mid(hole);
  return [...panels, ...frame, ...posts, face.pane("laneDark", [middle - 0.02, middle + 0.02], [0.1, high], -deep + 0.07)];
}

function hallPieces() {
  const { hall, shop, lamp, floor, deck, corner, near: [, start] } = FACADE;
  const reach = hall.z;
  const back = faceOn([hall.back, reach[1]], [hall.back, reach[0]]);
  const holes = [[reach[1] - FACADE.gate.z[1], reach[1] - FACADE.gate.z[0]]];
  const walls = [back.pane("laneBrick", [0, back.length], [FACADE.gate.high, hall.ceiling]), ...gapsOf([0, back.length], holes).map((part) => back.pane("laneBrick", part, [0, FACADE.gate.high]))];
  const ends = [faceOn([hall.back, reach[0]], at(reach[0])), faceOn(at(reach[1]), [hall.back, reach[1]])].map((face) => face.pane("laneBrick", [0, face.length], [0, hall.ceiling]));
  const plan = [at(reach[0]), at(reach[1]), [hall.back, reach[1]], [hall.back, reach[0]]];
  const window = back.pane("glassHotelDark", [reach[1] - shop.z[1], reach[1] - shop.z[0]], shop.y, 0.03);
  const ground = wallOn([start + 3.7, deck]).pane("laneBrick", [0, deck - start - 3.7], [0, corner]);
  const light = LOW ? [] : [post("laneTube", lamp.radius, lamp.high, [lamp.x, hall.ceiling - lamp.high, lamp.z], 14)];
  return [...walls, ...ends, platePiece("laneSoffit", plan, hall.ceiling, -1), platePiece("laneFloor", plan, floor, 1), window, ground, ...gatePieces(back, reach), ...light];
}

function galleryWindow(face, hole, y) {
  const { blind } = GALLERY;
  const { deep, rim } = FACADE.window;
  const glass = face.pane("glassHotelDark", hole, y, LOW ? 0.02 : -deep);
  if (LOW) return [glass];
  const drop = y[1] - size(y) * blind;
  const edges = [[hole, [y[0], y[0] + rim]], [hole, [y[1] - rim, y[1]]], [[hole[0], hole[0] + rim], y], [[hole[1] - rim, hole[1]], y]].map(([s, level]) => face.pane("laneFrame", s, level, -deep + 0.03));
  const sides = [face.lid("laneTile", hole, y[0], [-deep, 0], 1), face.lid("laneTile", hole, y[1], [-deep, 0], -1), face.cheek("laneTile", hole[0], y, [-deep, 0], 1), face.cheek("laneTile", hole[1], y, [-deep, 0], -1)];
  return [glass, face.pane("houseLouver", hole, [drop, y[1]], -deep + 0.012), ...edges, ...sides];
}

function awningPieces({ z, y, out, inset }, wall) {
  const top = [z[0] + inset, z[1] - inset];
  const front = metricGrid("laneDark", [[[wall - out, y[0], z[0]], [wall - out, y[0], z[1]]], [[wall, y[1], top[0]], [wall, y[1], top[1]]]], [-1, 0.6, 0]);
  const cheeks = [[z[0], top[0], -1], [z[1], top[1], 1]].map(([low, high, turn]) => metricGrid("laneDark", [[[wall - out, y[0], low], [wall, y[0], low]], [[wall, y[1], high], [wall, y[1], high]]], [0, 0.3, turn]));
  return [front, ...cheeks];
}

function doorPieces(face, reach) {
  const { z, high, rim } = GALLERY.door;
  const hole = [reach[1] - z[1], reach[1] - z[0]];
  const pane = face.pane("glassHotelDark", hole, [0.05, high], 0.02);
  if (LOW) return [pane];
  const posts = [hole[0], mid(hole) - rim / 2, hole[1] - rim].map((s) => face.pane("steel", [s, s + rim], [0.05, high], 0.05));
  return [pane, ...posts, face.pane("steel", hole, [high - rim, high], 0.05), ...awningPieces(GALLERY.awning, GALLERY.wall)];
}

export function galleryPieces() {
  const { wall, soffit, z, windows, y, lights, cap } = GALLERY;
  const face = faceOn([wall, z[1]], [wall, z[0]]);
  const holes = windows.map(([a, b, low = y[0]]) => ({ s: [z[1] - b, z[1] - a], y: [low, y[1]] }));
  const plain = [face.pane("laneTile", [0, face.length], [0, y[0]]), face.pane("laneTile", [0, face.length], [y[1], soffit]), ...gapsOf([0, face.length], holes.map(({ s }) => s)).map((part) => face.pane("laneTile", part, y))];
  const sills = holes.filter((hole) => hole.y[0] > y[0]).map((hole) => face.pane("laneTile", hole.s, [y[0], hole.y[0]]));
  const lid = platePiece("laneSoffit", [[1.2, z[0]], [1.2, z[1]], [wall, z[1]], [wall, z[0]]], soffit - 0.02, -1);
  const base = [...plain, ...sills, lid, ...holes.flatMap((hole) => galleryWindow(face, hole.s, hole.y)), ...doorPieces(face, z), block("laneCope", cap.x, cap.y, z)];
  if (LOW) return base;
  const count = Math.floor((z[1] - lights.from) / lights.every);
  return [...base, ...Array.from({ length: count }, (_, index) => lights.from + index * lights.every).map((from) => block("laneTube", [lights.x - lights.wide / 2, lights.x + lights.wide / 2], [soffit - 0.05, soffit - 0.03], [from, from + lights.long]))];
}

export const facadePieces = () => [...upperWalls(), ...archPieces(), ...bandPieces(), ...FACADE.piers.flatMap(pierPieces), ...hallPieces()];
