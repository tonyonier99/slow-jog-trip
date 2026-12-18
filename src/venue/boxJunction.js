import { beam } from "../city/landmarkParts.js";
import { BOX_JUNCTION } from "./campusGroundsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 74 條（北門黃色禁停網格）。
function diagonal(offset, sign, [halfW, halfD], style) {
  const from = Math.max(-halfW, offset - halfD);
  const to = Math.min(halfW, offset + halfD);
  if (to - from <= style.line) return null;
  return [[from, sign * (offset - from)], [to, sign * (offset - to)]];
}

function line(style, [[ax, az], [bx, bz]]) {
  const { y, line: width, thick, material } = style;
  return beam(material, [ax, y, az], [bx, y, bz], [width, thick]);
}

function diagonals([halfW, halfD], style) {
  const reach = halfW + halfD;
  const count = Math.floor(reach / style.step);
  const offsets = Array.from({ length: count * 2 + 1 }, (_, index) => (index - count) * style.step);
  return [1, -1].flatMap((sign) => offsets.map((offset) => diagonal(offset, sign, [halfW, halfD], style))).filter(Boolean);
}

export function boxJunctionPieces({ size, style = BOX_JUNCTION }) {
  const [halfW, halfD] = [size[0] / 2, size[1] / 2];
  const corners = [[-halfW, -halfD], [halfW, -halfD], [halfW, halfD], [-halfW, halfD]];
  const border = corners.map((corner, index) => [corner, corners[(index + 1) % corners.length]]);
  return [...border, ...diagonals([halfW, halfD], style)].map((ends) => line(style, ends));
}
