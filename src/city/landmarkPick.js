import { coverRing, landmarkObstacles, solidRings } from "./landmarkLayout.js";
import { insideRing, openRing, ringCenter } from "./planMath.js";

function longestEdgeAxis(ring) {
  const best = ring.reduce(
    (found, a, index) => {
      const b = ring[(index + 1) % ring.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return length > found.length ? { length, axis: [(b[0] - a[0]) / length, (b[1] - a[1]) / length] } : found;
    },
    { length: 0, axis: [1, 0] },
  );
  return best.axis;
}

function spanAlong(ring, axis) {
  const values = ring.map(([x, z]) => x * axis[0] + z * axis[1]);
  const low = Math.min(...values);
  const high = Math.max(...values);
  return { size: high - low, middle: (low + high) / 2 };
}

export function footprintBox(building, front) {
  const ring = openRing(building.ring);
  if (ring.length === 0) return { center: ringCenter(building.ring), width: 0, depth: 0, yaw: 0 };
  const u = longestEdgeAxis(ring);
  const v = [-u[1], u[0]];
  const alongU = spanAlong(ring, u);
  const alongV = spanAlong(ring, v);
  const dotU = front[0] * u[0] + front[1] * u[1];
  const dotV = front[0] * v[0] + front[1] * v[1];
  const frontIsU = Math.abs(dotU) >= Math.abs(dotV);
  const sign = (frontIsU ? dotU : dotV) >= 0 ? 1 : -1;
  const facing = frontIsU ? [u[0] * sign, u[1] * sign] : [v[0] * sign, v[1] * sign];
  return {
    center: [u[0] * alongU.middle + v[0] * alongV.middle, u[1] * alongU.middle + v[1] * alongV.middle],
    width: frontIsU ? alongV.size : alongU.size,
    depth: frontIsU ? alongU.size : alongV.size,
    yaw: Math.atan2(facing[0], facing[1]),
  };
}

// 見 docs/技術規範.md 第 9 節第 174 條。
function resized(box, fit) {
  if (!fit) return box;
  const shift = fit.shift ?? 0;
  const center = [box.center[0] + Math.sin(box.yaw) * shift, box.center[1] + Math.cos(box.yaw) * shift];
  return { ...box, center, width: fit.width ?? box.width, depth: fit.depth ?? box.depth };
}

export function pickLandmarks(plan, specs) {
  const found = specs
    .map((spec) => ({ spec, building: plan.buildings.find((building) => building.name === spec.name || (spec.at && insideRing(spec.at[0], spec.at[1], openRing(building.ring)))) }))
    .filter(({ building }) => building)
    .map(({ spec, building }) => ({ spec, building, box: resized(footprintBox(building, spec.front), spec.fit) }));
  const taken = new Set(found.map(({ building }) => building));
  return {
    found,
    rest: plan.buildings.filter((building) => !taken.has(building)),
    solid: found.flatMap(({ spec, building, box }) => solidRings(box, spec, openRing(building.ring)).map((ring) => ({ ...building, ring }))),
    obstacles: found.flatMap(({ spec, box }) => landmarkObstacles(box, spec)),
    cover: found.map(({ box }) => coverRing(box)),
  };
}
