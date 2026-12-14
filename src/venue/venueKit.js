import * as THREE from "three";
import { beam, box, metricGrid, piece, post } from "../city/landmarkParts.js";
import { FENCE, FENCE_LOOK, KIT } from "./venueKitConfig.js";
import { paintKey, wireKey } from "./venueMaterials.js";
import { metricPlane } from "./chainLink.js";
import { floodTowerPieces } from "./floodTower.js";
import { scoreboardPieces } from "./scoreboard.js";
import { longJump } from "./jumpPit.js";
import { cauldronPieces } from "./cauldron.js";

const SIDES = Object.freeze([-1, 1]);
const tube = (material, from, to, thick) => beam(material, from, to, [thick, thick]);

function frame(material, { width, height, depth, tube: thick }) {
  const half = width / 2;
  const net = (points, facing) => metricGrid("net", points, facing);
  return [
    ...SIDES.flatMap((side) => [
      box(material, [thick * 2, height, thick * 2], [side * half, 0, 0]),
      tube(material, [side * half, height, 0], [side * half, 0, -depth], thick),
      net([[[side * half, 0, -depth], [side * half, 0, 0]], [[side * half, 0, -depth], [side * half, height, 0]]], [side, 0, 0]),
    ]),
    box(material, [width + thick * 2, thick * 2, thick * 2], [0, height - thick * 2, 0]),
    box(material, [width, thick, thick], [0, 0, -depth]),
    net([[[-half, 0, -depth], [half, 0, -depth]], [[-half, height, 0], [half, height, 0]]], [0, 0.5, -1]),
  ];
}

function rugbyPosts() {
  const { gap, height, bar, tube: thick } = KIT.rugbyPosts;
  return [
    ...SIDES.map((side) => post("white", thick, height, [(side * gap) / 2, 0, 0], 10)),
    box("white", [gap, thick * 2, thick * 2], [0, bar, 0]),
  ];
}

function hurdle() {
  const { width, height, foot, footBack, tube: thick, board } = KIT.hurdle;
  return [
    ...SIDES.flatMap((side) => [box("steel", [thick * 2, thick * 2, foot], [(side * width) / 2, 0, foot / 2 - footBack]), box("steel", [thick * 2, height, thick * 2], [(side * width) / 2, 0, 0])]),
    ...Array.from({ length: KIT.hurdle.stripes }, (_, index) => {
      const share = width / KIT.hurdle.stripes;
      return box(index % 2 === 0 ? "white" : "hurdleBlack", [share, board[0], board[1]], [-width / 2 + share * (index + 0.5), height - board[0], 0]);
    }),
  ];
}

function shotCircle() {
  const { radius, rim, lift, board, inset, sides } = KIT.shotCircle;
  const flatDisc = (material, size, level) => piece(material, new THREE.CylinderGeometry(size, size, lift, sides).translate(0, level, 0));
  return [flatDisc("white", radius + rim, lift / 2), flatDisc("concrete", radius, lift / 2 + inset), box("white", board, [0, 0, radius + board[2] / 2])];
}

function highJump() {
  const { mat, standard, bar, gap, cover, seams, upright, crossbar } = KIT.highJump;
  const z = upright.standoff;
  const top = mat[1] + cover.thick;
  return [
    box("mat", mat, [0, 0, -mat[2] / 2]),
    box(paintKey(cover.color), [mat[0] + 2 * cover.overhang, cover.thick, mat[2] + 2 * cover.overhang], [0, mat[1], -mat[2] / 2]),
    ...Array.from({ length: seams.count }, (_, index) => box(paintKey(seams.color), [seams.width, seams.proud, mat[2]], [-mat[0] / 2 + (mat[0] * (index + 1)) / (seams.count + 1), top, -mat[2] / 2])),
    ...SIDES.flatMap((side) => [
      box("steel", [upright.size, standard, upright.size], [(side * gap) / 2, 0, z]),
      box("steel", upright.foot, [(side * gap) / 2, 0, z]),
      box("steel", upright.peg, [(side * (gap / 2 - upright.size)), bar - upright.peg[1], z]),
    ]),
    box("white", [gap - 2 * upright.size, crossbar, crossbar], [0, bar, z]),
  ];
}

function bars() {
  const { gap, heights, tube: thick, cap } = KIT.bars;
  const tallest = Math.max(...heights);
  return [
    ...Array.from({ length: heights.length + 1 }, (_, index) => post("steel", thick, tallest + cap, [(index - heights.length / 2) * gap, 0, 0], 10)),
    ...heights.map((height, index) => box("steel", [gap, thick, thick], [(index - (heights.length - 1) / 2) * gap, height, 0])),
  ];
}

function bench() {
  const { length, seat, depth, back, plank, legInset, backPlanks } = KIT.bench;
  return [
    box("wood", [length, plank, depth], [0, seat - plank, 0]),
    box("wood", [length, plank * backPlanks, plank], [0, back - plank * backPlanks, -depth / 2]),
    ...SIDES.flatMap((side) => [box("steel", [plank, seat - plank, depth], [side * (length / 2 - legInset), 0, 0]), box("steel", [plank, back, plank], [side * (length / 2 - legInset), 0, -depth / 2])]),
  ];
}

function cones(item) {
  const { radius, height, tip, sides } = KIT.cone;
  return Array.from({ length: item.count }, (_, index) => piece("cone", new THREE.CylinderGeometry(radius * tip, radius, height, sides).translate(index * item.gap, height / 2, 0)));
}

const flagpole = () => [post("white", KIT.flagpole.tube, KIT.flagpole.height, [0, 0, 0], KIT.flagpole.sides, KIT.flagpole.tube * KIT.flagpole.taper)];

function fenceLook(item) {
  if (!Object.hasOwn(FENCE_LOOK, item.color)) throw new Error(`圍網顏色 ${item.color.toString(16)} 沒有對應的外觀（FENCE_LOOK）`);
  return FENCE_LOOK[item.color];
}

function fence(item) {
  const look = fenceLook(item);
  const { rail, cloth, curbWidth } = FENCE_LOOK;
  const [length, base] = [item.length, look.curb];
  const posts = Math.max(2, Math.round(length / FENCE.postEvery) + 1);
  const xs = Array.from({ length: posts }, (_, index) => -length / 2 + (length * index) / (posts - 1));
  return [
    piece(wireKey(look.wire), metricPlane(length, item.height).translate(0, base + item.height / 2, 0)),
    ...(look.windscreen > 0 ? [box(paintKey(look.cloth), [length, look.windscreen, cloth], [0, base, cloth])] : []),
    ...(base > 0 ? [box("concrete", [length, base, curbWidth], [0, 0, 0])] : []),
    ...xs.map((x) => post("steel", FENCE.post, base + item.height, [x, 0, 0], 8)),
    ...[base + item.height - rail, base + rail].map((y) => box("steel", [length, rail, rail], [0, y, 0])),
  ];
}

function blocks() {
  const { rail, pedal, gap, pedalShift } = KIT.blocks;
  return [box("steel", rail, [0, 0, 0]), ...SIDES.map((side) => box("frameRed", pedal, [side * pedalShift, rail[1], (side * gap) / 2]))];
}

const MAKERS = Object.freeze({
  goal: () => frame("white", KIT.goal),
  smallGoal: () => frame("white", KIT.smallGoal),
  rugbyPosts,
  hurdle,
  shotCircle,
  longJump,
  highJump,
  bars,
  bench,
  cones,
  lightPole: floodTowerPieces,
  scoreboard: scoreboardPieces,
  flagpole,
  fence,
  blocks,
  cauldron: cauldronPieces,
});

export function kitPieces(item) {
  if (!Object.hasOwn(MAKERS, item.kind)) throw new Error(`場地器材裡沒有「${item.kind}」這一種`);
  return MAKERS[item.kind](item);
}
