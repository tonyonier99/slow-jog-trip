import { GREY_HALL as HALL } from "./greyHallConfig.js";
import { FRONT, SIDE, battenPieces, glassPieces, skirtPieces, solid } from "./greyHallLane.js";
import { greyTerracePieces } from "./greyHallTerrace.js";

function windowPieces({ u, y, bars }) {
  const plane = HALL.volumes[2].z[0];
  const { rim, glass } = HALL.window;
  const white = HALL.white;
  return [
    FRONT.put(white, plane, [u[0] - rim, u[1] + rim], [y[0] - rim, y[1] + rim], [0, 0.05]),
    FRONT.put(glass, plane, u, y, [0, 0.06]),
    ...bars.map((at) => FRONT.put(white, plane, [at - rim / 2, at + rim / 2], y, [0, 0.075])),
  ];
}

function towerPieces() {
  const { piers, window: look, windows, volumes } = HALL;
  const plane = volumes[2].z[0];
  const inner = [piers.us[0][1], piers.us[1][0]];
  return [
    ...piers.us.map((u) => FRONT.put(HALL.wall, plane, u, piers.y, [0, piers.out])),
    FRONT.put(HALL.wall, plane, inner, piers.bands[0], [0, piers.out]),
    FRONT.put(HALL.dark, plane, inner, piers.bands[1], [0, piers.out / 2]),
    FRONT.put(HALL.white, plane, look.shelf.u, look.shelf.y, [0, 0.12]),
    FRONT.put(HALL.dark, plane, look.hood.u, look.hood.y, [0, look.hood.out]),
    ...windows.flatMap(windowPieces),
  ];
}

function doorPieces() {
  const { dark, leaf, notices } = HALL.door;
  return [
    FRONT.put(HALL.dark, 0, dark.u, dark.y, [0, 0.04]),
    FRONT.put(HALL.wall, 0, leaf.u, leaf.y, [0.03, 0.12]),
    ...notices.map(({ u, y }) => FRONT.put(HALL.dark, 0, u, y, [0.03, 0.08])),
    ...notices.map(({ u, y }) => FRONT.put(HALL.white, 0, [u[0] + 0.06, u[1] - 0.06], [y[0] + 0.08, y[0] + 0.32], [0.03, 0.09])),
  ];
}

const shellPieces = () => [
  ...HALL.volumes.map(({ x, y, z, material }) => solid(material, x, y, z)),
  ...HALL.whites.map(({ x, y, z }) => solid(HALL.white, x, y, z)),
];

export function greyHallPieces() {
  const faces = [[FRONT, HALL.frontGlass, HALL.frontSkirts, HALL.frontBattens], [SIDE, HALL.sideGlass, HALL.sideSkirts, HALL.sideBattens]];
  const walls = faces.flatMap(([face, glass, skirts, battens]) => [...glass.flatMap((item) => glassPieces(face, item)), ...skirts.flatMap((item) => skirtPieces(face, item)), ...battens.flatMap((item) => battenPieces(face, item))]);
  return [...shellPieces(), ...walls, ...towerPieces(), ...doorPieces(), ...greyTerracePieces()];
}
