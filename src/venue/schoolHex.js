import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { piece } from "../city/landmarkParts.js";
import { plaqueMap } from "../city/landmarkText.js";
import { QUALITY } from "../quality.js";
import { faceBox } from "./schoolFaces.js";
import { hallFrame } from "./schoolFrontPlan.js";

function hexPoints([cx, cy], { width, height, tip, peak }) {
  const [half, low, high] = [width / 2, cy - height / 2, cy + height / 2];
  const corners = peak
    ? [[cx - half, low + peak], [cx, low], [cx + half, low + peak], [cx + half, high - peak], [cx, high], [cx - half, high - peak]]
    : [[cx - half, cy], [cx - half + tip, low], [cx + half - tip, low], [cx + half, cy], [cx + half - tip, high], [cx - half + tip, high]];
  return corners.map(([x, y]) => new THREE.Vector2(x, y));
}

function edgeCells(length, hex) {
  const count = Math.floor((length - hex.margin - hex.every / 2) / hex.every) + 1;
  const columnAt = (index) => (hex.edge === "end" ? length - hex.every / 2 - index * hex.every : hex.every / 2 + index * hex.every);
  return Array.from({ length: hex.rows * count }, (_, index) => {
    const [row, column] = [Math.floor(index / count), index % count];
    return { at: [columnAt(column), hex.base + row * hex.pitch], panel: (column + (hex.phase ?? 0)) % hex.panelEvery === 0 };
  });
}

export function hexCells(length, hex) {
  if (hex.edge) return edgeCells(length, hex);
  const columns = Math.floor((length - hex.margin * 2) / hex.every) + 1;
  const start = (length - (columns - 1) * hex.every) / 2;
  return Array.from({ length: hex.rows * columns }, (_, index) => {
    const [row, column] = [Math.floor(index / columns), index % columns];
    return { at: [start + column * hex.every, hex.base + row * hex.pitch], panel: column % hex.panelEvery === 0 };
  });
}

function latticeGeometry(length, hex, cells) {
  const outline = new THREE.Shape([[0, 0], [length, 0], [length, hex.top], [0, hex.top]].map(([x, y]) => new THREE.Vector2(x, y)));
  outline.holes = cells.map(({ at }) => new THREE.Path(hexPoints(at, hex)));
  const geometry = new THREE.ExtrudeGeometry(outline, { depth: hex.thick, bevelEnabled: false, curveSegments: 1 });
  return mergeVertices(geometry);
}

const LITE = QUALITY.id === "low";

function windowPieces(face, [u, y], { width, height, frame, mullions, proud, glass = "glass" }) {
  const [left, right, low, high] = [u - width / 2, u + width / 2, y - height / 2, y + height / 2];
  const count = LITE ? 0 : mullions;
  const bars = Array.from({ length: count }, (_, index) => left + ((index + 1) * width) / (count + 1));
  return [
    faceBox(glass, face, [left, right], [low, high], [0, proud]),
    faceBox("frameWhite", face, [left - frame, right + frame], [high, high + frame], [0, proud * 2]),
    faceBox("frameWhite", face, [left - frame, right + frame], [low - frame, low], [0, proud * 2]),
    ...bars.map((x) => faceBox("frameWhite", face, [x - frame / 2, x + frame / 2], [low, high], [0, proud * 2])),
  ];
}

function letterPlate(index, count, { size, lift, gap, at }, front) {
  const geometry = new THREE.PlaneGeometry(size, size).translate(at[index], lift, front + gap);
  const uv = geometry.getAttribute("uv");
  for (let k = 0; k < uv.count; k += 1) uv.setX(k, (index + uv.getX(k)) / count);
  return geometry;
}

export function hexNameMesh(hall, name, hex) {
  const count = [...name.text].length;
  const map = plaqueMap({ text: name.text, ground: name.ground, ink: name.ink, upright: false, aspect: count, frame: false });
  const material = new THREE.MeshStandardMaterial({ map, roughness: name.roughness, metalness: name.metalness });
  const local = mergeGeometries(Array.from({ length: count }, (_, index) => letterPlate(index, count, name, hall.depth + hex.thick)));
  const frame = hallFrame(hall);
  const mesh = new THREE.Mesh(local.rotateY(frame.yaw).translate(frame.at[0], 0, frame.at[1]), material);
  mesh.castShadow = false;
  return mesh;
}

function openingPath([cx, cy], hex, ground) {
  const { side, flare, foot } = hex.corridor.opening;
  const [low, high] = [ground ? foot : cy - hex.height / 2 + hex.peak, cy + hex.height / 2 - hex.peak];
  const [wide, narrow] = [hex.width / 2 - side, hex.width / 2 - side - flare];
  return new THREE.Path([[cx - wide, low], [cx + wide, low], [cx + narrow, high], [cx - narrow, high]].map(([x, y]) => new THREE.Vector2(x, y)));
}

function infillGeometry(length, hex, open) {
  const outline = new THREE.Shape([[0, 0], [length, 0], [length, hex.top], [0, hex.top]].map(([x, y]) => new THREE.Vector2(x, y)));
  outline.holes = open.map(({ at }) => openingPath(at, hex, at[1] === hex.base));
  return mergeVertices(new THREE.ExtrudeGeometry(outline, { depth: hex.corridor.board, bevelEnabled: false, curveSegments: 1 }));
}

function corridorPieces(face, length, depth, hex, open) {
  const { deep, board, slab, back, window } = hex.corridor;
  const inner = { ...face, at: face.at - face.sign * deep };
  const floors = Array.from({ length: hex.rows }, (_, row) => hex.base + row * hex.pitch + hex.height / 2 + (hex.pitch - hex.height) / 2);
  return [
    piece(hex.infill.material, infillGeometry(length, hex, open).translate(0, 0, depth - board + hex.infill.proud)),
    faceBox(back.material, inner, [0, length], [0, hex.top], [0, back.proud]),
    ...floors.map((y) => faceBox(slab.material, inner, [0, length], [Math.min(y, hex.top) - slab.thick, Math.min(y, hex.top)], [0, deep - board])),
    ...open.flatMap(({ at }) => windowPieces({ ...inner, at: inner.at + inner.sign * back.proud }, at, window)),
  ];
}

export function hexFacePieces(face, length, depth, hex) {
  const cells = hexCells(length, hex);
  const lattice = piece("hexFrame", latticeGeometry(length, hex, cells).translate(0, 0, depth));
  return [lattice, ...corridorPieces(face, length, depth, hex, cells.filter(({ panel }) => !panel))];
}
