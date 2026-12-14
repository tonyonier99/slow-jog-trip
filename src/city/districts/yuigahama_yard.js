import { hash } from "../planMath.js";
import { SHONAN, blockRun, frameOf, pickOf, pushBox } from "./yuigahama_parts.js";

const YARD = Object.freeze({
  line: 0.75,
  lineByKind: Object.freeze({ avenue: 0.75, street: 0.75, lane: 0.4 }),
  laneKinds: Object.freeze([0, 1, 2, 0]),
  sideHedge: 0.5,
  gate: 1.3,
  gateAt: 0.22,
  carport: Object.freeze({ kinds: Object.freeze(["avenue", "street"]), width: 2.8, depth: 2.4, height: 2.3, roof: 0.07, post: 0.1, minLength: 8, share: 0.35, roofFrom: 0.1, beam: 0.12 }),
  block: Object.freeze({ height: 1.05, thick: 0.15, cap: 0.05 }),
  fenceRunMin: 0.4,
  hedgeSetback: 0.1,
  fence: Object.freeze({ base: 0.4, height: 1.2, slat: 0.12, gap: 0.07, slats: 4, post: 0.08, postSpacing: 2.2, most: 4, baseThick: 0.15, slatLift: 0.08, slatFront: 0.02, slatBack: 0.05, postDepth: 0.1 }),
  picket: Object.freeze({ height: 0.95, width: 0.09, spacing: 0.3, rail: 0.05, most: 12, depth: 0.03, railBack: 0.06, railHeights: Object.freeze([0.25, 0.75]) }),
  hedge: Object.freeze({ segment: 1.3, low: 1.0, high: 1.65, thick: 0.55, cap: 0.12, most: 5, bulge: 0.2, overlap: 0.04, capInset: 0.05, capTuck: 0.06 }),
  pillar: Object.freeze({ size: 0.36, height: 1.35, cap: 0.06, setback: 0.05, boxDrop: 0.5, plateDrop: 0.35, box: Object.freeze([0.32, 0.36, 0.22]), plate: Object.freeze([0.26, 0.09, 0.02]) }),
  pots: Object.freeze({ size: 0.24, leaf: 0.3, spacing: 0.9, most: 3, skip: 0.4, offset: 0.3, depthShare: 0.7, leafSpread: 0.05, leafMin: 0.6 }),
  bike: Object.freeze({ wheel: 0.62, tyre: 0.05, length: 1.6, bar: 0.04, seat: 0.92, frameAt: 0.55, postAt: 0.35, saddle: Object.freeze([0.3, 0.45]), saddleThick: 0.05, saddleWide: 0.05, lowTube: 0.5, barRise: 0.12, barWide: 0.2, parkInset: 0.4, parkBack: 0.6 }),
  kinds: Object.freeze([0.45, 0.7, 0.85]),
  sideHedgeShare: 0.6,
  sideHedgeGap: 0.1,
  solid: Object.freeze({ wall: Object.freeze([0.075, 0.12]), picket: Object.freeze([0.03, 0.1]), hedge: Object.freeze([0.18, 0.3]), pillar: 0.2, post: 0.1, bike: 0.25 }),
});

function blockLine(buffers, frame, [from, to], [offset, radius]) {
  if (to - from < radius * 2) return;
  blockRun(buffers, frame, [from + radius, to - radius], YARD.line + offset, radius);
}

function pushHedgeRun(buffers, frame, [from, to], t, salt) {
  const { segment, low, high, thick, cap, most, overlap, capInset, capTuck } = YARD.hedge;
  const count = Math.max(1, Math.min(most, Math.round((to - from) / segment)));
  const width = (to - from) / count;
  for (let index = 0; index < count; index += 1) {
    const s0 = from + index * width;
    const height = low + (high - low) * hash(salt + index, 731);
    const bulge = thick * YARD.hedge.bulge * hash(salt + index, 732);
    pushBox(buffers, frame, [s0 - overlap, s0 + width + overlap], [0, height - cap], [t - bulge, t + thick + bulge], SHONAN.hedge);
    pushBox(buffers, frame, [s0 + capInset, s0 + width - capInset], [height - cap, height], [t - bulge + capTuck, t + thick + bulge - capTuck], SHONAN.hedgeTop);
  }
}

function pushBlock(buffers, frame, span, salt) {
  const { height, thick, cap } = YARD.block;
  pushBox(buffers, frame, span, [0, height], [YARD.line, YARD.line + thick], SHONAN.block);
  pushBox(buffers, frame, span, [height, height + cap], [YARD.line - cap, YARD.line + thick + cap], SHONAN.mortar);
  const { size, leaf, spacing, most, skip, offset, depthShare, leafSpread, leafMin } = YARD.pots;
  const count = Math.min(most, Math.floor((span[1] - span[0]) / spacing));
  for (let index = 0; index < count; index += 1) {
    if (hash(salt + index, 733) < skip) continue;
    const at = span[0] + spacing * (index + offset);
    const top = height + cap;
    pushBox(buffers, frame, [at, at + size], [top, top + size], [YARD.line, YARD.line + size * depthShare], SHONAN.terracotta);
    pushBox(buffers, frame, [at - leafSpread, at + size + leafSpread], [top + size, top + size + leaf * (leafMin + hash(salt + index, 734))], [YARD.line - leafSpread, YARD.line + size * depthShare + leafSpread], SHONAN.leaf);
  }
}

function pushWoodFence(buffers, frame, [from, to]) {
  const { base, height, slat, gap, slats, post, postSpacing, most, baseThick, slatLift, slatFront, slatBack, postDepth } = YARD.fence;
  pushBox(buffers, frame, [from, to], [0, base], [YARD.line, YARD.line + baseThick], SHONAN.block);
  for (let index = 0; index < slats; index += 1) {
    const y = base + slatLift + index * (slat + gap);
    pushBox(buffers, frame, [from, to], [y, y + slat], [YARD.line + slatFront, YARD.line + slatBack], SHONAN.cedar);
  }
  const posts = Math.max(1, Math.min(most, Math.round((to - from) / postSpacing)));
  for (let index = 0; index <= posts; index += 1) {
    const at = from + ((to - from) * index) / posts;
    pushBox(buffers, frame, [at - post / 2, at + post / 2], [base, base + height], [YARD.line, YARD.line + postDepth], SHONAN.darkWood);
  }
}

function pushPicket(buffers, frame, [from, to]) {
  const { height, width, spacing, rail, most, depth, railBack, railHeights } = YARD.picket;
  const count = Math.min(most, Math.floor((to - from) / spacing));
  for (let index = 0; index < count; index += 1) {
    const at = from + index * spacing;
    pushBox(buffers, frame, [at, at + width], [0, height], [YARD.line, YARD.line + depth], SHONAN.white);
  }
  railHeights.forEach((share) => pushBox(buffers, frame, [from, to], [height * share, height * share + rail], [YARD.line + depth, YARD.line + railBack], SHONAN.white));
}

function pushFenceRun(buffers, frame, span, kind, salt) {
  if (span[1] - span[0] < YARD.fenceRunMin) return;
  const { wall, picket, hedge } = YARD.solid;
  if (kind === 0) pushBlock(buffers, frame, span, salt);
  else if (kind === 1) pushWoodFence(buffers, frame, span);
  else if (kind === 2) pushPicket(buffers, frame, span);
  else pushHedgeRun(buffers, frame, span, YARD.line - YARD.hedgeSetback, salt);
  blockLine(buffers, frame, span, [wall, wall, picket, hedge][kind]);
}

function pushGatePillars(buffers, building, frame, gateFrom) {
  const { size, height, cap, setback, boxDrop, plateDrop, box, plate } = YARD.pillar;
  [gateFrom - size, gateFrom + YARD.gate].forEach((s0) => {
    pushBox(buffers, frame, [s0, s0 + size], [0, height], [YARD.line - setback, YARD.line + size - setback], SHONAN.pillar);
    buffers.block?.({ frame, s: s0 + size / 2, t: YARD.line - setback + size / 2, radius: YARD.solid.pillar });
    pushBox(buffers, frame, [s0 - cap, s0 + size + cap], [height, height + cap], [YARD.line - setback - cap, YARD.line + size - setback + cap], SHONAN.mortar);
  });
  const at = gateFrom - size + (size - box[0]) / 2;
  const mail = pickOf(SHONAN.mailbox, hash(building.index, 741));
  const face = YARD.line + size - setback;
  pushBox(buffers, frame, [at, at + box[0]], [height - boxDrop, height - boxDrop + box[1]], [face, face + box[2]], mail);
  const plateAt = gateFrom + YARD.gate + (size - plate[0]) / 2;
  pushBox(buffers, frame, [plateAt, plateAt + plate[0]], [height - plateDrop, height - plateDrop + plate[1]], [face, face + plate[2]], SHONAN.nameplate);
}

function pushCarport(buffers, frame, from) {
  const { width, depth, height, roof, post, roofFrom, beam } = YARD.carport;
  pushBox(buffers, frame, [from, from + width], [height, height + roof], [roofFrom, depth], SHONAN.polycarbonate);
  pushBox(buffers, frame, [from, from + width], [height - beam, height], [depth - post, depth], SHONAN.aluminum);
  [from, from + width - post].forEach((s0) => {
    pushBox(buffers, frame, [s0, s0 + post], [0, height], [depth - post, depth], SHONAN.aluminum);
    buffers.block?.({ frame, s: s0 + post / 2, t: depth - post / 2, radius: YARD.solid.post });
  });
}

export function pushBike(buffers, frame, at, t, color) {
  const { wheel, tyre, length, bar, seat, frameAt, postAt, saddle, saddleThick, saddleWide, lowTube, barRise, barWide } = YARD.bike;
  [at, at + length - wheel].forEach((s0) => pushBox(buffers, frame, [s0, s0 + wheel], [0, wheel], [t, t + tyre], SHONAN.tyre));
  pushBox(buffers, frame, [at + wheel / 2, at + length - wheel / 2], [wheel * frameAt, wheel * frameAt + bar], [t, t + tyre], color);
  pushBox(buffers, frame, [at + length * postAt, at + length * postAt + bar], [wheel * lowTube, seat], [t, t + tyre], color);
  pushBox(buffers, frame, [at + length * saddle[0], at + length * saddle[1]], [seat, seat + saddleThick], [t - saddleWide, t + tyre + saddleWide], SHONAN.tyre);
  pushBox(buffers, frame, [at + length - wheel / 2, at + length - wheel / 2 + bar], [wheel * lowTube, seat + barRise], [t - barWide, t + tyre + barWide], color);
  buffers.block?.({ frame, s: [at + YARD.solid.bike, at + length - YARD.solid.bike], t: t + tyre / 2, radius: YARD.solid.bike });
}

export const yardLine = (edge) => YARD.lineByKind[edge.kind] ?? null;

function shifted(frame, by) {
  return { ...frame, origin: [frame.origin[0] + frame.out[0] * by, frame.origin[1] + frame.out[1] * by] };
}

function fenceKind(building, edge) {
  const roll = hash(building.index, 742);
  const found = YARD.kinds.findIndex((limit) => roll < limit);
  const kind = found < 0 ? YARD.kinds.length : found;
  return yardLine(edge) < YARD.line ? YARD.laneKinds[kind] : kind;
}

export function pushFrontYard(buffers, building, edge) {
  const base = frameOf(edge);
  const frame = shifted(base, yardLine(edge) - YARD.line);
  const kind = fenceKind(building, edge);
  const carport = YARD.carport.kinds.includes(edge.kind) && edge.length >= YARD.carport.minLength && hash(building.index, 743) < YARD.carport.share;
  const gateFrom = Math.max(YARD.pillar.size, edge.length * YARD.gateAt) + (carport ? YARD.carport.width : 0);
  pushFenceRun(buffers, frame, [0, gateFrom - YARD.pillar.size - (carport ? YARD.carport.width : 0)], kind, building.index);
  pushFenceRun(buffers, frame, [gateFrom + YARD.gate + YARD.pillar.size, edge.length], kind, building.index + 50);
  pushGatePillars(buffers, building, frame, gateFrom);
  if (carport) {
    const from = gateFrom - YARD.pillar.size - YARD.carport.width;
    pushCarport(buffers, base, from);
    pushBike(buffers, base, from + YARD.bike.parkInset, YARD.carport.depth - YARD.bike.parkBack, pickOf(SHONAN.bikes, hash(building.index, 744)));
  }
  return gateFrom;
}

export function pushSideHedge(buffers, building) {
  const side = building.edges.find((edge) => !edge.faces && edge.length >= YARD.hedge.segment * 2);
  if (!side || hash(building.index, 712) > YARD.sideHedgeShare) return;
  const frame = frameOf(side);
  const [offset, radius] = YARD.solid.hedge;
  pushHedgeRun(buffers, frame, [0, side.length], YARD.sideHedge, building.index * 3);
  blockRun(buffers, frame, [radius, side.length - radius], YARD.sideHedge + offset + YARD.sideHedgeGap, radius);
}
