import * as THREE from "three";
import { piece, post } from "../city/landmarkParts.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { COAST_NORTH_BLOCKS, COAST_NORTH_TANK } from "./coastNorthConfig.js";
import { platePiece } from "./laneHomes.js";
import { around, facesOf, ringOf } from "./seventhParts.js";

const LOW = QUALITY.id === "low";
const GLASS = ["glassHotelDark", "glassHotel", "glassHotelBlue", "glassHotelCurtain"];
const EDGE = 1.2;

function floorPieces(face, spec, level, seed) {
  const count = Math.max(1, Math.floor((face.length - EDGE) / spec.every));
  const step = face.length / count;
  const y = [level + 0.95, level + 2.45];
  if (LOW) return [face.pane("glassHotelDark", [EDGE, face.length - EDGE], y, 0.03)];
  const windows = Array.from({ length: count }, (_, index) => (index + 0.5) * step).flatMap((at, index) => [
    face.pane(GLASS[Math.floor(hash(seed + index, 67) * GLASS.length)], around(at, spec.wide), y, 0.04),
    face.pane("cnShade", around(at, spec.wide + 0.2), [y[0] - 0.14, y[0]], 0.12),
    ...(spec.panel ? [face.pane(spec.panel, around(at, spec.wide), [y[0] - 0.8, y[0] - 0.14], 0.05)] : []),
  ]);
  return [...windows, ...(spec.bands ? [face.pane("cnShade", [0, face.length], [level - 0.1, level + 0.1], 0.03)] : [])];
}

function blockPieces(spec, order) {
  const faces = facesOf(spec);
  const floors = Array.from({ length: Math.floor((spec.top - 1) / spec.floor) }, (_, index) => index * spec.floor);
  const seen = [faces[0], faces[1], faces[3]];
  return [
    ...faces.map((face) => face.pane(spec.wall, [0, face.length], [0, spec.top])), platePiece("cnShade", ringOf(spec), spec.top - 0.6, 1),
    ...seen.flatMap((face, side) => floors.flatMap((level) => floorPieces(face, spec, level, order * 97 + side * 31 + Math.round(level)))),
  ];
}

function tankPieces() {
  const { at: [x, z], pole, high, ball, sides } = COAST_NORTH_TANK;
  return [post("cnWhite", pole, high, [x, 0, z], 12), piece("cnWhite", new THREE.SphereGeometry(ball, sides, sides / 2).translate(x, high + ball * 0.8, z))];
}

export const coastNorthPieces = () => [...COAST_NORTH_BLOCKS.flatMap(blockPieces), ...tankPieces()];
