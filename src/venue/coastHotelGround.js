import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { COAST_HOTEL } from "./coastHotelConfig.js";
import { shadedBy, slabs } from "./coastWeather.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);
const front = [0, 0, -1];

function ribs(x, y, z, material) {
  const { pitch, deep } = COAST_HOTEL.ribs;
  if (LOW) return [block(material, x, y, [z - deep, z + 0.02])];
  const count = Math.round(size(x) / pitch) * 2;
  const row = (v) => Array.from({ length: count + 1 }, (_, index) => [x[0] + (size(x) * index) / count, v, z - (index % 2) * deep]);
  return [shadedBy(metricGrid(material, [row(y[0]), row(mid(y)), row(y[1])], front), (u, v, w) => 0.72 + (z - w) * 9 + (v / y[1]) * 0.12)];
}

export function groundPieces() {
  const { west, stone, board, ribs: look } = COAST_HOTEL;
  const skin = { stone, board };
  const y = [west.plinth.y[1], west.groundTop];
  const skins = west.ground.flatMap(({ kind, x, dark }) => (kind === "ribs" ? ribs(x, y, west.set, dark ? look.darkMaterial : look.material) : slabs(skin[kind].material, x, y, west.set, skin[kind])));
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

function sheetPieces({ x, drop }) {
  const { lift, reach, sheet } = COAST_HOTEL.canopy;
  const z = -reach - sheet.out;
  const at = (index) => x[0] + (size(x) * index) / (drop.length - 1);
  const sway = (index) => z - 0.05 * (index % 2);
  const face = metricGrid(sheet.material, [drop.map((down, index) => [at(index), lift - down, sway(index)]), drop.map((_, index) => [at(index), lift - 0.12, z + 0.03]), drop.map((_, index) => [at(index), lift + sheet.rise, z + 0.06])], front);
  const top = metricGrid(sheet.material, [drop.map((_, index) => [at(index), lift + sheet.rise, z + 0.06]), drop.map((_, index) => [at(index), lift + sheet.rise + 0.12, z + 1.2])], [0, 1, 0]);
  return [shadedBy(face, (u, v) => 0.62 + 0.5 * Math.min(1, Math.max(0, (v - lift + 0.7) / 0.8))), top];
}

export function canopyPieces() {
  const { x, lift, rise, reach, thick, fascia, material, sheets, beams, bracket } = COAST_HOTEL.canopy;
  const along = mid(x);
  return [
    beam(material, [along, lift, -reach], [along, lift + rise, 0], [size(x), thick]),
    block(material, x, [lift - fascia, lift + 0.06], [-reach - 0.08, -reach]),
    ...sheets.flatMap(sheetPieces),
    ...x.map((at) => beam(bracket.material, [at, lift - fascia * 0.6, -reach], [at, lift - fascia * 1.3, 0], [bracket.width, bracket.height])),
    ...beams.xs.map((at) => block(beams.material, [at - beams.width / 2, at + beams.width / 2], [lift, beams.top], [-beams.thick - 0.06, -0.06])),
    ...beams.xs.map((at) => beam(beams.tieMaterial, [at, beams.top - 0.4, -beams.thick], [at, lift + 0.12, -reach + 0.2], [beams.tie, beams.tie])),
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
