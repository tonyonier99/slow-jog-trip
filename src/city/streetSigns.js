// 規則見 docs/技術規範.md 第 9 節第 69 條（橫式店招、直式側招、騎樓吊牌、帆布；夜晚亮的用零件材質的發光旗標）。
import * as THREE from "three";
import { ACTIVE_CITY, CITY } from "./cityConfig.js";
import { SIGN_PLACE as P } from "./signConfig.js";
import { GROUND } from "./houseFrontConfig.js";
import { generalHouse, groundOpenings } from "./groundLayout.js";
import { MARKET_LOOK } from "./nightMarketPlan.js";
import { hash } from "./planMath.js";
import { pushStretched, pushTiledBox, signRect, tileOf } from "./houseKitParts.js";

const WHITE = new THREE.Color(0xffffff);
const lerp = ([low, high], share) => low + (high - low) * share;
const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const outOf = (frame) => [frame.out[0], 0, frame.out[1]];
const sideOf = (frame, sign) => [frame.along[0] * sign, 0, frame.along[1] * sign];
const cellOf = (list, seed, salt) => list[Math.floor(hash(seed, salt) * list.length)];
const casing = (kit, frame, s, y, t) => pushTiledBox(kit, frame, s, y, t, WHITE, tileOf(kit, "aluminum"));

function zoneOf(building, edge) {
  const zone = P.zones[ACTIVE_CITY];
  if (!zone) return null;
  const near = zone.dense.within > 0 && Math.hypot(building.center[0] - zone.dense.near[0], building.center[1] - zone.dense.near[1]) < zone.dense.within;
  const dense = near || zone.dense.streets.includes(edge.street);
  const market = Boolean(MARKET_LOOK?.streets.includes(edge.street));
  const share = (pair) => (dense ? pair[0] : pair[1]);
  return { board: market ? 0 : share(zone.board), blade: market ? 0 : share(zone.blade), banner: share(zone.banner), home: zone.home };
}

function pushBoard(kit, frame, [s0, s1], base, cell, lit) {
  const { lift, height, proud } = P.board;
  const [y0, y1] = [base + lift, base + lift + height];
  casing(kit, frame, [s0, s1], [y0, y1], [0, proud - P.bracket.gap]);
  const at = pointOf(frame);
  pushStretched(kit, [at(s0, y0, proud), at(s1, y0, proud), at(s1, y1, proud), at(s0, y1, proud)], outOf(frame), WHITE, signRect(cell, lit));
}

function pushPlate(kit, frame, s, [y0, y1], [t0, t1], cell, lit) {
  const at = pointOf(frame);
  const half = P.blade.thick / 2;
  casing(kit, frame, [s - half + P.bracket.gap, s + half - P.bracket.gap], [y0, y1], [t0, t1]);
  pushStretched(kit, [at(s + half, y0, t1), at(s + half, y0, t0), at(s + half, y1, t0), at(s + half, y1, t1)], sideOf(frame, 1), WHITE, signRect(cell, lit));
  pushStretched(kit, [at(s - half, y0, t0), at(s - half, y0, t1), at(s - half, y1, t1), at(s - half, y1, t0)], sideOf(frame, -1), WHITE, signRect(cell, lit));
}

function pushBlade(kit, building, frame, s, base, seed) {
  const { from, width, standoff, height, roofGap, ratio } = P.blade;
  const piece = width * ratio;
  const top = Math.min(base + from - CITY.levelHeight + lerp(height, hash(seed, P.salts.height)), building.levels * CITY.levelHeight - roofGap);
  const count = Math.floor((top - (base + from - CITY.levelHeight)) / piece);
  const bottom = base + from - CITY.levelHeight;
  for (let index = 0; index < count; index += 1) {
    pushPlate(kit, frame, s, [bottom + index * piece, bottom + (index + 1) * piece], [standoff, standoff + width], cellOf(kit.signs.blades, seed + index, P.salts.pick), hash(seed, P.salts.lit) < P.lit);
  }
  const { inset, rod, drop } = P.bracket;
  if (count > 0) [bottom + inset, bottom + count * piece - inset].forEach((y) => casing(kit, frame, [s - rod, s + rod], [y - drop, y], [0, standoff]));
}

function pushHanging(kit, frame, s, seed) {
  const { width, height, bottom, fromBack, rod } = P.hanging;
  const t0 = -CITY.arcade.depth + fromBack;
  pushPlate(kit, frame, s, [bottom, bottom + height], [t0, t0 + width], cellOf(kit.signs.boards, seed, P.salts.hang), true);
  [t0 + P.bracket.inset, t0 + width - P.bracket.inset].forEach((t) => casing(kit, frame, [s - rod, s + rod], [bottom + height, CITY.arcade.clear], [t - rod, t + rod]));
}

function pushShopSigns(kit, building, frame, shops, arcade, zone) {
  const base = arcade ? CITY.arcade.clear : CITY.levelHeight;
  shops.forEach((item) => {
    const seed = item.seed;
    const lit = hash(seed, P.salts.lit) < P.lit;
    const span = [item.s[0] + P.board.inset, Math.min(item.s[1] - P.board.inset, item.s[0] + P.board.inset + P.board.maxWidth)];
    if (building.levels >= 2 && hash(seed, P.salts.board) < zone.board) pushBoard(kit, frame, span, base, cellOf(kit.signs.boards, seed, P.salts.pick), lit);
    if (building.levels >= 2 && hash(seed, P.salts.blade) < zone.blade) pushBlade(kit, building, frame, item.s[0] - GROUND.pier / 2, base, seed);
    if (arcade) pushHanging(kit, frame, (item.s[0] + item.s[1]) / 2, seed);
  });
}

function pushHomeSign(kit, building, frame, doors) {
  const door = doors[0];
  const { width, pad, above, casing: deep, face } = P.home;
  const span = [door.s[0], door.s[0] + Math.min(width[1], Math.max(width[0], door.s[1] - door.s[0] + pad))];
  const at = pointOf(frame);
  const [y0, y1] = [door.high + above[0], door.high + above[1]];
  casing(kit, frame, span, [y0, y1], [0, deep]);
  pushStretched(kit, [at(span[0], y0, face), at(span[1], y0, face), at(span[1], y1, face), at(span[0], y1, face)], outOf(frame), WHITE, signRect(cellOf(kit.signs.boards, building.index, P.salts.home), false));
}

function pushBanner(kit, building, edge, frame) {
  const width = Math.min(edge.length - 1, lerp(P.banner.width, hash(building.index, P.salts.width)));
  const height = width / P.banner.ratio;
  const y0 = CITY.levelHeight * (building.levels >= 3 ? 2 : 1) + P.banner.lift - P.banner.drop;
  if (y0 + height > building.levels * CITY.levelHeight - P.banner.roofGap) return;
  const s0 = (edge.length - width) * (P.banner.place[0] + P.banner.place[1] * hash(building.index, P.salts.banner + 1));
  const at = pointOf(frame);
  const t = P.banner.proud;
  pushStretched(kit, [at(s0, y0, t), at(s0 + width, y0, t), at(s0 + width, y0 + height, t), at(s0, y0 + height, t)], outOf(frame), WHITE, signRect(cellOf(kit.signs.banners, building.index, P.salts.pick), false));
}

export function pushStreetSigns(kit, building, edge, frame, arcade) {
  if (!kit.signs || !edge.faces || !generalHouse(building)) return;
  const zone = zoneOf(building, edge);
  const openings = groundOpenings(building, edge);
  if (!zone || !openings) return;
  const shops = edge.shop ? openings.filter((item) => item.kind === GROUND.kinds.shop || item.kind === GROUND.kinds.roller) : [];
  if (shops.length > 0) pushShopSigns(kit, building, frame, shops, arcade, zone);
  const doors = openings.filter((item) => item.kind === GROUND.kinds.door);
  if (!edge.shop && doors.length > 0 && hash(building.index, P.salts.home) < zone.home) pushHomeSign(kit, building, frame, doors);
  if (edge.length >= P.banner.minEdge && building.levels >= 2 && hash(building.index * 3 + Math.round(edge.length), P.salts.banner) < zone.banner) pushBanner(kit, building, edge, frame);
}
