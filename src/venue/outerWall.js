import { WALL_STOPS, WALL_STYLES } from "./outerWallConfig.js";
import { barParts, baseParts, batterParts, outwardOf, postParts, postSpots } from "./outerWallParts.js";

// 逢甲外圈圍牆的專屬建模。規則見 docs/技術規範.md 第 9 節第 168 條「逢甲外圈圍牆與校門」。
const segmentsOf = (points) => points.slice(1).map((point, index) => [points[index], point]);

function styleOf(wall) {
  if (!Object.hasOwn(WALL_STYLES, wall.style)) throw new Error(`外圈圍牆沒有「${wall.style}」這種樣式`);
  return WALL_STYLES[wall.style];
}

export function outerWallPieces(wall) {
  const style = styleOf(wall);
  return segmentsOf(wall.line).flatMap((segment) => {
    const normal = outwardOf(segment, wall.out);
    return [...baseParts(segment, style), ...batterParts(segment, style, normal), ...barParts(segment, style), ...postParts(segment, style, normal)];
  });
}

function depthOf(style) {
  if (style.batter) return style.batter.foot;
  return Math.max(style.base?.thick ?? 0, style.post?.size ?? 0);
}

export function outerWallStops(wall) {
  const style = styleOf(wall);
  const depth = depthOf(style);
  const shift = style.batter ? (style.batter.foot - style.batter.top) / 2 : 0;
  return segmentsOf(wall.line).flatMap((segment) => {
    const normal = outwardOf(segment, wall.out);
    return postSpots(segment, WALL_STOPS.every).map(([x, z]) => ({ x: x + normal[0] * shift, z: z + normal[1] * shift, radius: depth / 2 + WALL_STOPS.pad }));
  });
}

function offsetLine(wall, by) {
  return wall.line.map((point, index) => {
    const segment = index === 0 ? [point, wall.line[1]] : [wall.line[index - 1], point];
    const normal = outwardOf(segment, wall.out);
    return [point[0] + normal[0] * by, point[1] + normal[1] * by];
  });
}

export function outerWallGreens(wall) {
  const style = styleOf(wall);
  const layers = [...(style.green ? [style.green] : []), ...(wall.vines ?? [])];
  return layers.map((layer) => ({ ...layer, out: wall.out, line: offsetLine(wall, -layer.inset) }));
}
