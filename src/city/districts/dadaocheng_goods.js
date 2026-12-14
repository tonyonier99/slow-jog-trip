import { pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { PALETTE } from "./dadaocheng_palette.js";
import { at, pushFace, pushPrism, pushTop } from "./dadaocheng_shapes.js";

const GOODS = Object.freeze({
  side: 0.35,
  gap: 0.07,
  sack: Object.freeze({ width: 0.42, height: 0.5, roll: 0.06, heap: 0.06 }),
  crate: Object.freeze({ width: 0.5, height: 0.32, stack: 0.28 }),
  basket: Object.freeze({ radius: 0.24, height: 0.34, sides: 5, heap: 0.05 }),
  rack: Object.freeze({ width: 0.9, height: 1.35, depth: 0.32, shelves: 3, jar: 0.16, jarHigh: 0.24, lid: 0.05, post: 0.05 }),
  kinds: Object.freeze(["sack", "sack", "crate", "basket", "sack", "basket"]),
  salts: Object.freeze({ kind: 180, fill: 181, rack: 182, stack: 183 }),
  rackShare: 0.6,
});

const dried = (seed, salt) => PALETTE.dried[Math.floor(hash(seed, salt) * PALETTE.dried.length)];

function pushSack(buffers, frame, s, t, seed) {
  const { width, height, roll, heap } = GOODS.sack;
  pushBox(buffers, frame, [s, s + width], [0, height], [t - width, t], PALETTE.burlap);
  pushFace(buffers, frame, [s - roll / 2, s + width + roll / 2], [height - roll, height], t + roll / 2, PALETTE.burlap);
  pushTop(buffers, frame, [s + roll, s + width - roll], height + heap, [t - width + roll, t - roll], dried(seed, GOODS.salts.fill));
  return width;
}

function pushCrate(buffers, frame, s, t, seed) {
  const { width, height, stack } = GOODS.crate;
  const tall = hash(seed, GOODS.salts.stack) < stack ? 2 : 1;
  for (let level = 0; level < tall; level += 1) pushBox(buffers, frame, [s, s + width], [level * height, (level + 1) * height - GOODS.gap / 2], [t - width, t], PALETTE.crate);
  pushTop(buffers, frame, [s + GOODS.gap, s + width - GOODS.gap], tall * height - GOODS.gap / 4, [t - width + GOODS.gap, t - GOODS.gap], dried(seed, GOODS.salts.fill));
  return width;
}

function pushBasket(buffers, frame, s, t, seed) {
  const { radius, height, sides, heap } = GOODS.basket;
  const center = at(frame, s + radius, 0, t - radius);
  pushPrism(buffers, [center[0], center[2]], radius, [0, height], PALETTE.bamboo, sides);
  const inner = radius * (1 - GOODS.gap * 2);
  pushTop(buffers, frame, [s + radius - inner, s + radius + inner], height + heap, [t - radius - inner, t - radius + inner], dried(seed, GOODS.salts.fill));
  return radius * 2;
}

const ITEMS = Object.freeze({ sack: pushSack, crate: pushCrate, basket: pushBasket });

function pushRack(buffers, frame, s, back, seed) {
  const { width, height, depth, shelves, jar, jarHigh, lid, post } = GOODS.rack;
  [s, s + width - post].forEach((x) => pushBox(buffers, frame, [x, x + post], [0, height], [back, back + depth], PALETTE.crate));
  for (let shelf = 0; shelf < shelves; shelf += 1) {
    const y = (height * (shelf + 1)) / (shelves + 1);
    pushTop(buffers, frame, [s, s + width], y, [back, back + depth], PALETTE.crate);
    pushFace(buffers, frame, [s, s + width], [y - post, y], back + depth, PALETTE.crate);
    for (let x = s + post + GOODS.gap; x + jar <= s + width - post; x += jar + GOODS.gap) {
      const jarSeed = seed + shelf * shelves + Math.round(x * 10);
      pushFace(buffers, frame, [x, x + jar], [y, y + jarHigh], back + depth, dried(jarSeed, GOODS.salts.fill));
      pushFace(buffers, frame, [x, x + jar], [y + jarHigh, y + jarHigh + lid], back + depth, PALETTE.lid);
    }
  }
  return width;
}

export function pushGoods(buffers, frame, lot, [back, front]) {
  let s = lot.from + GOODS.side;
  const end = lot.to - GOODS.side;
  if (hash(lot.seed, GOODS.salts.rack) < GOODS.rackShare && end - s > GOODS.rack.width * 2) s += pushRack(buffers, frame, s, back, lot.seed) + GOODS.gap;
  for (let index = 0; s < end; index += 1) {
    const seed = lot.seed * GOODS.kinds.length + index;
    const kind = GOODS.kinds[Math.floor(hash(seed, GOODS.salts.kind) * GOODS.kinds.length)];
    if (s + GOODS.crate.width > end) break;
    s += ITEMS[kind](buffers, frame, s, front, seed) + GOODS.gap;
  }
}
