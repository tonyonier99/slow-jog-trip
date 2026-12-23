import { beam, box, grid, metricGrid, post, posed } from "../city/landmarkParts.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { SEAT_MOSAIC_ROWS } from "./seatMosaic.js";
import { hash } from "../city/planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 141 條（193 縣道牆的構造由外到內）。
const TURN = Math.PI * 2;
const MOSAIC_SALT = 19;

export function wallFrame({ from, to, length, out }) {
  const dir = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const at = (along, offset, y) => [from[0] + dir[0] * along + out[0] * offset, y, from[1] + dir[1] * along + out[1] * offset];
  return { dir, out, length, at };
}

export function seatRuns(length) {
  const { inset, lengths, gap } = ROAD_WALL.seat;
  const grow = (runs, start, index) => {
    const span = lengths[index % lengths.length];
    return start + span > length - inset ? runs : grow([...runs, [start, start + span]], start + span + gap, index + 1);
  };
  return grow([], inset, 0);
}

// 規則見 docs/技術規範.md 第 9 節第 197 條：每段從波谷開始，波峰在每個週期正中。
const seatTop = (start, along) => ROAD_WALL.seat.wave.mid - ROAD_WALL.seat.wave.swing * Math.cos((TURN * (along - start)) / ROAD_WALL.seat.wave.period);

function samples([start, end]) {
  const count = Math.max(1, Math.round((end - start) / ROAD_WALL.seat.step));
  return Array.from({ length: count + 1 }, (_, index) => start + ((end - start) * index) / count);
}

function seatPieces(frame, run) {
  const { back, depth, material, fill } = ROAD_WALL.seat;
  const front = back + depth;
  const steps = samples(run);
  const top = (along) => seatTop(run[0], along);
  const row = (offset, high) => steps.map((along) => frame.at(along, offset, high(along)));
  const ground = () => 0;
  const outward = [frame.out[0], 0, frame.out[1]];
  const end = (along, sign) => metricGrid(material, [[frame.at(along, back, 0), frame.at(along, front, 0)], [frame.at(along, back, top(along)), frame.at(along, front, top(along))]], [frame.dir[0] * sign, 0, frame.dir[1] * sign]);
  const filled = [ROAD_WALL.depth / 2, back].map((offset) => run.map((along) => frame.at(along, offset, fill.height)));
  return [
    metricGrid(material, [row(front, ground), row(front, top)], outward),
    metricGrid(material, [row(back, () => fill.height), row(back, top)], [-outward[0], 0, -outward[2]]),
    metricGrid(material, [row(front, top), row(back, top)], [0, 1, 0]),
    metricGrid(fill.material, filled, [0, 1, 0]),
    end(run[0], -1),
    end(run[1], 1),
  ];
}

function mosaicPiece(frame, start, middle, index) {
  const { width, height, lift, follow, columns, proud, material } = ROAD_WALL.mosaic;
  const span = width[0] + (width[1] - width[0]) * hash(index, MOSAIC_SALT);
  const offset = ROAD_WALL.seat.back + ROAD_WALL.seat.depth + proud;
  const row = index % SEAT_MOSAIC_ROWS;
  const [v0, v1] = [1 - (row + 1) / SEAT_MOSAIC_ROWS, 1 - row / SEAT_MOSAIC_ROWS];
  const shares = Array.from({ length: columns + 1 }, (_, at) => at / columns);
  const peak = seatTop(start, middle);
  const line = (side) => shares.map((share) => {
    const along = middle + (share - 0.5) * span;
    return frame.at(along, offset, lift + (side * height) / 2 + (seatTop(start, along) - peak) * follow);
  });
  return grid(material, [line(-1), line(1)], [shares.map((u) => [u, v0]), shares.map((u) => [u, v1])], [frame.out[0], 0, frame.out[1]]);
}

function mosaicPieces(frame, runs) {
  const { period } = ROAD_WALL.seat.wave;
  return runs
    .flatMap(([start, end]) => Array.from({ length: Math.round((end - start) / period) }, (_, wave) => ({ start, middle: start + period * (wave + 0.5) })))
    .map(({ start, middle }, index) => mosaicPiece(frame, start, middle, index));
}

// 規則見 docs/技術規範.md 第 9 節第 173 條：牆高、亂石高沿牆變化（折線，[離東北端公尺, 高]）。
export function profileAt(points, along) {
  const next = points.findIndex(([at]) => at > along);
  if (next === -1) return points[points.length - 1][1];
  if (next === 0) return points[0][1];
  const [[a0, h0], [a1, h1]] = [points[next - 1], points[next]];
  return h0 + ((h1 - h0) * (along - a0)) / (a1 - a0);
}

export const wallTopAt = (along) => profileAt(ROAD_WALL.profile, along);

function wallStations(length) {
  const count = Math.max(1, Math.ceil(length / ROAD_WALL.step));
  return Array.from({ length: count + 1 }, (_, index) => (length * index) / count);
}

function band(frame, stations, offset, low, high) {
  return [stations.map((along) => frame.at(along, offset, low(along))), stations.map((along) => frame.at(along, offset, high(along)))];
}

function shellPieces(frame, stations) {
  const { depth, cap, grass } = ROAD_WALL;
  const out = [frame.out[0], 0, frame.out[1]];
  const back = [-out[0], 0, -out[2]];
  const ground = () => 0;
  const under = (along) => wallTopAt(along) - cap[1];
  const top = (along) => wallTopAt(along) + grass.thick;
  const across = (y, from, to) => [stations.map((along) => frame.at(along, from, y(along))), stations.map((along) => frame.at(along, to, y(along)))];
  const end = (along, sign) => metricGrid(ROAD_WALL.shell, [[frame.at(along, -depth / 2, 0), frame.at(along, depth / 2, 0)], [frame.at(along, -depth / 2, wallTopAt(along)), frame.at(along, depth / 2, wallTopAt(along))]], [frame.dir[0] * sign, 0, frame.dir[1] * sign]);
  return [
    metricGrid(ROAD_WALL.shell, band(frame, stations, depth / 2, ground, under), out),
    metricGrid(ROAD_WALL.shell, band(frame, stations, -depth / 2, ground, under), back),
    metricGrid(ROAD_WALL.shell, band(frame, stations, cap[0] / 2, under, wallTopAt), out),
    metricGrid(ROAD_WALL.shell, band(frame, stations, -cap[0] / 2, under, wallTopAt), back),
    metricGrid(ROAD_WALL.shell, across(wallTopAt, -cap[0] / 2, cap[0] / 2), [0, 1, 0]),
    metricGrid(grass.material, across(top, -grass.width / 2, grass.width / 2), [0, 1, 0]),
    end(0, -1),
    end(frame.length, 1),
  ];
}

function rubblePieces(frame, stations) {
  const { depth, rubble } = ROAD_WALL;
  const height = (along) => profileAt(rubble.profile, along);
  const kept = stations.filter((along, index) => height(along) > 0 || height(stations[index + 1] ?? along) > 0);
  if (kept.length < 2) return [];
  const foot = kept.map((along) => frame.at(along, depth / 2 + rubble.batter * height(along), 0));
  const head = kept.map((along) => frame.at(along, depth / 2, height(along)));
  return [metricGrid(rubble.material, [foot, head], [frame.out[0], 1, frame.out[1]])];
}

// 規則見 docs/技術規範.md 第 9 節第 173 條：場內那一面是草坡（場地比人行道高，牆是擋土牆）；沒設 berm 不畫。
function bermPieces(frame, stations) {
  const { depth, berm } = ROAD_WALL;
  if (!berm) return [];
  const crest = stations.map((along) => frame.at(along, -depth / 2, wallTopAt(along) - berm.below));
  const toe = stations.map((along) => frame.at(along, -depth / 2 - berm.width, 0));
  return [metricGrid(berm.material, [toe, crest], [-frame.out[0], 1, -frame.out[1]])];
}

// 見 docs/技術規範.md 第 9 節第 176 條「水泥帶暗縫」：亂石頂到壓頂下的水泥帶，每隔一段一道深色直縫；沒設 joints 不畫。
function jointPieces(frame) {
  const { depth, cap, joints, rubble } = ROAD_WALL;
  if (!joints) return [];
  const count = Math.floor(frame.length / joints.every);
  const offset = depth / 2 + joints.proud;
  return Array.from({ length: count }, (_, index) => (index + 1) * joints.every).filter((along) => along < frame.length).map((along) => {
    const [low, high] = [profileAt(rubble.profile, along), wallTopAt(along) - cap[1]];
    const [left, right] = [along - joints.width / 2, along + joints.width / 2];
    return metricGrid(joints.material, [[frame.at(left, offset, low), frame.at(right, offset, low)], [frame.at(left, offset, high), frame.at(right, offset, high)]], [frame.out[0], 0, frame.out[1]]);
  });
}

function bodyPieces(frame) {
  const stations = wallStations(frame.length);
  return [...shellPieces(frame, stations), ...rubblePieces(frame, stations), ...bermPieces(frame, stations), ...jointPieces(frame)];
}

export function roadWallPieces(palisade) {
  const frame = wallFrame(palisade);
  const runs = seatRuns(frame.length);
  return [...bodyPieces(frame), ...runs.flatMap((run) => seatPieces(frame, run)), ...mosaicPieces(frame, runs)];
}

export function fenceRows(palisade) {
  const frame = wallFrame(palisade);
  const stations = wallStations(frame.length);
  return band(frame, stations, 0, wallTopAt, (along) => wallTopAt(along) + palisade.height);
}

function panelArc(frame, along, foot, sign) {
  const { height, corner, cornerSteps, tube, material } = ROAD_WALL.fence;
  const centre = [along + sign * corner, foot + height - corner];
  const points = Array.from({ length: cornerSteps + 1 }, (_, index) => {
    const angle = Math.PI / 2 + sign * (Math.PI / 2) * (1 - index / cornerSteps);
    return frame.at(centre[0] + Math.cos(angle) * corner, 0, centre[1] + Math.sin(angle) * corner);
  });
  return points.slice(1).map((point, index) => beam(material, points[index], point, [tube, tube]));
}

function panelPieces(frame, [start, end], foot) {
  const { height, corner, tube, sides, foot: rail, material } = ROAD_WALL.fence;
  const upright = (along) => post(material, tube / 2, height - corner, frame.at(along, 0, foot), sides);
  return [
    upright(start),
    upright(end),
    beam(material, frame.at(start, 0, foot + rail), frame.at(end, 0, foot + rail), [tube, tube]),
    beam(material, frame.at(start + corner, 0, foot + height), frame.at(end - corner, 0, foot + height), [tube, tube]),
    ...panelArc(frame, start, foot, 1),
    ...panelArc(frame, end, foot, -1),
  ];
}

export function fencePanels(palisade) {
  const frame = wallFrame(palisade);
  const { panel, gap } = ROAD_WALL.fence;
  const count = Math.floor(frame.length / (panel + gap));
  const spare = (frame.length - count * (panel + gap)) / 2;
  return Array.from({ length: count }, (_, index) => spare + index * (panel + gap) + gap / 2).flatMap((start) => panelPieces(frame, [start, start + panel], wallTopAt(start + panel / 2)));
}
