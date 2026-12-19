// CITY.roadJunctions 的 patch：路口把疊在一起的幾條路面換成一整塊（形狀＝那幾條路在 radius 公尺內的聯集），路緣與磨損讀同一套 aAcross，不再看到一條路的路緣橫過另一條路面。規則見 docs/技術規範.md 第 9 節第 98 條；沒設定 patch 的地點不會呼叫。
import { segmentsOf } from "./planMath.js";

function reading(road, [x, z]) {
  return segmentsOf(road.line).reduce((best, [[ax, az], [bx, bz]]) => {
    const [dx, dz] = [bx - ax, bz - az];
    const lengthSquared = dx * dx + dz * dz;
    if (lengthSquared === 0) return best;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / lengthSquared));
    const [cx, cz] = [ax + dx * t, az + dz * t];
    const length = Math.sqrt(lengthSquared);
    const across = ((x - cx) * dz - (z - cz) * dx) / length;
    const distance = Math.hypot(x - cx, z - cz);
    return distance < best.distance ? { distance, across } : best;
  }, { distance: Infinity, across: 0 });
}

function sideAt(arms, point) {
  const scored = arms.map(({ road, half }) => ({ half, ...reading(road, point) }));
  const inner = scored.reduce((best, item) => (item.half - item.distance > best.half - best.distance ? item : best));
  return { inside: inner.distance <= inner.half, side: [inner.across, inner.half] };
}

function reachAlong(arms, [x, z], angle, spec) {
  let last = 0;
  for (let t = spec.step; t <= spec.reach; t += spec.step) {
    if (!sideAt(arms, [x + Math.cos(angle) * t, z + Math.sin(angle) * t]).inside) break;
    last = t;
  }
  return last;
}

const ringRadii = (arms, at, spec) => Array.from({ length: spec.sides }, (_, index) => reachAlong(arms, at, (index / spec.sides) * Math.PI * 2, spec));

function vertex(arms, [x, z]) {
  return { x, z, side: sideAt(arms, [x, z]).side };
}

function patchTriangles(arms, at, spec) {
  const radii = ringRadii(arms, at, spec);
  const rings = spec.rings.map((share) => radii.map((radius, index) => {
    const angle = (index / spec.sides) * Math.PI * 2;
    return vertex(arms, [at[0] + Math.cos(angle) * radius * share, at[1] + Math.sin(angle) * radius * share]);
  }));
  const centre = vertex(arms, at);
  const fan = radii.flatMap((_, index) => [centre, rings[0][(index + 1) % spec.sides], rings[0][index]]);
  const bands = rings.slice(1).flatMap((outer, ring) => radii.flatMap((_, index) => {
    const next = (index + 1) % spec.sides;
    const inner = rings[ring];
    return [inner[index], inner[next], outer[next], inner[index], outer[next], outer[index]];
  }));
  return [...fan, ...bands];
}

export function junctionPatches(roads, junctions, spec, strip) {
  junctions.forEach(({ at, radius }) => {
    const arms = roads
      .filter(({ profile }) => profile.drivable)
      .map(({ road, profile }) => ({ road, half: profile.carriage / 2, lift: profile.lift }))
      .filter(({ road, half }) => reading(road, at).distance <= half + spec.near);
    if (arms.length < 2) return;
    const lift = Math.max(...arms.map((arm) => arm.lift)) + spec.lift;
    strip.triangles(patchTriangles(arms, at, { ...spec, reach: radius }), lift);
  });
}
