// 規則見 docs/技術規範.md 第 9 節第 187 條：忠勤樓零件共用的小工具（world 種類的方塊與四邊形）。
import { box, onFace, pair, pane } from "./xuesiHallParts.js";
import { ZQ_COLORS } from "./zhongqinConfig.js";

export { box, faceOf, merge, onFace, pair, pane } from "./xuesiHallParts.js";
const C = ZQ_COLORS;

const hash = (a, b) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
export const chance = (a, b) => hash(a, b);
export const pick = (tones, a, b) => tones[Math.floor(hash(a, b) * tones.length)];

export function gapsOf([low, high], holes) {
  const edges = [low, ...holes.flat(), high];
  return Array.from({ length: edges.length / 2 }, (_, index) => pair(edges[index * 2], edges[index * 2 + 1])).filter(([a, b]) => b - a > 0.01);
}

const point = (face, s, y, reach) => (face.axis === "x" ? [face.at + face.sign * reach, y, s] : [s, y, face.at + face.sign * reach]);
const side = (face, s, sign, [y0, y1], depth, color) => ({ points: [point(face, s, y0, -depth), point(face, s, y0, 0), point(face, s, y1, 0), point(face, s, y1, -depth)], normal: face.axis === "x" ? [0, 0, sign] : [sign, 0, 0], color });
const level = (face, y, sign, [a, b], depth, color) => ({ points: [point(face, a, y, -depth), point(face, b, y, -depth), point(face, b, y, 0), point(face, a, y, 0)], normal: [0, sign, 0], color });

export const jambs = (face, [a, b], [y0, y1], depth, color = C.reveal) => [side(face, a, 1, [y0, y1], depth, color), side(face, b, -1, [y0, y1], depth, color), level(face, y0, 1, [a, b], depth, color), level(face, y1, -1, [a, b], depth, color)];

// openings：[{ span, y }]，同一欄的窗要排在一起（span 相同）；牆面畫成柱帶＋窗間牆，窗洞往內退 depth。
export function pierced(face, span, y, openings, depth, color) {
  const columns = [...new Map(openings.map((item) => [item.span.join(), item.span])).values()].sort((a, b) => a[0] - b[0]);
  const piers = gapsOf(span, columns).map((gap) => pane(face, gap, y, 0, color));
  const between = columns.flatMap((column) => {
    const holes = openings.filter((item) => item.span.join() === column.join()).map((item) => item.y).sort((a, b) => a[0] - b[0]);
    return gapsOf(y, holes).map((gap) => pane(face, column, gap, 0, color));
  });
  return [...piers, ...between, ...openings.flatMap((item) => jambs(face, item.span, item.y, depth))];
}

const bars = (face, [a, b], y, reach, cols, wide, color) => Array.from({ length: cols + 1 }, (_, index) => a + ((b - a) * index) / cols).map((s) => pane(face, [Math.max(a, s - wide / 2), Math.min(b, s + wide / 2)], y, reach, color));

// 上排深色氣窗＋下排淺色玻璃（照片 B43、A10 的窗）。
export function officeWindow(face, { span, y }, depth, tones = C.pale) {
  const [a, b] = span;
  const [y0, y1] = y;
  const cut = y1 - (y1 - y0) * 0.33;
  const cols = Math.max(2, Math.round((b - a) / 0.93));
  const at = (index) => a + ((b - a) * index) / cols;
  const cells = Array.from({ length: cols }, (_, index) => pair(at(index), at(index + 1)));
  return {
    quads: [pane(face, span, [cut, y1], -depth + 0.02, pick(C.dark, a, y0)), ...cells.map((cell) => pane(face, cell, [y0, cut], -depth + 0.02, chance(cell[0], y0) > 0.86 ? C.dark[0] : pick(tones, cell[0], y1)))],
    fine: [...bars(face, span, [cut, y1], -depth + 0.05, cols, 0.13, C.frame), ...bars(face, span, [y0, cut], -depth + 0.05, Math.ceil(cols / 2), 0.07, C.frame), ...[y0 + 0.04, cut, y1 - 0.04].map((mid) => pane(face, span, [mid - 0.045, mid + 0.045], -depth + 0.06, C.frame))],
  };
}

export const darkWindow = (face, { span, y }, depth) => ({
  quads: [pane(face, span, y, -depth + 0.02, pick(C.dark, span[0], y[0]))],
  fine: [...bars(face, span, y, -depth + 0.05, span[1] - span[0] > 1.2 ? 2 : 1, 0.08, C.frame), pane(face, span, [y[1] - (y[1] - y[0]) * 0.3 - 0.03, y[1] - (y[1] - y[0]) * 0.3 + 0.03], -depth + 0.06, C.frame)],
});

export const cooler = (face, s, y) => [onFace(face, [s - 0.42, s + 0.42], [y, y + 0.58], [-0.1, 0.34], C.cooler)];
export const coolerFan = (face, s, y) => pane(face, [s - 0.3, s + 0.12], [y + 0.08, y + 0.5], 0.35, C.fan);

// 把一面牆做完：牆面（窗洞）＋每扇窗；回傳 { quads, fine }。
export function wallWith(face, span, y, openings, { depth, color, window = officeWindow }) {
  const made = openings.map((item) => (item.window ?? window)(face, item, depth));
  return { quads: [...pierced(face, span, y, openings, depth, color), ...made.flatMap(({ quads }) => quads)], fine: made.flatMap(({ fine }) => fine) };
}

export const cross = (spans, rows, extra = {}) => spans.flatMap((span) => rows.map((y) => ({ span, y, ...extra })));
export const lid = ([x0, x1], y, [z0, z1], color, up = 1) => ({ points: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], normal: [0, up, 0], color });

export function sloped(points, color, up) {
  const [p, q, r] = points;
  const u = q.map((value, index) => value - p[index]);
  const v = r.map((value, index) => value - p[index]);
  const raw = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const sign = raw[0] * up[0] + raw[1] * up[1] + raw[2] * up[2] >= 0 ? 1 : -1;
  const size = Math.hypot(...raw) * sign;
  return { points, normal: raw.map((value) => value / size), color };
}

export const group = (...parts) => ({ boxes: parts.flatMap((part) => part.boxes ?? []), quads: parts.flatMap((part) => part.quads ?? []), fine: parts.flatMap((part) => part.fine ?? []), fineBoxes: parts.flatMap((part) => part.fineBoxes ?? []) });
export const parapet = ([x0, x1], [z0, z1], roof, high, thick = 0.25, color = C.wall) => [box([x0, x1], [roof, roof + high], [z0, z0 + thick], color), box([x0, x1], [roof, roof + high], [z1 - thick, z1], color), box([x0, x0 + thick], [roof, roof + high], [z0, z1], color), box([x1 - thick, x1], [roof, roof + high], [z0, z1], color)];
