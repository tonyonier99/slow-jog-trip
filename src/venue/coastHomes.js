import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_HOMES } from "./coastTownConfig.js";
import { wallPieces } from "./laneHomes.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const steps = ([a, b], every) => {
  const count = Math.max(1, Math.round((b - a) / every));
  return Array.from({ length: count + 1 }, (_, index) => a + ((b - a) * index) / count);
};

function gatePieces() {
  const { x, z, high, thick, slat, every, rim, material, rimMaterial, pier, pierMaterial } = COAST_HOMES.gate;
  const face = (reach) => [z - thick / 2 - reach, z + thick / 2];
  return [
    block(material, x, [0.1, high], face(0)),
    ...(LOW ? [] : steps(x, every).map((at) => block(material, [at - slat / 2, at + slat / 2], [0.1, high], face(0.03)))),
    ...[0.1, high * 0.55, high].map((y) => block(rimMaterial, x, [y - rim / 2, y + rim / 2], face(0.04))),
    ...x.map((at) => box(pierMaterial, [pier[0], pier[1], pier[0]], [at, 0, z])),
  ];
}

function eave(x) {
  const { y, out, pitch, wave, material } = COAST_HOMES.hut.eaves;
  const spots = steps(x, LOW ? size(x) : pitch / 2);
  const line = (level, reach) => spots.map((at, index) => [at, level, -reach - (index % 2) * wave]);
  return metricGrid(material, [line(y[0], out), line(y[1], 0.05)], [0, 0.4, -1]);
}

function hutPieces() {
  const { x, z, high, material, door, eaves, roof } = COAST_HOMES.hut;
  const front = [z[0] - door.thick, z[0]];
  const sill = [x[0] - roof.over, x[1] + roof.over];
  return [
    block(material, x, [0, high], z),
    block(door.rimMaterial, [door.x[0] - door.rim, door.x[1] + door.rim], [0, door.high + door.rim], [front[0] + 0.03, z[0]]),
    block(door.material, door.x, [0.05, door.high], front),
    block(door.rimMaterial, [mid(door.x) - 0.02, mid(door.x) + 0.02], [0.05, door.high], [front[0] - 0.01, z[0]]),
    ...door.slot.xs.map((at) => block(door.slot.material, [at - door.slot.size[0] / 2, at + door.slot.size[0] / 2], [door.slot.y, door.slot.y + door.slot.size[1]], [front[0] - 0.01, z[0]])),
    ...eaves.xs.map(eave),
    beam(roof.material, [mid(sill), roof.y[0], z[0] - roof.over], [mid(sill), roof.y[1], z[1] + roof.over], [size(sill), roof.thick]),
    block(material, x, [high, roof.y[0]], [z[0] + 0.02, z[1]]),
  ];
}

function homePieces() {
  const { x, z, floor, walls, columns, roof } = COAST_HOMES.home;
  return [
    ...walls.flatMap(wallPieces),
    block("homeWhite", x, [floor - 0.02, floor + 0.1], z),
    block(roof.material, x, [roof.y, roof.y + roof.thick], z),
    ...columns.xs.flatMap((at) => columns.zs.map((deep) => box(columns.material, [columns.size, floor, columns.size], [at, 0, deep]))),
  ];
}

export const coastHomePieces = () => [...gatePieces(), ...hutPieces(), ...homePieces()];
