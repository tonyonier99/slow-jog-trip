import { box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { LIBRARY_BLOCK } from "./schoolBlocksConfig.js";
import { faceBox, facesOf, framedWindow, stations } from "./schoolFaces.js";

const storeyLows = (from = 0) => Array.from({ length: LIBRARY_BLOCK.storeys - from }, (_, index) => (index + from) * LIBRARY_BLOCK.storey + LIBRARY_BLOCK.window.sill);

function shadeOver(face, [u, low], base) {
  const { window, shade } = LIBRARY_BLOCK;
  if (!shade) return [];
  const half = window.width / 2 + shade.over;
  const y = low + window.height + window.frame + shade.gap;
  return [faceBox(shade.material, face, [u - half, u + half], [y, y + shade.thick], [base, base + shade.out])];
}

function windowBars(face, [u, low], base) {
  const { width, height, mullion, proud, paint, bars, rail } = LIBRARY_BLOCK.window;
  if (QUALITY.id === "low") return [];
  const line = (across, up) => faceBox(paint.frame, face, across, up, [base, base + proud[2]]);
  const y = low + height * rail;
  return [...bars.map((share) => u - width / 2 + width * share).map((x) => line([x - mullion / 2, x + mullion / 2], [low, low + height])), line([u - width / 2, u + width / 2], [y - mullion / 2, y + mullion / 2])];
}

const libraryWindow = (face, spot, base) => [...framedWindow(face, spot, LIBRARY_BLOCK.window, base), ...windowBars(face, spot, base), ...shadeOver(face, spot, base)];

function windowGrid(face, columns, from = 0, base = 0) {
  return columns.flatMap((u) => storeyLows(from).flatMap((low) => libraryWindow(face, [u, low], base)));
}

function longColumns(length, skip) {
  const { longInset, longEvery, window } = LIBRARY_BLOCK;
  return stations(longInset, length - longInset, longEvery).filter((u) => !skip || u + window.width / 2 < skip[0] || u - window.width / 2 > skip[1]);
}

function roofPieces(length, depth) {
  const { wall, roof } = LIBRARY_BLOCK;
  const { out, fascia, rise, soffit } = roof;
  const [x0, x1, z0, z1] = [-out, length + out, -out, depth + out];
  const eave = wall + fascia;
  const half = depth / 2 + out;
  const [a, b] = [[x0 + half, eave + rise, depth / 2], [x1 - half, eave + rise, depth / 2]];
  const slope = (low, high, facing) => metricGrid("roofGrey", [low, high], facing);
  return [
    box("frameWhite", [x1 - x0, fascia, z1 - z0], [length / 2, wall, depth / 2]),
    metricGrid(soffit, [[[x0, wall - 0.01, z0], [x1, wall - 0.01, z0]], [[x0, wall - 0.01, z1], [x1, wall - 0.01, z1]]], [0, -1, 0]),
    slope([[x0, eave, z0], [x1, eave, z0]], [a, b], [0, 1, -0.3]),
    slope([[x0, eave, z1], [x1, eave, z1]], [a, b], [0, 1, 0.3]),
    slope([[x0, eave, z0], [x0, eave, z1]], [a, a], [-0.3, 1, 0]),
    slope([[x1, eave, z0], [x1, eave, z1]], [b, b], [0.3, 1, 0]),
  ];
}

function stairPieces() {
  const { x, z, top, out, side, slot } = LIBRARY_BLOCK.stair;
  const deep = z[1] - z[0] + out;
  const centre = [(x[0] + x[1]) / 2, 0, (z[0] + z[1] - out) / 2];
  return [
    box("libGrey", [x[1] - x[0], top, deep], centre),
    ...[x[0] - side / 2, x[1] + side / 2].map((at) => box("brickTile", [side, top - 0.4, deep - 0.5], [at, 0, centre[2]])),
    box("hallShade", [x[1] - x[0] - slot.inset * 2, slot.to - slot.from, 0.06], [centre[0], slot.from, -out - 0.02]),
    box("frameWhite", [x[1] - x[0] + 0.3, 0.16, deep + 0.3], [centre[0], top, centre[2]]),
  ];
}

function finPieces(face, length) {
  const { fins, storeys, storey, wall } = LIBRARY_BLOCK;
  const to = length - 0.6;
  const lows = Array.from({ length: storeys }, (_, index) => index * storey + 0.75);
  return [
    ...lows.map((y) => faceBox(fins.glass, face, [fins.from, to], [y, y + storey - fins.storeyGap - 0.7], [0, 0.04])),
    ...[...lows.map((y) => y - 0.75 + storey - fins.storeyGap / 2), 0.35].map((y) => faceBox(fins.material, face, [fins.from - 0.2, to + 0.2], [y - 0.1, y + 0.1], [0, fins.slab])),
    ...stations(fins.from, to, QUALITY.id === "low" ? fins.every * 2 : fins.every).map((u) => faceBox(fins.material, face, [u - fins.width / 2, u + fins.width / 2], [0.35, wall - 0.5], [0, fins.out])),
  ];
}

const jointPieces = (face, spans) => spans.flatMap((span) => LIBRARY_BLOCK.joints.levels.map((y) => faceBox(LIBRARY_BLOCK.joints.material, face, span, [y, y + LIBRARY_BLOCK.joints.height], [0, LIBRARY_BLOCK.joints.out])));

function entrancePieces(face) {
  const { pilotis, entrance } = LIBRARY_BLOCK;
  const { wall, doors, lites, transom } = entrance;
  const glass = (u, spec) => framedWindow(face, [u, spec.low], spec, wall.proud);
  return [
    faceBox("libGrey", face, pilotis.z, [0, wall.top], [0, wall.proud]),
    ...glass(doors.u, doors),
    ...lites.us.flatMap((u) => glass(u, lites)),
    ...framedWindow(face, [doors.u, transom.low], { ...doors, width: transom.width, height: transom.height }, wall.proud),
  ];
}

function bayPieces(face) {
  const { bay } = LIBRARY_BLOCK;
  const [z0, z1] = bay.z;
  return [
    faceBox("libGrey", face, bay.z, [bay.low, bay.high], [0, bay.out]),
    faceBox("frameWhite", face, [z0 - bay.cap.out, z1 + bay.cap.out], [bay.high, bay.high + bay.cap.thick], [0, bay.out + bay.cap.out]),
    ...[[z0, z0 + bay.columns], [z1 - bay.columns, z1]].map((span) => faceBox("libGrey", face, span, [0, bay.low], [bay.out - bay.columns, bay.out])),
    ...entrancePieces(face),
    ...LIBRARY_BLOCK.bayColumns.flatMap((u) => storeyLows(1).flatMap((low) => libraryWindow(face, [u, low], bay.out))),
  ];
}

function brickPiers(face, columns) {
  if (!LIBRARY_BLOCK.piers) return [];
  const { everyOther, width, out } = LIBRARY_BLOCK.piers;
  return columns.slice(1).map((u, index) => (u + columns[index]) / 2).filter((_, index) => index % everyOther === everyOther - 1).map((u) => faceBox("brickTile", face, [u - width / 2, u + width / 2], [0, LIBRARY_BLOCK.wall], [0, out]));
}

export function libraryPieces(length, depth) {
  const { wall, brick, stair, fins, endColumns } = LIBRARY_BLOCK;
  const face = facesOf(length, depth);
  return [
    box("libGrey", [length, wall, depth], [length / 2, 0, depth / 2]),
    faceBox("brickTile", face.road, brick.u, [brick.low, wall - 0.05], [0, brick.out]),
    ...finPieces(face.road, length),
    ...jointPieces(face.south, [[0, depth]]),
    ...jointPieces(face.road, [[brick.u[1], stair.x[0]]]),
    ...brickPiers(face.campus, longColumns(length, null)),
    ...stairPieces(),
    ...roofPieces(length, depth),
    ...bayPieces(face.south),
    ...windowGrid(face.south, endColumns.filter((u) => u < LIBRARY_BLOCK.pilotis.z[0])),
    ...windowGrid(face.road, longColumns(length, stair.x).filter((u) => u > brick.u[1] + 1 && u < fins.from)),
    ...windowGrid(face.campus, longColumns(length, null)),
    ...windowGrid(face.north, stations(LIBRARY_BLOCK.longInset, depth - LIBRARY_BLOCK.longInset, LIBRARY_BLOCK.longEvery)),
  ];
}
