// 規則見 docs/技術規範.md 第 9 節第 217 條：路邊野生植物、野生灌木、落葉的位置。不引入 three。
import { distanceToSegment, hash, insideRing } from "./planMath.js";

const FULL_TURN = Math.PI * 2;
const between = ([low, high], t) => low + (high - low) * t;
const pick = (items, t) => items[Math.min(items.length - 1, Math.floor(t * items.length))];

function smoothNoise(x, z, salt) {
  const [cx, cz] = [Math.floor(x), Math.floor(z)];
  const [u, v] = [x - cx, z - cz].map((t) => t * t * (3 - 2 * t));
  const at = (i, k) => hash((cx + i) * 57 + (cz + k) * 131, salt);
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
}

const MID_SPREAD = 1.9;
const stretched = (t) => Math.max(0, Math.min(0.999, 0.5 + (t - 0.5) * MID_SPREAD));

export function kindAt(spec, x, z) {
  const fixed = spec.stretches.find(({ ring }) => insideRing(x, z, ring));
  return fixed?.kind ?? pick(spec.mix, stretched(smoothNoise(x / spec.patch, z / spec.patch, spec.salt)));
}

function plantAt(spec, { x, z, key }, row) {
  const kind = spec.kinds[kindAt(spec, x, z)];
  if (hash(key, 4) > kind.keep[row.layer]) return [];
  const layer = pick(kind.layers[row.layer], hash(key, 5));
  const lean = (salt) => (hash(key, salt) - 0.5) * 2 * spec.tilt;
  return [{ x, z, y: -spec.sink, layer, scale: spec.spans[layer] * between(row.scale, hash(key, 6)), squash: between(spec.squash, hash(key, 7)), yaw: hash(key, 8) * FULL_TURN, pitch: lean(9), roll: lean(10), tint: pick(spec.tints, hash(key, 11)) }];
}

export function thicketSpots(spec, rowPoints, grovePoints) {
  const along = spec.rows.flatMap((row, index) => rowPoints({ ...row, jitter: spec.jitter }, spec.salt + index * 7).flatMap((point) => plantAt(spec, point, row)));
  const inGroves = spec.rows.find(({ layer }) => layer === spec.groveLayer);
  return [...along, ...grovePoints.flatMap((point) => plantAt(spec, point, inGroves))];
}

// 成排種的蕨類與大葉（花台、石階旁）改用同一張圖集，少一次繪製。
export function rowsAsThicket(spec, herbs, broads) {
  return herbs.map((item, index) => {
    const cells = broads.includes(item.layer) ? spec.rowCells.broad : spec.rowCells.fern;
    return { ...item, layer: pick(cells, hash(index, spec.salt)), scale: item.scale * spec.rowCells.grow, tint: pick(spec.tints, hash(index, spec.salt + 1)) };
  });
}

export function wildShrubs(spec, thicket, points, weightedPick) {
  return points
    .filter(({ x, z }) => !spec.skipKinds.includes(kindAt(thicket, x, z)))
    .map(({ x, z, key }) => ({ x, z, scale: between(spec.scale, hash(key, 2)), squash: between(spec.squash, hash(key, 3)), yaw: hash(key, 4) * FULL_TURN, look: { kit: weightedPick(spec.kits, hash(key, 5)) } }));
}

// spill 那排可以撒到路面上，其他排只在路外。
export function litterSpots(spec, rowPoints, onRoad) {
  return spec.rows.flatMap((row, index) =>
    rowPoints({ ...row, jitter: spec.jitter }, spec.salt + index * 7)
      .filter(({ x, z, key }) => hash(key, 12) < row.keep && (row.spill || !onRoad(x, z)))
      .map(({ x, z, key }) => ({ x, z, y: between(spec.lift, hash(key, 13)), scale: spec.span * between(row.scale, hash(key, 14)), yaw: hash(key, 15) * FULL_TURN, layer: Math.floor(hash(key, 16) * spec.grid[0] * spec.grid[1]), tint: pick(spec.tints, hash(key, 17)) })),
  );
}

// 路邊設施（花台、護欄、路緣）與擋土牆腳：設施跟路之間、設施本身的位置不長草。
function withinRun({ line, side, offset }, x, z, margin) {
  return line.slice(1).some((to, index) => {
    const from = line[index];
    const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
    const length = Math.hypot(dx, dz);
    const along = ((x - from[0]) * dx + (z - from[1]) * dz) / length;
    const away = (((x - from[0]) * dz - (z - from[1]) * dx) * side) / length;
    return along > -margin && along < length + margin && away > -margin && away < offset + margin;
  });
}

const nearWall = (wall, x, z, margin) => wall.slice(1).some((to, index) => distanceToSegment(x, z, wall[index], to) < margin);

// 落葉可以積在護欄、路緣跟路之間，只避開設施本身。
const onRun = (run, x, z, margin) => withinRun(run, x, z, margin) && !withinRun({ ...run, offset: run.offset - margin * 2 }, x, z, margin);

export const litterClear = ({ runs, walls, litterMargin, wallMargin }) => (x, z) => !runs.some((run) => onRun(run, x, z, litterMargin)) && !walls.some((wall) => nearWall(wall, x, z, wallMargin));

export function clearOfFixtures({ runs, walls, runMargin, wallMargin }) {
  return (x, z) => !runs.some((run) => withinRun(run, x, z, runMargin)) && !walls.some((wall) => nearWall(wall, x, z, wallMargin));
}
