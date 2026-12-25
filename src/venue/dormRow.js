import { box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { BLUE_HOUSE, EAVE_HOUSE, PLANKS, SHEDS, TIMBERS, YARD_PLATE } from "./dormRowConfig.js";

const LITE = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const wide = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [wide(x), wide(y), wide(z)], [mid(x), y[0], mid(z)]);
const every = ([from, to], pitch) => Array.from({ length: Math.max(0, Math.round((to - from) / pitch) - 1) }, (_, index) => from + ((to - from) * (index + 1)) / Math.round((to - from) / pitch));
const grow = ([a, b], out) => [a - out, b + out];

function hipRoof(material, x, z, base, rise) {
  const half = Math.min(wide(x), wide(z)) / 2;
  const ridge = wide(x) >= wide(z) ? [[x[0] + half, base + rise, mid(z)], [x[1] - half, base + rise, mid(z)]] : [[mid(x), base + rise, z[0] + half], [mid(x), base + rise, z[1] - half]];
  const [a, b, c, d] = [[x[0], base, z[0]], [x[1], base, z[0]], [x[1], base, z[1]], [x[0], base, z[1]]];
  const slope = (low, high, facing) => metricGrid(material, [low, high], facing);
  const flat = wide(x) >= wide(z);
  return [
    slope([a, b], flat ? ridge : [ridge[0], ridge[0]], [0, 1, -1]), slope([d, c], flat ? ridge : [ridge[1], ridge[1]], [0, 1, 1]),
    slope([a, d], flat ? [ridge[0], ridge[0]] : ridge, [-1, 1, 0]), slope([b, c], flat ? [ridge[1], ridge[1]] : ridge, [1, 1, 0]),
    metricGrid("dormSash", [[a, b], [d, c]].map((row) => row.map(([u, y, v]) => [u, y - 0.01, v])), [0, -1, 0]),
    block("dormRidge", flat ? [ridge[0][0], ridge[1][0]] : grow([mid(x), mid(x)], 0.13), [base + rise - 0.05, base + rise + 0.18], flat ? grow([mid(z), mid(z)], 0.13) : [ridge[0][2], ridge[1][2]]),
  ];
}

function gableRoof({ x, z, eave, ridge, axis, out }, { tile = "dormTile", gable = "dormTimber", cap: top = "dormRidge", thick = 0.26 } = {}) {
  const across = axis === "along" ? z : x;
  const length = grow(axis === "along" ? x : z, out * 0.7);
  const point = (u, y, v) => (axis === "along" ? [v, y, u] : [u, y, v]);
  const run = (ridge - eave) / (wide(across) / 2);
  const low = eave - run * out;
  const side = (edge, sign) => {
    const facing = axis === "along" ? [0, 1, sign] : [sign, 1, 0];
    const rows = [[point(edge, low, length[0]), point(edge, low, length[1])], [point(mid(across), ridge, length[0]), point(mid(across), ridge, length[1])]];
    return [metricGrid(tile, rows.map((row) => row.map(([a, y, b]) => [a, y + 0.1, b])), facing), metricGrid("dormSash", rows, facing.map((value) => -value))];
  };
  const ends = (axis === "along" ? x : z).map((at, index) => metricGrid(gable, [[point(across[0], eave, at), point(across[1], eave, at)], [point(mid(across), ridge, at), point(mid(across), ridge, at)]], axis === "along" ? [index ? 1 : -1, 0, 0] : [0, 0, index ? 1 : -1]));
  const cap = axis === "along" ? block(top, length, [ridge, ridge + thick], grow([mid(z), mid(z)], 0.14)) : block(top, grow([mid(x), mid(x)], 0.14), [ridge, ridge + thick], length);
  return [...side(across[0] - out, -1), ...side(across[1] + out, 1), ...ends, cap];
}

function lattice({ x, y }, front) {
  const line = (across, up) => block("dormSash", across, up, [front - 0.09, front]);
  return [
    block("dormPane", x, y, [front - 0.05, front]),
    line(x, [y[1], y[1] + 0.1]), line(x, [y[0] - 0.1, y[0]]),
    ...[x[0], ...every(x, 0.9), x[1]].map((at) => line([at - 0.045, at + 0.045], y)),
    ...(LITE ? [] : [0.35, 0.68].map((share) => y[0] + wide(y) * share).map((at) => line(x, [at - 0.015, at + 0.015]))),
  ];
}

const porchRoof = ({ x, y, reach }, front) => [
  metricGrid("dormTin", [[[x[0], y[0], front - reach], [x[1], y[0], front - reach]], [[x[0], y[1], front], [x[1], y[1], front]]], [0, 1, -1]),
  metricGrid("dormSash", [[[x[0], y[0] - 0.03, front - reach], [x[1], y[0] - 0.03, front - reach]], [[x[0], y[1] - 0.03, front], [x[1], y[1] - 0.03, front]]], [0, -1, 1]),
  ...(LITE || reach < 1.2 ? [] : [x[0] + 0.1, mid(x), x[1] - 0.1].map((at) => block("dormSash", [at - 0.05, at + 0.05], [0, y[0]], [front - reach + 0.05, front - reach + 0.15]))),
];

function timberPieces(house) {
  const { x, z, eave, ridge, hip, out, windows, porch } = house;
  const planks = LITE ? [] : every([0.9, eave], 0.24);
  return [
    block("dormTimber", x, [0, eave], z),
    ...planks.map((y) => block("dormLine", x, [y, y + 0.02], [z[0] - 0.012, z[0]])),
    ...planks.flatMap((y) => x.map((at, index) => block("dormLine", index ? [at, at + 0.012] : [at - 0.012, at], [y, y + 0.02], z))),
    ...(hip ? hipRoof("dormTile", grow(x, out), grow(z, out), eave - 0.1, ridge - eave) : gableRoof(house)),
    ...windows.flatMap((hole) => lattice(hole, z[0])),
    ...(porch ? porchRoof(porch, z[0]) : []),
  ];
}

function shedPieces({ x, z, roof, out, wall, top, holes, glass, bars, side }) {
  const [u, v] = [grow(x, out), grow(z, out)];
  const rows = (drop) => [[[u[0], roof[0] - drop, v[0]], [u[1], roof[0] - drop, v[0]]], [[u[0], roof[1] - drop, v[1]], [u[1], roof[1] - drop, v[1]]]];
  const cheeks = x.map((at, index) => metricGrid(wall, [[[at, roof[0] - 0.1, z[0]], [at, roof[0] - 0.1, z[1]]], [[at, roof[0] - 0.1, z[0]], [at, roof[1] - 0.1, z[1]]]], [index ? 1 : -1, 0, 0]));
  const frame = (hole) => block("dormSash", grow(hole.x, 0.06), grow(hole.y, 0.06), [z[0] - 0.03, z[0]]);
  const cuts = (hole) => (LITE ? [] : every(hole.x, bars ? 0.2 : 0.55).map((at) => block(bars ? "dormWhite" : "dormSash", [at - 0.025, at + 0.025], hole.y, [z[0] - 0.08, z[0]])));
  return [
    block(wall, x, [0, Math.min(...roof) - 0.08], z), ...cheeks,
    metricGrid(top, rows(0), [0, 1, 0]), metricGrid("dormSash", rows(0.08), [0, -1, 0]), block(top, u, [roof[0] - 0.12, roof[0]], [v[0] - 0.02, v[0] + 0.02]),
    ...(side ? [block("frameWhite", [x[0] - 0.04, x[0]], grow(side.y, 0.08), grow(side.z, 0.08)), block(glass, [x[0] - 0.06, x[0]], side.y, side.z)] : []),
    ...holes.flatMap((hole) => [frame(hole), block(glass, hole.x, hole.y, [z[0] - 0.05, z[0]]), ...cuts(hole)]),
  ];
}

function plankPieces({ x, z, y }) {
  const seams = LITE ? [] : every(x, 0.22).map((at) => block("dormLine", [at - 0.012, at + 0.012], y, [z - 0.02, z]));
  return [block("dormPlank", x, y, [z, z + 0.08]), ...seams];
}

function eaveHousePieces() {
  const { x, z, top, floor, eave, rise, corner, pillar, rail, siding, windows, door } = EAVE_HOUSE;
  const [u, v] = [grow(x, eave.out), grow(z, eave.out)];
  const lines = LITE ? [] : every([0.4, top], siding);
  const post = [corner.x[1] - pillar, corner.x[1]];
  const rails = LITE ? [] : every(corner.x, 0.22);
  return [
    block("dormSiding", [x[0], corner.x[0]], [0, top], z),
    block("dormSiding", corner.x, [0, floor], z),
    block("dormSiding", corner.x, [floor, top], [corner.z[1], z[1]]),
    block("dormMint", post, [floor, top], [corner.z[0], corner.z[0] + pillar]),
    ...lines.map((y) => block("dormCement", [x[0], y > floor ? corner.x[0] : x[1]], [y, y + 0.03], [z[0] - 0.012, z[0]])),
    ...lines.map((y) => block("dormCement", [x[1], x[1] + 0.012], [y, y + 0.03], [y > floor ? corner.z[1] : z[0], z[1]])),
    ...[floor + rail, floor + 0.12].flatMap((y) => [block("dormRail", corner.x, [y, y + 0.06], [corner.z[0], corner.z[0] + 0.05]), block("dormRail", [corner.x[1] - 0.05, corner.x[1]], [y, y + 0.06], corner.z)]),
    ...rails.map((at) => block("dormRail", [at - 0.012, at + 0.012], [floor, floor + rail], [corner.z[0], corner.z[0] + 0.025])),
    ...windows.flatMap((hole) => [block("frameWhite", grow(hole.x, 0.08), grow(hole.y, 0.08), [z[0] - 0.05, z[0]]), block("libGlass", hole.x, hole.y, [z[0] - 0.07, z[0]]), block("frameWhite", grow([mid(hole.x), mid(hole.x)], 0.03), hole.y, [z[0] - 0.09, z[0]])]),
    block("dormMint", door.x, door.y, [z[0] - 0.05, z[0]]),
    block("dormEave", u, [top, top + eave.high], v),
    ...hipRoof("dormMaroon", grow(u, -0.15), grow(v, -0.15), top + eave.high, rise),
  ];
}

function vergePieces({ x, z, eave, ridge, out }) {
  const run = (ridge - eave) / (wide(x) / 2);
  const at = z[0] - out * 0.7 - 0.01;
  const edge = (u) => [[u, eave - run * out - 0.1, at], [mid(x), ridge - 0.1, at]];
  return [x[0] - out, x[1] + out].map((u) => metricGrid("dormBlue", [edge(u), edge(u).map(([a, y, b]) => [a, y + 0.24, b])], [0, 0, -1]));
}

function blueHousePieces() {
  const { x, z, eave, siding, window: hole, porch } = BLUE_HOUSE;
  const room = [x[0], porch.x[0]];
  const lines = LITE ? [] : every([1.6, eave], siding);
  const pickets = LITE ? [] : every(z, 0.24);
  return [
    block("dormWhite", room, [0, eave], z), block("dormWhite", porch.x, [0, porch.rail - 0.7], z),
    ...lines.map((y) => block("dormCement", room, [y, y + 0.015], [z[0] - 0.01, z[0]])),
    ...lines.map((y) => block("dormCement", [x[0] - 0.01, x[0]], [y, y + 0.015], z)),
    ...porch.posts.map((at) => block("dormWhite", [x[1] - 0.09, x[1]], [0, eave], [at, at + 0.09])),
    ...pickets.map((at) => block("dormRail", [x[1] - 0.05, x[1] - 0.02], [porch.rail - 0.7, porch.rail], [at, at + 0.04])),
    block("dormRail", [x[1] - 0.07, x[1]], [porch.rail, porch.rail + 0.06], z),
    block("frameWhite", grow(hole.x, 0.07), grow(hole.y, 0.07), [z[0] - 0.03, z[0]]), block("dormSash", hole.x, hole.y, [z[0] - 0.05, z[0]]),
    ...gableRoof(BLUE_HOUSE, { tile: "dormBlue", gable: "dormWhite", cap: "dormBlue", thick: 0.12 }), ...vergePieces(BLUE_HOUSE),
  ];
}

const platePieces = ({ x, y, z }) => [block("dormWhite", x, y, [z - 0.05, z])];

export const dormRowPieces = () => [...TIMBERS.flatMap(timberPieces), ...SHEDS.flatMap(shedPieces), ...PLANKS.flatMap(plankPieces), ...eaveHousePieces(), ...blueHousePieces(), ...platePieces(YARD_PLATE)];
