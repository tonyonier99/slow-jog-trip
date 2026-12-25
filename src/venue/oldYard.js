import * as THREE from "three";
import { box, metricGrid, piece, post } from "../city/landmarkParts.js";
import { faceOn, platePiece } from "./laneHomes.js";
import { LOW, block, cornersOf, steps } from "./northKit.js";
import { BUNGALOWS, OLD_WALLS, OPPOSITE, WARNING } from "./oldYardConfig.js";

const mid = ([a, b]) => (a + b) / 2;

function wallPieces() {
  const { high, thick, cap, u, runs, posts, post: size } = OLD_WALLS;
  const z = [u - thick / 2, u + thick / 2];
  return [...runs.flatMap((x) => [block("sootWall", x, [0, high], z), block("sootCap", x, [high, high + cap], [z[0] - 0.04, z[1] + 0.04])]), ...posts.map((x) => box("sootPost", [size[0], size[1] + 0.1, size[2] + 0.06], [x, 0, u]))];
}

function hipRoof({ x, z, eave, rise }, base) {
  const [x0, x1, z0, z1] = [x[0] - eave, x[1] + eave, z[0] - eave, z[1] + eave];
  const half = (z1 - z0) / 2;
  const ridge = [[x0 + half * 0.8, base + rise, mid(z)], [x1 - half * 0.8, base + rise, mid(z)]];
  const corner = [[x0, base, z0], [x1, base, z0], [x1, base, z1], [x0, base, z1]];
  const slopes = [
    metricGrid("blackTile", [[corner[0], corner[1]], [ridge[0], ridge[1]]], [0, 1, -1]), metricGrid("blackTile", [[corner[3], corner[2]], [ridge[0], ridge[1]]], [0, 1, 1]),
    metricGrid("blackTile", [[corner[0], corner[3]], [ridge[0], ridge[0]]], [-1, 1, 0]), metricGrid("blackTile", [[corner[1], corner[2]], [ridge[1], ridge[1]]], [1, 1, 0]),
  ];
  const under = platePiece("oldTimber", cornersOf([x0, x1], [z0, z1]), base - 0.01, -1);
  return [...slopes, under, block("tileRib", [ridge[0][0], ridge[1][0]], [base + rise - 0.05, base + rise + 0.16], [mid(z) - 0.14, mid(z) + 0.14]), block("tileRib", [x0, x1], [base - 0.12, base + 0.02], [z0, z0 + 0.1])];
}

const bungalowPieces = (home) => [block("oldPlaster", home.x, [0, home.high], home.z), ...hipRoof(home, home.high)];

function shedPieces() {
  const { x, z, high, roof, door, green } = OPPOSITE.shed;
  const lines = [[z[1] + roof.out, roof.low], [z[0], roof.high]];
  const sheet = metricGrid("shedRoof", lines.map(([at, y]) => [[x[0] - 0.4, y, at], [x[1] + 0.4, y, at]]), [0, 1, 0]);
  const under = metricGrid("shedPale", lines.map(([at, y]) => [[x[0] - 0.4, y - 0.05, at], [x[1] + 0.4, y - 0.05, at]]), [0, -1, 0]);
  const ribs = LOW ? [] : steps(x, roof.rib).map((at) => block("shedPale", [at - 0.03, at + 0.03], [green, high], [z[1], z[1] + 0.03]));
  return [block("shedPale", x, [0, high], z), block("shedTeal", [x[0] - 0.02, x[1] + 0.02], [0, green], [z[1] - 0.5, z[1] + 0.02]), sheet, under, ...ribs, block("shedTeal", door.x, [0, door.high], [z[1], z[1] + 0.05])];
}

function brickPieces() {
  const { x, z, top, rows, holes, sash } = OPPOSITE.brick;
  const front = faceOn([x[1], z[1]], [x[0], z[1]]);
  const windows = rows.flatMap((y) => holes.flatMap(([a, b]) => {
    const [from, to] = [x[1] - b, x[1] - a];
    return [front.pane("brickShade", [from - 0.1, to + 0.1], [y[0] - 0.1, y[1] + 0.1], 0.02), front.pane("glassHotelDark", [from, to], y, 0.04), ...(LOW ? [] : steps([from, to], sash).map((s) => front.pane("barWhite", [s - 0.03, s + 0.03], y, 0.05)))];
  }));
  return [block("brickOrange", x, [0, top], z), ...windows, block("brickShade", x, [3.5, 3.8], [z[1], z[1] + 0.5]), block("brickShade", x, [top, top + 0.15], [z[0], z[1] + 0.1])];
}

function warningPieces() {
  const { at: [x, z], high, radius, bands, size, plate } = WARNING;
  const step = high / bands;
  const pole = Array.from({ length: bands }, (_, index) => post(index % 2 ? "barWhite" : "barBlack", radius, step, [x, step * index, z], 8));
  const triangle = (material, reach, out) => piece(material, new THREE.CircleGeometry(reach, 3).rotateZ(Math.PI / 2).rotateY(-Math.PI / 2).translate(x - radius - out, high - 0.2, z));
  return [...pole, triangle("warnRed", size, 0.01), triangle("barWhite", size * 0.66, 0.02), block("barBlack", [x - radius - 0.04, x - radius - 0.03], [high - 0.36, high - 0.02], [z - 0.05, z + 0.05]), block("barWhite", [x - radius - 0.03, x - radius - 0.01], [high - 0.75 - plate[1], high - 0.75], [z - plate[0] / 2, z + plate[0] / 2])];
}

export const oldYardPieces = () => [...wallPieces(), ...BUNGALOWS.flatMap(bungalowPieces), ...shedPieces(), ...brickPieces(), ...warningPieces()];
