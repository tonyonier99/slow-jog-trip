// 規則見 docs/技術規範.md 第 9 節第 185 條：學思樓零件共用的小工具（world 種類：直接用遊戲座標的方塊與四邊形）。
import { XUESI_HALL } from "./xuesiHallConfig.js";

export const pair = (a, b) => Object.freeze([a, b]);
export const steps = (list) => list.slice(1).map((to, index) => [list[index], to]);
export const box = (x, y, z, color) => ({ x, y, z, color });
export const floorAt = (level) => XUESI_HALL.floor.first + XUESI_HALL.floor.storey * level;
export const colsFor = ([a, b], every) => Math.max(1, Math.round((b - a) / every));
export const pickFrom = (tones, a, b) => tones[Math.floor((Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1) * tones.length)];

// face：axis 是牆面朝向的軸（x 或 z），at 是牆面座標，sign 是朝外方向。
export const faceOf = (axis, at, sign) => Object.freeze({ axis, at, sign });
const across = ({ at, sign }, [d0, d1]) => (sign > 0 ? pair(at + d0, at + d1) : pair(at - d1, at - d0));

export function onFace(face, span, y, reach, color) {
  return face.axis === "x" ? box(across(face, reach), y, span, color) : box(span, y, across(face, reach), color);
}

export function pane(face, [a, b], [y0, y1], reach, color) {
  const depth = face.at + face.sign * reach;
  const at = (s, y) => (face.axis === "x" ? [depth, y, s] : [s, y, depth]);
  const normal = face.axis === "x" ? [face.sign, 0, 0] : [0, 0, face.sign];
  return { points: [at(a, y0), at(b, y0), at(b, y1), at(a, y1)], normal, color };
}

export function glazing(face, [a, b], [y0, y1], { pitch, bar, transom, tones, frame, salt = 0 }) {
  const cols = colsFor([a, b], pitch);
  const at = (index) => a + ((b - a) * index) / cols;
  const glass = Array.from({ length: cols }, (_, index) => pane(face, [at(index), at(index + 1)], [y0, y1], 0.02, pickFrom(tones, index + salt, y0)));
  const uprights = Array.from({ length: cols + 1 }, (_, index) => pane(face, [at(index) - bar / 2, at(index) + bar / 2], [y0, y1], 0.05, frame));
  const levels = [y0 + bar / 2, ...(transom ? [y0 + (y1 - y0) * transom] : []), y1 - bar / 2];
  return [...glass, ...uprights, ...levels.map((y) => pane(face, [a, b], [y - bar / 2, y + bar / 2], 0.05, frame))];
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((value) => value / Math.hypot(...a));

function sideQuad([x0, z0], [x1, z1], [y0, y1], away, color) {
  const raw = unit(cross([x1 - x0, 0, z1 - z0], [0, 1, 0]));
  const sign = raw[0] * away[0] + raw[2] * away[1] >= 0 ? 1 : -1;
  return { points: [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], normal: raw.map((value) => value * sign), color };
}

// outer、inner 是點數相同的兩條折線（外緣、貼牆那側），拉成一條有頂面、底面與外側面的板。
export function ribbon(outer, inner, [y0, y1], color, soffit = color) {
  return steps(outer).flatMap(([a, b], index) => {
    const [c, d] = [inner[index], inner[index + 1]];
    const flat = (y, up, paint) => ({ points: [[a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [c[0], y, c[1]]], normal: [0, up, 0], color: paint });
    const away = [(a[0] + b[0] - c[0] - d[0]) / 2, (a[1] + b[1] - c[1] - d[1]) / 2];
    return [sideQuad(a, b, [y0, y1], away, color), flat(y1, 1, color), flat(y0, -1, soffit)];
  });
}

const postsOn = ([a, b], every) => {
  const total = colsFor([0, Math.hypot(b[0] - a[0], b[1] - a[1])], every);
  return Array.from({ length: total + 1 }, (_, index) => [a[0] + ((b[0] - a[0]) * index) / total, a[1] + ((b[1] - a[1]) * index) / total]);
};

export function railing(line, base, color) {
  const { height, bars, bar, post, every } = XUESI_HALL.railing;
  const quads = steps(line).flatMap(([a, b]) => bars.flatMap((up) => [[1, 1], [-1, -1]].map((away) => {
    const quad = sideQuad(a, b, [base + up - bar, base + up], away, color);
    return away[0] > 0 ? quad : { ...quad, normal: sideQuad(a, b, [0, 1], [1, 1], color).normal.map((value) => -value) };
  })));
  const boxes = steps(line).flatMap((edge) => postsOn(edge, every).map(([x, z]) => box(pair(x - post / 2, x + post / 2), pair(base, base + height), pair(z - post / 2, z + post / 2), color)));
  return { boxes, quads };
}

export const merge = (...parts) => ({ boxes: parts.flatMap((part) => part.boxes ?? []), quads: parts.flatMap((part) => part.quads ?? []) });
