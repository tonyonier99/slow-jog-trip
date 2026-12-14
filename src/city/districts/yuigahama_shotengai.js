import { hash } from "../planMath.js";
import { pushGableRoof, slateEave } from "./yuigahama_gable.js";
import { NOREN_LABELS, SIGN_BOARDS, TATE_BOARDS, pickShop, styleOf } from "./yuigahama_names.js";
import { SHONAN, frameOf, fronts, lotsOf, pickOf, pushBox, pushPent, roofTop } from "./yuigahama_parts.js";

const SHOP = Object.freeze({
  pent: Object.freeze({ top: 3.0, drop: 0.4, reach: 1.0, fascia: 0.1 }),
  front: Object.freeze({ rise: 1.7, below: 0.35, thick: 0.18, cornice: 0.2, corniceOut: 0.32, pilaster: 0.3, pilasterOut: 0.08, bands: 3, band: 0.05 }),
  sign: Object.freeze({ from: 0.18, to: 0.82, low: 0.35, high: 1.25, out: 0.2, thick: 0.08, rim: 0.1, aspect: 4.5, least: 3, proud: 0.015 }),
  shopfront: Object.freeze({ low: 0.1, high: 2.6, inset: 0.3, depth: 0.03, post: 0.14 }),
  noren: Object.freeze({ top: 2.55, length: 0.95, strip: 0.46, gap: 0.03, strips: 3, t: 0.55, thick: 0.02, lift: 0.3, inset: 0.08, aspect: 4, proud: 0.012 }),
  tate: Object.freeze({ low: 3.5, height: 2.3, thick: 0.12, from: 0.3, to: 1.0, at: 0.35, margin: 0.07 }),
  salts: Object.freeze({ shop: 810, face: 803 }),
  degeta: Object.freeze({ reach: 1.25, beam: 0.16, beamSpacing: 0.9, most: 10, beamDrop: 0.5, lattice: 0.25, slat: 0.04, latticeLow: 3.55, latticeHigh: 5.5, most2: 24, rail: 0.08 }),
});
const FACES = SHONAN.storefronts;
const TILE = Object.freeze({ roof: SHONAN.kawara, edge: SHONAN.kawaraEdge });
const DEGETA_EAVE = slateEave({ reach: SHOP.degeta.reach, overhang: 0.5, roof: SHONAN.kawara, edge: SHONAN.kawaraEdge });
const KANBAN_EAVE = slateEave({ roof: SHONAN.kawara, edge: SHONAN.kawaraEdge, reach: 0.15, overhang: 0.2 });
const ROOF = Object.freeze({ degeta: 2.3, kanban: 1.8 });

function pushNoren(buffers, building, frame, at) {
  const { top, length, strip, gap, strips, t, thick, lift, inset, aspect, proud } = SHOP.noren;
  const shop = pickShop(building.index, SHOP.salts.shop);
  const pick = shop.index % SHONAN.noren.length;
  for (let index = 0; index < strips; index += 1) {
    const s0 = at + index * (strip + gap);
    pushBox(buffers, frame, [s0, s0 + strip], [top - length, top], [t, t + thick], SHONAN.noren[pick]);
  }
  const span = strips * (strip + gap) - gap - inset * 2;
  const low = top - length + lift;
  const tall = Math.min(top - low - inset, span / aspect);
  buffers.label?.({ frame, s: [at + inset, at + inset + span], y: [low, low + tall], t: t + thick + proud, text: shop.short, palette: NOREN_LABELS[pick], serif: true });
}

function pushTate(buffers, building, frame, edge) {
  const { low, height, thick, from, to, at, margin } = SHOP.tate;
  if (roofTop(building) < low + height) return;
  const s0 = Math.min(at, edge.length - thick);
  const shop = pickShop(building.index, SHOP.salts.shop);
  const tate = styleOf(TATE_BOARDS, shop);
  pushBox(buffers, frame, [s0, s0 + thick], [low, low + height], [from, to], tate.color);
  buffers.label?.({ frame, s: s0 + thick / 2, y: [low + margin, low + height - margin], t: [from + margin, to - margin], text: shop.short, palette: tate.palette, upright: true, serif: true, thick });
}

function pushYoko(buffers, building, frame, [s0, s1], [y0, y1]) {
  const { out, thick, rim, aspect, least, proud } = SHOP.sign;
  const shop = pickShop(building.index, SHOP.salts.shop);
  const sign = styleOf(SIGN_BOARDS, shop);
  pushBox(buffers, frame, [s0, s1], [y0, y1], [thick, thick + out], sign.color);
  const [middle, centre] = [(s0 + s1) / 2, (y0 + y1) / 2];
  const tall = Math.min(y1 - y0 - rim * 2, (s1 - s0 - rim * 2) / least);
  const half = Math.min((s1 - s0) / 2 - rim, (tall * aspect) / 2);
  buffers.label?.({ frame, s: [middle - half, middle + half], y: [centre - tall / 2, centre + tall / 2], t: thick + out + proud, text: shop.title, palette: sign.palette });
}

function pushShopfront(buffers, building, edge) {
  const frame = frameOf(edge);
  const { low, high, inset, depth, post } = SHOP.shopfront;
  pushBox(buffers, frame, [inset, edge.length - inset], [low, high], [0, depth], SHONAN.interior);
  lotsOf(edge.length, { lot: 2.4, most: 5 }).forEach(([s0]) => pushBox(buffers, frame, [s0, s0 + post], [0, high], [0, depth * 3], SHONAN.darkWood));
  pushPent(buffers, frame, [0, edge.length], SHOP.pent, TILE);
  const norenWidth = SHOP.noren.strips * (SHOP.noren.strip + SHOP.noren.gap);
  if (edge.length > norenWidth + inset * 2) pushNoren(buffers, building, frame, (edge.length - norenWidth) / 2);
  pushTate(buffers, building, frame, edge);
  return frame;
}

function pushFalseFront(buffers, building, edge, frame) {
  const { rise, below, thick, cornice, corniceOut, pilaster, pilasterOut, bands, band } = SHOP.front;
  const top = roofTop(building);
  const face = pickOf(FACES, hash(building.index, SHOP.salts.face));
  const crown = top + rise;
  pushBox(buffers, frame, [0, edge.length], [top - below, crown], [0, thick], face);
  pushBox(buffers, frame, [-0.05, edge.length + 0.05], [crown, crown + cornice], [-0.05, corniceOut], face.clone().multiplyScalar(0.8));
  [0, edge.length - pilaster].forEach((s0) => pushBox(buffers, frame, [s0, s0 + pilaster], [SHOP.pent.top, crown], [0, thick + pilasterOut], face.clone().multiplyScalar(0.9)));
  for (let index = 1; index <= bands; index += 1) {
    const y = top - below + ((crown - top + below) * index) / (bands + 1);
    pushBox(buffers, frame, [pilaster, edge.length - pilaster], [y, y + band], [thick, thick + band], face.clone().multiplyScalar(0.75));
  }
  const { from, to, low, high } = SHOP.sign;
  pushYoko(buffers, building, frame, [edge.length * from, edge.length * to], [top + low, top + high]);
}

export function pushKanban(buffers, building) {
  pushGableRoof(buffers, building, ROOF.kanban, KANBAN_EAVE);
  const [main] = fronts(building);
  if (!main) return;
  const frame = pushShopfront(buffers, building, main);
  pushFalseFront(buffers, building, main, frame);
}

function pushBeams(buffers, edge, frame, top) {
  const { reach, beam, beamSpacing, most, beamDrop } = SHOP.degeta;
  const count = Math.max(2, Math.min(most, Math.round(edge.length / beamSpacing)));
  for (let index = 0; index <= count; index += 1) {
    const at = (edge.length * index) / count - beam / 2;
    pushBox(buffers, frame, [at, at + beam], [top - beamDrop, top - beamDrop + beam], [0, reach], SHONAN.darkWood);
  }
  pushBox(buffers, frame, [-0.3, edge.length + 0.3], [top - beamDrop + beam, top - beamDrop + beam * 2], [reach - beam, reach], SHONAN.darkWood);
}

function pushLattice(buffers, edge, frame) {
  const { lattice, slat, latticeLow, latticeHigh, most2, rail } = SHOP.degeta;
  const count = Math.min(most2, Math.floor(edge.length / lattice));
  const from = (edge.length - count * lattice) / 2;
  for (let index = 0; index <= count; index += 1) {
    const at = from + index * lattice;
    pushBox(buffers, frame, [at, at + slat], [latticeLow, latticeHigh], [0, slat * 2], SHONAN.darkWood);
  }
  [latticeLow - rail, latticeHigh].forEach((y) => pushBox(buffers, frame, [from, from + count * lattice + slat], [y, y + rail], [0, slat * 3], SHONAN.darkWood));
}

export function pushDegeta(buffers, building) {
  pushGableRoof(buffers, building, ROOF.degeta, DEGETA_EAVE);
  const [main] = fronts(building);
  if (!main) return;
  const frame = pushShopfront(buffers, building, main);
  const top = roofTop(building);
  pushBeams(buffers, main, frame, top);
  if (building.levels >= 2 && top >= SHOP.degeta.latticeHigh) pushLattice(buffers, main, frame);
}

export function pushStreetShop(buffers, building) {
  fronts(building)
    .filter((edge) => edge.shop)
    .slice(0, 2)
    .forEach((edge) => pushShopfront(buffers, building, edge));
}
