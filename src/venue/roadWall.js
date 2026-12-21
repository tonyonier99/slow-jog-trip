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

function bodyPieces(frame) {
  const { height, depth, cap, grass, rubble } = ROAD_WALL;
  const [a, b] = [frame.at(0, 0, 0), frame.at(frame.length, 0, 0)];
  const level = (y, x = a) => [x[0], y, x[2]];
  const top = height - cap[1];
  const slope = (along, share) => [frame.at(along, depth / 2 + rubble.batter * (rubble.from + (rubble.to - rubble.from) * share), 0), frame.at(along, depth / 2, rubble.from + (rubble.to - rubble.from) * share)];
  const [head, tail] = [slope(0, 0), slope(frame.length, 1)];
  return [
    beam("concrete", level(top / 2), level(top / 2, b), [depth, top]),
    beam("concrete", level(top + cap[1] / 2), level(top + cap[1] / 2, b), [cap[0], cap[1]]),
    beam(grass.material, level(height + grass.thick / 2), level(height + grass.thick / 2, b), [grass.width, grass.thick]),
    metricGrid(rubble.material, [[head[0], tail[0]], [head[1], tail[1]]], [frame.out[0], 1, frame.out[1]]),
  ];
}

export function roadWallPieces(palisade) {
  const frame = wallFrame(palisade);
  const runs = seatRuns(frame.length);
  return [...bodyPieces(frame), ...runs.flatMap((run) => seatPieces(frame, run)), ...runs.flatMap((run, index) => mosaicPiece(frame, run, index))];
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

export function fencePanels(palisade, foot) {
  const frame = wallFrame(palisade);
  const { panel, gap } = ROAD_WALL.fence;
  const count = Math.floor(frame.length / (panel + gap));
  const spare = (frame.length - count * (panel + gap)) / 2;
  return Array.from({ length: count }, (_, index) => spare + index * (panel + gap) + gap / 2).flatMap((start) => panelPieces(frame, [start, start + panel], foot));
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
