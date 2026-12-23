import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { beam, box, disc, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { GATE_BOLLARDS, GATE_CROSSING_REPLACES, GATE_SIDE, GATE_SIGNALS, GATE_WIRES, LAMP_FEET, NOSE_KERBS, ROAD_YAW, SIGNAL_LIT, SIGNAL_POLE } from "./gateCrossingConfig.js";
import { keepRightDisc, plain, reflectorPlate, signalHead, stripedSleeve, tube, walkerHead } from "./gateCrossingShapes.js";
import { hiddenBeyond } from "./schoolFine.js";
import { streetExtras } from "./schoolStreetExtras.js";

const LOW = QUALITY.id === "low";
const group = (solid, glow = []) => ({ solid, glow });
const join = (parts) => group(parts.flatMap(({ solid }) => solid), parts.flatMap(({ glow }) => glow));
const moved = ({ solid, glow }, pose) => group(solid.map((item) => posed(item, pose)), glow.map((item) => posed(item, pose)));
const turned = (face) => (face > 0 ? 0 : Math.PI);

function mastPieces(sleeve) {
  const { mast, flange, bands, band } = SIGNAL_POLE;
  const [plate, hub] = [flange.plate, flange.hub];
  const fins = Array.from({ length: flange.fins }, (_, index) => posed(box("galvaDark", flange.fin, [hub[0], plate[1], 0]), { yaw: (index * Math.PI) / 2 + Math.PI / 4 }));
  return [
    post("galva", mast.radius[0], mast.height, [0, 0, 0], mast.sides, mast.radius[1]),
    disc("galvaDark", mast.radius[1] + 0.01, 0.03, [0, 0, 0], mast.sides),
    box("galvaDark", [plate[0], plate[1], plate[0]], [0, 0, 0]),
    ...(LOW ? [] : fins),
    ...(LOW ? [] : bands).map((y) => post("galvaDark", mast.radius[0] + band[0], band[1], [0, y, 0], mast.sides)),
    ...(sleeve ? stripedSleeve(mast.radius[0]) : []),
  ];
}

function noTurnSign(x, y) {
  const slash = posed(box("noTurnRed", [0.06, 0.72, 0.006], [0, -0.36, 0]), { tilt: Math.PI / 4, at: [0, 0, 0.03] });
  const legs = [-1, 1].map((side) => box("signInk", [0.055, side > 0 ? 0.24 : 0.3, 0.006], [side * 0.085, side > 0 ? -0.1 : -0.17, 0.022]));
  const local = [disc("noTurnRed", 0.42, 0.03, [0, 0, 0], 28), disc("signWhite", 0.34, 0.034, [0, 0, 0.002], 28), box("signInk", [0.225, 0.055, 0.006], [0, 0.13, 0.022]), ...legs, slash];
  return local.map((item) => posed(item, { at: [x, y, 0.1] }));
}

function armParts({ reach, face, lit, noTurn = null }) {
  const { arm, mast } = SIGNAL_POLE;
  const side = Math.sign(reach);
  const { brace } = arm;
  const level = (x) => arm.height + (arm.rise * Math.abs(x)) / 6;
  const curve = [[side * mast.radius[1], arm.height - brace.drop, 0], [side * brace.reach * 0.3, arm.height - brace.drop * 0.42, 0], [side * brace.reach, level(brace.reach) - 0.06, 0]];
  const beamPiece = tube("galva", [[0, arm.height, 0], [reach / 2, level(reach / 2), 0], [reach, level(reach), 0]], arm.radius, { steps: 4, sides: arm.sides });
  const head = moved(signalHead({ lit }), { yaw: turned(face), at: [reach - side * 0.5, level(reach) - 0.32, 0] });
  const hangers = [-0.25, 0.25].map((shift) => box("galvaDark", [0.05, 0.3, 0.05], [reach - side * 0.5 + shift, level(reach) - 0.28, 0]));
  const sign = noTurn ? noTurnSign(noTurn, level(noTurn) + 0.42) : [];
  return join([group([beamPiece, ...(LOW ? [] : [tube("galva", curve, brace.radius, { steps: brace.steps, sides: 7 })]), ...hangers, ...sign]), head]);
}

function sideHead({ side, lit, height, close = false, turn = 0 }) {
  const { gooseneck, head } = SIGNAL_POLE;
  const y = height ?? gooseneck.height;
  const reach = close ? 0.42 : gooseneck.reach;
  const hang = moved(signalHead({ upright: true, lit }), { yaw: Math.PI / 2 + turn, at: [reach, y - gooseneck.drop - head.box[0] / 2, 0] });
  const pipe = [[0, y - 0.12, 0], [reach * 0.45, y + gooseneck.rise * 0.6, 0], [reach * 0.9, y + gooseneck.rise * 0.5, 0], [reach, y - gooseneck.drop, 0]];
  const strut = close ? [box("galvaDark", [reach, 0.05, 0.05], [reach / 2, y - 0.75, 0])] : [];
  return moved(join([group([...(LOW ? [] : [tube("galva", pipe, gooseneck.radius, { steps: gooseneck.steps, sides: 7 })]), ...strut]), hang]), { yaw: (-side * Math.PI) / 2 });
}

function walkerParts(yaws) {
  const { walker, control } = SIGNAL_POLE;
  const heads = yaws.map((yaw, index) => moved(moved(walkerHead(), { at: [0, walker.height - index * 0.1, walker.out] }), { yaw }));
  const boxes = [box("galva", control.box, [-control.out, control.height, 0]), box("galvaDark", [0.12, 0.05, 0.3], [0, walker.height + 0.1, walker.out / 2])];
  return join([group(boxes), ...heads]);
}

function signalPole({ at, arms, heads, signs, sleeve = false, walkers = SIGNAL_POLE.walkers }) {
  const { disc: board, plate } = SIGNAL_POLE;
  const faces = [...keepRightDisc().map((item) => posed(item, { at: [0, board.height, 0] })), ...(LOW ? [] : reflectorPlate()).map((item) => posed(item, { at: [0, plate.height, 0] }))];
  const all = join([group([...mastPieces(sleeve), ...faces.map((item) => posed(item, { yaw: signs }))]), ...arms.map(armParts), ...heads.map(sideHead), walkerParts(walkers)]);
  return moved(group(all.solid.map(plain), all.glow), { yaw: ROAD_YAW, at: [at[0], 0, at[1]] });
}

function wirePiece({ from, to, sag }) {
  const { radius, sides, steps } = GATE_WIRES;
  const points = Array.from({ length: 7 }, (_, index) => index / 6).map((share) => from.map((value, axis) => value + (to[axis] - value) * share - (axis === 1 ? sag * 4 * share * (1 - share) : 0)));
  return tube("wireBlack", points, radius, { steps, sides });
}

const lampFoot = ([x, z]) => [post("poleSun", LAMP_FEET.radius, LAMP_FEET.height, [x, 0, z], LAMP_FEET.sides), box("gateWall", LAMP_FEET.pad, [x, 0, z])];

function hutPieces() {
  const { at, size, roof, shutter, door } = GATE_SIDE.hut;
  const [wide, tall, deep] = size;
  const front = -deep / 2;
  const slats = Array.from({ length: LOW ? 0 : shutter.slats }, (_, index) => box("shutterSlat", [shutter.width, 0.03, 0.02], [shutter.at, 0.1 + (shutter.height * index) / shutter.slats, front - 0.06]));
  const local = [
    box("hutBrown", size, [0, 0, 0]),
    box("gateWall", [wide + 0.1, 0.35, deep + 0.1], [0, 0, 0]),
    box("gateWallCap", [wide + roof[0], roof[1], deep + roof[2]], [0, tall, -0.2]),
    box("shutterGrey", [shutter.width, shutter.height, 0.05], [shutter.at, 0.05, front - 0.03]),
    box("galvaDark", [shutter.width + 0.2, 0.25, 0.16], [shutter.at, shutter.height + 0.05, front - 0.08]),
    ...slats,
    box("plateBlack", [door.width, door.height, 0.04], [door.at, 0, front - 0.02]),
  ];
  return local.map((item) => posed(item, { yaw: ROAD_YAW + Math.PI / 2, at: [at[0], 0, at[1]] }));
}

function sidePieces() {
  const { walls, cap, posts, canopy } = GATE_SIDE;
  const wall = ({ from, to, size }) => [beam("gateWall", [from[0], size[1] / 2, from[1]], [to[0], size[1] / 2, to[1]], size), beam("gateWallCap", [from[0], size[1], from[1]], [to[0], size[1], to[1]], cap)];
  const pillar = ({ at, size }) => posed(box("gateWhite", size, [0, 0, 0]), { yaw: ROAD_YAW, at: [at[0], 0, at[1]] });
  return [...walls.flatMap(wall), ...posts.map(pillar), posed(box("gateWallCap", canopy.size, [0, canopy.height, 0]), { yaw: ROAD_YAW, at: [canopy.at[0], 0, canopy.at[1]] }), ...hutPieces()];
}

function noseKerbs() {
  const { size, lines } = NOSE_KERBS;
  return lines.flatMap((line) => line.slice(1).map((to, index) => beam("kerbGrey", [line[index][0], size[1] / 2, line[index][1]], [to[0], size[1] / 2, to[1]], size)));
}

const poles = () => join(GATE_SIGNALS.map(signalPole));

export const gateCrossingPieces = () => [...poles().solid, ...GATE_WIRES.runs.map(wirePiece).map(plain), ...LAMP_FEET.spots.flatMap(lampFoot), ...sidePieces(), ...noseKerbs(), ...streetExtras({ bollards: GATE_BOLLARDS })];

export function gateCrossingLights() {
  const tinted = poles().glow.map(({ material, geometry }) => {
    const copy = geometry.clone();
    const color = new THREE.Color(SIGNAL_LIT[material]);
    copy.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: copy.getAttribute("position").count }, () => color.toArray()).flat(), 3));
    return copy;
  });
  return hiddenBeyond(new THREE.Mesh(mergeGeometries(tinted), new THREE.MeshBasicMaterial({ vertexColors: true })), SIGNAL_LIT.view);
}

export function keptStreetPiece({ geometry }) {
  geometry.computeBoundingSphere();
  const { x, z } = geometry.boundingSphere.center;
  return !GATE_CROSSING_REPLACES.some(([cx, cz, radius]) => Math.hypot(x - cx, z - cz) < radius);
}
