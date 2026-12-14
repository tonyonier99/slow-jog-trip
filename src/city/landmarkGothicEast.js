import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { arcade, lancet, portal, rose } from "./landmarkGothicOpenings.js";
import { gableRoof, gableWall, octagon, octagonFaces, placed, spread } from "./landmarkGothicKit.js";
import { box, frustum } from "./landmarkParts.js";

const { kit: K, transept: TR, crossing: C, east: E } = GOTHIC_SHAPES;
const QUARTER_TURN = Math.PI / 2;
const HALF_TURN = Math.PI;
const EIGHTH = Math.PI / 8;
const romanesque = (shape) => ({ ...shape, point: K.round });

function transeptEnd(x, yaw) {
  const middle = (TR.from + TR.to) / 2;
  const width = TR.to - TR.from;
  const { apart, ...door } = TR.doors;
  return [
    ...placed([gableWall("sandstone", width, TR.rise, TR.gableThick)], yaw, [x, TR.height, middle]),
    ...placed(rose(TR.rose), yaw, [x, TR.rose.y, middle]),
    ...[-apart, apart].flatMap((offset) => placed(portal(romanesque(door)), yaw, [x, 0, middle + offset])),
    ...[-apart, apart].flatMap((offset) => placed(lancet(romanesque(TR.window)), yaw, [x, TR.window.y, middle + offset])),
    ...[TR.from, TR.to].map((z) => box("sandstone", [TR.corner.proj * 2, TR.corner.height, TR.corner.width], [x, 0, z])),
  ];
}

function transept() {
  const middle = (TR.from + TR.to) / 2;
  const length = TR.south - TR.north;
  const centre = (TR.south + TR.north) / 2;
  return [
    box("sandstone", [length, TR.height, TR.to - TR.from], [centre, 0, middle]),
    gableRoof("copper", [TR.to - TR.from + TR.eave * 2, length], TR.rise, [centre, TR.height, middle], true),
    ...transeptEnd(TR.north, -QUARTER_TURN),
    ...transeptEnd(TR.south, QUARTER_TURN),
    ...TR.faceWindows.west.flatMap((x) => placed(lancet(romanesque(TR.window)), 0, [x, TR.window.y, TR.to])),
    ...TR.faceWindows.east.flatMap((x) => placed(lancet(romanesque(TR.window)), HALF_TURN, [x, TR.window.y, TR.from])),
  ];
}

function crossingTower() {
  const reach = C.radius * Math.cos(EIGHTH);
  const top = C.drum + C.roof;
  const [crossWidth, crossHeight, crossArm] = C.cross;
  const at = (angle, y) => [C.x + Math.sin(angle) * reach, y, C.z + Math.cos(angle) * reach];
  return [
    octagon("sandstone", C.radius, C.drum - C.base, [C.x, C.base, C.z]),
    octagon("copper", C.radius + K.parapet.rail * 2, C.roof, [C.x, C.drum, C.z], 0),
    ...octagonFaces().flatMap((angle) => [
      ...placed(arcade({ from: -C.arcade.span / 2, to: C.arcade.span / 2, height: C.arcade.height, count: C.arcade.count, point: K.round }), angle, at(angle, C.arcade.y)),
      ...placed(lancet(romanesque(C.window)), angle, at(angle, C.window.y)),
    ]),
    box("gold", [crossWidth, crossHeight, crossWidth], [C.x, top, C.z]),
    box("gold", [crossArm, crossWidth, crossWidth], [C.x, top + crossHeight / 2, C.z]),
  ];
}

function choir() {
  const H = E.choir;
  const middle = (H.from + H.to) / 2;
  const length = H.to - H.from;
  const x = C.x;
  return [
    box("sandstone", [H.half * 2, H.height, length], [x, 0, middle]),
    gableRoof("copper", [H.half * 2 + TR.eave * 2, length], H.rise, [x, H.height, middle]),
    ...placed([gableWall("sandstone", H.half * 2, H.rise, TR.gableThick)], HALF_TURN, [x, H.height, H.from]),
    ...placed(rose(H.rose), HALF_TURN, [x, H.rose.y, H.from]),
    ...spread(-H.half / 2, H.half / 2, 2).flatMap((dx) => placed(lancet(romanesque(H.window)), HALF_TURN, [x + dx, H.window.y, H.from])),
  ];
}

function hipRoof([w, d], height, pitch, [x, z]) {
  const rise = (Math.min(w, d) / 2) * pitch;
  return frustum("slate", [w, d], [Math.max(w - d, K.ridge), Math.max(d - w, K.ridge)], rise, [x, height, z]);
}

function annex({ x: [x0, x1], z: [z0, z1], height, pitch }) {
  const size = [x1 - x0, z1 - z0];
  const middle = [(x0 + x1) / 2, (z0 + z1) / 2];
  const W = E.annexWindow;
  const count = Math.max(1, Math.floor(size[1] / W.spacing));
  const outer = middle[0] < C.x ? x0 : x1;
  const yaw = middle[0] < C.x ? -QUARTER_TURN : QUARTER_TURN;
  return [
    box("sandstone", [size[0], height, size[1]], [middle[0], 0, middle[1]]),
    hipRoof(size, height, pitch, middle),
    ...spread(z0 + W.spacing / 2, z1 - W.spacing / 2, count).flatMap((z) => placed(lancet(romanesque(W)), yaw, [outer, W.y, z])),
  ];
}

function sideBlock({ x: [x0, x1], z: [z0, z1], height, rise }) {
  const middle = [(x0 + x1) / 2, (z0 + z1) / 2];
  return [
    box("sandstone", [x1 - x0, height, z1 - z0], [middle[0], 0, middle[1]]),
    gableRoof("slate", [x1 - x0, z1 - z0], rise, [middle[0], height, middle[1]]),
  ];
}

export function eastEnd() {
  return [...transept(), ...crossingTower(), ...choir(), ...E.sides.flatMap(sideBlock), ...E.annexes.flatMap(annex)];
}
