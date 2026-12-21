import { box, metricGrid, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 88、91 條。
export function stations(from, to, every) {
  const count = Math.max(1, Math.round((to - from) / every));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

export const facesOf = (length, depth) => Object.freeze({
  south: Object.freeze({ axis: "x", at: 0, sign: -1 }),
  north: Object.freeze({ axis: "x", at: length, sign: 1 }),
  road: Object.freeze({ axis: "z", at: 0, sign: -1 }),
  campus: Object.freeze({ axis: "z", at: depth, sign: 1 }),
});

export function faceBox(material, { axis, at, sign }, [u0, u1], [y0, y1], [d0, d1]) {
  const off = at + (sign * (d0 + d1)) / 2;
  const [wide, tall, deep] = [u1 - u0, y1 - y0, d1 - d0];
  return axis === "z" ? box(material, [wide, tall, deep], [(u0 + u1) / 2, y0, off]) : box(material, [deep, tall, wide], [off, y0, (u0 + u1) / 2]);
}

export function facePipe(material, { axis, at, sign }, u, [y0, y1], { radius, out }) {
  const off = at + sign * out;
  return post(material, radius, y1 - y0, axis === "z" ? [u, y0, off] : [off, y0, u], 8);
}

export function framedWindow(face, [u, low], { width, height, frame, mullion, proud, paint }, base = 0) {
  const [left, right] = [u - width / 2, u + width / 2];
  return [
    faceBox(paint.frame, face, [left - frame, right + frame], [low - frame, low + height + frame], [base, base + proud[0]]),
    faceBox(paint.glass, face, [left, right], [low, low + height], [base, base + proud[1]]),
    faceBox(paint.frame, face, [u - mullion / 2, u + mullion / 2], [low, low + height], [base, base + proud[2]]),
  ];
}

export function louverWindow(face, [u, low], { width, height, frame, proud, slats, slat }, base = 0) {
  const [left, right] = [u - width / 2, u + width / 2];
  const body = faceBox("louver", face, [left - frame, right + frame], [low - frame, low + height + frame], [base, base + proud]);
  if (QUALITY.id === "low") return [body];
  const rows = Array.from({ length: slats }, (_, index) => low + (height * (index + 0.5)) / slats);
  return [body, ...rows.map((y) => faceBox("louverSlat", face, [left, right], [y, y + slat], [base, base + proud * 2]))];
}

const faceOut = ({ axis, sign }) => (axis === "z" ? [0, 0, sign] : [sign, 0, 0]);

const facePoint = ({ axis, at, sign }, [u, y, d]) => (axis === "z" ? [u, y, at + sign * d] : [at + sign * d, y, u]);

function rimPoint([left, right], spring, top, angle) {
  const [middle, radius] = [(left + right) / 2, (right - left) / 2];
  if (angle <= Math.PI / 4) return [right, spring + radius * Math.tan(angle)];
  if (angle >= (Math.PI * 3) / 4) return [left, spring + radius * Math.tan(Math.PI - angle)];
  return [middle + radius / Math.tan(angle), top];
}

export function archFill(material, face, [left, right], top, segments, [d0, d1]) {
  const [middle, radius] = [(left + right) / 2, (right - left) / 2];
  const spring = top - radius;
  const angles = Array.from({ length: segments + 1 }, (_, index) => (Math.PI * index) / segments);
  const curve = angles.map((angle) => [middle + radius * Math.cos(angle), spring + radius * Math.sin(angle)]);
  const rim = angles.map((angle) => rimPoint([left, right], spring, top, angle));
  const at = (depth) => ([u, y]) => facePoint(face, [u, y, depth]);
  return [
    metricGrid(material, [curve.map(at(d1)), rim.map(at(d1))], faceOut(face)),
    metricGrid(material, [curve.map(at(d0)), curve.map(at(d1))], [0, -1, 0]),
  ];
}
