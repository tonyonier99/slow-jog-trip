import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { pushTiledEave } from "./asakusa_parts.js";
import { AVENUE_FASCIA, AVENUE_TATE } from "./kamogawa_names.js";
import { KYOTO, LABEL_OF } from "./kamogawa_parts.js";

const STREET = Object.freeze({
  minLength: 4,
  wideKinds: Object.freeze(["avenue", "street"]),
  canopy: Object.freeze({ low: 3.0, high: 3.3, reach: 2.6, narrowReach: 0.9, fascia: 0.45, spacing: 7, most: 5, bracket: Object.freeze({ width: 0.12, drop: 0.35, share: 0.7 }) }),
  sign: Object.freeze({ low: 4.0, perLevel: 0.6, width: 0.12, from: 0.3, to: 1.2, inset: 0.5, share: 0.55, margin: 0.08, aspect: 4.5, least: 1.8 }),
  board: Object.freeze({ width: 1.7, height: 0.4, depth: 0.04, rim: 0.05, proud: 0.012, least: 3, salt: 72 }),
  glass: Object.freeze({ low: 0.15, high: 2.8, inset: 0.4, proud: 0.03 }),
  hisashi: Object.freeze({ top: 2.85, drop: 0.32, reach: 0.65, fascia: 0.09, ridge: 0.12 }),
  koshi: Object.freeze({ width: 1.6, low: 0.9, high: 2.1, slat: 0.04, step: 0.14, out: 0.06, rail: 0.05, share: 0.4, inset: 0.6 }),
});

function pushBrackets(buffers, frame, length, reach) {
  const { low, spacing, most, bracket } = STREET.canopy;
  const count = Math.max(2, Math.min(most, Math.round(length / spacing) + 1));
  for (let index = 0; index < count; index += 1) {
    const at = bracket.width + ((length - bracket.width * 3) * index) / (count - 1);
    pushBox(buffers, frame, [at, at + bracket.width], [low - bracket.drop, low], [0, reach * bracket.share], KYOTO.column);
  }
}

function pushCanopy(buffers, frame, length, wide) {
  const { low, high, fascia } = STREET.canopy;
  const reach = wide ? STREET.canopy.reach : STREET.canopy.narrowReach;
  pushBox(buffers, frame, [0, length], [low, high], [0, reach], KYOTO.canopy);
  pushBox(buffers, frame, [0, length], [high - fascia, high], [reach - 0.08, reach], KYOTO.canopyEdge);
  if (wide) pushBrackets(buffers, frame, length, reach);
  return reach;
}

function pushFascia(buffers, frame, length, reach, seed) {
  const { width, height, depth, rim, proud, least, salt } = STREET.board;
  if (length < least) return;
  const shop = AVENUE_FASCIA[Math.floor(hash(seed, salt) * AVENUE_FASCIA.length)];
  const middle = length / 2;
  const [low, high] = [STREET.canopy.high - (STREET.canopy.fascia + height) / 2, STREET.canopy.high - (STREET.canopy.fascia - height) / 2];
  pushBox(buffers, frame, [middle - width / 2, middle + width / 2], [low, high], [reach, reach + depth], KYOTO.fascia[shop.board]);
  buffers.label?.({ frame, s: [middle - width / 2 + rim, middle + width / 2 - rim], y: [low + rim, high - rim], t: reach + depth + proud, text: shop.text, palette: LABEL_OF.fascia[shop.board] });
}

function pushSign(buffers, frame, building, roll) {
  const { low, perLevel, width, from, to, inset, share, margin, aspect, least } = STREET.sign;
  if (roll > share) return;
  const top = Math.min(building.levels * CITY.levelHeight - 0.4, low + (building.levels - 1) * perLevel * CITY.levelHeight);
  const sign = AVENUE_TATE[Math.floor(hash(building.index, 71) * AVENUE_TATE.length)];
  pushBox(buffers, frame, [inset, inset + width], [low, top], [from, to], KYOTO.signs[sign.board]);
  const span = to - from - margin * 2;
  const tall = Math.min(top - low - margin * 2, span * aspect);
  if (tall < span * least) return;
  buffers.label?.({ frame, s: inset + width / 2, y: [top - margin - tall, top - margin], t: [from + margin, to - margin], text: sign.text, palette: LABEL_OF.signs[sign.board], upright: true, serif: true, thick: width });
}

export function pushAvenue(buffers, building) {
  building.edges.forEach((edge, edgeIndex) => {
    if (!edge.faces || edge.length < STREET.minLength) return;
    const frame = frameOf(edge);
    const { low, high, inset, proud } = STREET.glass;
    pushBox(buffers, frame, [inset, edge.length - inset], [low, high], [0, proud], KYOTO.glass);
    const reach = pushCanopy(buffers, frame, edge.length, STREET.wideKinds.includes(edge.kind));
    pushFascia(buffers, frame, edge.length, reach, building.index * 7 + edgeIndex);
    pushSign(buffers, frame, building, hash(building.index, 70 + edgeIndex));
  });
}

function pushWindowKoshi(buffers, frame, length, roll) {
  const { width, low, high, slat, step, out, rail, share, inset } = STREET.koshi;
  if (roll > share || length < width + inset * 2) return;
  const from = length - inset - width;
  pushBox(buffers, frame, [from, from + width], [low - rail, low], [0, out + rail], KYOTO.darkWood);
  pushBox(buffers, frame, [from, from + width], [high, high + rail], [0, out + rail], KYOTO.darkWood);
  for (let at = from; at <= from + width - slat; at += step) pushBox(buffers, frame, [at, at + slat], [low, high], [0, out], KYOTO.wood);
}

export function pushTownHouse(buffers, building) {
  building.edges.forEach((edge, edgeIndex) => {
    if (!edge.faces || edge.length < STREET.minLength) return;
    const frame = frameOf(edge);
    pushTiledEave(buffers, frame, [0, edge.length], STREET.hisashi);
    pushWindowKoshi(buffers, frame, edge.length, hash(building.index, 80 + edgeIndex));
  });
}
