import * as THREE from "three";
import { beam, box, disc, metricGrid, piece, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { JUNCTION } from "./fifthJunctionConfig.js";

const LOW = QUALITY.id === "low";
const placed = (pieces, [x, z], yaw = 0) => pieces.map((item) => posed(item, { yaw, at: [x, 0, z] }));

const DIGITS = [[-0.5, 0.42, 0.1, 0.58], [-0.5, 0.36, 0.42, 0.1], [-0.2, 0, 0.1, 0.8], [0.08, 0, 0.1, 1], [0.38, 0, 0.1, 1], [0.08, 0, 0.4, 0.1], [0.08, 0.9, 0.4, 0.1]];
function speedDisc({ high, radius, ring, pole }) {
  const size = radius * 0.86;
  const ink = LOW ? [] : DIGITS.map(([left, low, wide, tall]) => box("jxInk", [wide * size, tall * size, 0.01], [-(left + wide / 2) * size, high + (low - 0.5) * size, -0.075]));
  return [post("jxPole", pole, high + radius, [0, 0, 0], 8), disc("jxRed", radius, 0.03, [0, high, -0.05], 24), disc("jxWhite", radius - ring, 0.02, [0, high, -0.06], 24), ...ink];
}

function speedPieces() {
  const { high, radius, plate } = JUNCTION.speed;
  return [...speedDisc(JUNCTION.speed), box("jxPale", [plate[0], plate[1], 0.02], [0, high - radius - plate[1] - 0.06, -0.05])];
}

function warnedPieces() {
  const { high, pole, diamond: { half, y, rim } } = JUNCTION.warned;
  const board = (material, reach, z) => posed(box(material, [reach * Math.SQRT2, reach * Math.SQRT2, 0.02], [0, -reach / Math.SQRT2, 0]), { tilt: Math.PI / 4, at: [0, y, z] });
  const arrow = [box("jxInk", [0.07, 0.34, 0.01], [0, y - 0.2, -0.085]), box("jxInk", [0.2, 0.07, 0.01], [0.06, y + 0.08, -0.085])];
  return [...speedDisc(JUNCTION.warned), post("jxPole", pole, y - high, [0, high, 0], 8), board("jxWhite", half, -0.05), board("jxOrange", half - rim, -0.065), ...(LOW ? [] : arrow)];
}

function chevronPieces() {
  const { size: [wide, tall, deep], stripes } = JUNCTION.chevron;
  const step = tall / stripes;
  const bands = Array.from({ length: stripes }, (_, index) => index * step).map((low) => metricGrid("jxYellow", [[[-wide / 2, low, -deep / 2 - 0.01], [wide / 2, Math.max(0, low - step * 0.6), -deep / 2 - 0.01]], [[-wide / 2, low + step * 0.55, -deep / 2 - 0.01], [wide / 2, Math.max(0, low - step * 0.05), -deep / 2 - 0.01]]], [0, 0, -1]));
  return [box("jxBox", [wide, tall, deep], [0, 0, 0]), ...bands];
}

function cabinetPieces() {
  const { size: [wide, tall, deep] } = JUNCTION.cabinet;
  return [box("jxPale", [wide, tall, deep], [0, 0, 0]), ...[0.2, 0.62].map((share) => box("jxRed", [wide * 0.5, tall * 0.24, 0.02], [0, tall * share, -deep / 2 - 0.01]))];
}

function namePieces() {
  const { high, yellow, radius, plates } = JUNCTION.names;
  return [post("jxPole", radius, high, [0, 0, 0], 10, radius * 0.7), post("jxYellow", radius + 0.012, yellow, [0, 0, 0], 10), ...plates.flatMap(([wide, tall, low]) => [box("jxGreen", [wide, tall, 0.04], [0, low, -0.1]), box("jxWhite", [wide - 0.14, 0.03, 0.05], [0, low + tall * 0.24, -0.1])])];
}

function canPieces() {
  const { s, t, high, every } = JUNCTION.can;
  const [wide, deep] = [s[1] - s[0], t[1] - t[0]];
  const ribs = LOW ? [] : Array.from({ length: Math.round(wide / every) }, (_, index) => box("jxCanDark", [every * 0.4, high - 0.3, 0.05], [-wide / 2 + (index + 0.5) * every, 0.15, -deep / 2 - 0.01]));
  return [box("jxCan", [wide, high, deep], [0, 0, 0]), ...ribs, box("jxWhite", [1.3, 0.6, 0.06], [-wide * 0.3, high * 0.62, -deep / 2 - 0.03])];
}

const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function pavilionRoof() {
  const { roof, ridge, finial } = JUNCTION.pavilion;
  const at = ([half, y], [sx, sz]) => [half * sx, y, half * sz];
  const sides = CORNERS.map((from, index) => [from, CORNERS[(index + 1) % 4]]);
  const slopes = sides.map(([from, to]) => metricGrid("jxRoof", roof.map((ring) => [at(ring, from), at(ring, to)]), [from[0] + to[0], 1, from[1] + to[1]]));
  const hips = CORNERS.flatMap((corner) => roof.slice(2).map((ring, index) => beam("jxRidge", at(roof[index + 1], corner), at(ring, corner), [ridge, ridge])));
  const top = roof.at(-1)[1];
  const [half, y] = roof[0];
  return [...slopes, ...hips, box("jxRidge", [finial[0], finial[1], finial[0]], [0, top - 0.05, 0]), box("jxPale", [half * 2 - 0.2, 0.12, half * 2 - 0.2], [0, y - 0.1, 0])];
}

function pavilionPieces() {
  const { base, step, post: [wide, tall], inset } = JUNCTION.pavilion;
  const posts = CORNERS.flatMap(([sx, sz]) => [[sx, sz], [sx, sz * 0.33]]).map(([sx, sz]) => box("jxRoof", [wide, tall, wide], [sx * inset, base[1], sz * inset]));
  const rails = [-1, 1].map((side) => box("jxRoof", [0.18, 0.75, inset * 2], [side * inset, base[1], 0]));
  return [box("jxPale", [base[0], base[1], base[0]], [0, 0, 0]), ...[-1, 1].map((side) => box("jxPale", [step[0], step[1], step[2]], [0, 0, side * (base[0] + step[2]) / 2])), ...posts, ...rails, ...pavilionRoof()];
}

function tabletPieces() {
  const { base, slab: [wide, tall, deep] } = JUNCTION.tablet;
  const top = piece("jxStone", new THREE.CylinderGeometry(wide / 2, wide / 2, deep, 16).rotateZ(Math.PI / 2).translate(0, base[1] + tall - wide / 2, 0));
  return [box("jxPale", [base[2], base[1], base[0]], [0, 0, 0]), box("jxStone", [deep, tall - wide / 2, wide], [0, base[1], 0]), top];
}

function boardPieces() {
  const { size: [wide, tall, thick], low } = JUNCTION.board;
  return [box("jxWhite", [thick, tall, wide], [0, low, 0]), ...[-1, 1].map((side) => box("jxPole", [0.06, low + tall, 0.06], [-0.05, 0, side * wide * 0.4]))];
}

function kioskPieces() {
  const { size: [wide, tall, deep], cap, panel } = JUNCTION.kiosk;
  const faces = [[0, -deep / 2 - 0.01, panel[0], 0.02], [-wide / 2 - 0.01, 0, 0.02, panel[0]], [wide / 2 + 0.01, 0, 0.02, panel[0]]];
  return [box("jxBlue", [wide, tall, deep], [0, 0, 0]), box("jxWhite", [wide + 0.2, cap, deep + 0.2], [0, tall, 0]), ...faces.flatMap(([x, z, w, d]) => [box("jxWhite", [w, panel[1], d], [x, 1.1, z]), box("jxWhite", [w, 0.45, d], [x, 0.3, z])])];
}

function curvePieces() {
  const { rings, sides } = JUNCTION.curve;
  return rings.map(([radius, high]) => piece("jxRoof", new THREE.CylinderGeometry(radius, radius, high, sides, 1).translate(0, high / 2, 0)));
}

export function junctionPieces(at) {
  const { speed, warned, chevron, cabinet, pole, bollards, names, disc: back, can, pavilion, tablet, board, kiosk, curve } = JUNCTION;
  const { wall } = curve;
  const centre = ([a, b]) => (a + b) / 2;
  return [
    ...placed(speedPieces(), at(speed.at)), ...placed(warnedPieces(), at(warned.at), warned.yaw), ...placed(chevronPieces(), at(chevron.at)), ...placed(cabinetPieces(), at(cabinet.at)),
    ...placed([post("jxPale", pole.radius, pole.high, [0, 0, 0], 10, pole.radius * 0.65)], at(pole.at)),
    ...bollards.flatMap((spot) => placed([post("jxYellow", 0.045, 0.8, [0, 0, 0], 8)], at(spot))),
    ...placed(namePieces(), at(names.at)), ...placed([post("jxPole", 0.035, back.high, [0, 0, 0], 8), disc("jxStone", back.radius, 0.03, [0, back.high, 0.05], 8)], at(back.at)),
    ...placed(canPieces(), at([centre(can.s), centre(can.t)])), ...placed(pavilionPieces(), at(pavilion.at)), ...placed(tabletPieces(), at(tablet.at)), ...placed(boardPieces(), at(board.at)),
    ...placed(kioskPieces(), at(kiosk.at)), ...placed(curvePieces(), at(curve.centre)), ...placed([box("jxRoof", [wall.s[1] - wall.s[0], wall.high, wall.thick], [0, 0, 0])], at([centre(wall.s), wall.t])),
  ];
}
