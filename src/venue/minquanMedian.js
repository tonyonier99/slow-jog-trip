import { beam, box, posed, post } from "../city/landmarkParts.js";
import { slab, spot } from "../city/minquanFrame.js";
import { pointsAlong, segmentsOf } from "../city/planMath.js";
import { QUALITY } from "../quality.js";

const PIECE = 24;
const TURNS = 8;
const JOINT = 1 / 6;
const SEAM = Object.freeze({ every: 1, wide: 0.01, proud: 0.002, look: "rubber" });

function capRim(at, length, half, dir, middle = 0) {
  if (length === 0) return [spot(at, middle - half * dir), spot(at, middle + half * dir)];
  return Array.from({ length: TURNS + 1 }, (_, index) => {
    const turn = -Math.PI / 2 + (Math.PI * index) / TURNS;
    return spot(at - dir * length + dir * length * Math.cos(turn), middle + half * Math.sin(turn) * dir);
  });
}

function body({ from, to, head, tail, middle = 0 }, half) {
  const [start, end] = [from + head, to - tail];
  const count = Math.max(1, Math.ceil((end - start) / PIECE));
  return Array.from({ length: count }, (_, index) => slab(start + ((end - start) * index) / count, start + ((end - start) * (index + 1)) / count, middle - half, middle + half));
}

const caps = ({ from, to, head, tail, middle }, half) => [...(head ? [capRim(from, head, half, -1, middle)] : []), ...(tail ? [capRim(to, tail, half, 1, middle)] : [])];

function outline({ from, to, head, tail, middle }, half, grow) {
  const [near, far] = [capRim(from - (head ? grow : 0), head, half, -1, middle), capRim(to + (tail ? grow : 0), tail, half, 1, middle)];
  return [...near, ...far, near[0]];
}

export function medianIslands(islands, section) {
  const { grass, stone } = section;
  const halfOf = (island) => island.half ?? grass;
  return {
    rings: islands.flatMap((island) => body(island, halfOf(island))),
    noses: islands.flatMap((island) => caps(island, halfOf(island))),
    grounds: islands.flatMap((island) => [...body(island, halfOf(island)), ...caps(island, halfOf(island))].map((ring) => ({ ring, ...(island.ground ? { kind: island.ground } : {}) }))),
    kerbs: islands.map((island) => outline(island, halfOf(island) + stone.centre - grass, stone.centre - grass)),
  };
}

function stoneBeam([ax, az], [bx, bz], [width, height]) {
  const reach = (width * JOINT) / Math.max(Math.hypot(bx - ax, bz - az), width);
  const [dx, dz] = [(bx - ax) * reach, (bz - az) * reach];
  return beam("islandKerb", [ax - dx, height / 2, az - dz], [bx + dx, height / 2, bz + dz], [width, height]);
}

function stoneSeams(line, [width, height]) {
  if (QUALITY.id === "low") return [];
  return segmentsOf(line).flatMap(([from, to]) => {
    const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
    return pointsAlong([from, to], SEAM.every).slice(1).map(([x, z]) => posed(box(SEAM.look, [SEAM.wide, height + SEAM.proud, width + SEAM.proud * 2], [0, 0, 0]), { yaw, at: [x, 0, z] }));
  });
}

export const islandKerbPieces = (lines, { size }) => lines.flatMap((line) => [...segmentsOf(line).map(([from, to]) => stoneBeam(from, to, size)), ...stoneSeams(line, size)]);

export function lampFootPieces({ at, yaw, sleeve, cabinet, pad }) {
  const foot = [box("islandKerb", pad, [0, 0, 0]), post("lampYellow", sleeve.radius, sleeve.height, [0, pad[1], 0], 10), box("lampYellow", cabinet, [0, pad[1] + cabinet[1], sleeve.radius])];
  return at.flatMap(([x, z]) => foot.map((item) => posed(item, { yaw, at: [x, 0, z] })));
}
