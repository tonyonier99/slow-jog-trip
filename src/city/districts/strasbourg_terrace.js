import * as THREE from "three";
import { pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { PALETTE, pickOf } from "./strasbourg_parts.js";
import { shopOf } from "./strasbourg_names.js";

const color = (hex) => new THREE.Color(hex);
const TERRACE = Object.freeze({
  minFront: 4,
  end: 1.1,
  pitch: 1.9,
  most: 4,
  row: 1.15,
  clearance: 0.75,
  table: Object.freeze({ top: 0.68, height: 0.74, slab: 0.04, foot: 0.09, radius: 0.55 }),
  chair: Object.freeze({ seat: 0.42, size: 0.42, back: 0.4, gap: 0.12, slab: 0.05 }),
  parasol: Object.freeze({ size: 1.7, low: 2.05, slab: 0.1, pole: 0.05, share: 0.6 }),
  planter: Object.freeze({ width: 0.42, from: 0.35, to: 1.75, height: 0.48, bloom: 0.2, radius: 0.3, inset: 0.35, spill: 0.04 }),
  cost: Object.freeze({ set: 62, parasol: 20, planter: 20 }),
  colors: Object.freeze({ table: color(0x2b2b2b), chairs: Object.freeze([0x7a2e26, 0x2b3a2e, 0x8a7a5c, 0x2a2a2a].map(color)), parasols: Object.freeze([0xe9e0c8, 0x7a1f24, 0x2d4a33].map(color)) }),
});

const roomy = (buffers, frame, s, t, radius) => (buffers.clearAt?.(frame, s, t) ?? Infinity) >= radius + TERRACE.clearance;

function pushChair(buffers, frame, s, side, tint) {
  const { seat, size, back, gap, slab } = TERRACE.chair;
  const near = s + side * (TERRACE.table.top / 2 + gap);
  const span = side > 0 ? [near, near + size] : [near - size, near];
  const t = [TERRACE.row - size / 2, TERRACE.row + size / 2];
  pushBox(buffers, frame, span, [0, seat], t, tint);
  const backAt = side > 0 ? [span[1] - slab, span[1]] : [span[0], span[0] + slab];
  pushBox(buffers, frame, backAt, [seat, seat + back], t, tint);
}

function pushSet(buffers, frame, s, seed, parasol) {
  const { top, height, slab, foot } = TERRACE.table;
  const t = [TERRACE.row - top / 2, TERRACE.row + top / 2];
  pushBox(buffers, frame, [s - top / 2, s + top / 2], [height - slab, height], t, TERRACE.colors.table);
  pushBox(buffers, frame, [s - foot / 2, s + foot / 2], [0, height - slab], [TERRACE.row - foot / 2, TERRACE.row + foot / 2], TERRACE.colors.table);
  const tint = pickOf(TERRACE.colors.chairs, hash(seed, 471));
  [-1, 1].forEach((side) => pushChair(buffers, frame, s, side, tint));
  buffers.block?.({ frame, s, t: TERRACE.row, radius: TERRACE.table.radius });
  if (!parasol) return;
  const { size, low, slab: thick, pole } = TERRACE.parasol;
  pushBox(buffers, frame, [s - pole / 2, s + pole / 2], [height, low], [TERRACE.row - pole / 2, TERRACE.row + pole / 2], PALETTE.iron);
  pushBox(buffers, frame, [s - size / 2, s + size / 2], [low, low + thick], [TERRACE.row - size / 2, TERRACE.row + size / 2], pickOf(TERRACE.colors.parasols, hash(seed, 472)));
}

function pushPlanter(buffers, frame, s, seed) {
  const { width, from, to, height, bloom, radius, spill } = TERRACE.planter;
  if (!roomy(buffers, frame, s, to - radius, radius)) return;
  pushBox(buffers, frame, [s - width / 2, s + width / 2], [0, height], [from, to], PALETTE.planter);
  pushBox(buffers, frame, [s - width / 2 - spill, s + width / 2 + spill], [height, height + bloom], [from - spill, to + spill], pickOf(PALETTE.flowers, hash(seed, 473)));
  [from + radius, to - radius].forEach((t) => buffers.block?.({ frame, s, t, radius }));
}

function tableSpots(edge) {
  const count = Math.min(TERRACE.most, Math.floor((edge.length - TERRACE.end * 2) / TERRACE.pitch) + 1);
  const first = edge.length / 2 - ((count - 1) * TERRACE.pitch) / 2;
  return Array.from({ length: Math.max(0, count) }, (_, index) => first + index * TERRACE.pitch);
}

export function pushTerrace(buffers, frame, edge, { seed, budget }) {
  if (!shopOf(seed).terrace || edge.length < TERRACE.minFront) return;
  const spots = tableSpots(edge).filter((s) => roomy(buffers, frame, s, TERRACE.row, TERRACE.table.radius));
  spots.forEach((s, index) => {
    if (!budget.fits(TERRACE.cost.set + TERRACE.cost.parasol)) return;
    pushSet(buffers, frame, s, seed + index, hash(seed + index, 474) < TERRACE.parasol.share);
  });
  if (!spots.length) return;
  const ends = [spots[0] - TERRACE.pitch / 2, spots[spots.length - 1] + TERRACE.pitch / 2].filter((s) => s > TERRACE.planter.inset && s < edge.length - TERRACE.planter.inset);
  ends.forEach((s, index) => budget.fits(TERRACE.cost.planter) && pushPlanter(buffers, frame, s, seed + index));
}
