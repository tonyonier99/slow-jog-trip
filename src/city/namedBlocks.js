// 規則見 docs/技術規範.md 第 9 節第 49 條（逢甲校舍逐棟照照片：凸出量體、窗、外伸屋簷）。
import * as THREE from "three";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushSlab, pushSolidBox } from "./detailBuffers.js";
import { QUALITY } from "../quality.js";

const FULL = QUALITY.id === "high";
const longEdges = (building) => building.edges.filter((edge) => edge.length >= DRESS.band.minEdge);
const gapTo = (edge, [x, z]) => Math.hypot(edge.mid[0] - x, edge.mid[1] - z);

function anchorOf(building, near) {
  const edge = longEdges(building).reduce((best, item) => (gapTo(item, near) < gapTo(best, near) ? item : best));
  const frame = frameOf(edge);
  const s = (near[0] - edge.a[0]) * frame.along[0] + (near[1] - edge.a[1]) * frame.along[1];
  return { edge, frame, s };
}

function pushWindows(out, frame, [s0, s1], front, { rows, cols, size: [wide, tall], color, proud, sill }) {
  const paint = new THREE.Color(color);
  const step = (s1 - s0) / cols;
  rows.forEach((floor) => {
    for (let col = 0; col < cols; col += 1) {
      const middle = s0 + step * (col + 0.5);
      pushBox(out, frame, [middle - wide / 2, middle + wide / 2], [floor + sill, floor + sill + tall], [front, front + proud], paint);
    }
  });
}

function pushFlutes(out, frame, [s0, s1], [low, high], front, { every, width, proud, color }) {
  const paint = new THREE.Color(color);
  const count = Math.floor((s1 - s0) / every);
  Array.from({ length: count - 1 }, (_, index) => s0 + every * (index + 1)).forEach((at) => pushBox(out, frame, [at - width / 2, at + width / 2], [low, high], [front, front + proud], paint));
}

function pushBlock(out, building, { near, width, low, high, out: reach, back = 0, color, windows, fullOnly, flutes }) {
  if (fullOnly && !FULL) return;
  const { frame, s } = anchorOf(building, near);
  const span = [s - width / 2, s + width / 2];
  pushSolidBox(out, frame, span, [low, high], [-back, reach], new THREE.Color(color));
  if (windows && (FULL || !windows.fullOnly)) pushWindows(out, frame, [span[0] + windows.margin, span[1] - windows.margin], reach, windows);
  if (flutes && FULL) pushFlutes(out, frame, span, [low, high], reach, flutes);
}

export function pushBlocks(out, building, blocks) {
  blocks.forEach((block) => pushBlock(out, building, block));
}

// 見 docs/技術規範.md 第 9 節第 151 條「圖書館東面飛簷」：trim 每筆把離 near 最近的長邊出挑改成 out，相鄰邊在那個角只伸到同樣長；沒設照舊。
function trimmedReach(building, reach, trim) {
  const edges = longEdges(building);
  const cut = new Map(trim.map(({ near, out }) => [edges.reduce((best, item) => (gapTo(item, near) < gapTo(best, near) ? item : best)), out]));
  const reachOf = (edge) => (cut.has(edge) ? cut.get(edge) : reach);
  const atCorner = (point) => edges.find((edge) => cut.has(edge) && (edge.a === point || edge.b === point));
  return (edge) => {
    const [start, end] = [atCorner(edge.a), atCorner(edge.b)];
    return { reach: reachOf(edge), start: start && start !== edge ? reachOf(start) : reachOf(edge), end: end && end !== edge ? reachOf(end) : reachOf(edge) };
  };
}

export function pushBrim(out, building, top, { out: reach, thick, drop, color, back, trim = [] }) {
  const paint = new THREE.Color(color);
  const spanOf = trimmedReach(building, reach, trim);
  longEdges(building).forEach((edge) => {
    const { reach: own, start, end } = spanOf(edge);
    pushSlab(out, frameOf(edge), [-start, edge.length + end], [top - drop - thick, top - drop], [-back, own], paint);
  });
}
