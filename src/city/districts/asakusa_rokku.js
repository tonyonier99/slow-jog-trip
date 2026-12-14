import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { HOPPY_SHOPS, LANTERN_WORDS, NOBORI_FLAGS, TATE_SIGNS, pickName } from "./asakusa_names.js";
import { PALETTE, labelChochin, pickOf, pushChochin, pushSlope } from "./asakusa_parts.js";

const ROKKU = Object.freeze({
  tate: Object.freeze({ low: 3.5, thick: 0.16, from: 0.2, to: 1.15, step: 0.68, roofGap: 0.4, most: 3, spacing: 3.2, margin: 0.08, aspect: 4.5, least: 1.8 }),
  awning: Object.freeze({ top: 3.0, drop: 0.45, reach: 1.0, stripe: 0.9 }),
  lanterns: Object.freeze({ pitch: 0.95, top: 2.5, height: 0.48, size: 0.34, t: 0.82 }),
  nobori: Object.freeze({ count: 3, pole: 0.05, width: 0.45, low: 0.9, high: 2.55, t: 0.5, spacing: 1.2, minEdge: 5, kinds: Object.freeze(["walk", "paved"]), cloth: 0.03, margin: 0.04, proud: 0.012, radius: 0.12 }),
  tent: Object.freeze({ top: 2.75, drop: 0.25, reach: 1.0, post: 0.07, curtainLow: 0.95, strip: 0.5, gap: 1.6, postRadius: 0.12 }),
  valance: Object.freeze({ height: 0.34, width: 1.5, rim: 0.05, depth: 0.03, proud: 0.015, least: 2.2, white: 0.4, salt: 503, nameSalt: 504 }),
  table: Object.freeze({ pitch: 2.4, top: 0.72, width: 0.9, depth: 0.5, slab: 0.05, t: 0.25, crate: Object.freeze([0.36, 0.3, 0.28]), stoolGap: 0.08, radius: 0.4 }),
  corner: 0.8,
  boardLabels: Object.freeze(["red", "yellow", "blue", "green", "ochre", "bordeaux", "white"]),
  colors: Object.freeze({ awning: Object.freeze([0xc8302a, 0xf1ece0, 0x2a5c9a, 0x1f6b45]), vinyl: 0xd5dfe2, tent: 0xe6e9e6, crates: Object.freeze([0x2b5fae, 0xe0b52a, 0xc8302a]), neon: Object.freeze([0xd8352a, 0xf2c230, 0x2a5c9a, 0x1f8a5b, 0xe07a2a, 0x8a3fa0, 0xf4f0e6]) }),
});
const tint = (hex) => new THREE.Color(hex);
const AWNINGS = ROKKU.colors.awning.map(tint);
const CRATES = ROKKU.colors.crates.map(tint);
const NEON = ROKKU.colors.neon.map(tint);
const VINYL = tint(ROKKU.colors.vinyl);
const TENT = tint(ROKKU.colors.tent);

const mainFront = (building) => building.edges.filter((edge) => edge.faces).sort((p, q) => q.length - p.length)[0];

function pushTate(buffers, frame, at, high, seed) {
  const { low, thick, from, to, margin, aspect, least } = ROKKU.tate;
  const sign = pickName(TATE_SIGNS, seed, 1);
  pushBox(buffers, frame, [at, at + thick], [low, high], [from, to], NEON[sign.board]);
  const width = to - from - margin * 2;
  const tall = Math.min(high - low - margin * 2, width * aspect);
  if (tall < width * least) return;
  const top = high - margin;
  buffers.label?.({ frame, s: at + thick / 2, y: [top - tall, top], t: [from + margin, to - margin], text: sign.text, palette: ROKKU.boardLabels[sign.board], upright: true, thick });
}

function pushTateRow(buffers, building, edge, frame) {
  const { most, spacing, roofGap, low } = ROKKU.tate;
  const high = building.levels * CITY.levelHeight - roofGap;
  if (high - low < ROKKU.tate.step) return;
  const count = Math.max(1, Math.min(most, Math.floor(edge.length / spacing)));
  for (let index = 0; index < count; index += 1) pushTate(buffers, frame, ((index + 0.5) * edge.length) / count, high, building.index * 11 + index);
}

function pushRedLantern(buffers, frame, at, [top, t], index) {
  const { height, size } = ROKKU.lanterns;
  pushChochin(buffers, frame, at, [top, height], [t, size], PALETTE.lantern);
  labelChochin(buffers, frame, at, [top, height], [t, size], { text: index % 2 === 0 ? LANTERN_WORDS.tavern : LANTERN_WORDS.stew, palette: "red" });
}

function pushNobori(buffers, frame, at, seed) {
  const { pole, width, low, high, t, cloth, margin, proud, radius } = ROKKU.nobori;
  const flag = pickName(NOBORI_FLAGS, seed, 502);
  pushBox(buffers, frame, [at, at + pole], [0, high + 0.1], [t, t + pole], PALETTE.steel);
  pushBox(buffers, frame, [at + pole, at + pole + width], [low, high], [t, t + cloth], NEON[flag.board]);
  buffers.label?.({ frame, s: [at + pole + margin, at + pole + width - margin], y: [low + margin, high - margin], t: t + cloth + proud, text: flag.text, palette: ROKKU.boardLabels[flag.board], upright: true });
  buffers.block?.({ frame, s: at + pole / 2, t: t + pole / 2, radius });
}

function pushShopRow(buffers, building, edge, frame) {
  const { awning, lanterns, nobori } = ROKKU;
  const color = pickOf(AWNINGS, hash(building.index, 501));
  for (let at = 0, index = 0; at < edge.length; at += awning.stripe, index += 1) {
    pushSlope(buffers, frame, [at, Math.min(edge.length, at + awning.stripe)], awning, index % 2 === 0 ? color : PALETTE.signWhite);
  }
  for (let at = lanterns.pitch / 2, index = 0; at < edge.length; at += lanterns.pitch, index += 1) pushRedLantern(buffers, frame, at, [lanterns.top, lanterns.t], index);
  const room = edge.length - ROKKU.corner * 2;
  if (!nobori.kinds.includes(edge.kind) || edge.length < nobori.minEdge) return;
  const count = Math.max(1, Math.min(nobori.count, Math.floor(room / nobori.spacing)));
  for (let index = 0; index < count; index += 1) pushNobori(buffers, frame, ROKKU.corner + (room * index) / count, building.index * 5 + index);
}

export function pushRokkuStreet(buffers, building) {
  const edge = mainFront(building);
  if (!edge) return;
  const frame = frameOf(edge);
  pushTateRow(buffers, building, edge, frame);
  if (edge.shop) pushShopRow(buffers, building, edge, frame);
}

function pushTable(buffers, frame, at, seed) {
  const { top, width, depth, slab, t, crate, stoolGap, radius } = ROKKU.table;
  const [cw, ch, cd] = crate;
  const middle = t + depth / 2;
  pushBox(buffers, frame, [at, at + width], [top - slab, top], [t, t + depth], PALETTE.wood);
  [at, at + width - cw].forEach((x, index) => pushBox(buffers, frame, [x, x + cw], [0, top - slab], [t + (depth - cd) / 2, t + (depth + cd) / 2], pickOf(CRATES, hash(seed, index))));
  [at - stoolGap - cd, at + width + stoolGap].forEach((near, index) => pushBox(buffers, frame, [near, near + cd], [0, ch], [middle - cw / 2, middle + cw / 2], pickOf(CRATES, hash(seed, index + 2))));
  [at - stoolGap - cd / 2, at + width / 2, at + width + stoolGap + cd / 2].forEach((s) => buffers.block?.({ frame, s, t: middle, radius }));
}

function pushValance(buffers, frame, length, [lip, reach], seed) {
  const { height, width, rim, depth, proud, least, white, salt, nameSalt } = ROKKU.valance;
  if (length < least) return;
  const middle = length / 2;
  const plain = hash(seed, salt) < white;
  pushBox(buffers, frame, [middle - width / 2, middle + width / 2], [lip, lip + height], [reach - depth, reach], plain ? PALETTE.signWhite : PALETTE.lantern);
  buffers.label?.({ frame, s: [middle - width / 2 + rim * 3, middle + width / 2 - rim * 3], y: [lip + rim, lip + height - rim], t: reach + proud, text: pickName(HOPPY_SHOPS, seed, nameSalt).title, palette: plain ? "white" : "red", serif: true });
}

function pushTent(buffers, building, edge, frame) {
  const { top, drop, reach, post, curtainLow, strip, gap, postRadius } = ROKKU.tent;
  pushSlope(buffers, frame, [0, edge.length], { top, drop, reach }, TENT);
  const lip = top - drop;
  [ROKKU.corner, edge.length - ROKKU.corner - post].forEach((at) => {
    pushBox(buffers, frame, [at, at + post], [0, lip], [reach - post, reach], PALETTE.steel);
    buffers.block?.({ frame, s: at + post / 2, t: reach - post / 2, radius: postRadius });
  });
  [0, edge.length].forEach((at) => pushBox(buffers, frame, [at - 0.01, at + 0.01], [curtainLow, lip], [0.2, reach], VINYL));
  for (let at = gap / 2; at + strip < edge.length; at += gap) pushBox(buffers, frame, [at, at + strip], [curtainLow, lip], [reach - 0.02, reach], VINYL);
  for (let at = 0.45, index = 0; at < edge.length; at += ROKKU.lanterns.pitch, index += 1) pushRedLantern(buffers, frame, at, [lip - 0.05, reach - 0.25], index);
  pushValance(buffers, frame, edge.length, [lip, reach], building.index);
  for (let at = 0.6; at + ROKKU.table.width < edge.length - 0.6; at += ROKKU.table.pitch) pushTable(buffers, frame, at, building.index * 7 + Math.round(at * 10));
}

export function pushHoppy(buffers, building) {
  const edge = mainFront(building);
  if (!edge) return;
  const frame = frameOf(edge);
  pushTateRow(buffers, building, edge, frame);
  pushTent(buffers, building, edge, frame);
}
