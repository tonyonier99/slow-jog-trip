import { CITY } from "../cityConfig.js";
import { pushBox, tiledInto } from "../detailBuffers.js";
import { pushGable } from "./dadaocheng_gables.js";
import { PALETTE, ROOF_TILES } from "./dadaocheng_palette.js";
import { pushArch, pushFace, pushGableEnd, pushSlope } from "./dadaocheng_shapes.js";

const PARTS = Object.freeze({
  window: Object.freeze({ sill: 0.72, head: 2.42, pier: 0.42, gap: 0.42, maxWide: 1.15, three: 4, two: 2.8, glassOut: 0.01, sash: 0.035, transom: 0.7, jamb: 0.1, jambOut: 0.06, sillDrop: 0.1, sillOut: 0.12, headRise: 0.16, headOut: 0.12, maxRise: 0.42, keystone: Object.freeze([0.18, 0.2, 0.11]), arcLift: 0.015 }),
  pilaster: Object.freeze({ width: 0.3, out: 0.1, base: 0.34, baseOut: 0.15, cap: 0.22, capOut: 0.17, widen: 0.06 }),
  band: Object.freeze({ height: 0.18, out: 0.08, sillBand: 0.07, sillOut: 0.04 }),
  cornice: Object.freeze({ height: 0.2, out: 0.22, under: 0.1 }),
  parapet: Object.freeze({ height: 0.95, base: 0.2, rail: 0.14, back: 0.22, out: 0.07, baluster: 0.11, spacing: 0.4, most: 7, pier: 0.32, nudge: 0.02 }),
  crest: Object.freeze({ tallest: 0.5, ratio: 3.8, share: 0.5, rim: 0.05, out: 0.05, proud: 0.015, minWidth: 0.9 }),
  modern: Object.freeze({ slab: 0.12, slabOut: 0.34, fin: 0.16, finOut: 0.32 }),
  minnan: Object.freeze({ parapet: 0.75, eaveOut: 0.85, eaveDrop: 0.4, ridgeDepth: 2.8, ridgeRise: 1.5, ridge: 0.18, roofFrom: 0.3, roofSink: 0.1, base: 0.16, rail: 0.12, baluster: 1.4, wallGap: 0.02 }),
});

const parapetOf = (lot) => lot.parapet ?? PARTS.parapet.height;
export const crownBase = (lot) => lot.roof + parapetOf(lot);
const CREST_PALETTE = Object.freeze({ brick: "slate", other: "cream" });

export function windowSpans(lot) {
  const { pier, gap, maxWide, three, two } = PARTS.window;
  const width = lot.to - lot.from;
  const count = width >= three ? 3 : width >= two ? 2 : 1;
  const wide = Math.min(maxWide, (width - pier * 2 - gap * (count - 1)) / count);
  const pitch = (width - pier * 2) / count;
  return Array.from({ length: count }, (_, index) => {
    const middle = lot.from + pier + pitch * (index + 0.5);
    return [middle - wide / 2, middle + wide / 2];
  });
}

function pushGlass(buffers, frame, [left, right], [low, high]) {
  const { glassOut, sash, transom } = PARTS.window;
  const middle = (left + right) / 2;
  const split = low + (high - low) * transom;
  pushFace(buffers, frame, [left, right], [low, high], glassOut, PALETTE.glass);
  pushFace(buffers, frame, [middle - sash / 2, middle + sash / 2], [low, high], glassOut * 2, PALETTE.sash);
  pushFace(buffers, frame, [left, right], [split - sash / 2, split + sash / 2], glassOut * 2, PALETTE.sash);
}

function pushHead(buffers, frame, [left, right], high, lot, arched) {
  const { jamb, headRise, headOut, maxRise, keystone, arcLift } = PARTS.window;
  if (!arched) {
    pushBox(buffers, frame, [left - jamb * 2, right + jamb * 2], [high, high + headRise], [0, headOut], lot.trim);
    return;
  }
  const half = (right - left) / 2;
  const rise = Math.min(half, maxRise);
  const middle = left + half;
  pushArch(buffers, frame, { center: [middle, high], radius: [half, rise], band: jamb, t: arcLift, segments: 5 }, { fill: PALETTE.glass, ring: lot.trim });
  pushFace(buffers, frame, [middle - keystone[0] / 2, middle + keystone[0] / 2], [high + rise - jamb / 2, high + rise + keystone[1]], keystone[2], lot.trim);
}

function pushWindow(buffers, frame, span, storey, lot, arched) {
  const { sill, head, jamb, jambOut, sillDrop, sillOut } = PARTS.window;
  const [left, right] = span;
  const [low, high] = [storey * CITY.levelHeight + sill, storey * CITY.levelHeight + head];
  pushGlass(buffers, frame, span, [low, high]);
  pushBox(buffers, frame, [left - jamb * 2, right + jamb * 2], [low - sillDrop, low], [0, sillOut], lot.trim);
  if (lot.tier === "bare") return;
  pushFace(buffers, frame, [left - jamb, left], [low, high], jambOut, lot.trim);
  pushFace(buffers, frame, [right, right + jamb], [low, high], jambOut, lot.trim);
  pushHead(buffers, frame, span, high, lot, arched && lot.tier === "full");
}

function pushWindows(buffers, frame, lot, arched) {
  const spans = windowSpans(lot);
  for (let storey = 1; storey < lot.levels; storey += 1) spans.forEach((span) => pushWindow(buffers, frame, span, storey, lot, arched));
  return spans;
}

function pushPilasters(buffers, frame, lot, spans) {
  const { width, out, base, baseOut, cap, capOut, widen } = PARTS.pilaster;
  if (lot.levels < 2) return;
  const inner = spans.slice(1).map(([left], index) => (spans[index][1] + left) / 2);
  const spots = [lot.from + width / 2, ...inner, lot.to - width / 2];
  const capTop = lot.roof - PARTS.cornice.height;
  spots.forEach((at) => {
    pushBox(buffers, frame, [at - width / 2, at + width / 2], [CITY.levelHeight, lot.roof], [0, out], lot.trim);
    if (lot.tier === "bare") return;
    pushBox(buffers, frame, [at - width / 2 - widen, at + width / 2 + widen], [CITY.levelHeight, CITY.levelHeight + base], [0, baseOut], lot.trim);
    pushBox(buffers, frame, [at - width / 2 - widen, at + width / 2 + widen], [capTop - cap, capTop], [0, capOut], lot.trim);
  });
}

function pushBands(buffers, frame, lot) {
  const { height, out, sillBand, sillOut } = PARTS.band;
  for (let storey = 1; storey < lot.levels; storey += 1) {
    const y = storey * CITY.levelHeight;
    pushBox(buffers, frame, [lot.from, lot.to], [y - height / 2, y + height / 2], [0, out], lot.trim);
    if (lot.tier === "full") pushFace(buffers, frame, [lot.from, lot.to], [y + PARTS.window.sill - PARTS.window.sillDrop - sillBand, y + PARTS.window.sill - PARTS.window.sillDrop], sillOut, lot.trim);
  }
  const { height: crown, out: reach, under } = PARTS.cornice;
  pushBox(buffers, frame, [lot.from, lot.to], [lot.roof - crown, lot.roof], [0, reach], lot.trim);
  pushBox(buffers, frame, [lot.from, lot.to], [lot.roof - crown - under, lot.roof - crown], [0, reach / 2], lot.trim);
}

function balusterSpots([from, to]) {
  const { spacing, most, pier } = PARTS.parapet;
  const count = Math.min(most, Math.floor((to - from - pier * 2) / spacing));
  return Array.from({ length: count }, (_, index) => from + pier + ((index + 0.5) * (to - from - pier * 2)) / count);
}

function pushParapetCrest(buffers, frame, lot) {
  const { base, rail, out } = PARTS.parapet;
  const { tallest, ratio, share, rim, out: lift, proud, minWidth } = PARTS.crest;
  const [low, high] = [lot.roof + base / 2, crownBase(lot) - rail / 2];
  const tall = Math.min(tallest, high - low);
  const wide = Math.min((lot.to - lot.from) * share, tall * ratio);
  if (!lot.crest || wide < minWidth) return;
  const [middle, y] = [(lot.from + lot.to) / 2, (low + high) / 2];
  const front = out + lift;
  pushBox(buffers, frame, [middle - wide / 2 - rim, middle + wide / 2 + rim], [y - tall / 2 - rim, y + tall / 2 + rim], [out, front], lot.trim);
  const palette = lot.body === PALETTE.brick ? CREST_PALETTE.brick : CREST_PALETTE.other;
  buffers.label?.({ frame, s: [middle - wide / 2, middle + wide / 2], y: [y - tall / 2, y + tall / 2], t: front + proud, text: lot.crest, palette, serif: true, seed: lot.seed });
}

function pushParapet(buffers, frame, lot, colors) {
  const { base, rail, back, out, baluster, pier, nudge } = PARTS.parapet;
  const height = parapetOf(lot);
  const [from, to] = [lot.from, lot.to];
  pushBox(buffers, frame, [from, to], [lot.roof, lot.roof + base], [-back, out], colors.frame);
  pushBox(buffers, frame, [from, to], [lot.roof + height - rail, lot.roof + height], [-back, out + nudge], colors.frame);
  [from, to - pier].forEach((at) => pushBox(buffers, frame, [at, at + pier], [lot.roof, lot.roof + height], [-back, out + nudge], colors.frame));
  if (lot.tier !== "full") {
    pushFace(buffers, frame, [from, to], [lot.roof + base, lot.roof + height - rail], out - nudge, colors.frame);
    return;
  }
  pushFace(buffers, frame, [from, to], [lot.roof + base, lot.roof + height - rail], -back / 2 - nudge, PALETTE.shadow);
  balusterSpots([from, to]).forEach((at) => pushBox(buffers, frame, [at - baluster / 2, at + baluster / 2], [lot.roof + base, lot.roof + height - rail], [-back / 2, out - nudge], colors.baluster));
}

function pushOrnate(buffers, frame, lot, arched) {
  pushBands(buffers, frame, lot);
  const spans = pushWindows(buffers, frame, lot, arched);
  pushPilasters(buffers, frame, lot, spans);
  pushParapet(buffers, frame, lot, { frame: lot.trim, baluster: lot.baluster ?? lot.trim });
  if (lot.gable) pushGable(buffers, frame, lot, lot.gable, crownBase(lot));
  else if (lot.tier !== "bare") pushParapetCrest(buffers, frame, lot);
}

export const pushBaroque = (buffers, frame, lot) => pushOrnate(buffers, frame, lot, true);
export const pushWestern = (buffers, frame, lot) => pushOrnate(buffers, frame, lot, lot.arched);

export function pushModern(buffers, frame, lot) {
  const { slab, slabOut, fin, finOut } = PARTS.modern;
  for (let storey = 1; storey < lot.levels; storey += 1) {
    const y = storey * CITY.levelHeight;
    pushBox(buffers, frame, [lot.from, lot.to], [y - slab, y], [0, slabOut], PALETTE.modernTrim);
  }
  const spans = pushWindows(buffers, frame, { ...lot, trim: PALETTE.modernTrim }, false);
  [lot.from, lot.to - fin].forEach((at) => pushBox(buffers, frame, [at, at + fin], [CITY.levelHeight, lot.roof], [0, finOut], PALETTE.modern));
  spans.slice(1).forEach(([left], index) => {
    const at = (spans[index][1] + left) / 2;
    pushBox(buffers, frame, [at - fin / 2, at + fin / 2], [CITY.levelHeight, lot.roof], [0, finOut / 2], PALETTE.modern);
  });
  const crown = { ...lot, trim: PALETTE.modernTrim, body: PALETTE.modern };
  pushParapet(buffers, frame, { ...crown, tier: "lite" }, { frame: PALETTE.modern, baluster: PALETTE.modern });
  if (lot.gable) pushGable(buffers, frame, crown, lot.gable, crownBase(lot));
  else if (lot.tier !== "bare") pushParapetCrest(buffers, frame, crown);
}

function pushTileRoof(buffers, frame, lot) {
  const { parapet, ridgeDepth, ridgeRise, ridge, roofFrom, roofSink } = PARTS.minnan;
  const [low, high] = [lot.roof + parapet - roofSink, lot.roof + parapet + ridgeRise];
  const tiles = tiledInto(buffers, ROOF_TILES.texture);
  pushSlope(tiles, frame, [lot.from, lot.to], [-ridgeDepth, high], [-roofFrom, low], ROOF_TILES.tint);
  pushSlope(tiles, frame, [lot.from, lot.to], [-ridgeDepth, high], [-ridgeDepth * 2, low], ROOF_TILES.shaded);
  pushBox(buffers, frame, [lot.from, lot.to], [high - ridge / 2, high + ridge / 2], [-ridgeDepth - ridge, -ridgeDepth + ridge], PALETTE.roofTileDark);
  [lot.from, lot.to].forEach((s) => {
    pushGableEnd(buffers, frame, s, [-roofFrom, -ridgeDepth], [low, high], lot.body);
    pushGableEnd(buffers, frame, s, [-ridgeDepth * 2, -ridgeDepth], [low, high], lot.body);
  });
}

function pushParapetLow(buffers, frame, lot, height) {
  const { back, out, baluster, pier, nudge } = PARTS.parapet;
  const { base, rail, baluster: thick } = PARTS.minnan;
  pushBox(buffers, frame, [lot.from, lot.to], [lot.roof, lot.roof + base], [-back, out], PALETTE.brick);
  pushBox(buffers, frame, [lot.from, lot.to], [lot.roof + height - rail, lot.roof + height], [-back, out + nudge], PALETTE.brick);
  [lot.from, lot.to - pier].forEach((at) => pushBox(buffers, frame, [at, at + pier], [lot.roof, lot.roof + height], [-back, out + nudge], PALETTE.brick));
  if (lot.tier !== "full") return;
  balusterSpots([lot.from, lot.to]).forEach((at) => pushBox(buffers, frame, [at - (baluster * thick) / 2, at + (baluster * thick) / 2], [lot.roof + base, lot.roof + height - rail], [-back / 2, out - nudge], PALETTE.glaze));
}

export function pushMinnan(buffers, frame, lot) {
  const { parapet, eaveOut, eaveDrop, wallGap } = PARTS.minnan;
  const wooden = { ...lot, trim: PALETTE.wood };
  pushBands(buffers, frame, { ...lot, tier: "lite" });
  pushWindows(buffers, frame, wooden, false);
  pushSlope(tiledInto(buffers, ROOF_TILES.texture), frame, [lot.from, lot.to], [wallGap, CITY.levelHeight + eaveDrop], [eaveOut, CITY.levelHeight], ROOF_TILES.tint);
  pushParapetLow(buffers, frame, lot, parapet);
  if (lot.tier !== "bare") pushTileRoof(buffers, frame, lot);
}

const UPPER = Object.freeze({ baroque: pushBaroque, western: pushWestern, modern: pushModern, minnan: pushMinnan });

export const pushUpper = (buffers, frame, lot, type) => UPPER[type](buffers, frame, lot);

export function pushCrown(buffers, frame, lot) {
  pushParapet(buffers, frame, lot, { frame: lot.trim, baluster: lot.trim });
  if (lot.gable) pushGable(buffers, frame, lot, lot.gable, crownBase(lot));
  else pushParapetCrest(buffers, frame, lot);
}
