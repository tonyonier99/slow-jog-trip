import { beam, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { platePiece } from "./laneHomes.js";
import { CORNER_YARD_HOMES, CORNER_YARD_SIZE } from "./cornerYardConfig.js";
import { around, block, facesOf, lifted, mid, ringOf, sashWindow, size } from "./seventhParts.js";

const LOW = QUALITY.id === "low";

function windowRow(face, level) {
  const { every, wide, y } = CORNER_YARD_SIZE.window;
  const count = Math.max(1, Math.floor(face.length / every));
  const step = face.length / count;
  return Array.from({ length: count }, (_, index) => around(step * (index + 0.5), wide)).flatMap((hole) => (LOW ? [face.pane("yardGlass", hole, lifted(y, level), 0.03)] : sashWindow(face, hole, lifted(y, level), { glass: "glassHotelDark", frame: "yardSash", lights: 2 })));
}

function pitchedPieces({ x, z, rise }, top) {
  const { eave, slab } = CORNER_YARD_SIZE;
  const ridge = top + rise;
  const slopes = [z[0] - eave, z[1] + eave].map((edge) => beam("yardRoof", [mid(x), top, edge], [mid(x), ridge, mid(z)], [size(x) + eave * 2, slab]));
  const gables = x.map((at, index) => metricGrid("yardHouse", [[[at, top, z[0]], [at, top, z[1]]], [[at, ridge, mid(z)], [at, ridge, mid(z)]]], [index ? 1 : -1, 0, 0]));
  return [...slopes, ...gables];
}

function flatPieces(home, top) {
  const { parapet, slab } = CORNER_YARD_SIZE;
  const { x, z } = home;
  const rim = facesOf(home).map((face) => face.pane("yardHouse", [0, face.length], [top, top + parapet]));
  return [platePiece("concrete", ringOf(home), top + parapet - slab, 1), ...rim, block("yardEave", [x[0] - 0.2, x[1] + 0.2], [top - slab, top], [z[0] - 0.2, z[1] + 0.35])];
}

function balconyPieces({ x, z }, level) {
  const { out, high, thick } = CORNER_YARD_SIZE.balcony;
  const edge = z[1] + out;
  const rails = [0.45, 0.75, 1].map((share) => block("yardSash", x, around(level + high * share, 0.07), [edge - 0.07, edge]));
  return [block("yardHouse", x, [level - thick, level + 0.25], [z[1], edge]), ...(LOW ? [] : rails)];
}

function homePieces(home) {
  const { floor } = CORNER_YARD_SIZE;
  const top = home.floors * floor;
  const faces = facesOf(home);
  const levels = Array.from({ length: home.floors }, (_, index) => index * floor);
  const walls = faces.map((face) => face.pane("yardHouse", [0, face.length], [0, top]));
  return [...walls, ...levels.flatMap((level) => [faces[1], faces[2]].flatMap((face) => windowRow(face, level))), ...(home.balcony ? levels.slice(1).flatMap((level) => balconyPieces(home, level)) : []), ...(home.rise ? pitchedPieces(home, top) : flatPieces(home, top))];
}

export const cornerYardPieces = () => CORNER_YARD_HOMES.flatMap(homePieces);
