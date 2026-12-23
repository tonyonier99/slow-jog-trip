import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { CITY } from "./cityConfig.js";
import { frameOf, pushBox, pushFin, pushPanel, pushSlab } from "./detailBuffers.js";
import { isCleared, placeOf, pushPlaced } from "./nightMarketPlacedSigns.js";
import { hash, insideRing } from "./planMath.js";
import { cropped } from "./signs/signPanels.js";
import { standoffOf } from "./signs/signStandoff.js";

// 規則見 docs/技術規範.md 第 9 節第 60、201 條：每一戶的門頭招牌、樓上招牌、直招、側掛小燈箱、印字遮雨棚、字幕機、門口立牌，尺寸高低各不相同（店名虛構）。
const tone = (hex) => new THREE.Color(hex);
const METAL = tone(0xa9adaf);
const IRON = tone(0x3a3c3f);
const LAMP = tone(0x55585b);
const DARK_MAKES = new Set(["metal", "led", "letters", "wood"]);
const UNIT_WIDTH = 4.5;
const FULL = QUALITY.id === "high";
const lerp = ([low, high], share) => low + (high - low) * share;
const casingOf = (cell) => (DARK_MAKES.has(cell.make) ? IRON : METAL);
const unitsOf = (edge) => Math.max(1, edge.rowUnits ?? Math.round(edge.length / UNIT_WIDTH));

function pushLamps(parts, frame, [s0, s1], top, proud, { lamps }) {
  const count = Math.max(2, Math.round((s1 - s0) / lamps.every));
  for (let index = 0; index < count; index += 1) {
    const s = s0 + ((s1 - s0) * (index + 0.5)) / count;
    pushFin(parts.body, frame, [s - 0.012, s + 0.012], [top + lamps.rise - 0.025, top + lamps.rise], [0, proud + lamps.reach], IRON);
    pushSlab(parts.body, frame, [s - lamps.head, s + lamps.head], [top + lamps.rise - 0.09, top + lamps.rise - 0.02], [proud + lamps.reach - 0.07, proud + lamps.reach + 0.05], LAMP);
  }
}

function pushFascia(parts, frame, [from, to], base, look, salt, paint, { fascia, back }) {
  const span = [from + lerp(fascia.margin, hash(salt, 290)), to - lerp(fascia.margin, hash(salt, 291))];
  const wide = span[1] - span[0];
  const high = Math.min(fascia.high[1], Math.max(fascia.high[0], wide * lerp(fascia.ratio, hash(salt, 292))));
  const low = base + lerp(fascia.low, hash(salt, 293));
  const proud = back + lerp(fascia.proud, hash(salt, 294));
  const lean = lerp(fascia.lean, Math.max(0, hash(salt, 295) * 2 - 1));
  if (FULL) pushBox(parts.body, frame, span, [low, low + high], [back, proud - 0.01], casingOf(paint.cell));
  parts.write({ frame, s: span, y: [low, low + high], t: proud, lean, roll: (hash(salt, 296) - 0.5) * fascia.roll, ...paint });
  if (FULL && DARK_MAKES.has(paint.cell.make)) pushLamps(parts, frame, span, low + high, proud, look);
}

function pushCloth(parts, frame, [from, to], base, { cloth }, salt, back) {
  const wide = Math.min(to - from - 0.3, lerp(cloth.width, hash(salt, 297)));
  const s0 = from + 0.15 + (to - from - 0.3 - wide) * hash(salt, 298);
  const low = base + lerp(cloth.low, hash(salt, 299));
  parts.write({ frame, s: [s0, s0 + wide], y: [low, low + wide / cloth.ratio], t: back + cloth.proud, roll: (hash(salt, 300) - 0.5) * cloth.roll, ...parts.signs.pick("cloths", salt) });
}

function pushUpper(parts, frame, [from, to], base, look, salt, count, back) {
  const upper = { ...look.upper, proud: back + look.upper.proud };
  if (hash(salt, 273) >= upper.share) return;
  const wide = (to - from) * lerp(upper.wide, hash(salt, 301));
  const s0 = from + (to - from - wide) * hash(salt, 302);
  const low = base + lerp(upper.low, hash(salt, 303));
  const paint = parts.signs.turn("boards", count + 13, salt + 31);
  const high = wide * lerp(upper.ratio, hash(salt, 304));
  if (FULL) pushBox(parts.body, frame, [s0, s0 + wide], [low, low + high], [back, upper.proud - 0.01], casingOf(paint.cell));
  parts.write({ frame, s: [s0, s0 + wide], y: [low, low + high], t: upper.proud, ...paint });
}

function pushTruss(parts, frame, at, y, [near, far], thick) {
  const share = Math.min(1, (far - near) / ((y[1] - y[0]) / 4));
  const cell = cropped(parts.signs.truss, [0, 0, share, 1]);
  parts.write({ frame, s: at, y, t: [near, far], thick: thick * 0.8, cell });
  [y[0] + 0.12, y[1] - 0.12].forEach((height) => pushFin(parts.body, frame, [at - 0.03, at + 0.03], [height - 0.03, height + 0.03], [near, far], IRON));
}

function pushBlade(parts, frame, at, base, top, { blade }, salt, count, back) {
  const wide = lerp(blade.width, hash(salt, 305));
  const low = base + lerp(blade.low, hash(salt, 306));
  const y = [low, Math.min(top, low + wide * lerp(blade.aspect, hash(salt, 271)))];
  if (y[1] - y[0] < wide * blade.least) return;
  const near = back + lerp(blade.out, hash(salt, 307) ** 2);
  const thick = lerp(blade.thick, hash(salt, 308));
  const paint = parts.signs.turn("blades", count, salt + 7);
  if (FULL) pushSlab(parts.body, frame, [at - thick / 2, at + thick / 2], y, [near, near + wide], casingOf(paint.cell));
  if (FULL && near > back + blade.trussFrom) pushTruss(parts, frame, at, y, [back, near], thick);
  parts.write({ frame, s: at, y, t: [near, near + wide], thick, ...paint });
}

function pushSideBox(parts, frame, at, base, { sideBox }, salt, back) {
  if (hash(salt, 309) >= sideBox.share) return;
  const tall = hash(salt, 310) < sideBox.tall;
  const wide = lerp(tall ? sideBox.tallWidth : sideBox.width, hash(salt, 311));
  const low = base + lerp(sideBox.low, hash(salt, 312));
  const y = [low, low + (tall ? wide * 1.5 : wide / 3.4)];
  const t = [back + sideBox.near, back + sideBox.near + wide];
  const paint = parts.signs.pick(tall ? "menus" : "small", salt + 5);
  if (FULL) pushSlab(parts.body, frame, [at - 0.07, at + 0.07], y, t, casingOf(paint.cell));
  if (FULL) pushFin(parts.body, frame, [at - 0.02, at + 0.02], [y[1] + 0.02, y[1] + 0.06], [0, t[1]], IRON);
  parts.write({ frame, s: at, y, t, thick: 0.14, ...paint });
}

function pushAwning(parts, frame, [from, to], base, { awning }, salt) {
  if (hash(salt, 313) >= awning.share) return;
  const reach = lerp(awning.reach, hash(salt, 314));
  const [high, low] = [base - 0.02, base - awning.fall];
  const main = tone(awning.colors[Math.floor(hash(salt, 315) * awning.colors.length)]);
  const { origin, along, out } = frame;
  const at = (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
  const normal = [out[0] * 0.35, 0.93, out[1] * 0.35];
  const stripes = FULL ? awning.stripes : 1;
  for (let band = 0; band < stripes; band += 1) {
    const [s0, s1] = [from + ((to - from) * band) / stripes, from + ((to - from) * (band + 1)) / stripes];
    const color = band % 2 && hash(salt, 316) < 0.6 ? tone(awning.pale) : main;
    const corners = [at(s0, high, 0), at(s1, high, 0), at(s1, low, reach), at(s0, low, reach)];
    pushPanel(parts.body, corners, normal, color);
    pushPanel(parts.body, [...corners].reverse(), normal.map((value) => -value), color.clone().multiplyScalar(0.5));
  }
  parts.write({ frame, s: [from, to], y: [low - awning.valance, low], t: reach, ...parts.signs.pick("valances", salt), lit: 0 });
}

function pushLed(parts, frame, [from, to], base, { led }, salt) {
  if (hash(salt, 317) >= led.share) return;
  const wide = Math.min(led.width, to - from - 0.5);
  const s0 = (from + to - wide) / 2;
  const y = [base - led.drop - led.high, base - led.drop];
  if (FULL) pushBox(parts.body, frame, [s0, s0 + wide], y, [0, led.proud - 0.01], IRON);
  const paint = parts.signs.pick("leds", salt);
  parts.write({ frame, s: [s0, s0 + wide], y, t: led.proud, ...paint, cell: cropped(paint.cell, [0, 0, 0.75, 1]), lit: 1 });
}

function pushStanding(parts, frame, [from, to], { standing }, salt) {
  if (hash(salt, 318) >= standing.share) return;
  const wide = lerp(standing.width, hash(salt, 319));
  const s0 = from + standing.edge + (to - from - standing.edge * 2 - wide) * hash(salt, 320);
  const y = [standing.foot, standing.foot + wide * 1.5];
  const paint = { ...parts.signs.pick("menus", salt + 9), lit: 0 };
  const back = { ...frame, along: [-frame.along[0], -frame.along[1]], out: [-frame.out[0], -frame.out[1]] };
  parts.write({ frame, s: [s0, s0 + wide], y, t: standing.out, lean: -standing.lean, ...paint });
  parts.write({ frame: back, s: [-s0 - wide, -s0], y, t: standing.lean * 2 - standing.out, lean: -standing.lean, ...paint });
  if (!FULL) return;
  [s0, s0 + wide].forEach((s) => pushBox(parts.body, frame, [s - 0.015, s + 0.015], [0, y[0] + 0.02], [standing.out - standing.lean * 2, standing.out], METAL));
}

function pushNote(parts, frame, [from], { note }, salt, arcade) {
  if (!FULL || hash(salt, 321) >= note.share) return;
  const wide = lerp(note.width, hash(salt, 322));
  const low = lerp(note.low, hash(salt, 323));
  const s0 = from + note.edge;
  parts.write({ frame, s: [s0, s0 + wide], y: [low, low + wide * 1.5], t: (arcade ? -arcade.depth : 0) + note.proud, roll: (hash(salt, 324) - 0.5) * note.roll, ...parts.signs.pick("notes", salt), lit: 0 });
}

function pushDoorFront(parts, frame, spans, unit, base, look, salt, count, back) {
  const span = spans[unit];
  const kind = hash(salt, 325);
  const { long, cloth, bare } = look.fascia.shares;
  if (kind < long && spans[unit + 1]) {
    pushFascia(parts, frame, [span[0], spans[unit + 1][1]], base, look, salt, parts.signs.turn("long", count, salt), { fascia: { ...look.fascia, ratio: look.fascia.longRatio }, back });
    return 2;
  }
  if (kind < long + cloth) pushCloth(parts, frame, span, base, look, salt, back);
  else if (kind > bare) pushFascia(parts, frame, span, base, look, salt, parts.signs.turn("boards", count, salt), { fascia: look.fascia, back });
  return 1;
}

// 見 docs/技術規範.md 第 9 節第 201 條「不被陽台與雨棚擋住」。
function clearOfSheds({ mid, normal }, sheds, look) {
  const { shedProbe, overShed } = look.fascia;
  const [x, z] = [mid[0] + normal[0] * shedProbe, mid[1] + normal[1] * shedProbe];
  return sheds.some(({ ring }) => insideRing(x, z, ring)) ? { ...look, fascia: { ...look.fascia, low: overShed } } : look;
}

function pushEdgeSigns(parts, { building, edge, edgeIndex }, look, arcade, first) {
  const frame = frameOf(edge);
  const units = unitsOf(edge);
  const width = edge.length / units;
  const base = arcade ? arcade.clear : CITY.levelHeight * 0.9;
  const top = building.levels * CITY.levelHeight - 0.2;
  const spans = Array.from({ length: units }, (_, unit) => [unit * width, (unit + 1) * width]);
  const back = standoffOf(building, edge);
  const place = placeOf(edge);
  if (place) pushPlaced(parts, frame, place, back, building.index * 97);
  const free = spans.map((span) => (isCleared(place, span) ? null : span));
  let covered = 0;
  spans.forEach((span, unit) => {
    const salt = building.index * 97 + edgeIndex * 13 + unit;
    const count = first + unit;
    if (!free[unit]) return;
    if (building.levels >= 2 && covered <= unit) covered = unit + pushDoorFront(parts, frame, free, unit, base, look, salt, count, back);
    if (building.levels >= 3) pushUpper(parts, frame, span, base + CITY.levelHeight, look, salt, count, back);
    if (building.levels >= 2 && hash(salt, 272) < look.blade.share) pushBlade(parts, frame, span[0] + 0.12, base, top, look, salt, count, back);
    if (building.levels >= 4 && hash(salt, 326) < look.blade.second) pushBlade(parts, frame, span[0] + width * 0.55, base + CITY.levelHeight, top, look, salt + 3, count + 9, back);
    pushSideBox(parts, frame, span[1] - 0.25, base, look, salt, back);
    pushAwning(parts, frame, span, base, look, salt);
    pushLed(parts, frame, span, base, look, salt);
    pushStanding(parts, frame, span, look, salt);
    pushNote(parts, frame, span, look, salt, arcade);
  });
  return first + units;
}

const alongStreet = (fronts) => [...fronts].sort((p, q) => p.street.localeCompare(q.street) || p.edge.mid[0] + p.edge.mid[1] - q.edge.mid[0] - q.edge.mid[1]);

export function pushShopSigns(parts, { fronts, sheds }, look, arcade) {
  alongStreet(fronts).reduce((count, front) => pushEdgeSigns(parts, front, clearOfSheds(front.edge, sheds, look.signs), arcade, count), 0);
}
