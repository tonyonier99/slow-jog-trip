import * as THREE from "three";
import { beam, box, lathe, metricGrid, piece, post } from "../city/landmarkParts.js";
import { BASKETBALL, HOOP_RING, TENNIS, VOLLEYBALL } from "./surroundConfig.js";
import { CITY } from "../city/cityConfig.js";
import { metricPlane } from "./chainLink.js";

const SIDES = Object.freeze([-1, 1]);
const QUARTER = Math.PI / 2;
const tube = (material, from, to, thick) => beam(material, from, to, [thick, thick]);

function boardFace(hoop) {
  const [width, height, thick] = hoop.board;
  const { stroke, square, boardBottom, rim } = hoop;
  const front = thick / 2 + 0.002;
  const frame = (w, h, bottom) => [
    box("ink", [w, stroke, 0.004], [0, bottom, front]),
    box("ink", [w, stroke, 0.004], [0, bottom + h - stroke, front]),
    ...SIDES.map((side) => box("ink", [stroke, h, 0.004], [side * (w / 2 - stroke / 2), bottom, front])),
  ];
  return [box("white", [width, height, thick], [0, boardBottom, 0]), ...frame(width, height, boardBottom), ...frame(square[0], square[1], rim)];
}

export function hoopUnit() {
  const { hoop } = BASKETBALL;
  const { pole, reach, arm, rim, ringRadius, ringTube, rimFromBoard, base } = hoop;
  const [, height, thick] = hoop.board;
  const ring = rimFromBoard + ringRadius + thick / 2;
  const armLevel = hoop.boardBottom + height / 2;
  const { tubeSides, segments } = HOOP_RING[CITY.venue] ?? HOOP_RING.default;
  return [
    ...boardFace(hoop),
    box("concrete", base, [0, 0, -reach]),
    post("hoopPole", pole.radius, pole.height, [0, 0, -reach], 12),
    tube("hoopPole", [0, armLevel, -reach], [0, armLevel, -thick], arm),
    tube("hoopPole", [0, armLevel - 0.9, -reach], [0, armLevel - 0.05, -thick - 0.4], arm * 0.7),
    box("rim", [0.12, 0.04, rimFromBoard + 0.05], [0, rim - 0.04, thick / 2 + (rimFromBoard + 0.05) / 2]),
    piece("rim", new THREE.TorusGeometry(ringRadius, ringTube, tubeSides, segments).rotateX(QUARTER).translate(0, rim, ring)),
    lathe("hoopNet", hoop.net, [0, rim, ring], 16),
  ];
}

function netSheet(material, xs, tops, bottoms) {
  return metricGrid(material, [xs.map((x, index) => [x, tops[index], 0]), xs.map((x, index) => [x, bottoms[index], 0])], [0, 0, 1]);
}

export function tennisNetUnit(halfWidth) {
  const { post: postOut, postHeight, middle, postRadius, tape, strap } = TENNIS.net;
  const reach = halfWidth + postOut;
  const xs = [-reach, 0, reach];
  return [
    ...SIDES.map((side) => post("steel", postRadius, postHeight + 0.03, [side * reach, 0, 0], 10)),
    netSheet("courtNet", xs, [postHeight, middle, postHeight], [0, 0, 0]),
    tube("tape", [-reach, postHeight - tape / 2, 0], [0, middle - tape / 2, 0], tape),
    tube("tape", [0, middle - tape / 2, 0], [reach, postHeight - tape / 2, 0], tape),
    box("tape", [strap, middle, 0.01], [0, 0, 0]),
  ];
}

export function volleyballNetUnit(halfWidth) {
  const { top, depth, half, postOut, postHeight, postRadius, tape, antenna } = VOLLEYBALL.net;
  const reach = halfWidth + postOut;
  const bottom = top - depth;
  return [
    ...SIDES.map((side) => post("steel", postRadius, postHeight, [side * reach, 0, 0], 10)),
    netSheet("courtNet", [-half, half], [top, top], [bottom, bottom]),
    box("tape", [half * 2, tape, 0.01], [0, top - tape, 0]),
    box("tape", [half * 2, tape * 0.7, 0.01], [0, bottom, 0]),
    ...SIDES.flatMap((side) => [
      tube("steel", [side * half, top - 0.02, 0], [side * reach, top - 0.02, 0], 0.012),
      tube("steel", [side * half, bottom + 0.02, 0], [side * reach, bottom + 0.02, 0], 0.012),
      box("antenna", [antenna[0] * 2, antenna[1], antenna[0] * 2], [side * halfWidth, top + antenna[2] - antenna[1], 0]),
    ]),
  ];
}

// looks：B22 車道側是黑色鐵網與黑柱（docs/技術規範.md 第 9 節第 175 條「第三輪：北面車道」），沒給照舊。
const FENCE_LOOKS = Object.freeze({ mesh: "fenceMesh", frame: "steel" });

export function fenceAlong(edge, height = TENNIS.fence.height, looks = FENCE_LOOKS) {
  const { postEvery, post: thick, rail } = TENNIS.fence;
  const [from, to] = [edge.from, edge.to];
  const count = Math.max(1, Math.round(edge.length / postEvery));
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const sheet = piece(looks.mesh, metricPlane(edge.length, height).rotateY(yaw).translate(mid[0], height / 2, mid[1]));
  const posts = Array.from({ length: count }, (_, index) => {
    const share = index / count;
    return post(looks.frame, thick, height, [from[0] + (to[0] - from[0]) * share, 0, from[1] + (to[1] - from[1]) * share], 8);
  });
  return [sheet, ...posts, tube(looks.frame, [from[0], height, from[1]], [to[0], height, to[1]], rail), tube(looks.frame, [from[0], height / 2, from[1]], [to[0], height / 2, to[1]], rail)];
}
