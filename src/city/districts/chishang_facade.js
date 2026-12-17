import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { baysOf, windowRect } from "../facadeLayout.js";
import { hash } from "../planMath.js";
import { kitHouseBalcony } from "../houseKitDress.js";

const tone = (hex) => new THREE.Color(hex);
const tones = (list) => Object.freeze(list.map(tone));

const COLORS = Object.freeze({
  aluminium: tone(0xc9ccce),
  cages: tones([0xeeeeea, 0x2f5f4a, 0x8d9295, 0x3c5a7a]),
  stainless: tone(0xdfe2e4),
  slab: tone(0xe2ddd2),
  slats: tones([0xc4c8ca, 0xaab2b8, 0x9fb4c4]),
  slatLine: tone(0x7d8488),
  clothes: tones([0xf2f0ea, 0x4a5f86, 0xb5483e, 0xd8c7a0, 0x7fa88f, 0xe8b9c0, 0x2e2f33]),
});

export const FACADE = Object.freeze({
  frame: Object.freeze({ thick: 0.05, depth: 0.07, sill: 0.12, mullion: 0.6 }),
  cage: Object.freeze({ depth: 0.32, bar: 0.025, spacing: 0.13, margin: 0.08, share: 0.7 }),
  balcony: Object.freeze({ depth: 1.05, slab: 0.14, rail: 1.05, post: 0.035, spacing: 0.9, rails: Object.freeze([0.12, 0.55, 1.0]), inset: 0.2 }),
  laundry: Object.freeze({ rod: 0.03, height: 2.1, width: 0.45, gap: 0.12, drop: 0.75, thick: 0.02, at: 0.7, share: 0.75, skip: 0.2, shortest: 0.55, narrowest: 0.7, margin: 0.3 }),
  roller: Object.freeze({ slat: 0.22, groove: 0.03, out: 0.06, edge: 0.02 }),
  cost: Object.freeze({ frame: 50, cage: 120 }),
  salts: Object.freeze({ cage: 701, cageColor: 702, laundry: 703, clothes: 704, slat: 705 }),
});

function pushAluminium(buffers, frame, rect) {
  const { thick, depth, sill } = FACADE.frame;
  const c = COLORS.aluminium;
  pushBox(buffers, frame, [rect.left - thick, rect.right + thick], [rect.high, rect.high + thick], [0, depth], c);
  pushBox(buffers, frame, [rect.left - thick * 2, rect.right + thick * 2], [rect.low - thick, rect.low], [0, sill], c);
  pushBox(buffers, frame, [rect.left - thick, rect.left], [rect.low, rect.high], [0, depth], c);
  pushBox(buffers, frame, [rect.right, rect.right + thick], [rect.low, rect.high], [0, depth], c);
  const middle = (rect.left + rect.right) / 2;
  pushBox(buffers, frame, [middle - thick / 2, middle + thick / 2], [rect.low, rect.high], [0, depth * FACADE.frame.mullion], c);
}

function pushCage(buffers, frame, rect, color) {
  const { depth, bar, spacing, margin } = FACADE.cage;
  const [left, right, low, high] = [rect.left - margin, rect.right + margin, rect.low - margin, rect.high + margin];
  pushBox(buffers, frame, [left, right], [high, high + bar], [0, depth], color);
  pushBox(buffers, frame, [left, right], [low - bar, low], [0, depth], color);
  pushBox(buffers, frame, [left, left + bar], [low, high], [0, depth], color);
  pushBox(buffers, frame, [right - bar, right], [low, high], [0, depth], color);
  const count = Math.max(2, Math.round((right - left) / spacing));
  for (let index = 1; index < count; index += 1) {
    const s = left + ((right - left) * index) / count;
    pushBox(buffers, frame, [s - bar / 2, s + bar / 2], [low, high], [depth - bar, depth], color);
  }
}

export function pushWindows(buffers, building, edge, { skip = [], caged = true, fromStorey = 0, left = () => Infinity, reserve = 0 }) {
  const bays = baysOf(edge.length);
  const frame = frameOf(edge);
  const cageColor = COLORS.cages[Math.floor(hash(building.index, FACADE.salts.cageColor) * COLORS.cages.length)];
  for (let storey = fromStorey; storey < building.levels; storey += 1) {
    for (let bay = 0; bay < bays.count; bay += 1) {
      const rect = windowRect(bay, storey, bays, building.opening);
      if (skip.some(([s0, s1]) => rect.right > s0 && rect.left < s1)) continue;
      if (left() < reserve + FACADE.cost.frame) return;
      pushAluminium(buffers, frame, rect);
      if (caged && left() > reserve + FACADE.cost.cage && hash(building.index * 31 + bay, FACADE.salts.cage + storey) < FACADE.cage.share) pushCage(buffers, frame, rect, cageColor);
    }
  }
}

function pushLaundry(buffers, frame, [from, to], floor, seed) {
  const { rod, height, width, gap, drop, thick, at } = FACADE.laundry;
  pushBox(buffers, frame, [from, to], [floor + height, floor + height + rod], [at, at + rod], COLORS.stainless);
  const count = Math.floor((to - from) / (width + gap));
  for (let index = 0; index < count; index += 1) {
    const roll = hash(seed + index, FACADE.salts.clothes);
    if (roll < FACADE.laundry.skip) continue;
    const s = from + index * (width + gap);
    const length = drop * (FACADE.laundry.shortest + (1 - FACADE.laundry.shortest) * roll);
    pushBox(buffers, frame, [s, s + width * (FACADE.laundry.narrowest + (1 - FACADE.laundry.narrowest) * roll)], [floor + height - length, floor + height], [at, at + thick], COLORS.clothes[Math.floor(roll * COLORS.clothes.length)]);
  }
}

function pushRails(buffers, frame, span, floor, depth) {
  const { slab, rail, post, spacing, rails } = FACADE.balcony;
  pushBox(buffers, frame, span, [floor - slab, floor], [0, depth], COLORS.slab);
  rails.forEach((y) => pushBox(buffers, frame, span, [floor + y * rail - post, floor + y * rail], [depth - post, depth], COLORS.stainless));
  const posts = Math.max(2, Math.round((span[1] - span[0]) / spacing) + 1);
  for (let index = 0; index < posts; index += 1) {
    const s = span[0] + ((span[1] - span[0] - post) * index) / (posts - 1);
    pushBox(buffers, frame, [s, s + post], [floor, floor + rail], [depth - post, depth], COLORS.stainless);
  }
  [span[0], span[1] - post].forEach((s) => pushBox(buffers, frame, [s, s + post], [floor + rail - post, floor + rail], [0, depth], COLORS.stainless));
}

export function pushBalcony(buffers, building, edge, storey, depth = FACADE.balcony.depth) {
  const frame = frameOf(edge);
  const floor = storey * CITY.levelHeight;
  const span = [FACADE.balcony.inset, edge.length - FACADE.balcony.inset];
  if (buffers.kit) kitHouseBalcony(buffers.kit, building, edge, storey, depth);
  else pushRails(buffers, frame, span, floor, depth);
  const seed = building.index * 7 + storey;
  if (hash(seed, FACADE.salts.laundry) < FACADE.laundry.share) pushLaundry(buffers, frame, [span[0] + FACADE.laundry.margin, span[1] - FACADE.laundry.margin], floor, seed);
}

export function pushSlattedDoor(buffers, edge, [s0, width, height], roll) {
  const { slat, groove, out } = FACADE.roller;
  const frame = frameOf(edge);
  pushBox(buffers, frame, [s0, s0 + width], [0, height], [0, out], COLORS.slats[Math.floor(roll * COLORS.slats.length)]);
  for (let y = slat; y < height; y += slat) pushBox(buffers, frame, [s0 + FACADE.roller.edge, s0 + width - FACADE.roller.edge], [y - groove / 2, y + groove / 2], [out, out + groove], COLORS.slatLine);
}
