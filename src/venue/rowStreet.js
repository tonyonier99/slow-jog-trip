import { hash } from "../city/planMath.js";
import { beam, box, grid, piece, post } from "../city/landmarkParts.js";
import { metricShape } from "./courtSurface.js";
import { CAMPUS_CORNER as C, ROW_ROAD as R, ROW_WILD } from "./rowStreetConfig.js";
import { NORTH_KIT, NORTH_SITES } from "./northSideConfig.js";
import { fine } from "./rowFrontKit.js";
import { tuftPieces, wildLine } from "./wildPlants.js";

function gratePieces([x, z]) {
  const [w, d] = R.grate.size;
  const step = d / R.grate.bars;
  return [box("cornerNight", [w, 0.01, d], [x, R.lift, z]), ...fine(() => Array.from({ length: R.grate.bars }, (_, index) => box("cornerSteel", [w, 0.012, step * 0.45], [x, R.lift + 0.008, z - d / 2 + step * (index + 0.5)])))];
}

const lidPieces = ([x, z, radius]) => [post("cornerGrey", radius + 0.05, 0.012, [x, R.lift, z], 20), post("rowLid", radius, 0.018, [x, R.lift, z], 20), ...fine(() => [-0.5, 0, 0.5].map((share) => box("cornerDark", [radius * 1.5, 0.004, 0.03], [x, R.lift + 0.018, z + radius * share])))];

export const rowStreetPieces = () => [
  ...fine(() => R.patches.map(({ look, ring }) => piece(look, metricShape(ring, R.lift, 1)))),
  ...R.lids.flatMap(lidPieces), ...R.grates.flatMap(gratePieces),
  ...fine(() => ROW_WILD.flatMap(wildLine)),
];

function slabMarks() {
  const { x, z, top, every, levels, look } = C.seams;
  const uprights = Array.from({ length: Math.floor((z[1] - z[0]) / every) }, (_, index) => z[0] + (index + 1) * every);
  return [
    ...uprights.map((at) => box(look, [0.012, top, 0.025], [x - 0.004, 0, at])),
    ...levels.map((y) => box(look, [0.012, 0.03, z[1] - z[0]], [x - 0.004, y, (z[0] + z[1]) / 2])),
    ...C.streaks.map(([at, low, high, wide]) => box(look, [0.008, high - low, wide], [x - 0.002, low, at])),
  ];
}

function glassPieces() {
  const { x, z, y, columns, rows, look, bar } = C.glass;
  const [wide, tall] = [z[1] - z[0], y[1] - y[0]];
  return [
    box(look, [0.08, tall, wide], [x, y[0], (z[0] + z[1]) / 2]), box(look, [1.4, tall, 0.08], [x + 0.7, y[0], z[0]]),
    ...Array.from({ length: columns + 1 }, (_, index) => box(bar, [0.06, tall, 0.06], [x - 0.06, y[0], z[0] + (wide * index) / columns])),
    ...Array.from({ length: rows + 1 }, (_, index) => box(bar, [0.05, 0.06, wide], [x - 0.06, y[0] + (tall * index) / rows, (z[0] + z[1]) / 2])),
  ];
}

function stairPieces() {
  const { x, z, floors, high, look, flight } = C.stairs;
  return floors.flatMap((floor) => [
    box(look, [x[1] - x[0], high, 0.05], [(x[0] + x[1]) / 2, floor + 0.05, z]),
    beam(flight, [x[0], floor + 0.1, z - 0.12], [x[1], floor + high * 0.7, z - 0.12], [0.2, 0.22]),
  ]);
}

const inside = (ring, [x, z]) => ring.reduce((odd, [ax, az], index) => {
  const [bx, bz] = ring[(index + ring.length - 1) % ring.length];
  return (az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !odd : odd;
}, false);

function tilePieces() {
  const { x, z, size, share, looks, lift } = C.tiles;
  const ring = NORTH_SITES.flatMap(({ northSides = [] }) => northSides).find(({ part }) => part === "corner").plaza.ring;
  const [columns, rows] = [Math.floor((x[1] - x[0]) / size), Math.floor((z[1] - z[0]) / size)];
  const y = NORTH_KIT.walkLift + lift;
  return Array.from({ length: columns * rows }, (_, index) => index).filter((index) => hash(index, 61) < share).map((index) => ({ index, a: x[0] + (index % columns) * size, b: z[0] + Math.floor(index / columns) * size })).filter(({ a, b }) => inside(ring, [a, b]) && inside(ring, [a + size, b + size]))
    .map(({ index, a, b }) => grid(looks[Math.floor(hash(index, 63) * looks.length)], [[[a, y, b], [a + size * 0.94, y, b]], [[a, y, b + size * 0.94], [a + size * 0.94, y, b + size * 0.94]]], [[[0, 0], [1, 0]], [[0, 1], [1, 1]]], [0, 1, 0]));
}

function potPieces([x, z, grow], order) {
  const { radius, high, look, size } = C.pot;
  return [post(look, radius * 0.75 * grow, high * grow, [x, 0, z], 12, radius * grow), ...tuftPieces([x, high * grow - 0.04, z], { ...size, reach: size.reach * grow, high: size.high * grow }, 700 + order)];
}

export const campusCornerPieces = () => [...slabMarks(), ...glassPieces(), ...stairPieces(), ...fine(tilePieces), ...C.pots.flatMap(potPieces)];
