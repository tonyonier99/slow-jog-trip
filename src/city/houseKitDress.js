import * as THREE from "three";
import { CITY, DETAIL } from "./cityConfig.js";
import { METAL_SCANNED } from "./metalScanConfig.js";
import { HOUSE_KIT as K } from "./houseKitConfig.js";
import { baysOf } from "./facadeLayout.js";
import { frameOf as frameOfEdge } from "./detailBuffers.js";
import { hash } from "./planMath.js";
import { isBlankEdge } from "./edgeWindows.js";
import { QUALITY } from "../quality.js";
import { pushModel, pushTiledBox, pushTiledPanel, pushTwoSided, tileOf } from "./houseKitParts.js";
import { WEAR } from "./houseFrontConfig.js";
import { HOUSE_PARTS_ON } from "./houseParts/partConfig.js";
import { dressLoose, dressRoller } from "./houseParts/houseWalls.js";

const FULL = QUALITY.id === "high";
const AC = CITY.kitAc ?? (FULL ? "ac" : "acLow");
const tone = (hex) => new THREE.Color(hex);
const WHITE = tone(0xffffff);
const pickTone = (list, seed, salt) => tone(list[Math.floor(hash(seed, salt) * list.length)]);
const atFrame = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const outOf = (frame) => [frame.out[0], 0, frame.out[1]];
const sideOf = (frame) => [frame.along[0], 0, frame.along[1]];

const SIZES = new WeakMap();

function measure(position) {
  const span = (axis) => {
    const values = position.filter((_, index) => index % 3 === axis);
    return Math.max(...values) - Math.min(...values);
  };
  return Object.freeze({ width: span(0), height: span(1) });
}

export function sizeOf(kit, name) {
  const model = kit.models[name];
  if (!SIZES.has(model)) SIZES.set(model, measure(model.position));
  return SIZES.get(model);
}

function pushSlope(kit, frame, [from, to], [top, drop, reach], color, tile) {
  const at = atFrame(frame);
  const slope = Math.hypot(drop, reach);
  const out = outOf(frame);
  const up = [(out[0] * drop) / slope, reach / slope, (out[2] * drop) / slope];
  const points = [at(from, top, 0), at(to, top, 0), at(to, top - drop, reach), at(from, top - drop, reach)];
  const uvs = [[from, 0], [to, 0], [to, slope], [from, slope]];
  pushTiledPanel(kit, points, up, color, tile, uvs);
  pushTiledPanel(kit, points, up.map((value) => -value), color.clone().multiplyScalar(DETAIL.hood.underShade), tileOf(kit, "paint"), uvs);
}

export function kitFrame(kit, frame, rect, light) {
  const { thick, depth, sillDepth, sillDrop, mullion } = DETAIL.frame;
  const tile = tileOf(kit, light ? K.frame.light : K.frame.dark);
  const middle = (rect.left + rect.right) / 2;
  pushTiledBox(kit, frame, [rect.left - thick, rect.right + thick], [rect.high, rect.high + thick], [0, depth], WHITE, tile);
  pushTiledBox(kit, frame, [rect.left - thick * 2, rect.right + thick * 2], [rect.low - sillDrop, rect.low], [0, sillDepth], WHITE, tileOf(kit, "concrete"));
  pushTiledBox(kit, frame, [rect.left - thick, rect.left], [rect.low, rect.high], [0, depth], WHITE, tile);
  pushTiledBox(kit, frame, [rect.right, rect.right + thick], [rect.low, rect.high], [0, depth], WHITE, tile);
  pushTiledBox(kit, frame, [middle - mullion, middle + mullion], [rect.low, rect.high], [0, depth / 2], WHITE, tile);
}

export function kitCage(kit, frame, rect, seed) {
  const { depth, margin, lightShare, hoodRise, hoodReach, plate, hoodTints } = K.cage;
  const [l, r, b, t] = [rect.left - margin, rect.right + margin, rect.low - margin, rect.high + margin];
  const grille = tileOf(kit, hash(seed, K.salts.cageTone) < lightShare ? "grilleWhite" : "grilleDark");
  const at = atFrame(frame);
  pushTwoSided(kit, [at(l, b, depth), at(r, b, depth), at(r, t, depth), at(l, t, depth)], outOf(frame), WHITE, grille, [[l, b], [r, b], [r, t], [l, t]]);
  [l, r].forEach((s) => pushTwoSided(kit, [at(s, b, 0), at(s, b, depth), at(s, t, depth), at(s, t, 0)], sideOf(frame), WHITE, grille, [[0, b], [depth, b], [depth, t], [0, t]]));
  pushTiledBox(kit, frame, [l, r], [b - plate, b], [0, depth], WHITE, tileOf(kit, "galvanized"));
  pushSlope(kit, frame, [l - margin, r + margin], [t + hoodRise, hoodRise, depth + hoodReach], pickTone(hoodTints, seed, K.salts.hoodTone), tileOf(kit, K.hood.tile));
}

function coolerSpot(rect, { width, height }, place) {
  if (place === "side") return [rect.right + K.cooler.side.gap + width / 2, rect.low + K.cooler.side.lift];
  const top = place === "high" ? rect.high + K.cooler.drop + height : rect.low - K.cooler.drop;
  return [rect.right - width / 2, top - height];
}

export function kitCooler(kit, frame, rect, seed, place = "low") {
  const name = AC;
  const size = sizeOf(kit, name);
  const [middle, bottom] = coolerSpot(rect, size, place);
  pushModel(kit, name, frame, [middle, bottom, K.cooler.gap], pickTone(K.cooler.tints, seed, K.salts.coolerTone));
  if (CITY.houseKit) pushDrip(kit, frame, middle, bottom, size.width, seed);
}

function pushDrip(kit, frame, middle, top, width, seed) {
  const { tile: name, widen, proud, shade, edge } = { ...WEAR.stain, ...(CITY.coolerStain ?? {}) };
  const length = CITY.coolerDrip ?? WEAR.stain.length;
  const tile = tileOf(kit, name);
  const reach = length[0] + (length[1] - length[0]) * hash(seed, WEAR.salts.stain);
  const [from, to, low] = [middle - (width * widen) / 2, middle + (width * widen) / 2, top - reach];
  const at = atFrame(frame);
  const [u0, u1] = [edge * tile.meters, (1 - edge) * tile.meters];
  pushTiledPanel(kit, [at(from, low, proud), at(to, low, proud), at(to, top, proud), at(from, top, proud)], outOf(frame), WHITE.clone().multiplyScalar(shade), tile, [[u0, u0], [u1, u0], [u1, u1], [u0, u1]]);
}

export function kitHood(kit, frame, rect, color) {
  const { rise, reach, drop, margin, lip } = DETAIL.hood;
  const [from, to, top] = [rect.left - margin, rect.right + margin, rect.high + rise];
  pushSlope(kit, frame, [from, to], [top, drop, reach], color, tileOf(kit, K.hood.tile));
  pushTiledBox(kit, frame, [from, to], [top - drop - lip, top - drop], [reach - lip, reach], color, tileOf(kit, K.hood.tile));
}

const coolerPlace = (share) => share.coolerSide === true ? "side" : share.coolerHigh === true ? "high" : "low";

export function kitWindow(kit, frame, rect, traits, roll) {
  kitFrame(kit, frame, rect, traits.lightFrame);
  if (traits.hood && roll > DETAIL.hood.skip) kitHood(kit, frame, rect, traits.hood);
  if (traits.cage && roll < traits.share.cageBays) kitCage(kit, frame, rect, Math.floor(roll * 1e6));
  else if (!traits.balcony && roll > 1 - traits.share.cooler) kitCooler(kit, frame, rect, Math.floor(roll * 1e6), coolerPlace(traits.share));
}

function pushRailing(kit, frame, span, floor, depth) {
  const { rail, post } = K.balcony;
  const at = atFrame(frame);
  const railing = tileOf(kit, K.balcony.railTile);
  const t = depth - post / 2;
  pushTwoSided(kit, [at(span[0], floor, t), at(span[1], floor, t), at(span[1], floor + rail, t), at(span[0], floor + rail, t)], outOf(frame), WHITE, railing, [[span[0], 0], [span[1], 0], [span[1], 1], [span[0], 1]]);
  span.forEach((s) => pushTwoSided(kit, [at(s, floor, 0), at(s, floor, t), at(s, floor + rail, t), at(s, floor + rail, 0)], sideOf(frame), WHITE, railing, [[0, 0], [t, 0], [t, 1], [0, 1]]));
  span.forEach((s) => pushTiledBox(kit, frame, [s - post / 2, s + post / 2], [floor, floor + rail], [t - post / 2, t + post / 2], WHITE, tileOf(kit, "aluminum")));
}

function pushParapetWall(kit, frame, span, floor, depth, wall) {
  const { rail, cap } = K.balcony;
  const thick = DETAIL.balcony.panel;
  const tile = tileOf(kit, K.balcony.wallTile);
  pushTiledBox(kit, frame, span, [floor, floor + rail], [depth - thick, depth], wall, tile);
  span.forEach((s, index) => pushTiledBox(kit, frame, index === 0 ? [s, s + thick] : [s - thick, s], [floor, floor + rail], [0, depth - thick], wall, tile));
  pushTiledBox(kit, frame, [span[0] - cap / 2, span[1] + cap / 2], [floor + rail, floor + rail + cap / 2], [-cap / 2 + depth - thick, depth + cap / 2], WHITE, tileOf(kit, K.balcony.slabTile));
}

export function kitBalcony(kit, frame, length, storey, traits, seed, depth = DETAIL.balcony.depth) {
  const { slab, inset } = DETAIL.balcony;
  const floor = storey * CITY.levelHeight;
  const span = [inset, length - inset];
  pushTiledBox(kit, frame, span, [floor - slab, floor], [0, depth], WHITE, tileOf(kit, K.balcony.slabTile));
  if (hash(seed, K.salts.solid) < K.balcony.solidShare) pushParapetWall(kit, frame, span, floor, depth, traits.wall);
  else pushRailing(kit, frame, span, floor, depth);
  const at = inset + DETAIL.balcony.inset + sizeOf(kit, "acLow").width / 2;
  if (HOUSE_PARTS_ON) dressLoose(kit, frame, { part: "acC", s: at, y: floor, t: K.cooler.gap });
  else pushModel(kit, AC, frame, [at, floor, K.cooler.gap], WHITE);
}

export function kitAwning(kit, edge, frame, color) {
  const { top, drop, reach, valance, inset } = DETAIL.awning;
  const span = [inset, edge.length - inset];
  pushSlope(kit, frame, span, [top, drop, reach], color, tileOf(kit, K.awning.tile));
  pushTiledBox(kit, frame, span, [top - drop - valance, top - drop], [reach - 0.02, reach], color, tileOf(kit, "paint"));
}

export function kitPipe(kit, building) {
  const edge = building.edges.find((candidate) => candidate.faces && !isBlankEdge(building, candidate));
  if (!edge) return;
  const { size, inset, gap, tile, tints, elbow } = K.pipe;
  const frame = { origin: edge.a, along: [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length], out: edge.normal };
  const roof = building.levels * CITY.levelHeight;
  const color = pickTone(tints, building.index, K.salts.pipeTone);
  pushTiledBox(kit, frame, [inset, inset + size], [0, roof - elbow], [gap, gap + size], color, tileOf(kit, tile));
  pushTiledBox(kit, frame, [inset, inset + size], [roof - elbow, roof - elbow + size], [0, gap + size], color, tileOf(kit, tile));
}

export function kitTank(kit, [x, z], base) {
  if (HOUSE_PARTS_ON) return dressLoose(kit, { origin: [x, z], along: [1, 0], out: [0, 1] }, { part: "tank", s: 0, y: base, turn: hash(Math.floor(x * 10), Math.floor(z * 10)) * Math.PI * 2 });
  pushModel(kit, K.tank.model, { origin: [x, z], along: [1, 0], out: [0, 1] }, [0, base, 0], WHITE);
}

export function kitStandTank(kit, [x, z], base, legs) {
  kitTank(kit, [x, z], base + legs - K.tank.legs);
}

export function kitHouseBalcony(kit, building, edge, storey, depth) {
  const traits = { wall: tone(building.tone) };
  kitBalcony(kit, frameOfEdge(edge), edge.length, storey, traits, building.index * 7 + storey, depth);
}

export function kitRoller(kit, edge, [s0, width, height], roll) {
  const frame = frameOfEdge(edge);
  const seed = Math.floor(roll * 1e6);
  pushDoor(kit, frame, [s0, s0 + width], pickTone(K.door.tints, seed, K.salts.doorTone), height);
  const side = s0 + width + K.door.guide.width;
  pushMeter(kit, frame, [side, Math.min(edge.length, side + K.meter.span)], seed);
}

function unitsOf(edge) {
  const units = edge.rowUnits ?? Math.max(1, Math.round(edge.length / (CITY.unitWidth ?? K.door.unitWidth)));
  return { units, width: edge.length / units };
}

function pushPull(kit, frame, middle, proud) {
  const { size, lift, deep } = K.door.pull;
  pushTiledBox(kit, frame, [middle - size[0] / 2, middle + size[0] / 2], [lift, lift + size[1]], [proud, proud + deep], WHITE, tileOf(kit, "darkFrame"));
}

function pushDoor(kit, frame, [from, to], color, height = K.door.height) {
  const { proud, housing, guide } = K.door;
  if (HOUSE_PARTS_ON) return dressRoller(kit, frame, [from, to], height, color);
  pushTiledBox(kit, frame, [from, to], [0, height], [0, proud], color, tileOf(kit, K.door.tile));
  pushTiledBox(kit, frame, [from - housing.widen, to + housing.widen], [height, height + housing.height], [0, housing.depth], color, tileOf(kit, K.door.housingTile));
  [from - guide.width, to].forEach((s) => pushTiledBox(kit, frame, [s, s + guide.width], [0, height], [0, guide.depth], WHITE, tileOf(kit, K.door.housingTile)));
  if (METAL_SCANNED) pushPull(kit, frame, (from + to) / 2, proud);
}

function pushMeter(kit, frame, [from, to], seed) {
  const { width } = sizeOf(kit, "meter");
  if (to - from < width + K.meter.from || hash(seed, K.salts.meter) > K.meter.share) return;
  if (HOUSE_PARTS_ON) dressLoose(kit, frame, { part: "meters", s: (from + to) / 2, y: K.meter.lift });
  else pushModel(kit, "meter", frame, [(from + to) / 2, K.meter.lift, 0], WHITE);
}

export function kitHomeFront(kit, building, edge, frame) {
  const { units, width } = unitsOf(edge);
  if (width < K.door.minUnit) return;
  for (let unit = 0; unit < units; unit += 1) {
    const seed = building.index * 13 + unit;
    const from = unit * width;
    if (hash(seed, K.salts.door) < K.door.share) pushDoor(kit, frame, [from + width * K.door.left, from + width * K.door.right], pickTone(K.door.tints, seed, K.salts.doorTone));
    pushMeter(kit, frame, [from + width * K.door.right + K.door.guide.width, from + width], seed);
  }
}

export function kitShopFront(kit, building, edge, frame) {
  const bays = baysOf(edge.length);
  const { low, share } = K.door.shopRaise;
  const top = CITY.levelHeight * K.door.shopTop;
  for (let bay = 0; bay < bays.count; bay += 1) {
    const seed = building.index * 17 + bay;
    const [from, to] = [bay * bays.width + bays.width * K.door.shopInset, (bay + 1) * bays.width - bays.width * K.door.shopInset];
    const color = pickTone(K.door.tints, seed, K.salts.doorTone);
    pushTiledBox(kit, frame, [from, to], [top, top + K.door.housing.height], [0, K.door.housing.depth], color, tileOf(kit, K.door.housingTile));
    if (hash(seed, K.salts.raise) < share) pushTiledBox(kit, frame, [from, to], [low + hash(seed, K.salts.raise + 1) * (top - low), top], [0, K.door.proud], color, tileOf(kit, K.door.tile));
  }
}
