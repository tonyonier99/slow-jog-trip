import { beam, box, piece, post } from "../city/landmarkParts.js";
import { metricPlane } from "./chainLink.js";
import { COAST_GLASS_HALL } from "./coastGlassHallConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 171 條「海岸路白色玻璃樓專屬建模」。
const { storey, storeys, balcony, corner, sides, slab, glass, mullion, rail, parapet, stair } = COAST_GLASS_HALL;
const range = (count) => Array.from({ length: count }, (_, index) => index);

function roundedBlock(material, [x0, x1], [z0, z1], radius, [y0, y1]) {
  const tall = y1 - y0;
  return [
    box(material, [x1 - x0 - radius, tall, z1 - z0], [(x0 + radius + x1) / 2, y0, (z0 + z1) / 2]),
    box(material, [radius, tall, z1 - z0 - radius], [x0 + radius / 2, y0, (z0 + radius + z1) / 2]),
    post(material, radius, tall, [x0 + radius, y0, z0 + radius], sides),
  ];
}

function edgeLine(core, depth) {
  const reach = corner - rail.inset;
  const arc = range(rail.arcSteps + 1).map((step) => (Math.PI / 2) * (step / rail.arcSteps)).map((angle) => [corner - reach * Math.sin(angle), corner - reach * Math.cos(angle)]);
  return [[core, rail.inset], ...arc, [rail.inset, depth]];
}

const segmentsOf = (line) => line.slice(1).map((to, index) => [line[index], to]).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.01);

function barsPanel([a, b], low, high) {
  const yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const geometry = metricPlane(Math.hypot(b[0] - a[0], b[1] - a[1]), high - low).rotateY(yaw).translate((a[0] + b[0]) / 2, (low + high) / 2, (a[1] + b[1]) / 2);
  return piece(rail.bars, geometry);
}

function railing(line, y) {
  const top = y + rail.height;
  const bar = (at, [a, b]) => beam(rail.material, [a[0], at, a[1]], [b[0], at, b[1]], rail.bar);
  return segmentsOf(line).flatMap((segment) => [bar(top - rail.bar[1] / 2, segment), bar(y + rail.height * rail.mid, segment), barsPanel(segment, y, top - rail.bar[1])]);
}

const solidRim = (line, y) => segmentsOf(line).map(([a, b]) => beam(slab.material, [a[0], y + parapet.height / 2, a[1]], [b[0], y + parapet.height / 2, b[1]], [parapet.thick, parapet.height]));

function mullions(core, depth, [low, high]) {
  const along = (from, to) => range(Math.max(0, Math.floor((to - from) / mullion.every))).map((index) => from + mullion.every * (index + 0.5));
  const size = [mullion.width, high - low, mullion.width];
  return [
    ...along(corner, core).map((x) => box(mullion.material, size, [x, low, balcony - mullion.out])),
    ...along(corner, depth).map((z) => box(mullion.material, size, [balcony - mullion.out, low, z])),
  ];
}

function floorPieces(core, depth, level) {
  const [low, high] = [level * storey + slab.above, (level + 1) * storey - slab.below];
  return [...roundedBlock(glass, [balcony, core], [balcony, depth], corner - balcony, [low, high]), ...mullions(core, depth, [low, high])];
}

function levelPieces(core, depth, level) {
  const y = level * storey;
  const line = edgeLine(core, depth);
  const deck = roundedBlock(slab.material, [0, core], [0, depth], corner, [y - slab.below, y + slab.above]);
  return [...deck, ...(level === storeys ? solidRim(line, y + slab.above) : railing(line, y + slab.above))];
}

function flightPieces(core, length, depth, level) {
  const { width, thick, margin, guard, landing } = stair;
  const [laneA, laneB] = [core + margin + width / 2, length - margin - width / 2];
  const [near, far] = [landing, depth - landing];
  const [y0, half, y1] = [level * storey, level * storey + storey / 2, (level + 1) * storey];
  const side = length - guard[0] / 2;
  return [
    beam(stair.wall, [laneA, y0, near], [laneA, half, far], [width, thick]),
    beam(stair.wall, [laneB, half, far], [laneB, y1, near], [width, thick]),
    box(stair.wall, [length - core, thick, landing], [(core + length) / 2, half - thick, depth - landing / 2]),
    box(stair.wall, [length - core, thick, landing], [(core + length) / 2, y1 - thick, landing / 2]),
    beam(stair.wall, [side, half + guard[1] / 2, far], [side, y1 + guard[1] / 2, near], guard),
    beam(stair.wall, [side, y0 + guard[1] / 2, near], [side, half + guard[1] / 2, far], guard),
    beam(stair.wall, [core, y1 + guard[1] / 2, guard[0] / 2], [length, y1 + guard[1] / 2, guard[0] / 2], guard),
  ];
}

export function coastGlassHallPieces(length, depth) {
  const core = length - stair.span;
  const top = storeys * storey;
  return [
    ...range(storeys).flatMap((level) => floorPieces(core, depth, level)),
    ...range(storeys).map((level) => level + 1).flatMap((level) => levelPieces(core, depth, level)),
    box(stair.wall, [stair.thick, top, depth - balcony], [core - stair.thick / 2, 0, (depth + balcony) / 2]),
    ...range(storeys - 1).flatMap((level) => flightPieces(core, length, depth, level)),
  ];
}
