import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_HOTEL } from "./coastHotelConfig.js";
import { shadedBy, slabs } from "./coastWeather.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const front = [0, 0, -1];

export function groundPieces() {
  const { west, board } = COAST_HOTEL;
  const y = [west.plinth.y[1], west.groundTop];
  const skins = west.ground.flatMap(({ x }) => slabs(board.material, x, y, west.set, board));
  const foot = west.bays.map((bay) => block(COAST_HOTEL.shade, bay, west.plinth.y, [-west.plinth.out, west.set + 0.06]));
  return [...skins, ...foot, ...louverPieces()];
}

function louverPieces() {
  const { louver, west, recess } = COAST_HOTEL;
  const y = west.rows[louver.row];
  const z = recess - 0.16;
  const back = block(louver.back, louver.x, y, [z, z + 0.04]);
  if (LOW) return [back];
  const count = Math.floor(size(y) / louver.pitch);
  return [back, ...Array.from({ length: count }, (_, index) => y[0] + index * louver.pitch).map((v) => block(louver.material, louver.x, [v, v + louver.slat], [z - 0.06, z]))];
}

export function canopyPieces() {
  const { x, lift, rise, reach, bay, chord, web, material, box: sign, beams, ties } = COAST_HOTEL.canopy;
  const count = Math.round(size(x) / bay);
  const spots = Array.from({ length: count + 1 }, (_, index) => x[0] + (size(x) * index) / count);
  const levels = [lift, lift + rise];
  const chords = [-reach, -0.2].flatMap((z) => levels.map((y) => beam(material, [x[0], y, z], [x[1], y, z], [chord, chord])));
  const ribs = spots.map((at) => beam(material, [at, lift + rise, -reach], [at, lift + rise, 0], [web, web]));
  const webs = LOW ? [] : spots.slice(1).flatMap((at, index) => {
    const y = index % 2 ? levels : [...levels].reverse();
    return [beam(material, [spots[index], y[0], -reach], [at, y[1], -reach], [web, web]), beam(material, [spots[index], lift + rise, -reach], [at, lift + rise, -0.2], [web, web])];
  });
  return [
    ...chords, ...ribs, ...webs,
    ...x.map((at) => beam(material, [at, lift, -reach], [at, lift, 0], [chord, chord])),
    block(sign.material, sign.x, sign.y, sign.z),
    ...beams.xs.map((at) => block(beams.material, [at - beams.width / 2, at + beams.width / 2], [lift, beams.top], [-beams.thick - 0.06, -0.06])),
    ...ties.spots.map(([near, far]) => beam(ties.material, [near, ties.top, -0.05], [far, lift + rise, -reach + 0.2], [ties.bar, ties.bar])),
  ];
}

export function portalPieces() {
  const { portal: { x, y, bar, head, out, notch, material }, board } = COAST_HOTEL;
  const inside = [x[0] + bar, x[1] - bar];
  const z = -0.12;
  const slots = LOW ? [] : notch.ys.map((v) => block(material, [mid(inside) - notch.size[0] / 2, mid(inside) + notch.size[0] / 2], [v, v + notch.size[1]], [z - 0.02, z]));
  return [
    ...[[x[0], x[0] + bar], [x[1] - bar, x[1]]].map((edge) => block(material, edge, [0, y], [-out, 0.2])),
    block(material, x, [y - head, y], [-out, 0.2]),
    ...slabs(board.material, inside, [0.02, y - head], z, board),
    ...slots,
  ];
}
