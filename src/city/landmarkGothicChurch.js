import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { lancet, portal, rose } from "./landmarkGothicOpenings.js";
import { BOTH, gableRoof, gableWall, octagon, octagonFaces, pinnacle, placed, range } from "./landmarkGothicKit.js";
import { box, frustum } from "./landmarkParts.js";

const { kit: K, church: S } = GOTHIC_SHAPES;
const QUARTER_TURN = Math.PI / 2;
const HALF_TURN = Math.PI;
const EIGHTH = Math.PI / 8;
const romanesque = (shape) => ({ ...shape, point: K.round });

function hipRoof(material, [w, d], height, rise, [x, z]) {
  return frustum(material, [w, d], [Math.max(w - d, K.ridge), Math.max(d - w, K.ridge)], rise, [x, height, z]);
}

function block({ x: [x0, x1], z: [z0, z1], height, pitch }) {
  const size = [x1 - x0, z1 - z0];
  return [
    box("sandstone", [size[0], height, size[1]], [(x0 + x1) / 2, 0, (z0 + z1) / 2]),
    hipRoof("roofTile", size, height, (Math.min(...size) / 2) * pitch, [(x0 + x1) / 2, (z0 + z1) / 2]),
  ];
}

function hall() {
  const H = S.hall;
  const width = H.east - H.west;
  const middle = (H.from + H.to) / 2;
  const bay = (H.to - H.from) / H.bays;
  const lines = range(H.bays + 1).map((index) => H.to - index * bay);
  const sides = [[H.west, -1], [H.east, 1]];
  return [
    box("sandstone", [width, H.height, H.to - H.from], [S.axis, 0, middle]),
    gableRoof("roofTile", [width + H.eave * 2, H.to - H.from], H.rise, [S.axis, H.height, middle]),
    ...placed([gableWall("sandstone", width, H.rise, S.choir.thick)], HALF_TURN, [S.axis, H.height, H.from]),
    ...placed([gableWall("sandstone", width, H.rise, S.choir.thick)], 0, [S.axis, H.height, H.to]),
    ...sides.flatMap(([x, side]) => [
      ...lines.slice(1).map((z) => box("sandstone", [S.buttress.proj * 2, S.buttress.height, S.buttress.width], [x, 0, z])),
      ...lines.slice(1).flatMap((z) => pinnacle("carve", [x + side * S.buttress.proj / 2, S.buttress.height, z], S.buttress.pinnacle)),
      ...lines.slice(1).map((z) => z + bay / 2).flatMap((z) => placed(lancet(S.window), side * QUARTER_TURN, [x, S.window.y, z])),
    ]),
  ];
}

function choir() {
  const C = S.choir;
  const x = (C.x[0] + C.x[1]) / 2;
  const width = C.x[1] - C.x[0];
  const middle = (C.z[0] + C.z[1]) / 2;
  return [
    box("sandstone", [width, C.height, C.z[1] - C.z[0]], [x, 0, middle]),
    gableRoof("roofTile", [width + S.hall.eave * 2, C.z[1] - C.z[0]], C.rise, [x, C.height, middle]),
    ...placed([gableWall("sandstone", width, C.rise, C.thick)], HALF_TURN, [x, C.height, C.z[0]]),
  ];
}

function apse() {
  const A = S.apse;
  const reach = A.radius * Math.cos(EIGHTH);
  const east = octagonFaces().filter((_, index) => A.faces.includes(index));
  return [
    octagon("sandstone", A.radius, A.height, [A.x, 0, A.z]),
    octagon("roofTile", A.radius + S.hall.eave, A.rise, [A.x, A.height, A.z], 0),
    ...east.flatMap((angle) => placed(lancet(A.window), angle, [A.x + Math.sin(angle) * reach, A.window.y, A.z + Math.cos(angle) * reach])),
  ];
}

function lombard(yaw) {
  const T = S.tower;
  const L = T.lombard;
  const count = Math.round((T.half * 2) / L.spacing);
  const xs = range(count).map((index) => -T.half + L.spacing * (index + 0.5));
  const levels = [...T.bands, T.height];
  return placed([
    ...levels.flatMap((y) => xs.map((x) => box("carve", [L.size, L.size, L.size], [x, y - L.size, T.half + L.size / 2]))),
    ...BOTH.map((sign) => box("carve", [L.pilaster, T.height, L.size], [sign * (T.half - L.pilaster / 2), 0, T.half + L.size / 2])),
  ], yaw, [T.x, 0, T.z]);
}

function westTower() {
  const T = S.tower;
  const F = S.front;
  const side = T.half * 2;
  const faces = [0, QUARTER_TURN, HALF_TURN, -QUARTER_TURN];
  const onFace = (yaw, along, y) => [T.x + Math.sin(yaw) * T.half + Math.cos(yaw) * along, y, T.z + Math.cos(yaw) * T.half - Math.sin(yaw) * along];
  return [
    ...block({ x: [F.west, F.east], z: [F.from, F.to], height: F.height, pitch: F.rise / ((F.to - F.from) / 2) }),
    box("sandstone", [side, T.height, side], [T.x, 0, T.z]),
    frustum("slate", [side + T.band[1] * 2, side + T.band[1] * 2], [K.ridge, K.ridge], T.roof, [T.x, T.height, T.z]),
    ...T.bands.map((y) => box("carve", [side + T.band[1] * 2, T.band[0], side + T.band[1] * 2], [T.x, y, T.z])),
    ...faces.flatMap((yaw) => BOTH.flatMap((sign) => placed(lancet(romanesque(T.belfry)), yaw, onFace(yaw, sign * T.belfry.apart, T.belfry.y)))),
    ...faces.flatMap(lombard),
    ...placed(rose(T.rose), 0, [T.x, T.rose.y, F.to]),
    ...placed(portal(romanesque(T.door)), 0, [T.x, 0, F.to]),
    ...BOTH.flatMap((sign) => placed(lancet(romanesque(T.sideWindow)), 0, [T.x + sign * T.sideWindow.apart, T.sideWindow.y, F.to])),
  ];
}

function crossingTower() {
  const O = S.octagon;
  const reach = O.radius * Math.cos(EIGHTH);
  const top = O.base + O.height + O.spire;
  const at = (angle) => [O.x + Math.sin(angle) * reach, O.window.y, O.z + Math.cos(angle) * reach];
  const [width, height, arm] = O.cross;
  return [
    octagon("sandstone", O.radius, O.height, [O.x, O.base, O.z]),
    octagon("slate", O.radius + K.parapet.rail, O.spire, [O.x, O.base + O.height, O.z], 0),
    ...octagonFaces().flatMap((angle) => placed(lancet(O.window), angle, at(angle))),
    box("gold", [width, height, width], [O.x, top, O.z]),
    box("gold", [arm, width, width], [O.x, top + height / 2, O.z]),
  ];
}

export function church() {
  return [...hall(), ...choir(), ...apse(), ...westTower(), ...crossingTower(), ...block(S.chapel), ...block(S.sacristy)];
}
