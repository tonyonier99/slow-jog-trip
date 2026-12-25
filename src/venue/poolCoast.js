import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { POOL_ROOF } from "./poolCoastConfig.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const pairs = (items) => items.slice(1).map((item, index) => [items[index], item]);

function steps([from, to], every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

const shell = (arc, x) => pairs(arc).map(([[z0, y0], [z1, y1]]) => beam(POOL_ROOF.material, [mid(x), y0, z0], [mid(x), y1, z1], [size(x), POOL_ROOF.thick]));

const heightAt = (arc, z) => {
  const [[z0, y0], [z1, y1]] = pairs(arc).find(([, end]) => z <= end[0]) ?? pairs(arc).at(-1);
  return y0 + ((y1 - y0) * (z - z0)) / (z1 - z0);
};

function gableSeams(arc, x, floor) {
  const { every, width, edge, material } = POOL_ROOF.seams;
  const ends = [arc[0][0], arc.at(-1)[0]];
  const ribs = steps(ends, every).map((z) => [z, heightAt(arc, z)]).filter(([, y]) => y > floor + 0.1).map(([z, y]) => box(material, [width, y - floor, width], [x, floor, z]));
  const rim = pairs(arc).filter(([a, b]) => Math.min(a[1], b[1]) >= floor).map(([[z0, y0], [z1, y1]]) => beam(material, [x, y0, z0], [x, y1, z1], [edge, edge]));
  return [...ribs, ...rim, box(material, [edge, edge, size(ends)], [x, floor - edge, mid(ends)])];
}

function roofSeams(arc, x) {
  const { roofEvery, roofWidth, reach, material } = POOL_ROOF.seams;
  const lift = POOL_ROOF.thick / 2;
  return pairs(arc).filter(([[z]]) => z < reach).flatMap(([[z0, y0], [z1, y1]]) => steps(x, roofEvery).map((at) => beam(material, [at, y0 + lift, z0], [at, y1 + lift, z1], [roofWidth, 0.03])));
}

function gable(arc, x, floor, outside) {
  const rows = [arc.map(([z]) => [x, floor, z]), arc.map(([z, y]) => [x, Math.max(y, floor), z])];
  return [...[-1, 1].map((side) => metricGrid(side === outside ? POOL_ROOF.end : POOL_ROOF.inside, rows, [side, 0, 0])), ...(LOW ? [] : gableSeams(arc, x + outside * POOL_ROOF.seams.proud, floor))];
}

function roofs() {
  const { low, high, flat, thick } = POOL_ROOF;
  return [
    ...[low, high].flatMap(({ arc, runs }) => runs.flatMap((x) => shell(arc, x))),
    ...(LOW ? [] : [low, high].flatMap(({ arc, runs }) => runs.flatMap((x) => roofSeams(arc, x)))),
    ...low.ends.flatMap((x) => gable(low.arc, x, low.floor, -1)),
    ...high.runs.flatMap((x) => x.flatMap((end, index) => gable(high.arc, end, high.floor, index === 0 ? -1 : 1))),
    box(flat.material, [size(flat.x), thick, size(flat.z)], [mid(flat.x), flat.y - thick, mid(flat.z)]),
  ];
}

function band() {
  const { x, z, y, thick, material, rib, ribMaterial, every, trim, trimMaterial } = POOL_ROOF.band;
  const { skirt } = POOL_ROOF;
  const line = (level) => box(trimMaterial, [size(x) + 0.3, trim, thick + 0.16], [mid(x), level - trim / 2, z]);
  const seam = (at) => box(ribMaterial, [rib, size(y), 0.04], [at, y[0], z - thick / 2 - 0.02]);
  return [
    box(material, [size(x), size(y), thick], [mid(x), y[0], z]),
    ...y.map(line),
    ...(LOW ? [] : [...steps(x, every).map(seam), box(ribMaterial, [size(x), rib, 0.04], [mid(x), mid(y), z - thick / 2 - 0.02])]),
    beam(trimMaterial, [mid(skirt.x), skirt.from[1], skirt.from[0]], [mid(skirt.x), skirt.to[1], skirt.to[0]], [size(skirt.x), skirt.thick]),
  ];
}

function columns(floor) {
  const { xs, z, width, material, foot, top } = POOL_ROOF.columns;
  const drawn = LOW ? xs.filter((_, index) => index % 2 === 0) : xs;
  return drawn.flatMap((x) => [box(material, [width, top - floor, width], [x, floor, z]), box(foot.material, [foot.width, foot.high, foot.width], [x, floor, z])]);
}

function truss(x) {
  const { arc, rise, chord, web, material } = POOL_ROOF.truss;
  const point = ([z, y], up = 0) => [x, y + up, z];
  const lines = [0, rise].flatMap((up) => pairs(arc).map(([a, b]) => beam(material, point(a, up), point(b, up), [chord, chord])));
  return LOW ? lines.slice(0, arc.length - 1) : [...lines, ...pairs(arc).map(([a, b], index) => beam(material, point(a, index % 2 === 0 ? 0 : rise), point(b, index % 2 === 0 ? rise : 0), [web, web]))];
}

export function poolRoofPieces(floor) {
  const { back, court } = POOL_ROOF;
  return [
    ...roofs(),
    ...band(),
    ...columns(floor),
    ...POOL_ROOF.truss.xs.flatMap(truss),
    ...[back, court].map(({ x, y, z, thick, material }) => box(material, [size(x), size(y), thick], [mid(x), y[0], z])),
  ];
}
