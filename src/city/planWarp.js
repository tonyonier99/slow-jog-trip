// 規則見 docs/技術規範.md 第 9 節第 104 條「整群搬動」：城市設了 planMoves 時，中心落在核心範圍內的建物、區域、球場整塊平移，道路（`still` 列的道路類別不動）、牆、點位逐點照離核心的距離漸變（核心內全量、外圍 fade 公尺內線性減到 0）；沒設照舊。
import { distanceToSegment, insideRing, ringCenter, segmentsOf } from "./planMath.js";

const gapTo = ([x, z], ring) => (insideRing(x, z, ring) ? 0 : Math.min(...segmentsOf([...ring, ring[0]]).map(([a, b]) => distanceToSegment(x, z, a, b))));

function weightOf(point, move) {
  const gap = Math.min(...move.cores.map((ring) => gapTo(point, ring)));
  return Math.max(0, 1 - gap / move.fade);
}

const shifted = ([x, z], [dx, dz], weight) => [x + dx * weight, z + dz * weight];

function warpPoint(point, moves) {
  return moves.reduce((at, move) => shifted(at, move.by, weightOf(point, move)), point);
}

const warpLine = (line, moves) => line.map((point) => warpPoint(point, moves));

function moveWhole(item, moves) {
  const centre = ringCenter(item.ring);
  const move = moves.find(({ cores }) => cores.some((ring) => insideRing(centre[0], centre[1], ring)));
  return move ? { ...item, ring: item.ring.map((point) => shifted(point, move.by, 1)) } : item;
}

export function withPlanMoves(plan, moves) {
  if (!moves || moves.length === 0) return plan;
  return {
    ...plan,
    buildings: plan.buildings.map((building) => moveWhole(building, moves)),
    roads: plan.roads.map((road) => (moves.every((move) => (move.still ?? []).includes(road.class)) ? road : { ...road, line: warpLine(road.line, moves) })),
    areas: plan.areas.map((area) => moveWhole(area, moves)),
    courts: plan.courts.map((court) => moveWhole(court, moves)),
    walls: plan.walls.map((wall) => ({ ...wall, line: warpLine(wall.line, moves) })),
    points: plan.points.map((point) => ({ ...point, at: warpPoint(point.at, moves) })),
  };
}
