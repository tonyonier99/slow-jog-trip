import { CITY } from "../cityConfig.js";
import { frameOf, pushBox, pushPanel } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { blockRun, lotsOf, pointOf, pushTiledEave } from "./asakusa_parts.js";
import { GION_HOUSES, PONTOCHO_HOUSES } from "./kamogawa_names.js";
import { KYOTO, LABEL_OF } from "./kamogawa_parts.js";

const MACHIYA = Object.freeze({
  lot: 5.2,
  most: 2,
  budget: 2,
  fronts: 2,
  minLength: 3,
  door: Object.freeze({ width: 1.3, inset: 0.25, high: 2.3, proud: 0.03 }),
  noren: Object.freeze({ low: 1.45, high: 2.25, strips: 3, gap: 0.04, out: 0.12, thick: 0.02 }),
  koshi: Object.freeze({ low: 0.62, high: 2.3, gap: 0.2, step: 0.17, slat: 0.045, out: 0.07, rail: 0.07, most: 6 }),
  inuyarai: Object.freeze({ profile: Object.freeze([[0.8, 0.03], [0.5, 0.24], [0.2, 0.37], [0, 0.42]]), cap: 0.04, radius: 0.21, districts: Object.freeze(["gion"]), skipKinds: Object.freeze(["path"]) }),
  hisashi: Object.freeze({ top: 3.0, drop: 0.42, reach: 0.95, fascia: 0.11, ridge: 0.16 }),
  mushiko: Object.freeze({ low: 0.25, high: 0.62, inset: 0.4, out: 0.04, bar: 0.07, step: 0.32, most: 5, share: 0.5 }),
  sudare: Object.freeze({ low: 0.15, high: 0.82, inset: 0.35, out: 0.08, thick: 0.02, rail: 0.06 }),
  andon: Object.freeze({ low: 1.6, high: 2.15, size: 0.3, depth: 0.15, out: 0.03, cap: 0.04, share: 0.6, gap: 0.08, margin: 0.05 }),
  mark: Object.freeze({ lift: 0.2, aspect: 4, proud: 0.012, inset: 0.06 }),
  kifuda: Object.freeze({ low: 1.05, high: 1.95, width: 0.24, out: 0.15, thick: 0.03, rim: 0.03 }),
  eave: Object.freeze({ drop: 0.32, reach: 0.8, fascia: 0.1, ridge: 0.12, lift: 0.04, parallel: 0.8 }),
});

function pushKoshi(buffers, frame, [from, to], color) {
  const { low, high, gap, step, slat, out, rail, most } = MACHIYA.koshi;
  const [start, end] = [from + gap, to - gap];
  if (end - start < step) return;
  pushBox(buffers, frame, [start, end], [low - rail, low], [0, out + rail], KYOTO.darkWood);
  pushBox(buffers, frame, [start, end], [high, high + rail], [0, out + rail], KYOTO.darkWood);
  const spacing = Math.max(step, (end - start) / most);
  for (let at = start; at <= end - slat; at += spacing) pushBox(buffers, frame, [at, at + slat], [low, high], [0, out], color);
}

function pushInuyarai(buffers, frame, [from, to]) {
  const { profile, cap } = MACHIYA.inuyarai;
  profile.slice(1).forEach(([y, t], index) => {
    const [topY, topT] = profile[index];
    const tilt = Math.hypot(topY - y, t - topT);
    const normal = [(frame.out[0] * (topY - y)) / tilt, (t - topT) / tilt, (frame.out[1] * (topY - y)) / tilt];
    const corners = [pointOf(frame, from, topY, topT), pointOf(frame, to, topY, topT), pointOf(frame, to, y, t), pointOf(frame, from, y, t)];
    pushPanel(buffers, corners, normal, index % 2 === 0 ? KYOTO.bamboo : KYOTO.bambooDark);
  });
  const [y, t] = profile[0];
  pushBox(buffers, frame, [from, to], [y, y + cap], [t - cap, t + cap], KYOTO.bambooDark);
}

function pushNoren(buffers, frame, [from, to], name) {
  const { noren, mark } = MACHIYA;
  const color = KYOTO.noren[name.index % KYOTO.noren.length];
  const width = (to - from - noren.gap * (noren.strips - 1)) / noren.strips;
  const face = noren.out + noren.thick;
  for (let strip = 0; strip < noren.strips; strip += 1) {
    const at = from + strip * (width + noren.gap);
    pushBox(buffers, frame, [at, at + width], [noren.low, noren.high], [noren.out, face], color);
  }
  const span = to - from - mark.inset * 2;
  const tall = Math.min(noren.high - noren.low - mark.lift - mark.inset, span / mark.aspect);
  const low = noren.low + mark.lift;
  buffers.label?.({ frame, s: [from + mark.inset, to - mark.inset], y: [low, low + tall], t: face + mark.proud, text: name.short, palette: LABEL_OF.noren[name.index % LABEL_OF.noren.length], serif: true });
}

function pushAndon(buffers, frame, side, name) {
  const { andon, mark } = MACHIYA;
  const face = andon.out + andon.depth;
  pushBox(buffers, frame, [side, side + andon.size], [andon.low, andon.high], [andon.out, face], KYOTO.paper);
  pushBox(buffers, frame, [side - andon.cap, side + andon.size + andon.cap], [andon.high, andon.high + andon.cap], [andon.out - andon.cap, face + andon.cap], KYOTO.darkWood);
  const half = andon.size / 2 - andon.margin * 2;
  const middle = side + andon.size / 2;
  buffers.label?.({ frame, s: [middle - half, middle + half], y: [andon.low + andon.margin, andon.high - andon.margin], t: face + mark.proud, text: name.mark, palette: "lantern", upright: true, serif: true });
}

function pushKifuda(buffers, frame, side, name) {
  const { low, high, width, out, thick, rim } = MACHIYA.kifuda;
  pushBox(buffers, frame, [side, side + width], [low, high], [0, out + thick], KYOTO.wood);
  buffers.label?.({ frame, s: [side + rim, side + width - rim], y: [low + rim, high - rim], t: out + thick + MACHIYA.mark.proud, text: name.short, palette: "wood", upright: true, serif: true });
}

function pushDoor(buffers, frame, [from, to], [lotFrom, lotTo], { name, seed }) {
  const { andon, kifuda } = MACHIYA;
  pushBox(buffers, frame, [from, to], [0.02, MACHIYA.door.high], [0, MACHIYA.door.proud], KYOTO.interior);
  pushNoren(buffers, frame, [from, to], name);
  const after = to + andon.gap;
  const side = after + andon.size + andon.cap <= lotTo ? after : from - andon.gap - andon.size;
  if (side - andon.cap < lotFrom) return;
  if (hash(seed, 2) < andon.share) pushAndon(buffers, frame, side, name);
  else pushKifuda(buffers, frame, side + (andon.size - kifuda.width) / 2, name);
}

function pushUpper(buffers, frame, [from, to], storey, seed) {
  const base = storey * CITY.levelHeight;
  if (hash(seed, 3) < MACHIYA.mushiko.share) {
    const { low, high, inset, out, bar, step, most } = MACHIYA.mushiko;
    const [y0, y1] = [base + low * CITY.levelHeight, base + high * CITY.levelHeight];
    pushBox(buffers, frame, [from + inset, to - inset], [y0, y1], [0, out], KYOTO.plaster);
    const spacing = Math.max(step, (to - from - inset * 2) / most);
    for (let at = from + inset + spacing / 2; at < to - inset - bar; at += spacing) pushBox(buffers, frame, [at, at + bar], [y0, y1], [0, out + 0.02], KYOTO.darkWood);
    return;
  }
  const { low, high, inset, out, thick, rail } = MACHIYA.sudare;
  const [y0, y1] = [base + low * CITY.levelHeight, base + high * CITY.levelHeight];
  pushBox(buffers, frame, [from + inset, to - inset], [y0, y1], [out, out + thick], KYOTO.sudare);
  pushBox(buffers, frame, [from + inset, to - inset], [y0 - rail, y0], [0, out + rail * 2], KYOTO.bengara);
}

function nameOf(building, seed) {
  const list = building.district?.id === "pontocho" ? PONTOCHO_HOUSES : GION_HOUSES;
  const index = Math.floor(hash(seed, 6) * list.length);
  return { ...list[index], index };
}

function pushFence(buffers, frame, [from, to], building, kind) {
  const { inuyarai, koshi } = MACHIYA;
  if (!inuyarai.districts.includes(building.district?.id) || inuyarai.skipKinds.includes(kind)) return;
  const span = [from + koshi.gap, to - koshi.gap];
  pushInuyarai(buffers, frame, span);
  blockRun(buffers, frame, [span[0] + inuyarai.radius, span[1] - inuyarai.radius], inuyarai.radius, inuyarai.radius);
}

function pushLot(buffers, frame, span, building, { seed, kind }) {
  const [from, to] = span;
  const { door } = MACHIYA;
  const flip = hash(seed, 4) < 0.5;
  const doorSpan = flip ? [from + door.inset, from + door.inset + door.width] : [to - door.inset - door.width, to - door.inset];
  const koshiSpan = flip ? [doorSpan[1], to] : [from, doorSpan[0]];
  pushDoor(buffers, frame, doorSpan, span, { name: nameOf(building, seed), seed });
  pushKoshi(buffers, frame, koshiSpan, hash(seed, 5) < 0.5 ? KYOTO.bengara : KYOTO.wood);
  if (koshiSpan[1] - koshiSpan[0] > door.width) pushFence(buffers, frame, koshiSpan, building, kind);
  for (let storey = 1; storey < building.levels; storey += 1) pushUpper(buffers, frame, span, storey, seed + storey * 7);
}

function ridgeAxis(building) {
  const facing = building.edges.filter((edge) => edge.faces);
  const longest = (facing.length > 0 ? facing : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
  return [(longest.b[0] - longest.a[0]) / longest.length, (longest.b[1] - longest.a[1]) / longest.length];
}

function pushRoofEave(buffers, building, edge, frame) {
  const axis = ridgeAxis(building);
  if (Math.abs(frame.along[0] * axis[0] + frame.along[1] * axis[1]) < MACHIYA.eave.parallel) return;
  const top = building.levels * CITY.levelHeight + MACHIYA.eave.lift;
  pushTiledEave(buffers, frame, [-MACHIYA.eave.reach / 2, edge.length + MACHIYA.eave.reach / 2], { ...MACHIYA.eave, top });
}

export function pushMachiyaFront(buffers, building, edge, edgeIndex, lot) {
  const frame = frameOf(edge);
  pushTiledEave(buffers, frame, [0, edge.length], MACHIYA.hisashi);
  pushRoofEave(buffers, building, edge, frame);
  lotsOf(edge.length, { lot, most: MACHIYA.most }).forEach((span, index) => pushLot(buffers, frame, span, building, { seed: building.index * 97 + edgeIndex * 13 + index, kind: edge.kind }));
}

export function machiyaFronts(building, skip) {
  const fronts = building.edges
    .filter((edge) => edge.faces && edge.length >= MACHIYA.minLength && !skip.includes(edge))
    .sort((a, b) => b.length - a.length)
    .slice(0, MACHIYA.fronts);
  const total = fronts.reduce((sum, edge) => sum + edge.length, 0);
  return { fronts, lot: Math.max(MACHIYA.lot, total / MACHIYA.budget) };
}
