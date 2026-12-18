import { beam, box, metricGrid } from "../city/landmarkParts.js";
import { GYM_SKIN } from "./campusLookConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 74 條。
export function bodyLevels(levels, bottom, top) {
  return levels.filter((level) => level >= bottom + GYM_SKIN.minGap && level <= top - GYM_SKIN.minGap);
}

function railRing(width, depth, level, [x, z]) {
  const { rail, band } = GYM_SKIN;
  const [hx, hz] = [width / 2 + band.out - rail.back, depth / 2 + band.out - rail.back];
  const [low, high] = [level + band.planter, level + rail.height];
  const corners = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([cx, cz]) => [x + cx, z + cz]);
  return corners.flatMap((corner, index) => {
    const next = corners[(index + 1) % corners.length];
    const facing = [next[1] - corner[1], 0, corner[0] - next[0]];
    return [
      metricGrid(rail.material, [[[corner[0], low, corner[1]], [next[0], low, next[1]]], [[corner[0], high, corner[1]], [next[0], high, next[1]]]], facing),
      beam(rail.capMaterial, [corner[0], high, corner[1]], [next[0], high, next[1]], [rail.cap, rail.cap]),
    ];
  });
}

function stripsOf(bottom, top, levels) {
  const lows = [bottom, ...levels.map((level) => level + GYM_SKIN.rail.height)];
  const highs = [...levels.map((level) => level - GYM_SKIN.band.slab), top];
  return lows.map((low, index) => [low, highs[index]]).filter(([low, high]) => high > low);
}

export function bandedBlock({ width, depth, bottom, top, levels, at = [0, 0] }) {
  const { upper, inset, band, louver } = GYM_SKIN;
  const [x, z] = at;
  const louvers = stripsOf(bottom, top, levels).map(([low, high]) => low + (high - low) * louver.at);
  return [
    box(upper, [width - inset * 2, top - bottom, depth - inset * 2], [x, bottom, z]),
    ...levels.map((level) => box(band.material, [width + band.out * 2, band.slab + band.planter, depth + band.out * 2], [x, level - band.slab, z])),
    ...levels.flatMap((level) => railRing(width, depth, level, at)),
    ...louvers.map((y) => box(louver.material, [width + louver.out * 2, louver.thick, depth + louver.out * 2], [x, y, z])),
  ];
}
