import * as THREE from "three";
import { beam, box, frustum, lathe, metricGrid, piece, post } from "../city/landmarkParts.js";
import { FENCE, FENCE_LOOK, KIT } from "./venueKitConfig.js";
import { paintKey, wireKey } from "./venueMaterials.js";
import { metricPlane } from "./chainLink.js";
import { floodTowerPieces } from "./floodTower.js";
import { scoreboardPieces } from "./scoreboard.js";
import { longJump } from "./jumpPit.js";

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
  const { width, height, foot, tube: thick, board } = KIT.hurdle;
  return [
    ...SIDES.flatMap((side) => [box("steel", [thick * 2, thick * 2, foot], [(side * width) / 2, 0, foot / 2 - 0.1]), box("steel", [thick * 2, height, thick * 2], [(side * width) / 2, 0, 0])]),
    ...Array.from({ length: KIT.hurdle.stripes }, (_, index) => {
      const share = width / KIT.hurdle.stripes;
      return box(index % 2 === 0 ? "white" : "hurdleBlack", [share, board[0], board[1]], [-width / 2 + share * (index + 0.5), height - board[0], 0]);
    }),
  ];
}

function shotCircle() {
  const { radius, rim, lift, board } = KIT.shotCircle;
  const flatDisc = (material, size, level) => piece(material, new THREE.CylinderGeometry(size, size, lift, 28).translate(0, level, 0));
  return [flatDisc("white", radius + rim, lift / 2), flatDisc("concrete", radius, lift / 2 + 0.004), box("white", board, [0, 0, radius + board[2] / 2])];
}

function highJump() {
  const { mat, standard, bar, gap } = KIT.highJump;
  return [
    box("mat", mat, [0, 0, -mat[2] / 2]),
    ...SIDES.map((side) => box("steel", [0.06, standard, 0.06], [(side * gap) / 2, 0, 0.3])),
    box("white", [gap, 0.03, 0.03], [0, bar, 0.3]),
  ];
}

function bars() {
  const { gap, heights, tube: thick } = KIT.bars;
  const tallest = Math.max(...heights);
  return [
    ...Array.from({ length: heights.length + 1 }, (_, index) => post("steel", thick, tallest + 0.1, [(index - heights.length / 2) * gap, 0, 0], 10)),
    ...heights.map((height, index) => box("steel", [gap, thick, thick], [(index - (heights.length - 1) / 2) * gap, height, 0])),
  ];
}

function bench() {
  const { length, seat, depth, back, plank } = KIT.bench;
  return [
    box("wood", [length, plank, depth], [0, seat - plank, 0]),
    box("wood", [length, plank * 3, plank], [0, back - plank * 3, -depth / 2]),
    ...SIDES.flatMap((side) => [box("steel", [plank, seat - plank, depth], [side * (length / 2 - 0.15), 0, 0]), box("steel", [plank, back, plank], [side * (length / 2 - 0.15), 0, -depth / 2])]),
  ];
}

function cones(item) {
  const { radius, height } = KIT.cone;
  return Array.from({ length: item.count }, (_, index) => piece("cone", new THREE.CylinderGeometry(radius * 0.18, radius, height, 12).translate(index * item.gap, height / 2, 0)));
}

const flagpole = () => [post("white", KIT.flagpole.tube, KIT.flagpole.height, [0, 0, 0], 10, KIT.flagpole.tube * 0.6)];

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
  const { rail, pedal, gap } = KIT.blocks;
  return [box("steel", rail, [0, 0, 0]), ...SIDES.map((side) => box("frameRed", pedal, [side * 0.09, rail[1], (side * gap) / 2]))];
}

function archGeometry(width, height) {
  const radius = width / 2;
  const outline = new THREE.Shape();
  outline.moveTo(-radius, 0);
  outline.lineTo(radius, 0);
  outline.lineTo(radius, height - radius);
  outline.absarc(0, height - radius, radius, 0, Math.PI, false);
  outline.lineTo(-radius, 0);
  return new THREE.ShapeGeometry(outline, 8);
}

function cauldronArches({ base, top, height, arches }) {
  const lean = Math.atan2((base[1] - top[1]) / 2, height);
  return SIDES.flatMap((face) =>
    arches.flatMap((arch) =>
      SIDES.map((side) => {
        const geometry = archGeometry(arch.width, arch.height).rotateX(face * lean);
        return piece("archDark", (face < 0 ? geometry.rotateY(Math.PI) : geometry).translate(side * arch.at, 0, face * (base[1] / 2 + 0.03)));
      }),
    ),
  );
}

function cauldronStairs({ base, top, height, steps, rail }) {
  const run = (base[0] - top[0]) / 2;
  const [tread, rise] = [run / steps.count, height / steps.count];
  return SIDES.flatMap((end) => [
    ...Array.from({ length: steps.count }, (_, index) => box("concrete", [tread, rise * (index + 1) + steps.proud, steps.width], [end * (base[0] / 2 - tread * (index + 0.5)), 0, 0])),
    ...SIDES.flatMap((side) => [
      tube("steel", [end * (base[0] / 2), rail.height, (side * steps.width) / 2], [end * (top[0] / 2), height + rail.height, (side * steps.width) / 2], rail.bar),
      ...Array.from({ length: rail.posts }, (_, index) => {
        const share = index / (rail.posts - 1);
        return box("steel", [rail.bar, rail.height, rail.bar], [end * (base[0] / 2 - run * share), height * share, (side * steps.width) / 2]);
      }),
    ]),
  ]);
}

function cauldron() {
  const spec = KIT.cauldron;
  const { base, top, height, drum, bowl } = spec;
  return [
    frustum("whitewash", base, top, height, [0, 0, 0]),
    ...cauldronArches(spec),
    ...cauldronStairs(spec),
    post("drumRed", drum.radius, drum.height, [0, height, 0], 24),
    ...Array.from({ length: drum.bands }, (_, index) => post("bronze", drum.band[0], drum.band[1], [0, height + (drum.height * (index + 0.5)) / drum.bands, 0], 24)),
    lathe("bronze", bowl, [0, height + drum.height, 0]),
  ];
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
  cauldron,
});

export function kitPieces(item) {
  if (!Object.hasOwn(MAKERS, item.kind)) throw new Error(`場地器材裡沒有「${item.kind}」這一種`);
  return MAKERS[item.kind](item);
}
