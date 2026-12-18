import { CITY } from "./cityConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 74、85 條。
const closed = (ring) => [...ring, ring[0]];
const inRect = ([x, z], [x0, z0, x1, z1]) => x > x0 && z > z0 && x < x1 && z < z1;

function withLawnAreas(plan) {
  const lawns = CITY.lawnAreas ?? [];
  if (lawns.length === 0) return plan;
  return { ...plan, areas: [...plan.areas, ...lawns.map(({ name, ring }) => ({ kind: "green", name, ring: closed(ring) }))] };
}

function withoutClearedTrees(plan) {
  const rects = CITY.clearTrees ?? [];
  if (rects.length === 0) return plan;
  const cleared = (point) => point.kind === "tree" && rects.some((rect) => inRect(point.at, rect));
  return { ...plan, points: plan.points.filter((point) => !cleared(point)) };
}

const rectRing = ([x0, z0, x1, z1]) => closed([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);

function withLawnCuts(plan) {
  const cuts = CITY.lawnCuts ?? [];
  if (cuts.length === 0) return plan;
  const cutOf = (area) => cuts.find((cut) => cut.name === area.name);
  const pieces = (area) => cutOf(area).keep.map((rect) => ({ ...area, ring: rectRing(rect) }));
  return { ...plan, areas: plan.areas.flatMap((area) => (cutOf(area) ? pieces(area) : [area])) };
}

export const withCampusLawns = (plan) => withoutClearedTrees(withLawnCuts(withLawnAreas(plan)));
