import * as THREE from "three";
import { beam, box, metricGrid, piece, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_FLATS, EIGHTH_TOWER } from "./eighthHomesConfig.js";
import { roofPieces, wallPieces } from "./laneHomes.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const shell = (home) => [...home.walls.flatMap(wallPieces), ...roofPieces(home)];

function shaftPieces(x) {
  const { out, y, cap } = EIGHTH_TOWER.shaft;
  const boxes = y.map((reach) => block("hospMaroon", x, reach, [-out, 0]));
  if (LOW) return boxes;
  return [...boxes, ...y.map(([, high]) => block("hospMaroon", [x[0] - 0.15, x[1] + 0.15], [high, high + cap.high], [-cap.out, 0]))];
}

export const eighthTowerPieces = () => [...shell(EIGHTH_TOWER), ...EIGHTH_TOWER.shafts.flatMap(shaftPieces)];

const across = (material, [x0, x1], y, z) => metricGrid(material, y.map((level) => [[x0, level, z], [x1, level, z]]), [0, 0, -1]);

function grillePieces({ rows, holes, out, rim }) {
  return rows.flatMap((y) => holes.flatMap((x) => {
    const z = [-out, -out + rim];
    const rails = [y[0], mid(y), y[1] - rim].map((at) => block("grilleRim", x, [at, at + rim], z));
    const posts = [x[0], x[1] - rim].map((at) => block("grilleRim", [at, at + rim], y, [-out, 0]));
    return [across("lattice", x, y, -out - 0.01), ...rails, ...posts];
  }));
}

function shopPieces({ x, z, shutter, head }, top) {
  const slats = Array.from({ length: 14 }, (_, index) => shutter[0] + (size(shutter) * index) / 14);
  return [
    block("flatShade", x, [0, top], z), block("flatShutter", [x[0] + 0.12, x[1] - 0.12], shutter, [z[0] - 0.03, z[0]]),
    ...slats.map((y) => block("laneBay", [x[0] + 0.12, x[1] - 0.12], [y, y + 0.025], [z[0] - 0.05, z[0] - 0.03])), block("laneBay", head.x, head.y, [z[0] - 0.3, z[0]]),
  ];
}

function doorPieces({ x, high, rails, rim }, z) {
  const posts = [x[0], mid(x) - rim / 2, x[1] - rim].map((at) => block("doorCream", [at, at + rim], [0.14, high], [z - 0.1, z]));
  return [across("glassHotelDark", x, [0.14, high], z - 0.04), ...posts, ...[...rails, high - rim].map((y) => block("doorCream", x, [y, y + rim], [z - 0.1, z]))];
}

function bikePieces({ at, yaw, color }, { wheel, tyre, base, seat, bar }) {
  const ends = [-base / 2, base / 2];
  const wheels = ends.map((x) => piece("bikeTyre", new THREE.TorusGeometry(wheel, tyre, 4, 14).translate(x, wheel, 0)));
  const tube = (from, to, material = color) => beam(material, [...from, 0], [...to, 0], [0.035, 0.035]);
  const frame = [tube([ends[0], wheel], [-0.1, wheel]), tube([-0.1, wheel], [-0.2, seat]), tube([-0.12, wheel + 0.05], [0.36, bar - 0.2]), tube([ends[1], wheel], [0.32, bar]), box("bikeTyre", [0.24, 0.05, 0.12], [-0.2, seat, 0]), box(color, [0.04, 0.03, 0.5], [0.32, bar, 0]), box("grilleRim", [0.26, 0.2, 0.3], [0.5, bar - 0.24, 0])];
  return [...wheels, ...frame].map((item) => posed(item, { yaw, at: [at[0], 0.14, at[1]] }));
}

function coolerPieces({ x, y, z, slatted }, { inset, out, slats, fan }) {
  const front = [z[0] - out, z[0]];
  const inner = [x[0] + inset, x[1] - inset];
  const body = block("coolCase", x, y, z);
  if (!slatted) return [body, piece("coolDark", new THREE.CircleGeometry(size(y) * fan, 14).rotateY(Math.PI).translate(x[0] + size(x) * 0.42, mid(y), z[0] - out))];
  const step = (size(y) - inset * 2) / slats;
  return [body, ...Array.from({ length: slats }, (_, index) => y[0] + inset + step * index).map((level) => block("coolDark", inner, [level, level + step * 0.55], front))];
}

function clutterPieces() {
  const { grilles, shop, door, coolers, coolerFace, pipes, bikes, bike, barrier, crates, soffit, recess } = EIGHTH_FLATS;
  const legs = barrier.x.map((x) => block("boardRed", [x - 0.03, x + 0.03], [0.14, 1], [barrier.z, barrier.z + 0.06]));
  return [
    ...grillePieces(grilles), ...shopPieces(shop, soffit), ...doorPieces(door, recess), ...coolers.flatMap((cooler) => coolerPieces(cooler, coolerFace)),
    ...pipes.map(({ from, to }) => beam("white", from, to, [0.08, 0.08])), ...bikes.flatMap((item) => bikePieces(item, bike)),
    ...legs, block("boardRed", barrier.x, barrier.y, [barrier.z + 0.01, barrier.z + 0.05]), ...crates.map(({ material, x, y, z }) => block(material, x, y, z)),
  ];
}

function flatDetails() {
  const { ribs, ledges, columns, soffit, recess, floor, ring, open } = EIGHTH_FLATS;
  const whole = [0, ring[1][0]];
  const spots = [...columns.xs.map((x) => [x, columns.size / 2]), ...columns.corner];
  const posts = spots.map(([x, z]) => block("flatBrick", [x - columns.size / 2, x + columns.size / 2], [0, soffit], [z - columns.size / 2, z + columns.size / 2]));
  const base = [block("concrete", whole, [0, floor], [-0.1, recess]), block("flatShade", whole, [soffit, soffit + 0.1], [0.1, recess])];
  if (LOW) return [...posts, ...base];
  const upright = ribs.xs.map((x) => block("flatRib", [x - ribs.wide / 2, x + ribs.wide / 2], ribs.y, [-ribs.out, 0]));
  return [...posts, ...base, ...clutterPieces(), block("concrete", [0, open], [0, floor], [recess, ring[2][1]]), block("flatShade", [0, open], [soffit, soffit + 0.1], [recess, ring[2][1]]), ...upright, ...ledges.ys.map((y) => block("flatRib", whole, [y, y + ledges.high], [-ledges.out, 0]))];
}

export const eighthFlatsPieces = () => (LOW ? [] : [...shell(EIGHTH_FLATS), ...flatDetails()]);
