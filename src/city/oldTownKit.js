import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { frameOf } from "./detailBuffers.js";
import { OLD_TOWN_KIT as O } from "./oldTownConfig.js";
import { hash } from "./planMath.js";
import { pushTiledBox, pushTiledPanel, tileOf } from "./houseKitParts.js";
import { pushPlant } from "./rooftopLife.js";

const tone = (hex) => new THREE.Color(hex);
const lerp = ([low, high], share) => low + (high - low) * share;
const pickTone = (list, seed, salt) => tone(list[Math.floor(hash(seed, salt) * list.length)]);

const gapTo = (edge, [x, z]) => Math.hypot(edge.mid[0] - x, edge.mid[1] - z);
const nearest = (edges, face) => edges.reduce((best, edge) => (gapTo(edge, face) < gapTo(best, face) ? edge : best));

function pushCanopy(kit, frame, length, tints, seed) {
  const { high, drop, reach, inset, most, edge, posts, postTint, underShade } = O.canopy;
  const wide = Math.min(most, length - inset * 2);
  const [from, to] = [(length - wide) / 2, (length + wide) / 2];
  const at = (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  const slope = Math.hypot(drop, reach);
  const up = [(frame.out[0] * drop) / slope, reach / slope, (frame.out[1] * drop) / slope];
  const color = pickTone(tints, seed, O.salts.canopy);
  const corners = [at(from, high, 0), at(to, high, 0), at(to, high - drop, reach), at(from, high - drop, reach)];
  const uvs = [[from, 0], [to, 0], [to, slope], [from, slope]];
  pushTiledPanel(kit, corners, up, color, tileOf(kit, "tin"), uvs);
  pushTiledPanel(kit, corners, up.map((value) => -value), color.clone().multiplyScalar(underShade), tileOf(kit, "tin"), uvs);
  pushTiledBox(kit, frame, [from, to], [high - drop - edge, high - drop], [reach - edge / 2, reach], color, tileOf(kit, "galvanized"));
  [from + posts, to - posts].forEach((s) => pushTiledBox(kit, frame, [s - posts / 2, s + posts / 2], [high - drop - posts, high - drop], [0, reach], tone(postTint), tileOf(kit, "galvanized")));
}

function pushPots(kit, frame, length, count, seed) {
  const { size, gap, out, from, body, soil, leaf, tints } = O.pots;
  const right = hash(seed, O.salts.size) < 0.5;
  for (let pot = 0; pot < count; pot += 1) {
    const wide = lerp(size, hash(seed * 5 + pot, O.salts.size));
    const start = from + pot * gap;
    const s = right ? length - start - wide : start;
    if (start + wide > length) return;
    pushTiledBox(kit, frame, [s, s + wide], [0, wide * body], [out, out + wide], pickTone(tints, seed * 7 + pot, O.salts.tint), tileOf(kit, "white"));
    pushPlant(kit, frame, [s + wide / 2, out + wide / 2, wide * body * soil], lerp(leaf, hash(seed * 9 + pot, O.salts.leaf)));
  }
}

function pushConduit(kit, frame, length, roof) {
  const { size, lift, inset, gap, tint } = O.conduit;
  const tile = tileOf(kit, "pvc");
  pushTiledBox(kit, frame, [inset, length - inset], [lift, lift + size], [gap, gap + size], tone(tint), tile);
  pushTiledBox(kit, frame, [length - inset - size, length - inset], [lift, roof], [gap, gap + size], tone(tint), tile);
}

function pushDrains(kit, building, front, roof) {
  const { size, inset, gap, tint } = O.drain;
  building.edges.filter((edge) => edge !== front && edge.open && edge.length > inset * 4).forEach((edge) => {
    pushTiledBox(kit, frameOf(edge), [inset, inset + size], [0, roof], [gap, gap + size], tone(tint), tileOf(kit, "pvc"));
  });
}

export function pushOldTown(kit, building) {
  const { face, tints, pots, canopy } = building.named.oldTown;
  const edge = nearest(building.edges, face);
  const frame = frameOf(edge);
  const roof = building.levels * CITY.levelHeight;
  if (canopy) pushCanopy(kit, frame, edge.length, tints, building.index);
  pushPots(kit, frame, edge.length, pots, building.index);
  pushConduit(kit, frame, edge.length, roof);
  pushDrains(kit, building, edge, roof);
}
