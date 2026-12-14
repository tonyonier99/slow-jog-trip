import { pushBox } from "../detailBuffers.js";
import { PALETTE } from "./dadaocheng_palette.js";
import { pushArch, pushFace, pushProfile } from "./dadaocheng_shapes.js";

const GABLE = Object.freeze({
  samples: 12,
  back: -0.22,
  band: Object.freeze({ height: 0.13, out: 0.07 }),
  arc: Object.freeze({ end: 0.4, shoulder: 0.78, crown: 0.2, peak: 1.85 }),
  triangle: Object.freeze({ end: 0.4, peak: 1.55, cap: 0.08 }),
  stepped: Object.freeze({ end: 0.45, middle: 0.95, peak: 1.45, outer: 0.34, inner: 0.15 }),
  segmental: Object.freeze({ end: 0.4, peak: 1.3 }),
  triple: Object.freeze({ end: 0.4, side: 0.95, crown: 0.18, shoulder: 0.75, peak: 1.75 }),
  scroll: Object.freeze({ end: 0.5, peak: 1.55, flat: 0.1, fall: 0.26 }),
  medallion: Object.freeze({ width: 0.34, height: 0.3, band: 0.07, lift: 0.5, segments: 10, out: 0.04, minWidth: 0.9 }),
  finial: Object.freeze({ base: 0.3, baseRise: 0.2, body: 0.18, bodyRise: 0.38, pier: 0.17 }),
  crest: Object.freeze({ share: 0.44, tallest: 0.5, fill: 0.55, lift: 0.47, ratio: 3.8, rim: 0.05, out: 0.05, proud: 0.015, minWidth: 0.9 }),
  crestPalette: Object.freeze({ brick: "slate", other: "cream" }),
});
const FULL = Math.PI * 2;

const sample = (shape) => Array.from({ length: GABLE.samples + 1 }, (_, index) => {
  const u = -0.5 + index / GABLE.samples;
  return [u, shape(Math.abs(u))];
});

const mirror = (half) => [...half.map(([u, lift]) => [-u, lift]).reverse(), ...half.slice(1)];

const PROFILES = Object.freeze({
  arc: () => {
    const { end, shoulder, crown, peak } = GABLE.arc;
    return sample((a) => (a <= crown ? shoulder + (peak - shoulder) * Math.sqrt(1 - (a / crown) ** 2) : end + (shoulder - end) * ((0.5 - a) / (0.5 - crown)) ** 2));
  },
  triangle: () => {
    const { end, peak, cap } = GABLE.triangle;
    return mirror([[0, peak], [cap, peak], [0.5, end]]);
  },
  stepped: () => {
    const { end, middle, peak, outer, inner } = GABLE.stepped;
    return mirror([[0, peak], [inner, peak], [inner, middle], [outer, middle], [outer, end], [0.5, end]]);
  },
  segmental: () => {
    const { end, peak } = GABLE.segmental;
    return sample((a) => end + (peak - end) * Math.sqrt(Math.max(0, 1 - (2 * a) ** 2)));
  },
  triple: () => {
    const { end, side, crown, shoulder, peak } = GABLE.triple;
    return sample((a) => (a <= crown ? shoulder + (peak - shoulder) * Math.sqrt(1 - (a / crown) ** 2) : end + (side - end) * Math.sin((Math.PI * (a - crown)) / (0.5 - crown))));
  },
  scroll: () => {
    const { end, peak, flat, fall } = GABLE.scroll;
    return sample((a) => (a <= flat ? peak : a >= flat + fall ? end : end + ((peak - end) * (1 + Math.cos((Math.PI * (a - flat)) / fall))) / 2));
  },
});

export const GABLE_KINDS = Object.freeze(Object.keys(PROFILES));

function pushFinial(buffers, frame, s, y, color) {
  const { base, baseRise, body, bodyRise } = GABLE.finial;
  pushBox(buffers, frame, [s - base / 2, s + base / 2], [y, y + baseRise], [-base / 2, base / 2], color);
  pushFace(buffers, frame, [s - body / 2, s + body / 2], [y + baseRise, y + baseRise + bodyRise], base / 2, color);
}

function pushMedallion(buffers, frame, lot, base, peak) {
  const { width, height, band, lift, segments, out, minWidth } = GABLE.medallion;
  const span = lot.to - lot.from;
  if (span < minWidth / width) return;
  const center = [(lot.from + lot.to) / 2, base + peak * lift];
  const medal = { center, radius: [span * width * 0.5, height], band, t: GABLE.band.out + out, span: [0, FULL], segments };
  pushArch(buffers, frame, medal, { fill: PALETTE.plaque, ring: PALETTE.gold });
}

function liftAt(outline, u) {
  const index = outline.findIndex(([v]) => v >= u);
  if (index <= 0) return outline[Math.max(index, 0)][1];
  const [[u0, y0], [u1, y1]] = [outline[index - 1], outline[index]];
  return u1 === u0 ? Math.min(y0, y1) : y0 + ((y1 - y0) * (u - u0)) / (u1 - u0);
}

function pushCrest(buffers, frame, lot, outline, base) {
  const { share, tallest, fill, lift, ratio, rim, out, proud, minWidth } = GABLE.crest;
  const inside = outline.filter(([u]) => Math.abs(u) <= share / 2).map(([, rise]) => rise);
  const room = Math.min(...inside, liftAt(outline, -share / 2), liftAt(outline, share / 2));
  const tall = Math.min(tallest, room * fill);
  const wide = Math.min((lot.to - lot.from) * share, tall * ratio);
  if (!lot.crest || wide < minWidth) return false;
  const [middle, y] = [(lot.from + lot.to) / 2, base + room * lift];
  pushBox(buffers, frame, [middle - wide / 2 - rim, middle + wide / 2 + rim], [y - tall / 2 - rim, y + tall / 2 + rim], [0, out], lot.trim);
  const palette = lot.body === PALETTE.brick ? GABLE.crestPalette.brick : GABLE.crestPalette.other;
  buffers.label?.({ frame, s: [middle - wide / 2, middle + wide / 2], y: [y - tall / 2, y + tall / 2], t: out + proud, text: lot.crest, palette, serif: true, seed: lot.seed });
  return true;
}

export function pushGable(buffers, frame, lot, kind, base) {
  const scale = lot.crownScale ?? 1;
  const outline = PROFILES[kind]().map(([u, rise]) => [u, rise * scale]);
  const width = lot.to - lot.from;
  const points = outline.map(([u, lift]) => [lot.from + (u + 0.5) * width, base + lift]);
  pushProfile(buffers, frame, { points, base, front: 0, back: GABLE.back, band: GABLE.band }, { body: lot.body, trim: lot.trim });
  if (lot.tier === "bare") return;
  const peak = Math.max(...outline.map(([, lift]) => lift));
  if (!pushCrest(buffers, frame, lot, outline, base)) pushMedallion(buffers, frame, lot, base, peak);
  if (lot.tier !== "full") return;
  const { pier } = GABLE.finial;
  const endLift = outline[0][1];
  [lot.from + pier, lot.to - pier].forEach((s) => pushFinial(buffers, frame, s, base + endLift, lot.trim));
  pushFinial(buffers, frame, lot.from + width / 2, base + peak, lot.trim);
}
