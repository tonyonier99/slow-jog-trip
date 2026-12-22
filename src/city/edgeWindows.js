// 見 docs/技術規範.md 第 9 節第 184 條「逐面窗」。
const matches = (edge, { at, within }) => Math.hypot(edge.mid[0] - at[0], edge.mid[1] - at[1]) < within;

const overrideOf = (building, edge) => building.named?.edgeWindows?.find((spec) => matches(edge, spec)) ?? null;

export function edgeOpening(building, edge) {
  const spec = overrideOf(building, edge);
  if (!spec) return building.opening;
  return { ...building.opening, wide: spec.wide, tall: spec.tall ?? building.opening.tall };
}

export function edgeWindowSeed(seed, edge, building) {
  const spec = overrideOf(building, edge);
  if (!spec || spec.wide === 0) return seed;
  const [, tall, flags] = seed.window;
  return { ...seed, window: [spec.wide, spec.tall ?? tall, flags] };
}

// 見第 184 條「第二輪：牆面內縮」。
export function wallEdgeOf(building, edge) {
  const inset = overrideOf(building, edge)?.inset;
  if (!inset) return edge;
  const back = ([x, z]) => [x - edge.normal[0] * inset, z - edge.normal[1] * inset];
  return { ...edge, a: back(edge.a), b: back(edge.b) };
}

export const isBlankEdge = (building, edge) => overrideOf(building, edge)?.wide === 0;
