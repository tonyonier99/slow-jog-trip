import { box, disc, metricGrid, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { faceBox, facePipe, facesOf, stations } from "./schoolFaces.js";
import { LIBRARY_BLOCK } from "./schoolLibraryConfig.js";

const LITE = QUALITY.id === "low";
const middle = ([a, b]) => (a + b) / 2;
const wide = ([a, b]) => b - a;
const around = (at, width) => [at - width / 2, at + width / 2];

function windowPieces(face, [u0, u1], [low, high], { cols = 2, rails = [], base = 0, extra = null } = {}) {
  const { frame, bar, proud } = LIBRARY_BLOCK.window;
  const line = (across, up) => faceBox("frameWhite", face, across, up, [base, base + proud[2]]);
  const shares = LITE ? [] : Array.from({ length: cols - 1 }, (_, index) => u0 + ((u1 - u0) * (index + 1)) / cols);
  return [
    faceBox("frameWhite", face, [u0 - frame, u1 + frame], [(extra ? extra[0] : low) - frame, high + frame], [base, base + proud[0]]),
    faceBox("libGlass", face, [u0, u1], [low, high], [base, base + proud[1]]),
    ...(extra ? [faceBox("libPanel", face, [u0, u1], extra, [base, base + proud[1]])] : []),
    ...shares.map((u) => line([u - bar / 2, u + bar / 2], [low, high])),
    ...(LITE ? [] : rails).map((share) => low + (high - low) * share).map((y) => line([u0, u1], [y - bar / 2, y + bar / 2])),
  ];
}

const windowRows = (face, { at, width, rows }, look) => rows.flatMap((row) => windowPieces(face, around(at, width), row, look));

function roofPieces(length, depth) {
  const { wall, roof } = LIBRARY_BLOCK;
  const { out, fascia, rise, soffit } = roof;
  const [x0, x1, z0, z1] = [-out, length + out, -out, depth + out];
  const eave = wall + fascia;
  const half = depth / 2 + out;
  const [a, b] = [[x0 + half, eave + rise, depth / 2], [x1 - half, eave + rise, depth / 2]];
  const slope = (low, high, facing) => metricGrid("roofGrey", [low, high], facing);
  return [
    box("libFin", [x1 - x0, fascia, z1 - z0], [length / 2, wall, depth / 2]),
    metricGrid(soffit, [[[x0, wall - 0.01, z0], [x1, wall - 0.01, z0]], [[x0, wall - 0.01, z1], [x1, wall - 0.01, z1]]], [0, -1, 0]),
    slope([[x0, eave, z0], [x1, eave, z0]], [a, b], [0, 1, -0.3]),
    slope([[x0, eave, z1], [x1, eave, z1]], [a, b], [0, 1, 0.3]),
    slope([[x0, eave, z0], [x0, eave, z1]], [a, a], [-0.3, 1, 0]),
    slope([[x1, eave, z0], [x1, eave, z1]], [b, b], [0.3, 1, 0]),
  ];
}

function bodyPieces(length, depth) {
  const { wall, porch } = LIBRARY_BLOCK;
  const { pier, column } = porch;
  return [
    box("libGrey", [length - porch.x, wall, depth], [(length + porch.x) / 2, 0, depth / 2]),
    box("libGrey", [porch.x, wall - porch.high, depth], [porch.x / 2, porch.high, depth / 2]),
    box("libGrey", [porch.x, porch.high, depth - porch.z], [porch.x / 2, 0, (depth + porch.z) / 2]),
    box("concrete", [porch.x, porch.floor, porch.z], [porch.x / 2, 0, porch.z / 2]),
    box("libGrey", [pier.size, porch.high, pier.size], [pier.at[0], 0, pier.at[1]]),
    post("white", column.radius, porch.high, [column.at[0], 0, column.at[1]], 14),
  ];
}

function cornerPieces(face) {
  const { road, gate, top, proud } = LIBRARY_BLOCK.corner;
  return [faceBox("libBrick", face.road, road, [0, top], proud), faceBox("libBrick", face.south, gate, [0, top], proud)];
}

function bayPieces(face) {
  const { u, y, out, window, pipes } = LIBRARY_BLOCK.bay;
  return [
    faceBox("libGrey", face, u, y, [0, out]),
    ...windowRows(face, window, { cols: 3, rails: [0.28, 0.72], base: out }),
    ...pipes.map((pipe) => facePipe("frameWhite", face, pipe.u, pipe.y, { radius: 0.05, out: pipe.u > u[0] ? out + 0.06 : 0.07 })),
  ];
}

function towerSides() {
  const { z, sides, sideTop, slit } = LIBRARY_BLOCK.tower;
  const face = -z[0] + 0.05;
  return sides.flatMap(([a, b], index) => {
    const at = index === 0 ? a - 0.02 : b + 0.02;
    return [
      box("libBrick", [b - a, sideTop, z[1] + face], [(a + b) / 2, 0, (z[1] - face) / 2]),
      box("libPanel", [0.05, wide(slit.y), wide(slit.z)], [at, slit.y[0], middle(slit.z)]),
    ];
  });
}

function towerPieces(face) {
  const { x, z, top, cap, window, hood, panels, duct, door } = LIBRARY_BLOCK.tower;
  const base = -z[0];
  const u = around(window.at, window.width);
  return [
    box("libGrey", [wide(x), top, wide(z)], [middle(x), 0, middle(z)]),
    box("libFin", [wide(x) + 0.3, cap, wide(z) + 0.3], [middle(x), top, middle(z)]),
    ...towerSides(),
    ...windowRows(face, window, { cols: 2, rails: [0.45], base }),
    ...window.rows.map(([, high]) => faceBox("libJoint", face, [u[0] - 0.2, u[1] + 0.2], [high + 0.12, high + 0.12 + hood.thick], [base, base + hood.out])),
    ...panels.rows.map((row) => faceBox("libPanel", face, panels.u, row, [base, base + 0.05])),
    faceBox("libFin", face, x, duct.y, [base, base + duct.out]),
    faceBox("libPanel", face, door.u, door.y, [base, base + 0.06]),
  ];
}

function finBay(face, { u, cells, y, out, slabs, rows }) {
  const { width, slab, reveal } = LIBRARY_BLOCK.fin;
  const lines = stations(u[0] + width / 2, u[1] - width / 2, (wide(u) - width) / cells);
  return [
    ...lines.map((at) => faceBox("libFin", face, around(at, width), y, [0, out])),
    ...slabs.map((level) => faceBox("libFin", face, u, [level, level + slab], [0, out + 0.02])),
    ...lines.slice(1).flatMap((right, index) => rows.flatMap((row) => windowPieces(face, [lines[index] + width / 2 + reveal, right - width / 2 - reveal], row, { cols: 2, rails: [0.36, 0.7] }))),
  ];
}

function cooler([x, low], out) {
  const { size, fan } = LIBRARY_BLOCK.coolers;
  const front = -out - 0.12 - size[2];
  return [
    box("frameWhite", size, [x, low, -out - 0.12 - size[2] / 2]),
    ...(LITE ? [] : [disc("libJoint", fan, 0.03, [x - 0.1, low + size[1] / 2, front - 0.01], 16), disc("frameWhite", fan * 0.34, 0.05, [x - 0.1, low + size[1] / 2, front - 0.015], 10)]),
  ];
}

function flatPieces(face) {
  const { flat, joints } = LIBRARY_BLOCK;
  return [
    ...flat.at.flatMap((at) => flat.rows.flatMap(({ glass, panel }) => windowPieces(face, around(at, flat.width), glass, { cols: 2, rails: [0.44], extra: panel }))),
    facePipe("frameWhite", face, flat.pipe.u, flat.pipe.y, { radius: 0.055, out: 0.08 }),
    ...joints.levels.map((y) => faceBox("libJoint", face, flat.u, [y, y + joints.height], [0, joints.out])),
  ];
}

const stripPieces = (face) => LIBRARY_BLOCK.strips.map((u) => faceBox("libBrick", face, u, [0, LIBRARY_BLOCK.wall], [0, LIBRARY_BLOCK.stripOut]));

const coolerPieces = () => {
  const { tower, wall } = LIBRARY_BLOCK.coolers;
  return [...tower.map((spot) => cooler(spot, -LIBRARY_BLOCK.tower.z[0])), ...wall.map((spot) => cooler(spot, 0.1))].flat();
};

function gatePieces(face) {
  const { wide: broad, slim, rows, pier, box: hung, posts, post: thick, door, end } = LIBRARY_BLOCK.gate;
  const { wall } = LIBRARY_BLOCK;
  return [
    ...windowRows(face, { ...broad, rows }, { cols: 3, rails: [0.28, 0.72] }),
    ...windowRows(face, { ...slim, rows }, { cols: 1, rails: [0.28, 0.72] }),
    faceBox("libGrey", face, pier.z, [0, wall], [0, pier.out]),
    faceBox("libGrey", face, hung.z, hung.y, [0, hung.out]),
    ...windowRows(face, { ...hung }, { cols: 6, rails: [0.3], base: hung.out }),
    ...posts.map((z) => faceBox("libGrey", face, around(z, thick), [0, hung.y[0]], [hung.out - thick, hung.out])),
    ...windowPieces(face, around(door.at, door.width), door.y, { cols: 5, rails: [0.76] }),
    faceBox("libBrick", face, end, [0, wall], [0, 0.14]),
  ];
}

function farPieces(face) {
  const { strip, corner, window, lines, line } = LIBRARY_BLOCK.far;
  const rows = LIBRARY_BLOCK.flat.rows.map(({ glass }) => glass);
  return [
    ...[strip, corner].map((u) => faceBox("libBrick", face, u, [0, LIBRARY_BLOCK.wall], [0, LIBRARY_BLOCK.stripOut])),
    ...windowRows(face, { ...window, rows }, { cols: 2, rails: [0.44] }),
    ...lines.map((u) => faceBox("libFin", face, around(u, line.width), [0.2, LIBRARY_BLOCK.wall], [0, line.out])),
  ];
}

function campusPieces(face, length) {
  const { inset, every, width } = LIBRARY_BLOCK.campus;
  const rows = LIBRARY_BLOCK.flat.rows.map(({ glass }) => glass);
  return stations(inset, length - inset, every).flatMap((at) => windowRows(face, { at, width, rows }, { cols: 2, rails: [0.44] }));
}

export function libraryPieces(length, depth) {
  const face = facesOf(length, depth);
  return [
    ...bodyPieces(length, depth),
    ...cornerPieces(face),
    ...bayPieces(face.road),
    ...towerPieces(face.road),
    ...LIBRARY_BLOCK.fins.flatMap((bay) => finBay(face.road, bay)),
    ...stripPieces(face.road),
    ...flatPieces(face.road),
    ...coolerPieces(),
    ...gatePieces(face.south),
    ...farPieces(face.north),
    ...campusPieces(face.campus, length),
    ...roofPieces(length, depth),
  ];
}
