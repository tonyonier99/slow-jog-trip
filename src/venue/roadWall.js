import { beam, box, grid, metricGrid, post, posed } from "../city/landmarkParts.js";
import { ROAD_WALL } from "./roadWallConfig.js";
import { SEAT_MOSAIC_ROWS } from "./seatMosaic.js";

// 規則見 docs/技術規範.md 第 9 節第 141 條（193 縣道牆的構造由外到內）。
const TURN = Math.PI * 2;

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

const seatTop = (along) => ROAD_WALL.seat.wave.mid + ROAD_WALL.seat.wave.swing * Math.sin((TURN * along) / ROAD_WALL.seat.wave.period);

function samples([start, end]) {
  const count = Math.max(1, Math.round((end - start) / ROAD_WALL.seat.step));
  return Array.from({ length: count + 1 }, (_, index) => start + ((end - start) * index) / count);
}

function seatPieces(frame, run) {
  const { back, depth, material } = ROAD_WALL.seat;
  const front = back + depth;
  const steps = samples(run);
  const row = (offset, high) => steps.map((along) => frame.at(along, offset, high ? seatTop(along) : 0));
  const outward = [frame.out[0], 0, frame.out[1]];
  const end = (along, sign) => metricGrid(material, [[frame.at(along, back, 0), frame.at(along, front, 0)], [frame.at(along, back, seatTop(along)), frame.at(along, front, seatTop(along))]], [frame.dir[0] * sign, 0, frame.dir[1] * sign]);
  return [
    metricGrid(material, [row(front, false), row(front, true)], outward),
    metricGrid(material, [row(back, false), row(back, true)], [-outward[0], 0, -outward[2]]),
    metricGrid(material, [row(front, true), row(back, true)], [0, 1, 0]),
    end(run[0], -1),
    end(run[1], 1),
  ];
}

function mosaicPiece(frame, [start, end], index) {
  const { share, min, max, minSegment, height, lift, proud, material } = ROAD_WALL.mosaic;
  if (end - start < minSegment) return [];
  const span = Math.min(max, Math.max(min, (end - start) * share));
  const middle = (start + end) / 2;
  const offset = ROAD_WALL.seat.back + ROAD_WALL.seat.depth + proud;
  const [low, high] = [lift - height / 2, lift + height / 2];
  const row = index % SEAT_MOSAIC_ROWS;
  const [v0, v1] = [1 - (row + 1) / SEAT_MOSAIC_ROWS, 1 - row / SEAT_MOSAIC_ROWS];
  const points = [[frame.at(middle - span / 2, offset, low), frame.at(middle + span / 2, offset, low)], [frame.at(middle - span / 2, offset, high), frame.at(middle + span / 2, offset, high)]];
  return [grid(material, points, [[[0, v0], [1, v0]], [[0, v1], [1, v1]]], [frame.out[0], 0, frame.out[1]])];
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
  const end = (along, sign) => metricGrid("concrete", [[frame.at(along, -depth / 2, 0), frame.at(along, depth / 2, 0)], [frame.at(along, -depth / 2, wallTopAt(along)), frame.at(along, depth / 2, wallTopAt(along))]], [frame.dir[0] * sign, 0, frame.dir[1] * sign]);
  return [
    metricGrid("concrete", band(frame, stations, depth / 2, ground, under), out),
    metricGrid("concrete", band(frame, stations, -depth / 2, ground, under), back),
    metricGrid("concrete", band(frame, stations, cap[0] / 2, under, wallTopAt), out),
    metricGrid("concrete", band(frame, stations, -cap[0] / 2, under, wallTopAt), back),
    metricGrid("concrete", across(wallTopAt, -cap[0] / 2, cap[0] / 2), [0, 1, 0]),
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
  return [...bodyPieces(frame), ...runs.flatMap((run) => seatPieces(frame, run)), ...runs.flatMap((run, index) => mosaicPiece(frame, run, index))];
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

export function palmPitPieces(pits) {
  const { size, curb, lift, soil, material } = ROAD_WALL.pit;
  const [thick, high] = curb;
  const inner = size - thick * 2;
  const sides = [[0, (size - thick) / 2, size, thick], [0, -(size - thick) / 2, size, thick], [(size - thick) / 2, 0, thick, inner], [-(size - thick) / 2, 0, thick, inner]];
  return pits.flatMap(({ x, z, yaw }) => [
    ...sides.map(([lx, lz, w, d]) => posed(box("concrete", [w, high, d], [lx, lift - high / 2, lz]), { yaw, at: [x, 0, z] })),
    posed(box(material, [inner, soil.thick, inner], [0, lift - soil.sink, 0]), { yaw, at: [x, 0, z] }),
  ]);
}
