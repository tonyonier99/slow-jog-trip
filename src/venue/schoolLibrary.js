import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { LIBRARY_BLOCK } from "./schoolBlocksConfig.js";
import { faceBox, facesOf, framedWindow, stations } from "./schoolFaces.js";

// 規則見 docs/技術規範.md 第 9 節第 88 條。
const storeyLows = (from = 0) => Array.from({ length: LIBRARY_BLOCK.storeys - from }, (_, index) => (index + from) * LIBRARY_BLOCK.storey + LIBRARY_BLOCK.window.sill);

function windowGrid(face, columns, from = 0, base = 0) {
  return columns.flatMap((u) => storeyLows(from).flatMap((low) => framedWindow(face, [u, low], LIBRARY_BLOCK.window, base)));
}

function longColumns(length, skip) {
  const { longInset, longEvery, window } = LIBRARY_BLOCK;
  return stations(longInset, length - longInset, longEvery).filter((u) => !skip || u + window.width / 2 < skip[0] || u - window.width / 2 > skip[1]);
}

function roofPieces(length, depth) {
  const { wall, roof } = LIBRARY_BLOCK;
  const { out, fascia, rise, thick } = roof;
  const [x0, x1, mid] = [-out, length + out, depth / 2];
  const ridge = wall + fascia + rise;
  const eaveY = wall + fascia;
  const slopes = [-out, depth + out].map((z) => beam("roofGrey", [length / 2, eaveY, z], [length / 2, ridge, mid], [x1 - x0, thick]));
  const gables = [0, length].map((x) => metricGrid("libGrey", [[[x, eaveY, 0], [x, eaveY, depth]], [[x, ridge, mid], [x, ridge, mid]]], [x === 0 ? -1 : 1, 0, 0]));
  const boards = [x0, x1].flatMap((x) => [-out, depth + out].map((z) => beam("frameWhite", [x, eaveY, z], [x, ridge + fascia / 2, mid], [fascia / 2, fascia])));
  return [box("frameWhite", [x1 - x0, fascia, depth + out * 2], [length / 2, wall, mid]), ...slopes, ...gables, ...boards];
}

function stairPieces() {
  const { x, z, top, brickFrom, out } = LIBRARY_BLOCK.stair;
  const size = (low, high) => [x[1] - x[0], high - low, z[1] - z[0] + out];
  const at = (low) => [(x[0] + x[1]) / 2, low, (z[0] + z[1] - out) / 2];
  return [box("libGrey", size(0, brickFrom), at(0)), box("brickTile", size(brickFrom, top), at(brickFrom))];
}

function bayPieces(face) {
  const { bay, pilotis } = LIBRARY_BLOCK;
  const [z0, z1] = bay.z;
  return [
    faceBox("libGrey", face, bay.z, [bay.low, bay.high], [0, bay.out]),
    faceBox("frameWhite", face, [z0 - bay.cap.out, z1 + bay.cap.out], [bay.high, bay.high + bay.cap.thick], [0, bay.out + bay.cap.out]),
    ...[[z0, z0 + bay.columns], [z1 - bay.columns, z1]].map((span) => faceBox("libGrey", face, span, [0, bay.low], [bay.out - bay.columns, bay.out])),
    faceBox("shade", face, pilotis.z, [0, pilotis.height], [0, pilotis.proud]),
    ...LIBRARY_BLOCK.bayColumns.flatMap((u) => storeyLows(1).flatMap((low) => framedWindow(face, [u, low], LIBRARY_BLOCK.window, bay.out))),
  ];
}

export function libraryPieces(length, depth) {
  const { wall, brick, stair, endColumns } = LIBRARY_BLOCK;
  const face = facesOf(length, depth);
  return [
    box("libGrey", [length, wall, depth], [length / 2, 0, depth / 2]),
    faceBox("brickTile", face.south, brick.z, [0, brick.top], [0, brick.out]),
    ...stairPieces(),
    ...roofPieces(length, depth),
    ...bayPieces(face.south),
    ...windowGrid(face.south, endColumns.filter((u) => u < LIBRARY_BLOCK.pilotis.z[0])),
    ...windowGrid(face.road, longColumns(length, stair.x)),
    ...windowGrid(face.campus, longColumns(length, null)),
    ...windowGrid(face.north, stations(LIBRARY_BLOCK.longInset, depth - LIBRARY_BLOCK.longInset, LIBRARY_BLOCK.longEvery)),
  ];
}
