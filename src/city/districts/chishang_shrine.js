import { frameOf, pushBox, pushPanel } from "../detailBuffers.js";
import { PALETTE, axisFrame, frontEdges, pushCone, pushGableTrim, ridgeAxis, roomAt, wallTopOf } from "./chishang_parts.js";
import { at, pushPrism } from "./dadaocheng_shapes.js";
import { SHRINE_TEXT } from "./chishang_names.js";

const SHRINE = Object.freeze({
  ridge: Object.freeze({ height: 0.28, half: 0.16, extend: 0.35, sink: 0.05 }),
  tail: Object.freeze({ reach: 0.65, lift: 0.45, width: 0.11, split: 0.13, thick: 0.08, twist: 0.6 }),
  door: Object.freeze({ width: 0.95, height: 1.9, out: 0.03, frame: 0.12 }),
  plaque: Object.freeze({ width: 1.1, height: 0.4, gap: 0.12, out: 0.06, rim: 0.04 }),
  couplet: Object.freeze({ width: 0.24, height: 1.5, gap: 0.18, out: 0.05, low: 0.3 }),
  proud: 0.015,
  face: 0.012,
  lantern: Object.freeze({ radius: 0.22, height: 0.42, hang: 2.6, sides: 8, cap: 0.06, at: 0.22, out: 0.35 }),
  altar: Object.freeze({ width: 1.2, depth: 0.55, height: 0.85, leg: 0.06, out: 1.0, cloth: 0.05 }),
  censer: Object.freeze({ radius: 0.16, height: 0.2, sides: 8, sticks: 0.3 }),
  salts: Object.freeze({ plaque: 901, couplet: 905 }),
  footprint: Object.freeze({ column: 0.2, altar: 0.4, burner: 0.55 }),
  column: Object.freeze({ size: 0.22, reach: 0.55, inset: 0.15 }),
  base: Object.freeze({ height: 0.22, reach: 0.9 }),
  burner: Object.freeze({ size: 0.75, height: 1.05, chimney: 0.28, stack: 0.7, gap: 1.2, reach: 1.6, roof: 0.45, sides: 4, plinth: 0.2, lip: 0.08, mouth: Object.freeze([0.45, 0.8]), roofSpread: 0.8 }),
});

function ridgeSpan(building, axis) {
  const [cx, cz] = building.center;
  const spans = building.ring.map(([x, z]) => (x - cx) * axis[0] + (z - cz) * axis[1]);
  return [Math.min(...spans), Math.max(...spans)];
}

function pushTail(buffers, frame, end, direction, ridgeTop) {
  const { reach, lift, width, split, thick } = SHRINE.tail;
  const tip = end + direction * reach;
  const p = (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  [-split, split].forEach((side) => {
    const twist = side * SHRINE.tail.twist;
    const low = [p(end, ridgeTop, -width / 2), p(end, ridgeTop, width / 2), p(tip, ridgeTop + lift, twist + width / 2), p(tip, ridgeTop + lift, twist - width / 2)];
    const slope = Math.hypot(reach, lift);
    const up = [(-frame.along[0] * direction * lift) / slope, reach / slope, (-frame.along[1] * direction * lift) / slope];
    pushPanel(buffers, low, up, PALETTE.shrineRed);
    pushPanel(buffers, low.map(([x, y, z]) => [x, y - thick, z]), up.map((value) => -value), PALETTE.shrineRed);
  });
}

function pushRidge(buffers, building, rise) {
  const axis = ridgeAxis(building);
  const frame = axisFrame(building, axis);
  const [from, to] = ridgeSpan(building, axis);
  const { height, half, extend, sink } = SHRINE.ridge;
  const base = wallTopOf(building) + rise - sink;
  pushBox(buffers, frame, [from - extend, to + extend], [base, base + height], [-half, half], PALETTE.shrineRed);
  pushTail(buffers, frame, from - extend, -1, base + height);
  pushTail(buffers, frame, to + extend, 1, base + height);
}

function pushDoorway(buffers, frame, middle) {
  const d = SHRINE.door;
  pushBox(buffers, frame, [middle - d.width / 2 - d.frame, middle + d.width / 2 + d.frame], [0, d.height + d.frame], [0, d.out * 2], PALETTE.shrineGold);
  pushBox(buffers, frame, [middle - d.width / 2, middle + d.width / 2], [0, d.height], [0, d.out * 3], PALETTE.shrineDark);
  pushPlaque(buffers, frame, middle, d.height + d.frame + SHRINE.plaque.gap);
  pushCouplets(buffers, frame, middle, d.width / 2 + d.frame);
}

function pushPlaque(buffers, frame, middle, low) {
  const { width, height, out, rim } = SHRINE.plaque;
  const span = [middle - width / 2, middle + width / 2];
  pushBox(buffers, frame, [span[0] - rim, span[1] + rim], [low - rim, low + height + rim], [0, out], PALETTE.shrineGold);
  pushBox(buffers, frame, span, [low, low + height], [0, out + SHRINE.face], PALETTE.shrineDark);
  const { text, palette } = SHRINE_TEXT.plaque;
  buffers.label?.({ frame, s: span, y: [low, low + height], t: out + SHRINE.face + SHRINE.proud, text, palette, serif: true, seed: SHRINE.salts.plaque });
}

function pushCouplets(buffers, frame, middle, doorHalf) {
  const c = SHRINE.couplet;
  [-1, 1].forEach((side, index) => {
    const inner = middle + side * (doorHalf + c.gap);
    const span = side < 0 ? [inner - c.width, inner] : [inner, inner + c.width];
    const y = [c.low, c.low + c.height];
    pushBox(buffers, frame, span, y, [0, c.out], PALETTE.shrineRed);
    const { text, palette } = SHRINE_TEXT.couplets[index];
    buffers.label?.({ frame, s: span, y, t: c.out + SHRINE.proud, text, palette, upright: true, serif: true, seed: SHRINE.salts.couplet + index });
  });
}

function pushLanterns(buffers, frame, edge) {
  const { radius, height, hang, sides, cap, at: share, out } = SHRINE.lantern;
  [share, 1 - share].forEach((place) => {
    const spot = at(frame, edge.length * place, 0, out);
    const low = hang - height;
    pushPrism(buffers, [spot[0], spot[2]], radius * 0.6, [low - cap, low], PALETTE.shrineGold, sides);
    pushPrism(buffers, [spot[0], spot[2]], radius, [low, hang], PALETTE.lanternRed, sides);
    pushPrism(buffers, [spot[0], spot[2]], radius * 0.6, [hang, hang + cap], PALETTE.shrineGold, sides);
  });
}

function pushAltar(buffers, frame, middle) {
  const { width, depth, height, leg, out, cloth } = SHRINE.altar;
  const [s0, s1] = [middle - width / 2, middle + width / 2];
  pushBox(buffers, frame, [s0, s1], [height - cloth, height], [out, out + depth], PALETTE.shrineRed);
  [[s0, out], [s1 - leg, out], [s0, out + depth - leg], [s1 - leg, out + depth - leg]].forEach(([s, t]) => pushBox(buffers, frame, [s, s + leg], [0, height - cloth], [t, t + leg], PALETTE.shrineDark));
  pushBox(buffers, frame, [s0, s1], [height - cloth * 4, height - cloth], [out + depth - SHRINE.face, out + depth], PALETTE.shrineGold);
  const spot = at(frame, middle, 0, out + depth / 2);
  const { radius, height: tall, sides } = SHRINE.censer;
  pushPrism(buffers, [spot[0], spot[2]], radius, [height, height + tall], PALETTE.bronze, sides);
  pushPrism(buffers, [spot[0], spot[2]], radius * 0.15, [height + tall, height + tall + SHRINE.censer.sticks], PALETTE.incense, sides);
}

function pushFrontage(buffers, building, edge) {
  const frame = frameOf(edge);
  const middle = edge.length / 2;
  pushBox(buffers, frame, [0, edge.length], [0, wallTopOf(building)], [0, SHRINE.face], PALETTE.shrineFace);
  pushDoorway(buffers, frame, middle);
  pushColumns(buffers, frame, building, edge);
  pushBox(buffers, frame, [0, edge.length], [0, SHRINE.base.height], [0, SHRINE.base.reach], PALETTE.concrete);
  pushLanterns(buffers, frame, edge);
  const { out, depth } = SHRINE.altar;
  const radius = SHRINE.footprint.altar;
  if (!roomAt(buffers, frame, middle, out + depth / 2, radius)) return;
  pushAltar(buffers, frame, middle);
  buffers.block?.({ frame, s: [middle - SHRINE.altar.width / 2 + radius, middle + SHRINE.altar.width / 2 - radius], t: out + depth / 2, radius });
}

function pushColumns(buffers, frame, building, edge) {
  const { size, reach, inset } = SHRINE.column;
  const radius = SHRINE.footprint.column;
  const spots = [inset, edge.length - inset - size];
  if (!spots.every((s) => roomAt(buffers, frame, s + size / 2, reach - size / 2, radius))) return;
  spots.forEach((s) => {
    pushBox(buffers, frame, [s, s + size], [0, wallTopOf(building)], [reach - size, reach], PALETTE.shrineRed);
    buffers.block?.({ frame, s: s + size / 2, t: reach - size / 2, radius });
  });
}

function pushBurner(buffers, edge) {
  const { size, height, chimney, stack, gap, reach, roof, sides, plinth, lip, mouth, roofSpread } = SHRINE.burner;
  const frame = frameOf(edge);
  const s0 = edge.length + gap - size;
  const middle = s0 + size / 2;
  const radius = SHRINE.footprint.burner;
  if (!roomAt(buffers, frame, middle, reach + size / 2, radius)) return;
  buffers.block?.({ frame, s: middle, t: reach + size / 2, radius });
  pushBox(buffers, frame, [s0 - lip, s0 + size + lip], [0, plinth], [reach - lip, reach + size + lip], PALETTE.concrete);
  pushBox(buffers, frame, [s0, s0 + size], [plinth, height], [reach, reach + size], PALETTE.burner);
  pushBox(buffers, frame, [middle - size / 4, middle + size / 4], mouth, [reach + size, reach + size + SHRINE.face], PALETTE.shrineDark);
  const spot = at(frame, middle, 0, reach + size / 2);
  pushCone(buffers, [spot[0], spot[2]], size * roofSpread, [height, height + roof], PALETTE.shrineRed, sides);
  pushPrism(buffers, [spot[0], spot[2]], chimney / 2, [height + roof * 0.5, height + roof + stack], PALETTE.burner, sides);
}

export function pushShrine(buffers, building, look) {
  pushGableTrim(buffers, building, look);
  pushRidge(buffers, building, look.rise);
  const [front] = frontEdges(building);
  pushFrontage(buffers, building, front);
  pushBurner(buffers, front);
}
