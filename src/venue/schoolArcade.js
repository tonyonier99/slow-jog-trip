import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { beam, box, piece } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { ARCADE_BLOCK } from "./schoolBlocksConfig.js";
import { archFill, faceBox, facePipe, facesOf, framedWindow, louverWindow, stations } from "./schoolFaces.js";
import { hexFacePieces } from "./schoolHex.js";

// 規則見 docs/技術規範.md 第 9 節第 88、91、115、143 條。
const louvers = (face, u, floors = ARCADE_BLOCK.floors, base = 0) => floors.map((floor) => louverWindow(face, [u, floor + ARCADE_BLOCK.window.sill], ARCADE_BLOCK.window, base)).flat();

function baysOf([from, to], every) {
  const { pier } = ARCADE_BLOCK;
  const piers = stations(from, to, every).map((u) => Math.min(to - pier / 2, Math.max(from + pier / 2, u)));
  return { piers, bays: piers.slice(1).map((u, index) => [piers[index] + pier / 2, u - pier / 2]) };
}

const segmentsNow = () => (QUALITY.id === "low" ? ARCADE_BLOCK.arch.lowSegments : ARCADE_BLOCK.arch.segments);
const middle = ([left, right]) => (left + right) / 2;

// 見 docs/技術規範.md 第 9 節第 169 條「科學館立面分段」。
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

function atticPieces(face, depth) {
  const { grid, height, out } = ARCADE_BLOCK;
  if (!grid.attic) return [];
  const { span, rise, back, coping } = grid.attic;
  const [left, right] = span;
  const top = height + rise;
  return [
    box(grid.wall, [right - left, rise, depth - back], [middle(span), height, (depth - back) / 2]),
    faceBox(grid.slab.material, face, span, [height - grid.slab.half, height + grid.slab.half], [0, out]),
    ...gridColumns(face, span, [height, top]),
    faceBox("arcCoping", face, [left - coping, right + coping], [top, top + coping], [0, out + coping]),
    ...(grid.attic.campusFace ? atticBack(facesOf(0, depth - back).campus, span, [height, top]) : []),
  ];
}

// 見 docs/技術規範.md 第 9 節第 171 條「科學館頂樓校內面」：campusFace 為真時頂樓朝校內那面也畫格子；沒設照舊素面。
function atticBack(face, [left, right], [low, top]) {
  const { coping } = ARCADE_BLOCK.grid.attic;
  return [...gridColumns(face, [left, right], [low, top]), faceBox("arcCoping", face, [left - coping, right + coping], [top, top + coping], [0, ARCADE_BLOCK.out + coping])];
}

const gridSegment = (face, span) => gridColumns(face, span, [0, ARCADE_BLOCK.height]);

function archBays(face, span, { count, top }) {
  const { height, out } = ARCADE_BLOCK;
  const { piers, bays } = baysOf(span, (span[1] - span[0]) / count);
  const inside = ARCADE_BLOCK.floors.filter((floor) => floor + ARCADE_BLOCK.window.sill + ARCADE_BLOCK.window.height < top);
  return [
    faceBox("arcCoping", face, span, [top, height], [0, out]),
    ...piers.map((u) => faceBox("arcBeige", face, [u - ARCADE_BLOCK.pier / 2, u + ARCADE_BLOCK.pier / 2], [0, top], [0, out])),
    ...bays.flatMap((bay) => archFill("arcBeige", face, bay, top, segmentsNow(), [0, out])),
    ...bays.flatMap((bay) => louvers(face, middle(bay), inside)),
  ];
}

function windowWall(face, span, { every, floors, arcade }) {
  const { height, out } = ARCADE_BLOCK;
  const { piers, bays } = baysOf(span, arcade.every);
  const columns = stations(span[0] + every / 2, span[1] - every / 2, every);
  return [
    faceBox("arcBeige", face, span, [arcade.top, height], [0, out]),
    faceBox("arcBeige", face, span, [0, arcade.sill], [0, out]),
    ...piers.map((u) => faceBox("arcBeige", face, [u - arcade.pier / 2, u + arcade.pier / 2], [0, arcade.top], [0, out])),
    ...bays.flatMap((bay) => archFill("arcBeige", face, bay, arcade.top, ARCADE_BLOCK.arch.lowSegments, [0, out])),
    ...columns.flatMap((u) => louvers(face, u, floors, out)),
  ];
}

function plainWall(face, span, { pipes }) {
  const { height, out } = ARCADE_BLOCK;
  const { radius, low } = ARCADE_BLOCK.pipes;
  return [faceBox("arcBeige", face, span, [0, height], [0, out]), ...pipes.map((share) => facePipe("pipe", face, span[0] + (span[1] - span[0]) * share, [low, height], { radius, out: out + ARCADE_BLOCK.pipes.out }))];
}

// 見 docs/技術規範.md 第 9 節第 171 條「科學館弧形山牆」（H10：牆頂本身彎成弧、高出屋頂，裡面一個內凹大拱）。
function arcPoints([cu, cy], radius, [from, to], steps) {
  return Array.from({ length: steps + 1 }, (_, index) => from + ((to - from) * index) / steps).map((angle) => new THREE.Vector2(cu + radius * Math.cos(angle), cy + radius * Math.sin(angle)));
}

function gableOutline([u0, u1], { rise, inset, innerTop }) {
  const [half, spring, steps] = [(u1 - u0) / 2, ARCADE_BLOCK.height, segmentsNow()];
  const radius = (half * half + rise * rise) / (2 * rise);
  const centre = [(u0 + u1) / 2, spring + rise - radius];
  const start = Math.atan2(spring - centre[1], half);
  const inner = half - inset;
  const innerSpring = innerTop - inner;
  return [
    new THREE.Vector2(u0, 0), new THREE.Vector2(u0 + inset, 0),
    ...arcPoints([centre[0], innerSpring], inner, [Math.PI, 0], steps),
    new THREE.Vector2(u1 - inset, 0), new THREE.Vector2(u1, 0),
    ...arcPoints(centre, radius, [start, Math.PI - start], steps),
  ];
}

function gableFace(face, span, spec) {
  const shape = new THREE.Shape(gableOutline(span, spec));
  const geometry = mergeVertices(new THREE.ExtrudeGeometry(shape, { depth: spec.out, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, face.at - spec.out));
  const inside = ARCADE_BLOCK.floors.filter((floor) => floor + ARCADE_BLOCK.window.sill + ARCADE_BLOCK.window.height < spec.innerTop);
  return [piece("arcBeige", geometry), ...louvers(face, middle(span), inside.slice(-1))];
}

const SEGMENT_FACES = Object.freeze({ grid: gridSegment, gable: (face, span, spec) => (spec.rise ? gableFace(face, span, spec) : archBays(face, span, { ...spec, count: 1 })), arches: archBays, windows: windowWall, plain: plainWall });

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

function endFace(face, depth) {
  const { height, endWindows } = ARCADE_BLOCK;
  const columns = Array.from({ length: endWindows }, (_, index) => (depth * (index + 1)) / (endWindows + 1));
  return [faceBox("arcBeige", face, [0, depth], [0, height], [0, ARCADE_BLOCK.window.proud / 2]), ...columns.flatMap((u) => louvers(face, u))];
}

// 見 docs/技術規範.md 第 9 節第 166 條「科學館屋頂斜架」、第 169 條：沒設 roofFrame 照舊。
function roofFramePieces() {
  const spec = ARCADE_BLOCK.grid?.roofFrame;
  if (!spec) return [];
  const { inset, reach, high, low, every, post, rafter, purlins, purlin, material, span } = spec;
  const top = ARCADE_BLOCK.height;
  const xs = stations(span[0], span[1], every);
  const along = (share) => [top + high + (low - high) * share, inset + reach * share];
  const rafters = xs.flatMap((x) => [
    box(material, [post, high, post], [x, top, inset]),
    box(material, [post, low, post], [x, top, inset + reach]),
    beam(material, [x, ...along(0)], [x, ...along(1)], rafter),
  ]);
  const runs = Array.from({ length: purlins }, (_, index) => along(index / (purlins - 1))).map(([y, z]) => beam(material, [xs[0], y + rafter[1] / 2, z], [xs.at(-1), y + rafter[1] / 2, z], purlin));
  return [...rafters, ...runs];
}

export function arcadePieces(length, depth, part) {
  const { height, out } = ARCADE_BLOCK;
  const face = facesOf(length, depth);
  const parts = ARCADE_BLOCK.road[part];
  const gridded = parts.some(({ kind }) => kind === "grid");
  return [
    ...(gridded ? [...roofFramePieces(), ...atticPieces(face.road, depth)] : []),
    box("arcBay", [length, height, depth], [length / 2, 0, depth / 2]),
    box("arcCoping", [length + out * 2, out, depth + out * 2], [length / 2, height - out, depth / 2]),
    ...roadFace(face.road, length, parts),
    ...(ARCADE_BLOCK.hex ? hexFacePieces(face.campus, length, depth, { ...ARCADE_BLOCK.hex, ...(ARCADE_BLOCK.hex.parts?.[part] ?? {}) }) : longFace(face.campus, length)),
    ...endFace(face.south, depth),
    ...endFace(face.north, depth),
  ];
}
