import { GROUND } from "./groundConfig.js";
import { distanceToSegment, insideRing, openRing, ringCenter } from "./planMath.js";
import { withGrades } from "./groundGrade.js";
import { withSwells } from "./groundSwell.js";
import { edgeDistance, ringTester } from "./ringIndex.js";

const META_FIELDS = Object.freeze(["cell", "west", "north", "columns", "rows", "base"]);
const BYTES_PER_HEIGHT = 4;

function checkedMeta(meta, bytes) {
  if (!META_FIELDS.every((field) => Number.isFinite(meta?.[field]))) throw new Error("地面高低資料缺少格網範圍（cell、west、north、columns、rows、base）");
  if (bytes.byteLength !== meta.columns * meta.rows * BYTES_PER_HEIGHT) throw new Error("地面高低資料大小跟格網範圍對不上");
  return meta;
}

export async function loadGroundGrid(base) {
  const [metaResponse, binResponse] = await Promise.all([fetch(`${base}.json`), fetch(`${base}.bin`)]);
  if (!metaResponse.ok || !binResponse.ok) throw new Error(`地面高低資料下載失敗（${metaResponse.status}／${binResponse.status}）`);
  const meta = await metaResponse.json().catch(() => {
    throw new Error("地面高低資料讀不出來（不是合法的 JSON）");
  });
  const bytes = await binResponse.arrayBuffer();
  const heights = new Float32Array(bytes.slice(0, checkedMeta(meta, bytes).columns * meta.rows * BYTES_PER_HEIGHT));
  if (!heights.every(Number.isFinite)) throw new Error("地面高低資料有不是數字的高度");
  return Object.freeze({ ...meta, heights });
}

export function gridHeight(grid, x, z) {
  const gx = Math.min(Math.max((x - grid.west) / grid.cell, 0), grid.columns - 1.001);
  const gz = Math.min(Math.max((z - grid.north) / grid.cell, 0), grid.rows - 1.001);
  const [cx, cz] = [Math.floor(gx), Math.floor(gz)];
  const [fx, fz] = [gx - cx, gz - cz];
  const row = cz * grid.columns + cx;
  const { heights, columns } = grid;
  const top = heights[row] * (1 - fx) + heights[row + 1] * fx;
  const bottom = heights[row + columns] * (1 - fx) + heights[row + columns + 1] * fx;
  return top * (1 - fz) + bottom * fz;
}

function fineFrame(side) {
  const half = side / 2 + GROUND.fineMargin;
  const columns = Math.round((2 * half) / GROUND.fineCell) + 1;
  return { cell: GROUND.fineCell, west: -half, north: -half, columns, rows: columns };
}

const catmull = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));

function smoothHeight(grid, x, z) {
  const gx = Math.min(Math.max((x - grid.west) / grid.cell, 0), grid.columns - 1.001);
  const gz = Math.min(Math.max((z - grid.north) / grid.cell, 0), grid.rows - 1.001);
  const [cx, cz] = [Math.floor(gx), Math.floor(gz)];
  const at = (column, row) => grid.heights[Math.min(grid.rows - 1, Math.max(0, row)) * grid.columns + Math.min(grid.columns - 1, Math.max(0, column))];
  const line = (row) => catmull(at(cx - 1, row), at(cx, row), at(cx + 1, row), at(cx + 2, row), gx - cx);
  return catmull(line(cz - 1), line(cz), line(cz + 1), line(cz + 2), gz - cz);
}

function naturalHeights(grid, frame) {
  const heights = new Float32Array(frame.columns * frame.rows);
  for (let row = 0; row < frame.rows; row += 1) {
    for (let column = 0; column < frame.columns; column += 1) heights[row * frame.columns + column] = smoothHeight(grid, frame.west + column * frame.cell, frame.north + row * frame.cell);
  }
  return heights;
}

function ringDistance(x, z, ring, faces = []) {
  const edge = ring.reduce((best, point, index) => (faces[index] === "none" ? best : Math.min(best, distanceToSegment(x, z, point, ring[(index + 1) % ring.length]))), Infinity);
  return insideRing(x, z, ring) ? -edge : edge;
}

function cellsAround(frame, ring, reach) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  const clampColumn = (value) => Math.min(frame.columns - 1, Math.max(0, value));
  const clampRow = (value) => Math.min(frame.rows - 1, Math.max(0, value));
  return {
    first: [clampColumn(Math.floor((Math.min(...xs) - reach - frame.west) / frame.cell)), clampRow(Math.floor((Math.min(...zs) - reach - frame.north) / frame.cell))],
    last: [clampColumn(Math.ceil((Math.max(...xs) + reach - frame.west) / frame.cell)), clampRow(Math.ceil((Math.max(...zs) + reach - frame.north) / frame.cell))],
  };
}

function eachCell(frame, ring, reach, visit) {
  const { first, last } = cellsAround(frame, ring, reach);
  for (let row = first[1]; row <= last[1]; row += 1) {
    for (let column = first[0]; column <= last[0]; column += 1) visit(row * frame.columns + column, frame.west + column * frame.cell, frame.north + row * frame.cell);
  }
}

function insideHeights(pad, natural, frame) {
  const inside = [];
  const within = ringTester(pad.ring);
  eachCell(frame, pad.ring, 0, (index, x, z) => {
    if (within(x, z)) inside.push(natural[index]);
  });
  return inside.length ? inside : [gridHeight({ ...frame, heights: natural }, ...ringCenter(pad.ring))];
}

function levelOf(pad, inside) {
  if (Number.isFinite(pad.level)) return pad.level;
  if (pad.level === "low") return [...inside].sort((a, b) => a - b)[Math.floor(inside.length * GROUND.pads.low)];
  return inside.reduce((sum, value) => sum + value, 0) / inside.length;
}

const fade = (distance, apron, blend) => {
  if (distance <= apron) return 1;
  const t = Math.min(1, (distance - apron) / blend);
  return 1 - t * t * (3 - 2 * t);
};

function alongFit(pad, natural, frame) {
  const [ax, az] = pad.along;
  const within = ringTester(pad.ring);
  const rows = [];
  eachCell(frame, pad.ring, 0, (index, x, z) => {
    if (within(x, z)) rows.push([x * ax + z * az, natural[index]]);
  });
  const mean = (k) => rows.reduce((sum, row) => sum + row[k], 0) / rows.length;
  const [p0, h0] = [mean(0), mean(1)];
  const spread = rows.reduce((sum, [p]) => sum + (p - p0) ** 2, 0);
  const tilt = spread > 0 ? rows.reduce((sum, [p, h]) => sum + (p - p0) * (h - h0), 0) / spread : 0;
  const span = rows.reduce((most, [p, h]) => Math.max(most, Math.abs(h - h0 - tilt * (p - p0))), 0);
  return { at: (x, z) => h0 + tilt * (x * ax + z * az - p0), span };
}

const inwardWeight = (depth, blend) => (depth >= blend ? 1 : fade(blend - depth, 0, blend));

function likeFit(pad, natural, frame) {
  const field = { ...frame, heights: natural };
  const at = (x, z) => gridHeight(field, ...closestOnLine(x, z, pad.like).point) + pad.lift;
  const span = Math.max(...pad.ring.map(([x, z]) => Math.abs(gridHeight(field, x, z) - at(x, z))));
  return { at, span };
}

function settledPad(pad, natural, frame) {
  const ring = openRing(pad.ring);
  if (pad.like) {
    const fit = likeFit({ ...pad, ring }, natural, frame);
    return { ring, levelAt: fit.at, apron: pad.apron, blend: Math.max(pad.blend, fit.span / GROUND.pads.maxSlope) };
  }
  if (pad.along) {
    const fit = alongFit({ ...pad, ring }, natural, frame);
    return { ring, levelAt: fit.at, apron: pad.apron, inward: pad.inward, blend: pad.inward ? pad.blend : Math.max(pad.blend, fit.span / GROUND.pads.maxSlope) };
  }
  const inside = insideHeights({ ...pad, ring }, natural, frame);
  const level = levelOf(pad, inside);
  const span = inside.reduce((most, value) => Math.max(most, Math.abs(value - level)), 0);
  return { ring, levelAt: () => level, apron: pad.apron, inward: pad.inward, blend: pad.inward ? pad.blend : Math.max(pad.blend, span / GROUND.pads.maxSlope) };
}

function padWeights(natural, frame, pads) {
  const weight = new Float32Array(natural.length);
  const total = new Float32Array(natural.length);
  const sum = new Float32Array(natural.length);
  pads.map((pad) => settledPad(pad, natural, frame)).forEach(({ ring, levelAt, apron, blend, inward }) => {
    const [within, near] = [ringTester(ring), edgeDistance(ring, apron + blend)];
    eachCell(frame, ring, inward ? 0 : apron + blend, (index, x, z) => {
      if (inward && !within(x, z)) return;
      const w = inward ? inwardWeight(near(x, z), blend) : fade(within(x, z) ? -near(x, z) : near(x, z), apron, blend);
      weight[index] = Math.max(weight[index], w);
      total[index] += w;
      sum[index] += w * levelAt(x, z);
    });
  });
  return { weight, level: sum.map((value, index) => (total[index] > 0 ? value / total[index] : 0)) };
}

function withPads(natural, frame, pads) {
  const { weight, level } = padWeights(natural, frame, pads);
  return natural.map((height, index) => height + (level[index] - height) * weight[index]);
}

function closestOnLine(x, z, line) {
  let best = { distance: Infinity, point: line[0], along: 0 };
  let walked = 0;
  for (let index = 1; index < line.length; index += 1) {
    const [a, b] = [line[index - 1], line[index]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (length * length)));
    const point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const distance = Math.hypot(x - point[0], z - point[1]);
    if (distance < best.distance) best = { distance, point, along: walked + length * t };
    walked += length;
  }
  return { ...best, length: walked };
}

const riseNear = (rise, ends, x, z) => (ends ?? []).reduce((lift, end) => lift + (end.rise - lift) * fade(Math.hypot(x - end.at[0], z - end.at[1]), end.flat ?? 0, end.reach), rise);
export const insetNear = (ends, x, z) => (ends ?? []).reduce((inset, end) => (end.inset !== undefined && Math.hypot(x - end.at[0], z - end.at[1]) < end.flat ? Math.min(inset, end.inset) : inset), GROUND.terraceWall.inset);

function pointAlong(line, along) {
  let left = along;
  for (let index = 1; index < line.length; index += 1) {
    const [a, b] = [line[index - 1], line[index]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= length || index === line.length - 1) {
      const t = length === 0 ? 0 : Math.max(0, Math.min(1, left / length));
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    left -= length;
  }
  return line[0];
}

const lineLength = (line) => line.slice(1).reduce((sum, b, index) => sum + Math.hypot(b[0] - line[index][0], b[1] - line[index][1]), 0);

function baseHeight(ground, base, smooth) {
  const raw = (point) => gridHeight(ground, ...point);
  if (!smooth) return raw;
  const profile = Array.from({ length: Math.ceil(lineLength(base)) + 1 }, (_, step) => raw(pointAlong(base, step)));
  const mean = profile.map((_, step) => {
    const part = profile.slice(Math.max(0, step - smooth.window), step + smooth.window + 1);
    return part.reduce((sum, value) => sum + value, 0) / part.length;
  });
  return (point, along) => {
    const step = Math.min(mean.length - 1, Math.max(0, along));
    const [low, t] = [Math.floor(step), step - Math.floor(step)];
    const even = mean[low] + (mean[Math.min(mean.length - 1, low + 1)] - mean[low]) * t;
    const share = Math.min(1, Math.max(0, (along - smooth.from) / smooth.ramp));
    return raw(point) + (even - raw(point)) * share;
  };
}

function withLedges(heights, natural, frame, ledges) {
  const out = Float32Array.from(heights);
  const ground = { ...frame, heights: natural };
  ledges.forEach(({ ring, base, rise, flat, blend, faces, ends, smooth }) => {
    const open = openRing(ring);
    const height = baseHeight(ground, base, smooth);
    eachCell(frame, open, frame.cell, (index, x, z) => {
      if (!insideRing(x, z, open) || -ringDistance(x, z, open, faces) < insetNear(ends, x, z)) return;
      const { distance, point, along } = closestOnLine(x, z, base);
      const w = fade(distance, flat, blend);
      out[index] += (height(point, along) + riseNear(rise, ends, x, z) - out[index]) * w;
    });
  });
  return out;
}

function withCauseways(heights, frame, causeways) {
  const out = Float32Array.from(heights);
  const shaped = { ...frame, heights };
  causeways.forEach(({ line, half }) => {
    const [start, end] = [gridHeight(shaped, ...line[0]), gridHeight(shaped, ...line[line.length - 1])];
    const box = [[Math.min(...line.map(([x]) => x)), Math.min(...line.map(([, z]) => z))], [Math.max(...line.map(([x]) => x)), Math.max(...line.map(([, z]) => z))]];
    eachCell(frame, box, half, (index, x, z) => {
      const { distance, along, length } = closestOnLine(x, z, line);
      if (distance <= half && length > 0) out[index] = start + ((end - start) * along) / length;
    });
  });
  return out;
}

function steepest(heights, frame) {
  let most = 0;
  for (let row = 0; row < frame.rows - 1; row += 1) {
    for (let column = 0; column < frame.columns - 1; column += 1) {
      const index = row * frame.columns + column;
      most = Math.max(most, Math.abs(heights[index + 1] - heights[index]), Math.abs(heights[index + frame.columns] - heights[index]));
    }
  }
  return most / frame.cell;
}

export function shapeGround(grid, side, { pads = [], ledges = [], causeways = [], grades = [], grade = null, swells = null } = {}) {
  const frame = fineFrame(side);
  const graded = { ...grid, heights: withGrades(grid.heights, grid, grades, grade) };
  const natural = naturalHeights(graded, frame);
  const swelled = (heights, late) => (swells ? withSwells(heights, frame, swells.list.filter((swell) => Boolean(swell.late) === late), swells.roads, swells.buildings) : heights);
  const padded = swelled(withPads(natural, frame, pads), false);
  const heights = withCauseways(swelled(withLedges(padded, padded, frame, ledges), true), frame, causeways);
  const rise = heights.reduce((most, height, index) => Math.max(most, Math.abs(height - padded[index])), 0);
  return Object.freeze({ ...frame, base: grid.base, heights, slope: steepest(padded, frame), rise });
}
