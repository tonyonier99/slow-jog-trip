import { box } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { ARCADE_BLOCK } from "./schoolBlocksConfig.js";
import { archFill, faceBox, facePipe, facesOf, framedWindow, louverWindow, stations } from "./schoolFaces.js";
import { hexFacePieces } from "./schoolHex.js";
import { JAR_ARCHES } from "./scienceFrontConfig.js";
import { eaveWingAttic, eaveWingFace, eaveWingTins, jarExtras, jarFace } from "./scienceFront.js";

const louvers = (face, u, floors = ARCADE_BLOCK.floors, base = 0) => floors.map((floor) => louverWindow(face, [u, floor + ARCADE_BLOCK.window.sill], ARCADE_BLOCK.window, base)).flat();

function baysOf([from, to], every) {
  const { pier } = ARCADE_BLOCK;
  const piers = stations(from, to, every).map((u) => Math.min(to - pier / 2, Math.max(from + pier / 2, u)));
  return { piers, bays: piers.slice(1).map((u, index) => [piers[index] + pier / 2, u - pier / 2]) };
}

const segmentsNow = () => (QUALITY.id === "low" ? ARCADE_BLOCK.arch.lowSegments : ARCADE_BLOCK.arch.segments);
const middle = ([left, right]) => (left + right) / 2;

function gridFloor(face, u, floor) {
  const { window, cooler, infill } = ARCADE_BLOCK.grid;
  return [
    ...framedWindow(face, [u, floor + window.sill], window, infill),
    faceBox(cooler.material, face, [u - cooler.width / 2, u + cooler.width / 2], [floor + cooler.low, floor + cooler.high], [infill, infill + cooler.out]),
  ];
}

function gridColumns(face, [from, to], [low, high]) {
  const { grid, out } = ARCADE_BLOCK;
  const piers = stations(from, to, grid.every);
  return [
    faceBox(grid.wall, face, [from, to], [low, high], [0, grid.infill]),
    ...piers.map((u) => faceBox(grid.pier, face, [u - grid.column / 2, u + grid.column / 2], [low, high], [0, out])),
    ...piers.slice(1).map((u, index) => middle([piers[index], u])).flatMap((u) => grid.rows.filter((floor) => floor >= low && floor < high).flatMap((floor) => gridFloor(face, u, floor))),
    ...grid.slabs.filter((floor) => floor > low && floor < high).map((floor) => faceBox(grid.slab.material, face, [from, to], [floor - grid.slab.half, floor + grid.slab.half], [0, out])),
  ];
}

function atticPieces(depth) {
  const { attic } = ARCADE_BLOCK.grid;
  if (!attic) return [];
  const deep = depth - attic.back;
  return [eaveWingAttic(deep), ...(attic.campusFace ? atticBack(facesOf(0, deep).campus, attic.span, [ARCADE_BLOCK.height, ARCADE_BLOCK.height + attic.rise]) : [])];
}

function atticBack(face, [left, right], [low, top]) {
  const { coping } = ARCADE_BLOCK.grid.attic;
  return [...gridColumns(face, [left, right], [low, top]), faceBox("arcCoping", face, [left - coping, right + coping], [top, top + coping], [0, ARCADE_BLOCK.out + coping])];
}

const SEGMENT_FACES = Object.freeze({ eaves: eaveWingFace, jars: (face, [from, to]) => jarFace(face, to - from, JAR_ARCHES.height) });

function roadFace(face, length, parts) {
  return parts.flatMap((part, index) => SEGMENT_FACES[part.kind](face, [index === 0 ? 0 : parts[index - 1].to, part.to ?? length], part));
}

function longFace(face, length) {
  const { height, pier, out, arch, pipes } = ARCADE_BLOCK;
  const { piers, bays } = baysOf([0, length], ARCADE_BLOCK.every);
  return [
    faceBox("arcCoping", face, [0, length], [arch.top, height], [0, out]),
    ...piers.map((u) => faceBox("arcBeige", face, [u - pier / 2, u + pier / 2], [0, arch.top], [0, out])),
    ...bays.flatMap((span) => archFill("arcBeige", face, span, arch.top, segmentsNow(), [0, out])),
    ...bays.flatMap((span) => louvers(face, middle(span))),
    ...piers.filter((_, index) => index % pipes.every === 1).map((u) => facePipe("pipe", face, u, [pipes.low, arch.top], { radius: pipes.radius, out: out + pipes.out })),
  ];
}

function endFace(face, depth, height) {
  const { endWindows } = ARCADE_BLOCK;
  const columns = Array.from({ length: endWindows }, (_, index) => (depth * (index + 1)) / (endWindows + 1));
  return [faceBox("arcBeige", face, [0, depth], [0, height], [0, ARCADE_BLOCK.window.proud / 2]), ...columns.flatMap((u) => louvers(face, u))];
}

export function arcadePieces(length, depth, part) {
  const { out } = ARCADE_BLOCK;
  const face = facesOf(length, depth);
  const parts = ARCADE_BLOCK.road[part];
  const gridded = parts.some(({ kind }) => kind === "eaves");
  const height = gridded ? ARCADE_BLOCK.height : JAR_ARCHES.height;
  const body = depth - (ARCADE_BLOCK.hex?.corridor.deep ?? 0);
  return [
    ...(gridded ? [...eaveWingTins(), ...atticPieces(depth)] : []),
    box("arcBay", [length, height, body], [length / 2, 0, body / 2]),
    box("arcCoping", [length + out * 2, out, depth + out * 2], [length / 2, height - out, depth / 2]),
    ...roadFace(face.road, length, parts),
    ...(ARCADE_BLOCK.hex ? hexFacePieces(face.campus, length, depth, { ...ARCADE_BLOCK.hex, ...(ARCADE_BLOCK.hex.parts?.[part] ?? {}) }) : longFace(face.campus, length)),
    ...endFace(face.south, depth, height),
    ...endFace(face.north, depth, height),
    ...(gridded ? [] : jarExtras(face.road, length, depth)),
  ];
}
