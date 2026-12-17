// 規則見 docs/技術規範.md 第 9 節第 69 條（一樓凹進去的店面、住家大門、窗、騎樓地坪；併進房子零件網格）。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { GROUND as G } from "./houseFrontConfig.js";
import { arcadeBack } from "./arcade.js";
import { frameOf } from "./detailBuffers.js";
import { groundOpenings } from "./groundLayout.js";
import { hash } from "./planMath.js";
import { QUALITY } from "../quality.js";
import { litRect, pushStretched, pushTiledBox, pushTiledPanel, tileOf } from "./houseKitParts.js";
import { kitCage, kitRoller } from "./houseKitDress.js";

const FULL = QUALITY.id === "high";
const K = G.kinds;
const WHITE = new THREE.Color(0xffffff);
const tone = (hex) => new THREE.Color(hex);
const lerp = ([low, high], share) => low + (high - low) * share;
const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const sideOf = (frame, sign) => [frame.along[0] * sign, 0, frame.along[1] * sign];
const outOf = (frame) => [frame.out[0], 0, frame.out[1]];

function pushReveals(kit, frame, { s, low, high, depth }, wall) {
  const at = pointOf(frame);
  const tile = tileOf(kit, G.reveal.tile);
  const [s0, s1] = s;
  pushTiledPanel(kit, [at(s0, low, 0), at(s0, low, -depth), at(s0, high, -depth), at(s0, high, 0)], sideOf(frame, 1), wall, tile, [[0, low], [depth, low], [depth, high], [0, high]]);
  pushTiledPanel(kit, [at(s1, low, -depth), at(s1, low, 0), at(s1, high, 0), at(s1, high, -depth)], sideOf(frame, -1), wall, tile, [[depth, low], [0, low], [0, high], [depth, high]]);
  pushTiledPanel(kit, [at(s0, high, 0), at(s1, high, 0), at(s1, high, -depth), at(s0, high, -depth)], [0, -1, 0], wall.clone().multiplyScalar(G.reveal.soffit), tile, [[s0, 0], [s1, 0], [s1, depth], [s0, depth]]);
}

function pushBack(kit, frame, [s0, s1], [y0, y1], t, rect, color = WHITE) {
  const at = pointOf(frame);
  pushStretched(kit, [at(s0, y0, t), at(s1, y0, t), at(s1, y1, t), at(s0, y1, t)], outOf(frame), color, rect);
}

function pushFloor(kit, frame, [s0, s1], [t0, t1], lift, tileName) {
  const at = pointOf(frame);
  pushTiledPanel(kit, [at(s0, lift, t0), at(s1, lift, t0), at(s1, lift, t1), at(s0, lift, t1)], [0, 1, 0], WHITE, tileOf(kit, tileName), [[s0, t0], [s1, t0], [s1, t1], [s0, t1]]);
  pushTiledPanel(kit, [at(s0, 0, t1), at(s1, 0, t1), at(s1, lift, t1), at(s0, lift, t1)], outOf(frame), WHITE, tileOf(kit, "concrete"), [[s0, 0], [s1, 0], [s1, lift], [s0, lift]]);
}

const bar = (kit, frame, s, y, t) => pushTiledBox(kit, frame, s, y, t, WHITE, tileOf(kit, "aluminum"));

function panesOf([from, to], most) {
  const count = Math.max(1, Math.ceil((to - from) / most));
  return Array.from({ length: count }, (_, index) => [from + ((to - from) * index) / count, from + ((to - from) * (index + 1)) / count]);
}

function pushStorefront(kit, frame, item, lit) {
  const { s, high, depth, seed } = item;
  const back = -depth;
  const floor = G.floor;
  const kick = floor + G.shop.kick;
  const { transomGap, doorShare, doorEdge, minPane, pane, bar: thick, kickBar } = G.shop;
  const transom = Math.min(G.shop.transom, high - transomGap);
  const door = Math.min(G.shop.door, (s[1] - s[0]) * doorShare);
  const doorAt = hash(seed, G.salts.side) < 0.5 ? (s[0] + s[1] - door) / 2 : s[1] - door - doorEdge;
  const glass = litRect(tileOf(kit, "shopGlass").rect, lit);
  [[s[0], doorAt], [doorAt + door, s[1]]].filter(([a, b]) => b - a > minPane).forEach((span) => {
    panesOf(span, pane).forEach((pane) => pushBack(kit, frame, pane, [kick, transom], back, glass));
    if (FULL) panesOf(span, pane).slice(1).forEach(([a]) => bar(kit, frame, [a - G.shop.mullion / 2, a + G.shop.mullion / 2], [kick, transom], [back, back + thick]));
    bar(kit, frame, span, [floor, kick], [back, back + kickBar]);
  });
  pushBack(kit, frame, [doorAt, doorAt + door], [floor, transom], back, litRect(tileOf(kit, "glassDoor").rect, lit));
  bar(kit, frame, s, [transom, transom + thick], [back, back + thick]);
  pushBack(kit, frame, s, [transom + thick, high], back, tileOf(kit, "interiorDark").rect);
  pushFloor(kit, frame, s, [back, 0], floor, "floorTile");
}

function pushHalfShutter(kit, frame, item) {
  const { s, high, seed } = item;
  const drop = lerp(G.shop.halfDrop, hash(seed, G.salts.drop));
  const [first, count] = G.shop.halfTones;
  const [box, boxDeep, wider] = G.shop.halfBox;
  const color = tone(G.door.tints[Math.floor(hash(seed, G.salts.tint) * count) + first]);
  pushTiledBox(kit, frame, [s[0] - wider, s[1] + wider], [high, high + box], [0, boxDeep], WHITE, tileOf(kit, "galvanized"));
  pushTiledBox(kit, frame, s, [high - drop, high], G.shop.halfFace, color, tileOf(kit, "shutter"));
}

function pushHomeDoor(kit, frame, item) {
  const { s, high, depth, seed } = item;
  const step = G.floor + G.door.step;
  pushTiledBox(kit, frame, s, [0, step], [-depth, 0], WHITE, tileOf(kit, "terrazzo"));
  const color = tone(G.door.tints[Math.floor(hash(seed, G.salts.tint) * G.door.tints.length)]);
  pushBack(kit, frame, s, [step, high], -depth, tileOf(kit, "steelDoor").rect, color);
  if (!FULL) return;
  const { thick, depth: proud } = G.frame;
  const t = [-depth, -depth + proud];
  bar(kit, frame, [s[0], s[1]], [high - thick, high], t);
  [[s[0], s[0] + thick], [s[1] - thick, s[1]]].forEach((side) => bar(kit, frame, side, [step, high - thick], t));
  pushTiledBox(kit, frame, [s[1] + G.plate.gap, s[1] + G.plate.gap + G.plate.size[0]], [G.plate.lift, G.plate.lift + G.plate.size[1]], [0, G.plate.proud], tone(G.plate.color), tileOf(kit, "white"));
}

function pushGroundWindow(kit, frame, item) {
  const { s, low, high, depth, seed } = item;
  pushBack(kit, frame, s, [low, high], -depth, tileOf(kit, "homeWindow").rect);
  const { ledge, ledgeOut } = G.window;
  pushTiledBox(kit, frame, [s[0] - ledge, s[1] + ledge], [low - ledge, low], [-depth, ledgeOut], WHITE, tileOf(kit, "concrete"));
  if (hash(seed, G.salts.cage) < G.window.cage) kitCage(kit, frame, { left: s[0], right: s[1], low, high }, seed);
}

function pushOpening(kit, building, edge, frame, item, wall) {
  if (item.kind === K.roller) {
    if (!building.district) kitRoller(kit, edge, [item.s[0], item.s[1] - item.s[0], item.high], hash(item.seed, G.salts.tint));
    return;
  }
  pushReveals(kit, frame, item, wall);
  if (item.kind === K.shop) {
    pushStorefront(kit, frame, item, hash(item.seed, G.salts.lit) < G.shop.lit);
    if (!edge.arcade && hash(item.seed, G.salts.half) < G.shop.half) pushHalfShutter(kit, frame, item);
  } else if (item.kind === K.door) pushHomeDoor(kit, frame, item);
  else pushGroundWindow(kit, frame, item);
}

function pushArcadeFloor(kit, edge, frame) {
  const { lift } = G.arcadeFloor;
  pushFloor(kit, frame, [0, edge.length], [-CITY.arcade.depth, 0], lift, G.arcadeFloor.tile);
}

export function pushGroundKit(kit, building, edge, arcade) {
  const openings = groundOpenings(building, edge);
  if (!openings) return false;
  const front = arcade ? frameOf(arcadeBack(edge)) : frameOf(edge);
  const wall = tone(building.tone).multiplyScalar(G.reveal.shade);
  const marked = { ...edge, arcade };
  openings.forEach((item) => pushOpening(kit, building, marked, front, item, wall));
  if (arcade) pushArcadeFloor(kit, edge, frameOf(edge));
  return true;
}
