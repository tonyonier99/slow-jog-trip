// 規則見 docs/技術規範.md 第 9 節第 215 條「第二輪：地圖外圍的街道」：被平面圖邊緣切斷的路，順著最後一段的方向再往外接；跟別條路接在一起的端點不接，往回指的也不接。
const JOINED = 1;
const outward = ([x, z]) => Math.max(Math.abs(x), Math.abs(z));
const beyondOf = ([ax, az], [bx, bz], length) => {
  const run = Math.hypot(bx - ax, bz - az) || 1;
  return [bx + ((bx - ax) / run) * length, bz + ((bz - az) / run) * length];
};

export function roadsBeyond(plan, { length, snap }) {
  const half = plan.size / 2;
  const roads = plan.roads.filter(({ line }) => line.length > 1);
  const meets = (road, [x, z]) => roads.some((other) => other !== road && other.line.some(([ox, oz]) => Math.hypot(ox - x, oz - z) < JOINED));
  const open = (road, before, end) => Math.abs(outward(end) - half) < snap && outward(end) > outward(before) && !meets(road, end);
  const reach = (road, before, end) => (open(road, before, end) ? [{ ...road, line: [end, beyondOf(before, end, length)] }] : []);
  return roads.flatMap((road) => [...reach(road, road.line[1], road.line[0]), ...reach(road, road.line.at(-2), road.line.at(-1))]);
}
