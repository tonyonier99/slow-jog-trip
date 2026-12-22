import { box, posed, post } from "../city/landmarkParts.js";
import { RENYAN } from "./renyanTowerConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { SIDES, gable, gableRoof, pane, range, slab, spots } from "./renyanKit.js";
import { southCrownFace } from "./renyanSouth.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：屋頂兩座小屋」：B81 南北各一座紅色兩坡頂小屋，南邊那座高（B73 看到的鐘樓）。
const C = RENYAN.crown;

function house({ width, front, deep, eave, ridge }, from) {
  return [
    box(SKIN.cream, [width, eave - from, deep], [0, from, front - deep / 2]),
    gable(SKIN.cream, width, [eave, ridge], [0, front]),
    posed(gable(SKIN.cream, width, [eave, ridge], [0, 0]), { yaw: Math.PI, at: [0, 0, front - deep] }),
    ...gableRoof(C.roof, width, [eave, ridge], [0, front, front - deep]),
  ];
}

function sideWindows({ width, front, deep, side: w }) {
  const row = spots(w.count, deep - 1).map((x) => pane([w.width, w.height], [x, w.at], 0.03));
  return SIDES.flatMap((side) => row.map((item) => posed(item, { yaw: (side * Math.PI) / 2, at: [(side * width) / 2, 0, front - deep / 2] })));
}

export function southHouse() {
  const face = southCrownFace().map((item) => posed(item, { at: [0, 0, C.south.front] }));
  return [...house(C.south, RENYAN.south.top), ...face, ...sideWindows(C.south)];
}

export const northHouse = () => house(C.north, RENYAN.shaft.top);

export function roofTanks(width, depth, roof) {
  const { tanks: t } = RENYAN;
  const at = (index) => (index - (t.count - 1) / 2) * t.spacing + t.at * width;
  return [
    box(t.plinthMaterial, [t.spacing * t.count, t.plinth, t.radius * 2.4], [t.at * width, roof, t.deep * depth]),
    ...range(0, t.count).map((index) => post(t.material, t.radius, t.height, [at(index), roof + t.plinth, t.deep * depth], t.sides)),
  ];
}

export function coping(reach, depth, roof) {
  const { height, out } = RENYAN.coping;
  const edge = RENYAN.wall.proud + out;
  const back = depth / 2 + edge;
  return [
    ...SIDES.map((side) => box(SKIN.cream, [2 * (reach + out), height, 0.6], [0, roof, side * (back - 0.3)])),
    ...SIDES.map((side) => box(SKIN.cream, [0.6, height, 2 * back], [side * (reach + out - 0.3), roof, 0])),
    slab(SKIN.podium, [2 * reach, 0.05, depth], [0, roof], -depth / 2),
  ];
}
