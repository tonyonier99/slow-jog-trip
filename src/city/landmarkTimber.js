import { LANDMARK_SHAPES as SHAPES } from "./landmarkConfig.js";
import { box, lathe, plate, posed, post, signKey } from "./landmarkParts.js";
import { steps } from "./landmarkRoof.js";

const T = SHAPES.timber;
const BOTH = Object.freeze([-1, 1]);
const spread = (from, to, spacing) => steps(Math.max(1, Math.round((to - from) / spacing)), from, to);

// sides：柱身、柱珠的邊數，沒給照舊 16（見 docs/技術規範.md 第 9 節第 120 條）。
export function columns(xs, zs, base, height, radius = T.column, [body, footing] = [16, 16]) {
  return xs.flatMap((x) => zs.flatMap((z) => [post("lacquer", radius, height, [x, base, z], body), post("stone", radius * T.footing.spread, T.footing.height, [x, base, z], footing)]));
}

export function ring(material, [hx, hz], y, [height, depth]) {
  return [
    ...BOTH.map((sign) => box(material, [hx * 2 + depth, height, depth], [0, y, sign * hz])),
    ...BOTH.map((sign) => box(material, [depth, height, hz * 2 - depth], [sign * hx, y, 0])),
  ];
}

export const friezeDepth = () => T.tie[0] * 2 + T.frieze;

export function frieze(half, top) {
  const [height, depth] = T.tie;
  return [
    ...ring("lacquer", half, top - height, T.tie),
    ...ring("plaster", half, top - height - T.frieze, [T.frieze, depth / 2]),
    ...ring("lacquer", half, top - friezeDepth(), T.tie),
  ];
}

function bracketRow(length, place) {
  const { block, out, arm } = T.bracket;
  return spread(-length, length, T.bracket.spacing).flatMap((at) => [place([block, block, out], at, 0, out / 2), place([arm, null, out * 0.8], at, block, out * 0.4)]);
}

export function brackets([hx, hz], y, height = T.bracket.height) {
  const { block, out, plate: cap } = T.bracket;
  const rise = height - block - cap;
  const along = (sign) => ([w, h, d], at, lift, off) => box("lacquer", [w, h ?? rise, d], [at, y + lift, sign * (hz + off)]);
  const across = (sign) => ([w, h, d], at, lift, off) => box("lacquer", [d, h ?? rise, w], [sign * (hx + off), y + lift, at]);
  return [
    ...ring("plaster", [hx, hz], y, [height, T.tie[1] / 2]),
    ...ring("lacquer", [hx + out / 2, hz + out / 2], y + height - cap, [cap, out]),
    ...BOTH.flatMap((sign) => bracketRow(hx, along(sign))),
    ...BOTH.flatMap((sign) => bracketRow(hz, across(sign))),
  ];
}

function barRow(material, [from, to], [low, high], z) {
  const { bar, gap } = T.lattice;
  return spread(from + bar, to - bar, bar + gap).map((x) => box(material, [bar, high - low, bar], [x, low, z]));
}

export function latticeFace(material, span, [low, high], z, sign, deep = T.lattice.deep) {
  const { inset, back } = T.lattice;
  const width = span[1] - span[0];
  return [...barRow(material, span, [low, high], z - sign * inset), box("dark", [width, high - low, back], [(span[0] + span[1]) / 2, low, z - sign * deep])];
}

export function closedBay({ from, to }, hz, top, plinth) {
  const { sill, wall } = T.lattice;
  const [width, middle] = [to - from, (from + to) / 2];
  return [
    box("stone", [width + plinth, plinth, hz * 2 + plinth], [middle, 0, 0]),
    ...BOTH.flatMap((sign) => [box("planks", [width, sill, wall], [middle, 0, sign * (hz - wall / 2)]), ...latticeFace("lacquer", [from, to], [sill, top], sign * hz, sign)]),
    ...[from, to].map((x) => box("planks", [wall, top, hz * 2], [x, 0, 0])),
  ];
}

function railRun(from, to, y, place) {
  const { height, post: thick, rail, spacing, mid } = T.railing;
  const length = to - from;
  return [
    ...spread(from, to, spacing).map((at) => place([thick, height, thick], at, y)),
    place([length, rail, rail], (from + to) / 2, y + height - rail),
    place([length, rail, rail], (from + to) / 2, y + height * mid),
  ];
}

export function railing([hx, hz], y, opening = 0) {
  const along = (sign) => ([w, h, d], at, lift) => box("lacquer", [w, h, d], [at, lift, sign * hz]);
  const across = (sign) => ([w, h, d], at, lift) => box("lacquer", [d, h, w], [sign * hx, lift, at]);
  const front = opening > 0 ? [...railRun(-hx, -opening / 2, y, along(1)), ...railRun(opening / 2, hx, y, along(1))] : railRun(-hx, hx, y, along(1));
  return [...front, ...railRun(-hx, hx, y, along(-1)), ...BOTH.flatMap((sign) => railRun(-hz, hz, y, across(sign)))];
}

export function balcony([hx, hz], floor, reach) {
  const half = [hx + reach, hz + reach];
  return [box("lacquer", [half[0] * 2, T.slab, half[1] * 2], [0, floor - T.slab, 0]), ...railing(half.map((value) => value - T.railing.post), floor)];
}

export function stairs(material, { width, steps: count, run }, height, from) {
  return steps(count - 1, 1, count).map((step) => box(material, [width, (height * (count - step + 1)) / (count + 1), run], [0, 0, from + run * (step - 0.5)]));
}

export function ceiling([hx, hz], y) {
  return box("lacquer", [hx * 2, T.ceiling, hz * 2], [0, y, 0]);
}

export function lantern({ at: [x, z], top, radius, height, front, back, tone }) {
  const { neck, swell, bulge, ribs, ribDepth, points, band, bandSwell, ring: hoop, ringSwell, hang, cord, sides } = SHAPES.lantern;
  const base = top - hang - band * 2 - height;
  const profile = steps(points).map((t) => [radius * (neck + swell * Math.sin(Math.PI * t) ** bulge) * (1 + ribDepth * Math.cos(Math.PI * ribs * t)), t * height]);
  const key = signKey({ kind: "lantern", front, back, tone, aspect: Math.round(((2 * Math.PI * radius) / height) * 100) / 100 });
  const rim = radius * neck * bandSwell;
  return [
    lathe(key, profile, [x, base + band, z], sides),
    post("bronze", rim, band, [x, base, z], sides),
    post("bronze", rim, band, [x, base + band + height, z], sides),
    post("gold", rim * ringSwell, hoop, [x, base + band - hoop / 2, z], sides),
    post("gold", rim * ringSwell, hoop, [x, base + band + height - hoop / 2, z], sides),
    post("bronze", cord, hang, [x, top - hang, z], 8),
  ];
}

export function plaque({ text, size: [w, h], tilt }, at, upright = false) {
  const { frame, thick, proud } = SHAPES.plaque;
  const aspect = Math.round((Math.max(w, h) / Math.min(w, h)) * 100) / 100;
  const key = signKey({ kind: "plaque", text, tone: "plaque", upright, aspect });
  const pose = { tip: tilt, at };
  return [posed(box("gold", [w + frame * 2, h + frame * 2, thick], [0, -h / 2 - frame, 0]), pose), posed(plate(key, [w, h], [0, 0, proud]), pose)];
}
