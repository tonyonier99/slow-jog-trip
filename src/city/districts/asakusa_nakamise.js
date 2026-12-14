import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { LANTERN_WORDS, NAKAMISE_SHOPS, pickName } from "./asakusa_names.js";
import { PALETTE, blockRun, labelChochin, lotsOf, pickOf, pushBackWall, pushChochin, pushTiledEave } from "./asakusa_parts.js";

const SHOP = Object.freeze({
  lot: 3.4,
  most: 14,
  minLength: 1.8,
  pillar: Object.freeze({ width: 0.24, out: 0.12 }),
  back: Object.freeze({ low: 0, high: 2.2, inset: 0.24, proud: 0.02 }),
  shutter: Object.freeze({ depth: 0.04, pitch: 0.3, rib: 0.03 }),
  closedKinds: Object.freeze(["path", null]),
  counter: Object.freeze({ height: 0.7, depth: 0.62, inset: 0.3 }),
  item: Object.freeze({ pitch: 0.55, width: 0.3, height: Object.freeze([0.14, 0.3]), depth: 0.26 }),
  shelves: Object.freeze([1.2]),
  shelf: Object.freeze({ depth: 0.24, board: 0.04 }),
  sign: Object.freeze({ low: 2.24, high: 3.02, inset: 0.08, out: 0.1, rim: 0.12, aspect: 4.2, proud: 0.015, redShare: 0.3, salt: 15, nameSalt: 16 }),
  eave: Object.freeze({ top: 3.4, drop: 0.5, reach: 1.15, fascia: 0.14, ridge: 0.16 }),
  lanterns: Object.freeze({ pitch: 0.9, height: 0.44, size: 0.32, t: 0.36, top: 3.98 }),
  garland: Object.freeze({ pitch: 0.6, width: 0.22, drop: 0.24, thick: 0.06, t: 0.2, top: 4.1 }),
  roofBand: Object.freeze({ height: 0.25, out: 0.08 }),
  warm: 0xf2d39a,
  goods: Object.freeze([0xc98f7e, 0xd9bf86, 0x95ab9c, 0xa89cbc, 0xe8dcc6, 0xbf7d6e, 0x93a9bd, 0xd7a96f, 0xe2c2c8]),
  blossoms: Object.freeze([0xeab1c2, 0xf3d3dc, 0xd9535a]),
});
const tint = (hex) => new THREE.Color(hex);
const WARM = tint(SHOP.warm);
const GOODS = SHOP.goods.map(tint);
const BLOSSOMS = SHOP.blossoms.map(tint);

function pushItems(buffers, frame, [from, to], [floor, t0], seed) {
  const { pitch, width, height, depth } = SHOP.item;
  const count = Math.max(1, Math.floor((to - from) / pitch));
  const gap = (to - from - count * width) / (count + 1);
  for (let index = 0; index < count; index += 1) {
    const at = from + gap + index * (width + gap);
    const tall = height[0] + (height[1] - height[0]) * hash(seed, 20 + index);
    pushBox(buffers, frame, [at, at + width], [floor, floor + tall], [t0, t0 + depth], pickOf(GOODS, hash(seed, 40 + index)));
  }
}

function pushStall(buffers, frame, [from, to], seed) {
  const { back, counter, shelves, shelf } = SHOP;
  const span = [from + counter.inset, to - counter.inset];
  pushBox(buffers, frame, [from + back.inset, to - back.inset], [back.low, back.high], [0, back.proud], WARM);
  pushBox(buffers, frame, span, [0, counter.height], [0, counter.depth], PALETTE.wood);
  pushItems(buffers, frame, span, [counter.height, counter.depth - SHOP.item.depth - 0.04], seed);
  blockRun(buffers, frame, [span[0] + counter.depth / 2, span[1] - counter.depth / 2], counter.depth / 2, counter.depth / 2);
  shelves.forEach((level, tier) => {
    pushBox(buffers, frame, span, [level - shelf.board, level], [back.proud, shelf.depth], PALETTE.wood);
    pushItems(buffers, frame, span, [level, back.proud], seed * 3 + tier + 1);
  });
}

function pushSign(buffers, frame, [from, to], seed) {
  const { low, high, inset, out, rim, aspect, proud, redShare, salt, nameSalt } = SHOP.sign;
  pushBox(buffers, frame, [from + inset, to - inset], [low, high], [0, out], PALETTE.signWhite);
  const middle = (from + to) / 2;
  const half = Math.min((to - from) / 2 - inset - rim, ((high - low - rim * 2) * aspect) / 2);
  const palette = hash(seed, salt) < redShare ? "white" : "paper";
  buffers.label?.({ frame, s: [middle - half, middle + half], y: [low + rim, high - rim], t: out + proud, text: pickName(NAKAMISE_SHOPS, seed, nameSalt).title, palette, serif: true, seed });
}

function pushOverhead(buffers, frame, [from, to], seed) {
  const { lanterns, garland } = SHOP;
  for (let at = from + lanterns.pitch / 2, index = 0; at < to; at += lanterns.pitch, index += 1) {
    const red = index % 2 === 0;
    pushChochin(buffers, frame, at, [lanterns.top, lanterns.height], [lanterns.t, lanterns.size], red ? PALETTE.lantern : PALETTE.signWhite);
    labelChochin(buffers, frame, at, [lanterns.top, lanterns.height], [lanterns.t, lanterns.size], { text: LANTERN_WORDS.nakamise, palette: red ? "red" : "lantern" });
  }
  for (let at = from + garland.pitch / 2, index = 0; at < to; at += garland.pitch, index += 1) {
    pushBox(buffers, frame, [at - garland.width / 2, at + garland.width / 2], [garland.top, garland.top + garland.drop], [garland.t, garland.t + garland.thick], pickOf(BLOSSOMS, hash(seed + index, 17)));
  }
}

function pushShutter(buffers, frame, [from, to]) {
  const { back, shutter } = SHOP;
  pushBox(buffers, frame, [from + back.inset, to - back.inset], [back.low, back.high], [0, shutter.depth], PALETTE.steel);
  for (let y = back.low + shutter.pitch; y < back.high; y += shutter.pitch) pushBox(buffers, frame, [from + back.inset, to - back.inset], [y - shutter.rib, y], [shutter.depth, shutter.depth + shutter.rib], PALETTE.concrete);
}

function pushUnit(buffers, frame, span, seed, open) {
  const [from] = span;
  pushBox(buffers, frame, [from, from + SHOP.pillar.width], [0, SHOP.eave.top], [0, SHOP.pillar.out], PALETTE.vermilion);
  (open ? pushStall : pushShutter)(buffers, frame, span, seed);
  pushSign(buffers, frame, span, seed);
  pushOverhead(buffers, frame, span, seed);
}

function pushFront(buffers, building, edge, edgeIndex) {
  const frame = frameOf(edge);
  pushTiledEave(buffers, frame, [-SHOP.eave.reach * 0.3, edge.length + SHOP.eave.reach * 0.3], SHOP.eave);
  const roof = building.levels * CITY.levelHeight;
  if (roof > SHOP.eave.top + SHOP.roofBand.height) pushBox(buffers, frame, [0, edge.length], [roof - SHOP.roofBand.height, roof], [0, SHOP.roofBand.out], PALETTE.vermilion);
  const open = !SHOP.closedKinds.includes(edge.kind);
  lotsOf(edge.length, SHOP).forEach((span, unit) => pushUnit(buffers, frame, span, building.index * 131 + edgeIndex * 17 + unit, open));
  pushBox(buffers, frame, [edge.length - SHOP.pillar.width, edge.length], [0, SHOP.eave.top], [0, SHOP.pillar.out], PALETTE.vermilion);
}

export function pushNakamise(buffers, building) {
  building.edges.forEach((edge, edgeIndex) => {
    if (edge.faces && edge.length >= SHOP.minLength) pushFront(buffers, building, edge, edgeIndex);
    else if (!edge.faces) pushBackWall(buffers, edge, frameOf(edge));
  });
}
