import { box, frustum, posed, post } from "../city/landmarkParts.js";
import { HIP_KIOSK, WALL_STOPS, WALL_STYLES, WALL_VINES } from "./outerWallConfig.js";
import { barParts, baseParts, batterParts, outwardOf, postParts, postSpots } from "./outerWallParts.js";

// 逢甲外圈圍牆與東門警衛亭的專屬建模。規則見 docs/技術規範.md 第 9 節第 168 條「逢甲外圈圍牆與校門」。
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
  const runs = [];
  if (style.green) runs.push({ line: offsetLine(wall, -style.green.inset), scale: style.green.scale, lift: style.green.lift });
  if (wall.vines) runs.push({ line: offsetLine(wall, -WALL_VINES.inset), scale: WALL_VINES.scale, lift: WALL_VINES.lift, tint: WALL_VINES.tint });
  return runs;
}

function kioskFrames(width, depth) {
  const { base, glass, frame, pane, looks } = HIP_KIOSK;
  const run = (length) => {
    const count = Math.max(1, Math.round(length / pane));
    return Array.from({ length: count + 1 }, (_, index) => -length / 2 + frame / 2 + ((length - frame) * index) / count);
  };
  const upright = (x, z) => box(looks.frame, [frame, glass, frame], [x, base, z]);
  return [-1, 1].flatMap((side) => [...run(width).map((x) => upright(x, side * (depth / 2 - frame / 2))), ...run(depth).map((z) => upright(side * (width / 2 - frame / 2), z))]);
}

function kioskExtras(width, depth, top) {
  const { plinth, finial } = HIP_KIOSK;
  return [
    ...(plinth ? [box(plinth.look, [width + plinth.grow * 2, plinth.height, depth + plinth.grow * 2], [0, 0, 0])] : []),
    ...(finial ? [post(HIP_KIOSK.looks.roof, finial.radius, finial.height, [0, top, 0], finial.sides, 0)] : []),
  ];
}

export function hipKioskPieces() {
  const [width, depth] = HIP_KIOSK.size;
  const { base, glass, band, frame, roof, looks } = HIP_KIOSK;
  const floor = HIP_KIOSK.plinth?.height ?? 0;
  const eaves = floor + base + glass + band;
  const [roofWidth, roofDepth] = [width + roof.out * 2, depth + roof.out * 2];
  const raised = (item) => posed(item, { at: [0, floor, 0] });
  return [
    raised(box(looks.base ?? looks.wall, [width, base, depth], [0, 0, 0])),
    raised(box(looks.glass, [width - frame, glass, depth - frame], [0, base, 0])),
    ...kioskFrames(width, depth).map(raised),
    raised(box(looks.wall, [width, band, depth], [0, base + glass, 0])),
    box(looks.fascia, [roofWidth, roof.fascia, roofDepth], [0, eaves, 0]),
    frustum(looks.roof, [roofWidth, roofDepth], [roofWidth - roofDepth + frame, frame], roof.rise, [0, eaves + roof.fascia, 0]),
    ...kioskExtras(width, depth, eaves + roof.fascia + roof.rise),
  ];
}

export function hipKioskStops({ at, yaw }) {
  const [width, depth] = HIP_KIOSK.size;
  const reach = (width - depth) / 2;
  return [-reach, 0, reach].map((x) => ({ x: at[0] + x * Math.cos(yaw), z: at[1] - x * Math.sin(yaw), radius: depth / 2 + HIP_KIOSK.stop }));
}
