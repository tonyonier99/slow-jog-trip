import * as THREE from "three";
import { pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { pushPrism } from "./dadaocheng_shapes.js";

const tone = (hex) => new THREE.Color(hex);
const tones = (list) => Object.freeze(list.map(tone));

const COLORS = Object.freeze({
  scooters: tones([0xe8e6e0, 0xc9302c, 0x2b4f8c, 0x9aa0a4, 0x1f1f22]),
  seat: tone(0x1c1c1e),
  tyre: tone(0x161616),
  chairs: tones([0xd9342b, 0x2a62b0, 0xf0ece2, 0x2f8a4e]),
  pot: tones([0x9a5a3c, 0x2d6fa8, 0xd8d4c8]),
  leaf: tones([0x3f7a3a, 0x5a8f3c, 0x2f6a35]),
  crates: tones([0x2f6fb5, 0xd23a2e, 0xe6b532, 0x2f8a4e]),
  tiller: tone(0xc7362c),
  engine: tone(0x3a3b3d),
  wood: tone(0xa77b4f),
  handle: tone(0x8a6a44),
  blade: tone(0x8f9496),
  bags: tones([0xf2f0ea, 0x3f8a4a, 0xe8d9a8, 0x3c6fb0]),
  pallet: tone(0xb08a5a),
});

export const PROPS = Object.freeze({
  scooter: Object.freeze({ length: 1.75, width: 0.62, body: Object.freeze([0.3, 0.85]), seat: 0.12, wheel: 0.42, wheelWidth: 0.12, front: 0.38, bar: Object.freeze([0.85, 1.15]), barWidth: 0.7, seatShare: 0.8, tail: 0.4, apron: 0.5, grip: 0.2, stem: Object.freeze([0.05, 0.15]) }),
  chair: Object.freeze({ size: 0.46, seat: 0.45, slab: 0.05, leg: 0.04, back: 0.42 }),
  pot: Object.freeze({ radius: 0.24, height: 0.38, sides: 6, leaf: 0.5, leafHeight: 0.55 }),
  crate: Object.freeze({ width: 0.55, depth: 0.38, height: 0.3, most: 3, gap: 0.02, salt: 100 }),
  tiller: Object.freeze({ length: 1.6, width: 0.6, body: Object.freeze([0.35, 0.85]), handle: 1.1, wheel: 0.5, hood: 0.45, engine: 0.6, trim: 0.1, rod: 0.04 }),
  tool: Object.freeze({ length: 1.5, thick: 0.04, blade: 0.22, lean: 0.25, foot: 0.05, gaps: Object.freeze([0, 0.3, 0.55]), bladeShare: 0.7, salt: 50 }),
  pallet: Object.freeze({ size: 1.1, height: 0.14, bag: Object.freeze([0.55, 0.36, 0.14]), layers: 5, seam: 0.01 }),
});

export const pickOf = (list, roll) => list[Math.floor(roll * list.length) % list.length];

export function pushScooter(buffers, frame, [s, t], roll) {
  const { length, width, body, seat, wheel, wheelWidth, front, bar, barWidth } = PROPS.scooter;
  const color = pickOf(COLORS.scooters, roll);
  const half = width / 2;
  pushBox(buffers, frame, [s - half, s + half], [body[0], body[1] - seat], [t, t + length], color);
  pushBox(buffers, frame, [s - half * PROPS.scooter.seatShare, s + half * PROPS.scooter.seatShare], [body[1] - seat, body[1]], [t + front, t + length - front * PROPS.scooter.tail], COLORS.seat);
  pushBox(buffers, frame, [s - half, s + half], [body[0], bar[0]], [t, t + front * PROPS.scooter.apron], color);
  pushBox(buffers, frame, [s - barWidth / 2, s + barWidth / 2], [bar[0], bar[1] - PROPS.scooter.grip], [t + PROPS.scooter.stem[0], t + PROPS.scooter.stem[1]], COLORS.seat);
  [t + wheel / 2, t + length - wheel / 2].forEach((w) => pushBox(buffers, frame, [s - wheelWidth / 2, s + wheelWidth / 2], [0, wheel], [w - wheel / 2, w + wheel / 2], COLORS.tyre));
}

export function pushChair(buffers, frame, [s, t], roll) {
  const { size, seat, slab, leg, back } = PROPS.chair;
  const color = pickOf(COLORS.chairs, roll);
  pushBox(buffers, frame, [s, s + size], [seat - slab, seat], [t, t + size], color);
  [[s, t], [s + size - leg, t], [s, t + size - leg], [s + size - leg, t + size - leg]].forEach(([ls, lt]) => pushBox(buffers, frame, [ls, ls + leg], [0, seat - slab], [lt, lt + leg], color));
  pushBox(buffers, frame, [s, s + size], [seat, seat + back], [t, t + slab], color);
}

export function pushPot(buffers, at, roll) {
  const { radius, height, sides, leaf, leafHeight } = PROPS.pot;
  pushPrism(buffers, at, radius, [0, height], pickOf(COLORS.pot, roll), sides);
  pushPrism(buffers, at, leaf / 2, [height, height + leafHeight], pickOf(COLORS.leaf, roll * 7 % 1), sides);
}

export function pushCrates(buffers, frame, [s, t], roll) {
  const { width, depth, height, most } = PROPS.crate;
  const count = 1 + Math.floor(roll * most);
  for (let level = 0; level < count; level += 1) {
    pushBox(buffers, frame, [s, s + width], [level * height, (level + 1) * height - PROPS.crate.gap], [t, t + depth], pickOf(COLORS.crates, hash(level, roll * PROPS.crate.salt)));
  }
}

export function pushTiller(buffers, frame, [s, t]) {
  const { length, width, body, handle, wheel, hood, engine, trim, rod } = PROPS.tiller;
  pushBox(buffers, frame, [s, s + width], [body[0], body[1]], [t, t + length * hood], COLORS.tiller);
  pushBox(buffers, frame, [s + trim, s + width - trim], [body[0] + trim, body[1] - trim / 2], [t + length * hood, t + length * engine], COLORS.engine);
  pushBox(buffers, frame, [s - trim / 2, s + width + trim / 2], [0, wheel], [t + trim / 2, t + trim / 2 + wheel], COLORS.tyre);
  [s + trim / 2, s + width - trim / 2 - rod].forEach((h) => pushBox(buffers, frame, [h, h + rod], [body[1] - trim, handle], [t + length * engine, t + length], COLORS.engine));
}

export function pushTools(buffers, frame, s, roll) {
  const { length, thick, blade, lean, foot, gaps, bladeShare, salt } = PROPS.tool;
  const t = lean / 2;
  gaps.forEach((gap, index) => {
    const x = s + gap;
    pushBox(buffers, frame, [x, x + thick], [foot, length], [t, t + thick], COLORS.handle);
    if (hash(index, roll * salt) < bladeShare) pushBox(buffers, frame, [x - blade / 2, x + blade / 2], [foot, foot + blade], [t + thick, t + thick * 2], COLORS.blade);
  });
}

export function pushPalletStack(buffers, frame, [s, t], roll) {
  const { size, height, bag, layers } = PROPS.pallet;
  pushBox(buffers, frame, [s, s + size], [0, height], [t, t + size], COLORS.pallet);
  const count = 2 + Math.floor(roll * (layers - 1));
  const color = pickOf(COLORS.bags, roll);
  for (let level = 0; level < count; level += 1) {
    const y = height + level * bag[2];
    const turn = level % 2 === 0;
    const [ws, wt] = turn ? [bag[0], bag[1]] : [bag[1], bag[0]];
    for (let col = 0; col < 2; col += 1) {
      const s0 = s + (turn ? col * ws : 0);
      const t0 = t + (turn ? 0 : col * wt);
      const seam = PROPS.pallet.seam;
      pushBox(buffers, frame, [s0 + seam, s0 + (turn ? ws : size) - seam], [y, y + bag[2] - seam], [t0 + seam, t0 + (turn ? size : wt) - seam], color);
    }
  }
}
