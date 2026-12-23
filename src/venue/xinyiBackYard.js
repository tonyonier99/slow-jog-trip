import { hash } from "../city/planMath.js";
import { beam, box, metricGrid, posed, post } from "../city/landmarkParts.js";
import { DRUMS, POLE, ROOTS, SCALLOP, SHED, SHEET, YARD_LINES } from "./xinyiBackConfig.js";
import { LOW, block, shaded } from "./xinyiBackKit.js";

// 規則見 docs/技術規範.md 第 9 節第 226 條「矮牆與雜物」。
const segments = (points) => points.slice(1).map((to, index) => [points[index], to]);

function frameOf([a, b]) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  // t 往街上（區域座標 z 變小那側）是正的。
  const at = (s, y, t = 0) => [a[0] + ux * s + uz * t, y, a[1] + uz * s - ux * t];
  return { length, at, out: [uz, 0, -ux], yaw: Math.atan2(-uz, ux) };
}

const evenly = (length, every) => {
  const count = Math.max(1, Math.round(length / every));
  return Array.from({ length: count + 1 }, (_, index) => (length * index) / count);
};

// 兩墩之間往下凹的弧。
function arcSpan(frame, [from, to]) {
  const { wall, high, low, steps, bar } = SCALLOP;
  const share = Array.from({ length: steps + 1 }, (_, index) => index / steps);
  const topAt = (u) => high - (high - low) * Math.sin(Math.PI * u) ** 0.8;
  const row = (t, lift) => share.map((u) => frame.at(from + (to - from) * u, lift(u), t));
  const faces = [
    shaded(metricGrid("xyMoss", [row(wall / 2, () => 0), row(wall / 2, topAt)], frame.out), 0.55, 1),
    metricGrid("xyMoss", [row(-wall / 2, () => 0), row(-wall / 2, topAt)], frame.out.map((v) => -v)),
    metricGrid("xyMoss", [row(wall / 2, topAt), row(-wall / 2, topAt)], [0, 1, 0]),
  ];
  if (LOW) return faces;
  const bars = evenly(to - from, bar.every).slice(1, -1).map((s) => beam("xyVoid", frame.at(from + s, topAt(s / (to - from)) - 0.02), frame.at(from + s + 0.001, bar.top), [bar.size, bar.size]));
  return [...faces, ...bars];
}

function scallopSegment(segment) {
  const frame = frameOf(segment);
  const { pier: [width, height, depth], every, bar } = SCALLOP;
  const marks = evenly(frame.length, every);
  const piers = marks.map((s) => shaded(posed(box("xyMoss", [width, height, depth], [0, 0, 0]), { yaw: frame.yaw, at: frame.at(s, 0) }), 0.5, 1.05));
  const spans = marks.slice(1).map((s, index) => [marks[index] + width / 2, s - width / 2]);
  const rail = beam("xyVoid", frame.at(0, bar.top), frame.at(frame.length, bar.top), [bar.rail, bar.rail]);
  return [...piers, ...spans.flatMap((one) => arcSpan(frame, one)), rail];
}

function sheetSegment(segment) {
  const frame = frameOf(segment);
  const { height, lift, pitch, profile, rails, rail, postEvery, post: thick } = SHEET;
  const ribs = Array.from({ length: Math.floor(frame.length / pitch) }, (_, index) => profile.map(([s, t]) => [index * pitch + s, t])).flat();
  const row = (y) => [...ribs, [frame.length, 0]].map(([s, t]) => frame.at(s, y, t));
  const skin = metricGrid("xySheet", [row(lift), row(lift + height)], frame.out);
  const back = metricGrid("xySheet", [lift, lift + height].map((y) => [frame.at(0, y, -0.03), frame.at(frame.length, y, -0.03)]), frame.out.map((v) => -v));
  const bars = rails.map((y) => beam("xyRust", frame.at(0, y, 0.08), frame.at(frame.length, y, 0.08), [rail, rail]));
  const posts = evenly(frame.length, postEvery).map((s) => box("xyRust", [thick, height, thick], frame.at(s, 0, 0.1)));
  return LOW ? [skin] : [shaded(skin, 0.62, 1), back, ...bars, ...posts];
}

function shedPieces() {
  const { x, z, y, thick, every, rib, posts, post: wide } = SHED;
  const middle = (x[0] + x[1]) / 2;
  const roof = beam("xyShed", [middle, y[0], z[0]], [middle, y[1], z[1]], [x[1] - x[0], thick]);
  if (LOW) return [roof];
  const ribs = evenly(x[1] - x[0], every).map((s) => beam("xyShed", [x[0] + s, y[0] + thick / 2, z[0]], [x[0] + s, y[1] + thick / 2, z[1]], [0.05, rib * 2]));
  const legs = evenly(x[1] - x[0], posts).map((s) => box("xyVoid", [wide, y[0], wide], [x[0] + s, 0, z[0] + 0.2]));
  return [roof, ...ribs, ...legs, block("xyVoid", x, [0, y[1] - 0.2], [z[1], z[1] + 0.05])];
}

const drumPieces = ([x, z]) => [post("xyRust", DRUMS.radius, DRUMS.height, [x, 0, z], DRUMS.sides), post("xyShed", DRUMS.radius + 0.02, 0.05, [x, DRUMS.height, z], DRUMS.sides)];

// 榕樹氣根：從枝下垂到地面的細條。
function rootPieces() {
  const { at, count, reach, high, size, salt } = ROOTS;
  return Array.from({ length: count }, (_, index) => {
    const [turn, far, tall, wide] = [1, 2, 3, 4].map((step) => hash(index, salt + step));
    const [x, z] = [at[0] + Math.cos(turn * Math.PI * 2) * reach * Math.sqrt(far), at[1] + Math.sin(turn * Math.PI * 2) * reach * Math.sqrt(far)];
    const thick = size[0] + (size[1] - size[0]) * wide * wide;
    const top = high[0] + (high[1] - high[0]) * tall;
    return beam("xyRoot", [x, 0, z], [x + (at[0] - x) * 0.35, top, z + (at[1] - z) * 0.35], [thick, thick]);
  });
}

function polePieces() {
  const { at: [x, z], radius, height, sides, stripes } = POLE;
  const bands = Array.from({ length: stripes.count }, (_, index) => post(index % 2 === 0 ? "xyPoleBlack" : "xyPoleYellow", radius + 0.008, stripes.pitch, [x, stripes.from + index * stripes.pitch, z], sides));
  return [post("xyPole", radius, height, [x, 0, z], sides, radius * 0.72), ...bands];
}

export function yardPieces() {
  const walls = [...segments(YARD_LINES.scallop), ...segments(YARD_LINES.corner)].flatMap(scallopSegment);
  const base = [...walls, ...segments(YARD_LINES.sheet).flatMap(sheetSegment), ...shedPieces(), ...polePieces()];
  return LOW ? base : [...base, ...DRUMS.at.flatMap(drumPieces), ...rootPieces()];
}
