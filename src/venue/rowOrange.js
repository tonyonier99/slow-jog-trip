import { FINE, cheek, cooler, lengthOf, lid, onWall, pane, rod, sign, signBox, solid, wallWith, windowIn } from "./cornerKit.js";
import { ROW_KIT, ORANGE as O } from "./rowFrontConfig.js";
import { bladePieces, eavePieces, fine, groundShops, laundry, storeyBay, topPieces } from "./rowFrontKit.js";
import { loft } from "./westParts.js";
import { beam } from "../city/landmarkParts.js";

const BACK = Object.freeze([-ROW_KIT.deep, 0]);
const MAIN = lengthOf(O.main.from, O.main.to);
const BEVEL = lengthOf(O.bevel.from, O.bevel.to);
const floorsFrom = (first) => Array.from({ length: O.floors - first + 1 }, (_, index) => O.first + (first - 2 + index) * O.storey);
const roofOf = (long) => topPieces({ wall: O.wall, wide: long, top: O.top, attic: O.attic });

function mainFace() {
  const { tube, piers, mainBay } = O;
  const holes = floorsFrom(2).map((floor) => ({ s: mainBay.s, y: [floor + 0.95, floor + 2.45] }));
  return [
    ...wallWith(O.wall, [0, MAIN], [O.first, O.top], holes),
    ...floorsFrom(2).flatMap((floor, index) => storeyBay({ ...mainBay, salt: 900 + index }, floor, O.storey, O.wall)),
    ...piers.map(({ s, out }) => solid(O.wall, s, [O.first, O.top], [0, out])),
    rod(tube.look, tube.radius, O.top - tube.from, [tube.s, tube.from, tube.t], FINE ? 20 : 10),
    ...fine(() => tube.bands.map((y) => rod("cornerSteel", tube.radius + 0.03, 0.06, [tube.s, y, tube.t], 20))),
    ...roofOf(MAIN),
    cheek(O.wall, 0, [0, O.top], BACK, -1),
  ];
}

function apronPieces(floor) {
  const { plan, low, high, thick } = O.bays;
  const [bottom, top] = [floor + low, floor + high];
  const parts = plan.slice(1).map((to, index) => [plan[index], to]);
  return [
    ...parts.map(([a, b]) => loft(O.wall, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] - thick], [a[0], a[1] - thick]], ([s, t]) => [s, top, t], ([s, t]) => [s, bottom, t])),
    loft(O.deepLook, plan, ([s, t]) => [s, floor + 0.05, t], ([s, t]) => [s, bottom, t]),
  ];
}

function recessPieces(floor) {
  const { s, deep } = O.bays;
  const y = [floor, floor + O.storey - 0.2];
  const reach = [-deep, 0];
  return [
    pane(O.deepLook, s, y, -deep),
    lid("cornerGrey", s, y[0], reach, 1),
    lid(O.deepLook, s, y[1], reach, -1),
    cheek(O.wall, s[0], y, reach, 1),
    cheek(O.wall, s[1], y, reach, -1),
    ...[[s[0] + 0.4, s[0] + 3.4], [s[0] + 4.2, s[1] - 0.5]].flatMap((door) => [pane("cornerGlass", door, [floor + 0.4, floor + 2.3], -deep + 0.03), ...fine(() => [door[0], (door[0] + door[1]) / 2, door[1] - 0.06].map((at) => solid("cornerAlu", [at, at + 0.06], [floor + 0.4, floor + 2.3], [-deep + 0.03, -deep + 0.09])))]),
  ];
}

function bevelFace() {
  const { band, bays, coolers, laundry: cloth } = O;
  const floors = floorsFrom(3);
  return [
    ...wallWith(O.wall, [0, BEVEL], [O.first, O.top], [band, ...floors.map((floor) => ({ s: bays.s, y: [floor, floor + O.storey - 0.2] }))]),
    ...windowIn({ ...band, transom: 0, flat: true }, O.wall),
    ...floors.flatMap((floor) => [...recessPieces(floor), ...apronPieces(floor)]),
    ...fine(() => [...coolers.flatMap((spot) => cooler(spot, { size: [0.95, 0.66, 0.4], plain: true })), ...laundry(cloth.s, cloth.y, cloth.t, 77)]),
    ...roofOf(BEVEL),
  ];
}

function shopFace(long, shops, board, eave, seed) {
  return [
    ...groundShops({ wall: "rowWhite", wide: long, first: O.first, shops, pillar: 0.35 }, seed),
    ...signBox(board.name, board.s, board.y, board.t),
    ...eavePieces({ ...eave, look: "rowEave" }),
  ];
}

function extras() {
  const { pillar, forRent } = O;
  return [
    solid(pillar.look, pillar.s, [0.06, 2.9], [-0.25, 0.12]),
    sign("yellow", forRent.s, forRent.y, forRent.t),
    ...fine(() => [solid("cornerIron", [forRent.s[0], forRent.s[1]], [forRent.y[0] - 0.02, forRent.y[1] + 0.02], [forRent.t - 0.05, forRent.t - 0.01]), ...forRent.s.map((s) => solid("cornerIron", [s - 0.02, s + 0.02], [0.06, forRent.y[0]], [forRent.t - 0.05, forRent.t]))]),
  ];
}

function sideFace() {
  const long = lengthOf(O.side.from, O.side.to);
  return [...wallWith(O.wall, [0, long], [0, O.top], [])];
}

export function orangePieces() {
  const { strut, hang } = O;
  return [
    ...onWall([...mainFace(), ...shopFace(MAIN, O.shops.main, O.sideSign, O.eaves.main, 41), ...bladePieces(hang), beam(strut.look, [strut.s, strut.y[0], strut.t[0]], [strut.s, strut.y[1], strut.t[1]], [0.09, 0.09])], O.main.from, O.main.to),
    ...onWall([...bevelFace(), ...shopFace(BEVEL, O.shops.bevel, O.sign, O.eaves.bevel, 43), ...extras()], O.bevel.from, O.bevel.to),
    ...onWall(sideFace(), O.side.from, O.side.to),
  ];
}
