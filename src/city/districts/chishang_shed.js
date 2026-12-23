import * as THREE from "three";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash, insideRing } from "../planMath.js";
import { pushPrism } from "./dadaocheng_shapes.js";
import { PALETTE, frontEdges, isEaveSide, meter, pick, pushCone, pushGableTrim, pushPostedRoof, pushRibs, pushRollerDoor, ridgeAxis, roomAt, wallTopOf } from "./chishang_parts.js";
import { pushPalletStack } from "./chishang_props.js";
import { MILL_SIGNS, pickSign } from "./chishang_names.js";
import { LETTER_PROUD, letterSpan } from "./chishang_signs.js";
import { pushSideYard } from "./chishang_yard.js";

const SHED = Object.freeze({
  door: Object.freeze({ width: 4.2, share: 0.6, height: 3.6, minFront: 4.5, lowHeight: 2.6, gableBonus: 1, headroom: 0.4, jitter: 0.6 }),
  vent: Object.freeze({ spacing: 8, most: 3, neck: 0.12, neckHeight: 0.25, radius: 0.34, height: 0.45, sides: 6, endGap: 2, sink: 0.1 }),
  leanTo: Object.freeze({ share: 0.65, reach: 3.2, drop: 0.35, low: 2.7, post: 0.14, spacing: 3.5, inset: 0.4, minLength: 5, beam: 0.16 }),
  silo: Object.freeze({ radius: 1.7, above: 5, cap: 1.4, capFlare: 1.06, sides: 10, gap: 0.6, inset: 1, most: 3, legs: 1.2 }),
  elevator: Object.freeze({ width: 0.9, above: 8 }),
  sign: Object.freeze({ height: 1.1, share: 0.7, drop: 0.4, out: 0.08 }),
  slider: Object.freeze({ share: 0.5, overlap: 0.15, track: 0.18, ribs: 0.3, out: 0.07, shade: 0.8, trackOver: 0.1 }),
  wallRib: Object.freeze({ spacing: 0.5, shade: 0.82, reserve: 600 }),
  stock: Object.freeze({ size: 1.1, gap: 0.4, out: 0.3, most: 3 }),
  millBudget: 2500,
  salts: Object.freeze({ door: 401, leanTo: 402, leanColor: 403, sign: 404, stock: 405 }),
});

function ridgeEnds(building) {
  const axis = ridgeAxis(building);
  const [cx, cz] = building.center;
  const spans = building.ring.map(([x, z]) => (x - cx) * axis[0] + (z - cz) * axis[1]);
  return { axis, from: Math.min(...spans), to: Math.max(...spans) };
}

function pushVents(buffers, building, rise) {
  const { spacing, most, neck, neckHeight, radius, height, sides, endGap } = SHED.vent;
  const { axis, from, to } = ridgeEnds(building);
  const length = to - from - endGap * 2;
  const count = Math.min(most, Math.max(1, Math.floor(length / spacing)));
  const ridge = wallTopOf(building) + rise;
  for (let index = 0; index < count; index += 1) {
    const along = from + endGap + (length * (index + 0.5)) / count;
    const spot = [building.center[0] + axis[0] * along, building.center[1] + axis[1] * along];
    pushPrism(buffers, spot, neck, [ridge - SHED.vent.sink, ridge + neckHeight], PALETTE.steel, sides);
    pushPrism(buffers, spot, radius, [ridge + neckHeight, ridge + neckHeight + height], PALETTE.vent, sides);
  }
}

function doorEdges(building) {
  const [front] = frontEdges(building);
  return building.edges.filter((edge) => edge.length >= SHED.door.minFront && (edge.faces || edge === front));
}

function pushSlidingDoor(buffers, edge, [s0, width, height], color) {
  const { overlap, track, ribs, out } = SHED.slider;
  const frame = frameOf(edge);
  const half = width / 2 + overlap;
  [[s0, out], [s0 + width - half, out * 2]].forEach(([from, t]) => {
    pushBox(buffers, frame, [from, from + half], [0.05, height], [0, t], color);
    pushRibs(buffers, frame, [from, from + half], [0.05, height], t, color, ribs);
  });
  pushBox(buffers, frame, [s0 - width * SHED.slider.trackOver, s0 + width * (1 + SHED.slider.trackOver)], [height, height + track], [0, out * 3], PALETTE.steel);
}

function pushBigDoors(buffers, building) {
  const { width, share, height, lowHeight } = SHED.door;
  const axis = ridgeAxis(building);
  const top = wallTopOf(building);
  const tint = new THREE.Color(building.tone).multiplyScalar(SHED.slider.shade);
  return doorEdges(building).map((edge, index) => {
    const span = Math.min(width, edge.length * share);
    const tall = Math.max(lowHeight, Math.min(height, (isEaveSide(edge, axis) ? top : top + SHED.door.gableBonus) - SHED.door.headroom));
    const at = (edge.length - span) * (0.5 + (hash(building.index, SHED.salts.door + index) - 0.5) * SHED.door.jitter);
    const roll = hash(building.index, SHED.salts.door + index);
    if (roll < SHED.slider.share) pushSlidingDoor(buffers, edge, [at, span, tall], tint);
    else pushRollerDoor(buffers, edge, [at, span, tall], roll);
    return { edge, door: [at, at + span] };
  });
}

function pushWallRibs(buffers, building, left) {
  const color = new THREE.Color(building.tone).multiplyScalar(SHED.wallRib.shade);
  const top = wallTopOf(building);
  frontEdges(building).concat(building.edges.filter((edge) => !edge.faces)).filter((edge, index, list) => list.indexOf(edge) === index).forEach((edge) => {
    if (left() > SHED.wallRib.reserve) pushRibs(buffers, frameOf(edge), [0, edge.length], [0, top], 0, color, SHED.wallRib.spacing);
  });
}

function pushStock(buffers, building, doors) {
  doors.slice(0, 1).forEach(({ edge, door }) => {
    const frame = frameOf(edge);
    const { size, gap, out } = SHED.stock;
    const room = door[0] > edge.length - door[1] ? [gap, door[0] - gap] : [door[1] + gap, edge.length - gap];
    for (let s = room[0], index = 0; s + size <= room[1] && index < SHED.stock.most; s += size + gap, index += 1) {
      const [cs, ct, radius] = [s + size / 2, out + size / 2, size / 2];
      if (!roomAt(buffers, frame, cs, ct, radius)) continue;
      pushPalletStack(buffers, frame, [s, out], hash(building.index * 9 + index, SHED.salts.stock));
      buffers.block?.({ frame, s: cs, t: ct, radius });
    }
  });
}

function pushLeanTo(buffers, building) {
  const { reach, drop, low, post, spacing, inset, minLength, beam } = SHED.leanTo;
  const axis = ridgeAxis(building);
  const side = building.edges.filter((edge) => !edge.faces && edge.length >= minLength && isEaveSide(edge, axis)).sort((p, q) => q.length - p.length)[0];
  if (!side) return null;
  const frame = frameOf(side);
  const span = [inset, side.length - inset];
  const top = wallTopOf(building) - drop;
  const roof = pick(PALETTE.tinRoofs, building.index, SHED.salts.leanColor);
  return pushPostedRoof(buffers, frame, span, { top, reach, low, post, spacing, beam }, { roof, beam: PALETTE.steel }) ? side : null;
}

export function pushBarn(buffers, building, look, budget = undefined) {
  const left = meter(buffers, budget);
  pushGableTrim(buffers, building, look);
  pushVents(buffers, building, look.rise);
  const doors = pushBigDoors(buffers, building);
  pushStock(buffers, building, doors);
  const leanTo = hash(building.index, SHED.salts.leanTo) < SHED.leanTo.share ? pushLeanTo(buffers, building) : null;
  if (leanTo) pushSideYard(buffers, building, leanTo, { farm: true });
  // look.wallRibs === false：見 docs/技術規範.md 第 9 節第 217 條；沒設照舊。
  if (look.wallRibs !== false) pushWallRibs(buffers, building, left);
}

function siloSpots(building) {
  const { radius, gap, inset, most } = SHED.silo;
  const edge = building.edges.reduce((best, candidate) => (candidate.length > best.length ? candidate : best));
  const frame = frameOf(edge);
  const t = -(radius + inset);
  const step = radius * 2 + gap;
  return Array.from({ length: most }, (_, index) => {
    const s = edge.length / 2 + (index - (most - 1) / 2) * step;
    return [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  }).filter(([x, z]) => insideRing(x, z, building.ring));
}

function pushMillSign(buffers, building) {
  const [front] = frontEdges(building);
  const { height, share, drop, out } = SHED.sign;
  const top = wallTopOf(building) - drop;
  const span = front.length * share;
  const s0 = (front.length - span) / 2;
  const frame = frameOf(front);
  const [s, y] = [[s0, s0 + span], [top - height, top]];
  const sign = pickSign(MILL_SIGNS, building.index, SHED.salts.sign);
  pushBox(buffers, frame, s, y, [0, out], PALETTE.millBoard);
  buffers.label?.({ frame, s: letterSpan(s, y), y, t: out + LETTER_PROUD, text: sign.text, palette: sign.palette, seed: building.index });
}

export function pushMill(buffers, building, look) {
  pushBarn(buffers, building, look, SHED.millBudget);
  pushMillSign(buffers, building);
  const { radius, above, cap, capFlare, sides, legs } = SHED.silo;
  const top = wallTopOf(building) + look.rise + above;
  const spots = siloSpots(building);
  spots.forEach((spot) => {
    pushPrism(buffers, spot, radius, [legs, top], PALETTE.silo, sides);
    pushCone(buffers, spot, radius * capFlare, [top, top + cap], PALETTE.siloCap, sides);
  });
  if (!spots.length) return;
  const { width } = SHED.elevator;
  const [x, z] = spots[0];
  const frame = { origin: [x, z], along: [1, 0], out: [0, 1] };
  pushBox(buffers, frame, [radius, radius + width], [0, top + SHED.elevator.above - above], [-width / 2, width / 2], PALETTE.steel);
}
