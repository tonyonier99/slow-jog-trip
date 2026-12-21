import { box } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { ARCADE_BLOCK } from "./schoolBlocksConfig.js";
import { archFill, faceBox, facePipe, facesOf, louverWindow, stations } from "./schoolFaces.js";
import { hexFacePieces } from "./schoolHex.js";

// 規則見 docs/技術規範.md 第 9 節第 88、91、115、143 條。
const louvers = (face, u) => ARCADE_BLOCK.floors.map((floor) => louverWindow(face, [u, floor + ARCADE_BLOCK.window.sill], ARCADE_BLOCK.window)).flat();

function baysOf(length) {
  const { every, pier } = ARCADE_BLOCK;
  const piers = stations(0, length, every).map((u) => Math.min(length - pier / 2, Math.max(pier / 2, u)));
  return { piers, bays: piers.slice(1).map((u, index) => [piers[index] + pier / 2, u - pier / 2]) };
}

function longFace(face, length) {
  const { height, pier, out, arch, pipes } = ARCADE_BLOCK;
  const { piers, bays } = baysOf(length);
  const segments = QUALITY.id === "low" ? arch.lowSegments : arch.segments;
  return [
    faceBox("arcCoping", face, [0, length], [arch.top, height], [0, out]),
    ...piers.map((u) => faceBox("arcBeige", face, [u - pier / 2, u + pier / 2], [0, arch.top], [0, out])),
    ...bays.flatMap((span) => archFill("arcBeige", face, span, arch.top, segments, [0, out])),
    ...bays.flatMap(([left, right]) => louvers(face, (left + right) / 2)),
    ...piers.filter((_, index) => index % pipes.every === 1).map((u) => facePipe("pipe", face, u, [pipes.low, arch.top], { radius: pipes.radius, out: out + pipes.out })),
  ];
}

function endFace(face, depth) {
  const { height, endWindows } = ARCADE_BLOCK;
  const columns = Array.from({ length: endWindows }, (_, index) => (depth * (index + 1)) / (endWindows + 1));
  return [faceBox("arcBeige", face, [0, depth], [0, height], [0, ARCADE_BLOCK.window.proud / 2]), ...columns.flatMap((u) => louvers(face, u))];
}

export function arcadePieces(length, depth) {
  const { height, out } = ARCADE_BLOCK;
  const face = facesOf(length, depth);
  return [
    box("arcBay", [length, height, depth], [length / 2, 0, depth / 2]),
    box("arcCoping", [length + out * 2, out, depth + out * 2], [length / 2, height - out, depth / 2]),
    ...longFace(face.road, length),
    ...(ARCADE_BLOCK.hex ? hexFacePieces(face.campus, length, depth, ARCADE_BLOCK.hex) : longFace(face.campus, length)),
    ...endFace(face.south, depth),
    ...endFace(face.north, depth),
  ];
}
