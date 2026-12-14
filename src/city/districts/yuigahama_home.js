import { CITY } from "../cityConfig.js";
import { baysOf, windowRect } from "../facadeLayout.js";
import { hash } from "../planMath.js";
import { SHONAN, blockRun, frameOf, pickOf, pushBox } from "./yuigahama_parts.js";

const HOME = Object.freeze({
  band: Object.freeze({ height: 0.12, out: 0.05, minLength: 2.5, most: 6 }),
  tobukuro: Object.freeze({ width: 0.42, out: 0.14, most: 3, gap: 0.04 }),
  lattice: Object.freeze({ bars: 4, bar: 0.035, out: 0.1, most: 1, share: 0.6 }),
  balcony: Object.freeze({ minLength: 4, share: 0.75, depth: 0.95, slab: 0.15, rail: 1.05, bar: 0.05, picket: 0.03, spacing: 0.6, most: 7, maxWidth: 4.2, from: 0.15 }),
  futon: Object.freeze({ width: 1.0, drop: 0.75, thick: 0.08, gap: 0.25, share: 0.55, most: 2 }),
  cooler: Object.freeze({ width: 0.8, height: 0.6, depth: 0.3, from: 0.4, pipe: 0.08, pipeTop: 2.5, minLength: 2, radius: 0.18 }),
  porch: Object.freeze({ width: 1.8, depth: 1.1, step: 0.16 }),
});

export function pushBands(buffers, building) {
  if (building.levels < 2) return;
  const { height, out, minLength, most } = HOME.band;
  const y = CITY.levelHeight;
  building.edges.filter((edge) => edge.length >= minLength).slice(0, most).forEach((edge) => pushBox(buffers, frameOf(edge), [-out, edge.length + out], [y - height, y], [0, out], SHONAN.band));
}

function pushTobukuro(buffers, frame, rect, color) {
  const { width, out, gap } = HOME.tobukuro;
  pushBox(buffers, frame, [rect.right + gap, rect.right + gap + width], [rect.low - 0.05, rect.high + 0.05], [0, out], color);
}

function pushLattice(buffers, frame, rect) {
  const { bars, bar, out } = HOME.lattice;
  for (let index = 0; index <= bars; index += 1) {
    const at = rect.left + ((rect.right - rect.left - bar) * index) / bars;
    pushBox(buffers, frame, [at, at + bar], [rect.low, rect.high], [out - bar, out], SHONAN.aluminum);
  }
  pushBox(buffers, frame, [rect.left, rect.right], [rect.high - bar, rect.high], [out - bar, out], SHONAN.aluminum);
}

export function pushWindowKit(buffers, building, edges) {
  let shutters = 0;
  let lattices = 0;
  const color = building.levels >= 2 ? SHONAN.band : SHONAN.pillar;
  edges.forEach((edge) => {
    const bays = baysOf(edge.length);
    const frame = frameOf(edge);
    for (let bay = 0; bay < bays.count; bay += 1) {
      const top = windowRect(bay, building.levels - 1, bays, building.opening);
      if (shutters < HOME.tobukuro.most && (bay + building.index) % 2 === 0) {
        pushTobukuro(buffers, frame, top, color);
        shutters += 1;
      }
      if (building.levels >= 2 && lattices < HOME.lattice.most && hash(building.index + bay, 751) < HOME.lattice.share) {
        pushLattice(buffers, frame, windowRect(bay, 0, bays, building.opening));
        lattices += 1;
      }
    }
  });
}

function pushFutons(buffers, building, frame, [from, to], top) {
  const { width, drop, thick, gap, most } = HOME.futon;
  const count = Math.min(most, Math.floor((to - from) / (width + gap)));
  for (let index = 0; index < count; index += 1) {
    const at = from + gap + index * (width + gap);
    const color = pickOf(SHONAN.futons, hash(building.index * 3 + index, 752));
    pushBox(buffers, frame, [at, at + width], [top - drop, top + 0.04], [HOME.balcony.depth - 0.02, HOME.balcony.depth + thick], color);
  }
}

export function pushBalcony(buffers, building, edge) {
  const { minLength, share, depth, slab, rail, bar, picket, spacing, most, maxWidth, from } = HOME.balcony;
  if (building.levels < 2 || edge.length < minLength || hash(building.index, 753) > share) return;
  const frame = frameOf(edge);
  const s0 = edge.length * from;
  const span = [s0, s0 + Math.min(maxWidth, edge.length * 0.7)];
  const floor = CITY.levelHeight;
  const top = floor + rail;
  pushBox(buffers, frame, span, [floor - slab, floor], [0, depth], SHONAN.band);
  pushBox(buffers, frame, span, [top - bar, top], [depth - bar, depth], SHONAN.aluminum);
  [span[0], span[1] - bar].forEach((s) => pushBox(buffers, frame, [s, s + bar], [floor, top], [0, depth], SHONAN.aluminum));
  const pickets = Math.min(most, Math.floor((span[1] - span[0]) / spacing));
  for (let index = 1; index < pickets; index += 1) {
    const at = span[0] + ((span[1] - span[0]) * index) / pickets;
    pushBox(buffers, frame, [at, at + picket], [floor, top], [depth - bar, depth - bar + picket], SHONAN.aluminum);
  }
  if (hash(building.index, 754) < HOME.futon.share) pushFutons(buffers, building, frame, span, top);
}

export function pushCooler(buffers, building) {
  const { width, height, depth, from, pipe, pipeTop, minLength } = HOME.cooler;
  const side = building.edges.find((edge) => !edge.faces && edge.length >= minLength) ?? building.edges.find((edge) => edge.length >= minLength);
  if (!side) return;
  const frame = frameOf(side);
  pushBox(buffers, frame, [from, from + width], [0.1, 0.1 + height], [0.05, 0.05 + depth], SHONAN.unit);
  blockRun(buffers, frame, [from + HOME.cooler.radius, from + width - HOME.cooler.radius], 0.05 + depth / 2, HOME.cooler.radius);
  pushBox(buffers, frame, [from + width + 0.1, from + width + 0.1 + pipe], [0.4, pipeTop], [0, pipe], SHONAN.pipe);
}

export function pushPorch(buffers, frame, at) {
  const { width, depth, step } = HOME.porch;
  pushBox(buffers, frame, [at, at + width], [0, step * 2], [0, depth * 0.6], SHONAN.mortar);
  pushBox(buffers, frame, [at, at + width], [0, step], [depth * 0.6, depth], SHONAN.mortar);
}
