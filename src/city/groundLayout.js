// 規則見 docs/技術規範.md 第 9 節第 69 條（一般房子一樓的真實開口：牆面切段與細節網格用同一份配置）。
import { CITY } from "./cityConfig.js";
import { GROUND as G } from "./houseFrontConfig.js";
import { HOUSE_KIT } from "./houseKitConfig.js";
import { doorSpan } from "./districts/chishang_farm.js";
import { PARTS } from "./districts/chishang_parts.js";
import { hasArcade } from "./arcade.js";
import { hash } from "./planMath.js";
import { QUALITY } from "../quality.js";

const K = G.kinds;
const LAYOUTS = new WeakMap();
const lerp = ([low, high], share) => low + (high - low) * share;

export function generalHouse(building) {
  if (!CITY.houseKit || building.named?.name || building.named?.names || building.named?.shop === false || building.named?.ramp) return false;
  return !building.district || G.districts.includes(building.district.id);
}

function frontOf(building) {
  const fronts = building.edges.filter((edge) => edge.faces);
  return (fronts.length ? fronts : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
}

// 流暢畫質不畫這棟的近看細節時，一樓也不開洞，不然門窗會變成看得穿的空洞。
const drawnPlain = (building) => QUALITY.id !== "high" && building.named?.lowDetail === false;

function eligible(building, edge) {
  if (drawnPlain(building)) return false;
  if (!generalHouse(building) || edge.length < G.minEdge || !edge.faces) return false;
  if (building.district) return frontOf(building) === edge;
  return edge.shop || HOUSE_KIT.homeUses.includes(building.use);
}

const seedOf = (building, edge, unit) => building.index * 131 + unit * 17 + Math.round(edge.a[0] * 7.3 + edge.a[1] * 3.1);
const opening = (kind, s, low, high, depth, seed) => Object.freeze({ kind, s: Object.freeze(s), low, high, depth, seed });

function unitsOf(edge, target) {
  const wanted = edge.rowUnits ?? Math.max(1, Math.round(edge.length / target));
  const units = edge.length / wanted < G.unit.min ? Math.max(1, Math.floor(edge.length / G.unit.min)) : wanted;
  const width = edge.length / units;
  return Array.from({ length: units }, (_, unit) => [Math.max(G.pier, unit * width + G.pier / 2), Math.min(edge.length - G.pier, (unit + 1) * width - G.pier / 2)]);
}

function shopUnit([from, to], seed, height, arcade) {
  const top = Math.min(G.shop.height, height - G.shop.headroom);
  if (!arcade && hash(seed, G.salts.kind) < G.shop.closed) return [opening(K.roller, [from, to], 0, top, 0, seed)];
  const depth = lerp(arcade ? G.shop.arcadeDepth : G.shop.depth, hash(seed, G.salts.depth));
  return [opening(K.shop, [from, to], 0, top, depth, seed)];
}

function doorAndWindow([from, to], seed) {
  const width = Math.min(to - from, lerp(G.door.width, hash(seed, G.salts.width)));
  const left = hash(seed, G.salts.side) < 0.5;
  const door = left ? [from, from + width] : [to - width, to];
  const depth = lerp(G.door.depth, hash(seed, G.salts.depth));
  const out = [opening(K.door, door, 0, G.door.height, depth, seed)];
  const rest = left ? [door[1] + G.pier, to] : [from, door[0] - G.pier];
  if (rest[1] - rest[0] < G.window.width[0]) return out;
  const wide = Math.min(rest[1] - rest[0], lerp(G.window.width, hash(seed, G.salts.width + 1)));
  const middle = (rest[0] + rest[1]) / 2;
  return [...out, opening(K.window, [middle - wide / 2, middle + wide / 2], G.window.sill, G.window.top, G.window.depth, seed + 1)];
}

function homeUnit([from, to], seed) {
  if (hash(seed, G.salts.kind) >= G.roller.share || to - from < G.unit.home * 0.68) return doorAndWindow([from, to], seed);
  const end = from + (to - from) * G.roller.span;
  const roller = opening(K.roller, [from, end], 0, G.roller.height, 0, seed);
  return [roller, ...doorAndWindow([end + G.pier, to], seed + 3).filter((item) => item.kind === K.door)];
}

function districtFront(building, edge) {
  const door = doorSpan(building, edge);
  const spans = door ? (door[0] > edge.length / 2 ? [[G.pier, door[0] - G.pier]] : [[door[1] + G.pier, edge.length - G.pier]]) : [[G.pier, edge.length - G.pier]];
  const kept = door ? [opening(K.roller, door, 0, PARTS.roller.height, 0, building.index)] : [];
  const rest = spans.filter(([from, to]) => to - from >= G.door.width[0]).flatMap((span) => doorAndWindow(span, seedOf(building, edge, 0)));
  return [...kept, ...rest];
}

function layoutOf(building, edge) {
  if (!eligible(building, edge)) return null;
  if (building.district) return districtFront(building, edge);
  const arcade = hasArcade(edge);
  const height = arcade ? CITY.arcade.clear : CITY.levelHeight;
  const units = unitsOf(edge, edge.shop ? G.unit.shop : G.unit.home);
  return units.flatMap((span, unit) => (edge.shop ? shopUnit(span, seedOf(building, edge, unit), height, arcade) : homeUnit(span, seedOf(building, edge, unit))));
}

export function groundOpenings(building, edge) {
  if (!LAYOUTS.has(edge)) LAYOUTS.set(edge, layoutOf(building, edge));
  return LAYOUTS.get(edge);
}

export function solidSpans(building, edge) {
  const openings = groundOpenings(building, edge);
  if (!openings) return [[0, edge.length]];
  const cuts = openings.filter((item) => item.kind !== K.window).map((item) => item.s).sort((p, q) => p[0] - q[0]);
  const spans = cuts.reduce((list, [from, to]) => [...list.slice(0, -1), [list.at(-1)[0], from], [to, edge.length]], [[0, edge.length]]);
  return spans.filter(([from, to]) => to - from > 0.01);
}
