// 規則見 docs/技術規範.md 第 9 節第 69 條（女兒牆內的曬衣架、盆栽、電視天線）。
import * as THREE from "three";
import { ROOFTOP as R } from "./houseFrontConfig.js";
import { hash, insideRing } from "./planMath.js";
import { pushTiledBox, pushTwoSided, tileOf } from "./houseKitParts.js";

const WHITE = new THREE.Color(0xffffff);
const tone = (hex) => new THREE.Color(hex);
const lerp = ([low, high], share) => low + (high - low) * share;
const pickTone = (list, seed, salt) => tone(list[Math.floor(hash(seed, salt) * list.length)]);
const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const outOf = (frame) => [frame.out[0], 0, frame.out[1]];
const sideOf = (frame) => [frame.along[0], 0, frame.along[1]];
const FLAT = Object.freeze([[0, 0], [1, 0], [1, 1], [0, 1]]);

function inside(building, frame, s, t) {
  const [x, , z] = pointOf(frame)(s, 0, t);
  return insideRing(x, z, building.ring);
}

function pushClothes(kit, frame, [s0, s1], t, top, seed) {
  const { rails, railGap, clothes, drop, lead, tail, edge, space, tints } = R.laundry;
  const at = pointOf(frame);
  let cursor = s0 + lead;
  for (let piece = 0; cursor < s1 - tail; piece += 1) {
    const width = lerp(clothes, hash(seed * 11 + piece, R.salts.laundry + 4));
    const hang = lerp(drop, hash(seed * 13 + piece, R.salts.laundry + 5));
    const rowT = t - railGap + railGap * (piece % rails);
    const right = Math.min(cursor + width, s1 - edge);
    pushTwoSided(kit, [at(cursor, top - hang, rowT), at(right, top - hang, rowT), at(right, top, rowT), at(cursor, top, rowT)], outOf(frame), pickTone(tints, seed * 17 + piece, R.salts.laundry + 6), tileOf(kit, "white"), FLAT);
    cursor = right + space;
  }
}

function pushLaundry(kit, building, frame, length, roof) {
  const { height, post, rails, from, back, margin, least, railGap, rail, railThick } = R.laundry;
  const seed = building.index;
  const span = Math.min(length - margin * 2, lerp(R.laundry.length, hash(seed, R.salts.laundry + 1)));
  const s0 = margin + (length - margin * 2 - span) * hash(seed, R.salts.laundry + 2);
  const t = -from - back * hash(seed, R.salts.laundry + 3);
  if (span < least || !inside(building, frame, s0, t) || !inside(building, frame, s0 + span, t)) return;
  const metal = tileOf(kit, "galvanized");
  [s0, s0 + span].forEach((s) => pushTiledBox(kit, frame, [s - post / 2, s + post / 2], [roof, roof + height], [t - post / 2, t + post / 2], WHITE, metal));
  for (let index = 0; index < rails; index += 1) {
    const railT = t - railGap + index * railGap;
    pushTiledBox(kit, frame, [s0, s0 + span], [roof + height - rail, roof + height], [railT - railThick / 2, railT + railThick / 2], WHITE, metal);
  }
  pushClothes(kit, frame, [s0, s0 + span], t, roof + height - rail, seed);
}

function pushPlant(kit, frame, [mid, midT, base], tall) {
  const at = pointOf(frame);
  const bush = tileOf(kit, "leaves");
  const uvs = [[0, 0], [tall, 0], [tall, tall], [0, tall]];
  pushTwoSided(kit, [at(mid - tall / 2, base, midT), at(mid + tall / 2, base, midT), at(mid + tall / 2, base + tall, midT), at(mid - tall / 2, base + tall, midT)], outOf(frame), WHITE, bush, uvs);
  pushTwoSided(kit, [at(mid, base, midT - tall / 2), at(mid, base, midT + tall / 2), at(mid, base + tall, midT + tall / 2), at(mid, base + tall, midT - tall / 2)], sideOf(frame), WHITE, bush, uvs);
}

function pushPots(kit, building, frame, length, roof) {
  const { most, size, gap, jitter, margin, back, end, body, soil, leaf, potTints } = R.pots;
  const seed = building.index;
  const count = 1 + Math.floor(hash(seed, R.salts.pots + 1) * most);
  for (let pot = 0; pot < count; pot += 1) {
    const s = margin + pot * gap + hash(seed * 3 + pot, R.salts.pots + 2) * jitter;
    const wide = lerp(size, hash(seed * 5 + pot, R.salts.pots + 3));
    const t = -back - wide;
    if (s + wide > length - end || !inside(building, frame, s, t)) return;
    pushTiledBox(kit, frame, [s, s + wide], [roof, roof + wide * body], [t, t + wide], pickTone(potTints, seed * 7 + pot, R.salts.potTint), tileOf(kit, "white"));
    pushPlant(kit, frame, [s + wide / 2, t + wide / 2, roof + wide * soil], lerp(leaf, hash(seed * 9 + pot, R.salts.pots + 4)));
  }
}

function pushAntenna(kit, building, frame, length, roof) {
  const { height, mast, boom, rod, elements, span, booms, gap, along, back } = R.antenna;
  const seed = building.index;
  const s = length * lerp(along, hash(seed, R.salts.antenna + 1));
  const t = -lerp(back, hash(seed, R.salts.antenna + 2));
  if (!inside(building, frame, s, t)) return;
  const metal = tileOf(kit, "galvanized");
  const top = roof + lerp(height, hash(seed, R.salts.antenna + 3));
  pushTiledBox(kit, frame, [s - mast / 2, s + mast / 2], [roof, top], [t - mast / 2, t + mast / 2], WHITE, metal);
  const reach = lerp(boom, hash(seed, R.salts.antenna + 4));
  for (let level = 0; level < booms; level += 1) {
    const y = top - level * gap;
    pushTiledBox(kit, frame, [s - rod, s + rod], [y - rod * 2, y], [t - reach / 2, t + reach / 2], WHITE, metal);
    for (let index = 0; index < elements; index += 1) {
      const half = lerp(span, index / (elements - 1)) / 2;
      const at = t - reach / 2 + (reach * index) / (elements - 1);
      pushTiledBox(kit, frame, [s - half, s + half], [y - rod, y], [at - rod / 2, at + rod / 2], WHITE, metal);
    }
  }
}

export function pushRoofLife(kit, building, edge, frame, roof) {
  if (hash(building.index, R.salts.laundry) < R.laundry.share) pushLaundry(kit, building, frame, edge.length, roof);
  if (hash(building.index, R.salts.pots) < R.pots.share) pushPots(kit, building, frame, edge.length, roof);
  if (hash(building.index, R.salts.antenna) < R.antenna.share) pushAntenna(kit, building, frame, edge.length, roof);
}
