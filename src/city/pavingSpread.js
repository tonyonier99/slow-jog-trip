import { CITY, ROAD_DETAIL } from "./cityConfig.js";
import { insideRing } from "./planMath.js";
import { offsetPieces } from "./roadProfile.js";

// 見 docs/技術規範.md 第 9 節第 189 條「步道不蓋草地」：CITY.spreadStops 是草地外框，步道往房子鋪滿時碰到就停；沒設照舊。
const onLawn = (x, z) => (CITY.spreadStops ?? []).some((ring) => insideRing(x, z, ring));

function clearance(probe, [mx, mz], [nx, nz], half) {
  const { stride, max, into } = ROAD_DETAIL.spread;
  for (let reach = stride; reach <= max; reach += stride) {
    const [x, z] = [mx + nx * reach, mz + nz * reach];
    if (probe.inBuilding(x, z)) return Math.max(half, reach + into);
    if (probe.inWater(x, z)) return half;
    if (onLawn(x, z)) return Math.max(half, reach);
  }
  return half;
}

export function spreadBands(line, half, probe) {
  return offsetPieces(line, 0, ROAD_DETAIL.spread.step)
    .filter(({ mid }) => !probe.inBuilding(...mid))
    .map(({ a, b, mid, dir: [dx, dz] }) => ({ a, b, minus: clearance(probe, mid, [-dz, dx], half), plus: clearance(probe, mid, [dz, -dx], half) }))
    .filter(({ minus, plus }) => minus > half || plus > half);
}
