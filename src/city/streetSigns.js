// 規則見 docs/技術規範.md 第 9 節第 69、201 條（橫式店招、直式側招、騎樓吊牌、帆布、鐵捲門上的單子；夜晚亮的用零件材質的發光旗標）。
import * as THREE from "three";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { SIGN_PLACE as P } from "./signConfig.js";
import { GROUND } from "./houseFrontConfig.js";
import { generalHouse, groundOpenings } from "./groundLayout.js";
import { MARKET_LOOK } from "./nightMarketPlan.js";
import { placeOf } from "./nightMarketPlacedSigns.js";
import { hash } from "./planMath.js";
import { standoffOf } from "./signs/signStandoff.js";
import { pushStretched, pushTiledBox, signRect, tileOf } from "./houseKitParts.js";

const WHITE = new THREE.Color(0xffffff);
const DARK = new THREE.Color(0x4a4c4f);
const DARK_MAKES = new Set(["metal", "led", "letters", "wood"]);
const lerp = ([low, high], share) => low + (high - low) * share;
const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const outOf = (frame) => [frame.out[0], 0, frame.out[1]];
const sideOf = (frame, sign) => [frame.along[0] * sign, 0, frame.along[1] * sign];
const cellOf = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length)];
const casing = (kit, frame, s, y, t, color = WHITE) => pushTiledBox(kit, frame, s, y, t, color, tileOf(kit, "aluminum"));
const casingTone = (cell) => (DARK_MAKES.has(cell.make) ? DARK : WHITE);
const fadeOf = (seed) => new THREE.Color().setScalar(lerp(P.fade, hash(seed, P.salts.fade)));
const wholeFace = (frame, [s0, s1], [y0, y1], t, lean = 0, roll = 0) => {
  const at = pointOf(frame);
  return [at(s0, y0 - roll, t), at(s1, y0 + roll, t), at(s1, y1 + roll, t + lean), at(s0, y1 - roll, t + lean)];
};

function zoneOf(building, edge) {
  const zone = P.zones[ACTIVE_CITY];
  if (!zone) return null;
  const near = zone.dense.within > 0 && Math.hypot(building.center[0] - zone.dense.near[0], building.center[1] - zone.dense.near[1]) < zone.dense.within;
  const dense = near || zone.dense.streets.includes(edge.street);
  const market = Boolean(MARKET_LOOK?.streets.includes(edge.street));
  const share = (pair) => (dense ? pair[0] : pair[1]);
  return { board: market ? 0 : share(zone.board), blade: market ? 0 : share(zone.blade), banner: share(zone.banner), home: zone.home };
}

function pushBoard(kit, frame, item, base, seed, lit, back) {
  const { board, salts, bracket } = P;
  const inset = lerp(board.inset, hash(seed, salts.inset));
  const span = [item.s[0] + inset, Math.min(item.s[1] - inset * 0.5, item.s[0] + inset + board.maxWidth)];
  const low = base + lerp(board.lift, hash(seed, salts.lift));
  const high = low + lerp(board.height, hash(seed, salts.height));
  const proud = back + lerp(board.proud, hash(seed, salts.proud));
  const lean = lerp(board.lean, Math.max(0, hash(seed, salts.lean) * 2 - 1));
  const cell = cellOf(kit.signs.boards, seed, salts.pick);
  casing(kit, frame, span, [low, high], [back, proud - bracket.gap], casingTone(cell));
  pushStretched(kit, wholeFace(frame, span, [low, high], proud, lean, (hash(seed, salts.roll) - 0.5) * board.roll), outOf(frame), fadeOf(seed), signRect(cell, lit));
}

function pushPlate(kit, frame, s, [y0, y1], [t0, t1], thick, cell, seed, lit) {
  const at = pointOf(frame);
  const half = thick / 2;
  casing(kit, frame, [s - half + P.bracket.gap, s + half - P.bracket.gap], [y0, y1], [t0, t1], casingTone(cell));
  pushStretched(kit, [at(s + half, y0, t1), at(s + half, y0, t0), at(s + half, y1, t0), at(s + half, y1, t1)], sideOf(frame, 1), fadeOf(seed), signRect(cell, lit));
  pushStretched(kit, [at(s - half, y0, t0), at(s - half, y0, t1), at(s - half, y1, t1), at(s - half, y1, t0)], sideOf(frame, -1), fadeOf(seed), signRect(cell, lit));
}

function pushTruss(kit, frame, s, [y0, y1], [t0, t1]) {
  const at = pointOf(frame);
  const face = [at(s, y0, t0), at(s, y0, t1), at(s, y1, t1), at(s, y1, t0)];
  [1, -1].forEach((sign) => pushStretched(kit, face, sideOf(frame, sign), WHITE, signRect(kit.signs.truss, false)));
}

function pushBlade(kit, building, frame, s, base, seed, lit, back) {
  const { blade, salts, bracket } = P;
  const width = lerp(blade.width, hash(seed, salts.wide));
  const bottom = base + lerp(blade.from, hash(seed, salts.from)) - CITY.levelHeight;
  const top = Math.min(bottom + width * lerp(blade.aspect, hash(seed, salts.height)), building.levels * CITY.levelHeight - blade.roofGap);
  if (top - bottom < blade.least) return;
  const off = back + lerp(blade.standoff, hash(seed, salts.off) ** 2);
  pushPlate(kit, frame, s, [bottom, top], [off, off + width], blade.thick, cellOf(kit.signs.blades, seed, salts.pick), seed, lit);
  if (off > back + blade.trussFrom) pushTruss(kit, frame, s, [bottom, top], [back, off]);
  const { inset, rod, drop } = bracket;
  [bottom + inset, top - inset].forEach((y) => casing(kit, frame, [s - rod, s + rod], [y - drop, y], [back, off], DARK));
}

function pushHanging(kit, frame, s, seed) {
  const { width, height, bottom, fromBack, rod, thick } = P.hanging;
  const t0 = -CITY.arcade.depth + fromBack;
  pushPlate(kit, frame, s, [bottom, bottom + height], [t0, t0 + width], thick, cellOf(kit.signs.small, seed, P.salts.hang), seed, true);
  [t0 + P.bracket.inset, t0 + width - P.bracket.inset].forEach((t) => casing(kit, frame, [s - rod, s + rod], [bottom + height, CITY.arcade.clear], [t - rod, t + rod], DARK));
}

function pushRollerNote(kit, frame, item, arcade) {
  const { roller, salts } = P;
  const seed = item.seed;
  if (arcade || item.kind !== GROUND.kinds.roller || hash(seed, salts.paper) >= roller.share) return;
  const wide = lerp(roller.size, hash(seed, salts.wide));
  const low = lerp(roller.low, hash(seed, salts.lift));
  const from = item.s[0] + (item.s[1] - item.s[0] - wide) * hash(seed, salts.width);
  const cells = hash(seed, salts.hang) < roller.spray ? kit.signs.sprays : kit.signs.papers;
  pushStretched(kit, wholeFace(frame, [from, from + wide], [low, low + wide * 1.5], roller.proud, 0, (hash(seed, salts.roll) - 0.5) * 0.06), outOf(frame), WHITE, signRect(cellOf(cells, seed, salts.pick), false));
}

function pushShopSigns(kit, building, frame, shops, arcade, zone, back) {
  const base = arcade ? CITY.arcade.clear : CITY.levelHeight;
  shops.forEach((item) => {
    const seed = item.seed;
    const lit = hash(seed, P.salts.lit) < P.lit;
    if (building.levels >= 2 && hash(seed, P.salts.board) < zone.board) pushBoard(kit, frame, item, base, seed, lit, back);
    if (building.levels >= 2 && hash(seed, P.salts.blade) < zone.blade) pushBlade(kit, building, frame, item.s[0] - GROUND.pier / 2, base, seed, lit, back);
    if (building.levels >= 3 && hash(seed, P.salts.second) < zone.blade * P.blade.second) pushBlade(kit, building, frame, (item.s[0] + item.s[1]) / 2, base + CITY.levelHeight, seed + 1, lit, back);
    if (arcade) pushHanging(kit, frame, (item.s[0] + item.s[1]) / 2, seed);
    pushRollerNote(kit, frame, item, arcade);
  });
}

function pushHomeSign(kit, building, frame, doors) {
  const door = doors[0];
  const { width, pad, above, casing: deep, face } = P.home;
  const span = [door.s[0], door.s[0] + Math.min(width[1], Math.max(width[0], door.s[1] - door.s[0] + pad))];
  const rows = [door.high + above[0], door.high + above[1]];
  casing(kit, frame, span, rows, [0, deep]);
  pushStretched(kit, wholeFace(frame, span, rows, face), outOf(frame), fadeOf(building.index), signRect(cellOf(kit.signs.small, building.index, P.salts.home), false));
}

function pushBanner(kit, building, edge, frame) {
  const width = Math.min(edge.length - 1, lerp(P.banner.width, hash(building.index, P.salts.width)));
  const height = width / P.banner.ratio;
  const y0 = CITY.levelHeight * (building.levels >= 3 ? 2 : 1) + P.banner.lift - P.banner.drop;
  if (y0 + height > building.levels * CITY.levelHeight - P.banner.roofGap) return;
  const s0 = (edge.length - width) * (P.banner.place[0] + P.banner.place[1] * hash(building.index, P.salts.banner + 1));
  pushStretched(kit, wholeFace(frame, [s0, s0 + width], [y0, y0 + height], P.banner.proud), outOf(frame), fadeOf(building.index), signRect(cellOf(kit.signs.banners, building.index, P.salts.pick), false));
}

export function pushStreetSigns(kit, building, edge, frame, arcade) {
  if (!kit.signs || !edge.faces || !generalHouse(building) || placeOf(edge)) return;
  const zone = zoneOf(building, edge);
  const openings = groundOpenings(building, edge);
  if (!zone || !openings) return;
  const shops = edge.shop ? openings.filter((item) => item.kind === GROUND.kinds.shop || item.kind === GROUND.kinds.roller) : [];
  if (shops.length > 0) pushShopSigns(kit, building, frame, shops, arcade, zone, standoffOf(building, edge));
  const doors = openings.filter((item) => item.kind === GROUND.kinds.door);
  if (!edge.shop && doors.length > 0 && hash(building.index, P.salts.home) < zone.home) pushHomeSign(kit, building, frame, doors);
  if (edge.length >= P.banner.minEdge && building.levels >= 2 && hash(building.index * 3 + Math.round(edge.length), P.salts.banner) < zone.banner) pushBanner(kit, building, edge, frame);
}
