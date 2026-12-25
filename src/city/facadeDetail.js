import * as THREE from "three";
import { CITY, DETAIL, FACADE } from "./cityConfig.js";
import { createDetailBuffers, detailMesh, frameOf, pushBox, pushPanel, tiledMeshes } from "./detailBuffers.js";
import { STYLE, roofOf } from "./districts/index.js";
import { pushExtras } from "./facadeExtras.js";
import { pushCoolerFace, pushHood, pushRoofExtras, pushTankOnHut } from "./facadeKit.js";
import { createDetailOut } from "./detailOut.js";
import { hasArcade } from "./arcade.js";
import { createLabelSheet } from "./labels.js";
import { baysOf, windowRect } from "./facadeLayout.js";
import { ROW, rowBays, rowOpening } from "./rowLayout.js";
import { hash, insideRing } from "./planMath.js";
import { QUALITY } from "../quality.js";
import { rampOf } from "./rampRoof.js";
import { createSignGlowMaterial } from "./signGlow.js";
import { createKitBuffers, hinted, houseMesh } from "./houseKitParts.js";
import { splitByFacing } from "./kitSplit.js";
import { kitAwning, kitBalcony, kitHomeFront, kitPipe, kitShopFront, kitTank, kitWindow } from "./houseKitDress.js";
import { HOUSE_KIT } from "./houseKitConfig.js";
import { pushGroundKit } from "./groundKit.js";
import { pushStreetSigns } from "./streetSigns.js";
import { pushRooftop } from "./rooftopKit.js";
import { liftMarked, markOf, storeyLift } from "./storeyLift.js";
import { edgeOpening, isBlankEdge } from "./edgeWindows.js";
import { pushCampusModels } from "./campusModels.js";
import { pushOldTown } from "./oldTownKit.js";
import { dressEdge, dressWindow, partsFor } from "./houseParts/houseWalls.js";

const FULL = QUALITY.id === "high";

const tone = (hex) => new THREE.Color(hex);
const COLORS = Object.freeze({
  lightFrame: tone(DETAIL.colors.lightFrame),
  darkFrame: tone(DETAIL.colors.darkFrame),
  unit: tone(DETAIL.colors.unit),
  metal: tone(DETAIL.colors.metal),
  pipe: tone(DETAIL.colors.pipe),
  concrete: tone(DETAIL.colors.concrete),
  steel: tone(DETAIL.colors.steel),
  shutters: DETAIL.colors.shutters.map(tone),
  awnings: DETAIL.colors.awnings.map(tone),
});
const TRIM = Object.freeze({
  coolerPlate: 0.04,
  cageRail: 0.03,
  julietOverhang: 0.1,
  balconyUnit: Object.freeze({ from: 0.4, to: 1.2, height: 0.6, front: 0.25, back: 0.6 }),
  awningStandoff: 0.02,
  awningUnderShade: 0.6,
  valanceThick: 0.02,
  hutDoor: 0.01,
});
const pick = (list, index, salt) => list[Math.floor(hash(index, salt) * list.length)];
const HOOD_ROLL = DETAIL.hood.skip;

function traitsOf(building) {
  const share = { ...CITY.detail, ...(building.district?.detail ?? {}), ...(building.named?.detail ?? {}) };
  const canopies = (building.named?.canopies ?? building.district?.canopies)?.map(tone);
  return {
    share,
    awnings: canopies ?? COLORS.awnings,
    hood: FULL && hash(building.index, 36) < (share.hood ?? 0) ? pick(canopies ?? COLORS.awnings, building.index, 37) : null,
    frame: building.opening.lightFrame ? COLORS.lightFrame : COLORS.darkFrame,
    lightFrame: building.opening.lightFrame,
    balcony: building.levels >= DETAIL.balcony.fromLevels && hash(building.index, 31) < share.balcony,
    cage: hash(building.index, 32) < share.cage,
    juliet: hash(building.index, 33) < share.juliet,
    shutter: hash(building.index, 34) < share.shutter ? pick(COLORS.shutters, building.index, 35) : null,
    wall: tone(building.tone),
    parts: partsFor(building),
  };
}

function pushFrame(buffers, frame, rect, color) {
  const { thick, depth, sillDepth, sillDrop, mullion } = DETAIL.frame;
  pushBox(buffers, frame, [rect.left - thick, rect.right + thick], [rect.high, rect.high + thick], [0, depth], color);
  pushBox(buffers, frame, [rect.left - thick * 2, rect.right + thick * 2], [rect.low - sillDrop, rect.low], [0, sillDepth], color);
  pushBox(buffers, frame, [rect.left - thick, rect.left], [rect.low, rect.high], [0, depth], color);
  pushBox(buffers, frame, [rect.right, rect.right + thick], [rect.low, rect.high], [0, depth], color);
  const middle = (rect.left + rect.right) / 2;
  pushBox(buffers, frame, [middle - mullion, middle + mullion], [rect.low, rect.high], [0, depth / 2], color);
}

function pushCooler(buffers, frame, rect) {
  const { width, height, depth, gap, drop } = DETAIL.cooler;
  const top = rect.low - drop;
  pushBox(buffers, frame, [rect.right - width, rect.right], [top - height, top], [gap, gap + depth], COLORS.unit);
  if (FULL) pushCoolerFace(buffers, frame, [rect.right - width, rect.right], [top - height, top], gap + depth);
  pushBox(buffers, frame, [rect.right - width, rect.right], [top - height - TRIM.coolerPlate, top - height], [0, gap + depth], COLORS.metal);
}

function pushBars(buffers, frame, [from, to], [low, high], offset, count, color) {
  const { bar } = DETAIL.cage;
  pushBox(buffers, frame, [from, to], [high - bar, high], [offset - bar, offset], color);
  pushBox(buffers, frame, [from, to], [low, low + bar], [offset - bar, offset], color);
  for (let index = 0; index <= count; index += 1) {
    const at = from + ((to - from - bar) * index) / count;
    pushBox(buffers, frame, [at, at + bar], [low, high], [offset - bar, offset], color);
  }
}

function pushCage(buffers, frame, rect) {
  const { depth, bars, margin } = DETAIL.cage;
  const span = [rect.left - margin, rect.right + margin];
  pushBars(buffers, frame, span, [rect.low - margin, rect.high + margin], depth, bars, COLORS.metal);
  pushBox(buffers, frame, span, [rect.low - margin - TRIM.cageRail, rect.low - margin], [0, depth], COLORS.metal);
  pushBox(buffers, frame, span, [rect.high + margin, rect.high + margin + TRIM.cageRail], [0, depth], COLORS.metal);
}

function pushShutters(buffers, frame, rect, color) {
  const { width, depth } = DETAIL.shutter;
  const edge = DETAIL.frame.thick;
  pushBox(buffers, frame, [rect.left - edge - width, rect.left - edge], [rect.low, rect.high], [0, depth], color);
  pushBox(buffers, frame, [rect.right + edge, rect.right + edge + width], [rect.low, rect.high], [0, depth], color);
}

function pushWindow(buffers, frame, rect, traits, roll) {
  if (buffers.kit && traits.parts) return dressWindow(buffers.kit, frame, rect, traits, roll);
  if (buffers.kit) return kitWindow(buffers.kit, frame, rect, traits, roll);
  pushFrame(buffers, frame, rect, traits.frame);
  if (traits.shutter) pushShutters(buffers, frame, rect, traits.shutter);
  if (traits.juliet) pushBars(buffers, frame, [rect.left - TRIM.julietOverhang, rect.right + TRIM.julietOverhang], [rect.low, rect.low + DETAIL.juliet.height], DETAIL.juliet.depth, DETAIL.juliet.bars, COLORS.darkFrame);
  if (traits.hood && roll > HOOD_ROLL) pushHood(buffers, frame, rect, traits.hood);
  if (traits.cage && roll < traits.share.cageBays) pushCage(buffers, frame, rect);
  else if (!traits.balcony && roll > 1 - traits.share.cooler) pushCooler(buffers, frame, rect);
}

function pushBalcony(buffers, frame, length, storey, traits, seed) {
  if (buffers.kit) return kitBalcony(buffers.kit, frame, length, storey, traits, seed);
  const { depth, slab, rail, panel, inset } = DETAIL.balcony;
  const floor = storey * CITY.levelHeight;
  const span = [inset, length - inset];
  pushBox(buffers, frame, span, [floor - slab, floor], [0, depth], COLORS.concrete);
  pushBox(buffers, frame, span, [floor, floor + rail], [depth - panel, depth], traits.wall);
  pushBox(buffers, frame, [inset, inset + panel], [floor, floor + rail], [0, depth], traits.wall);
  pushBox(buffers, frame, [length - inset - panel, length - inset], [floor, floor + rail], [0, depth], traits.wall);
  const unit = TRIM.balconyUnit;
  pushBox(buffers, frame, [inset + unit.from, inset + unit.to], [floor, floor + unit.height], [unit.front, unit.back], COLORS.unit);
}

function pushAwning(buffers, edge, frame, color) {
  if (buffers.kit) return kitAwning(buffers.kit, edge, frame, color);
  const { top, drop, reach, valance, inset } = DETAIL.awning;
  const at = (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  const [from, to] = [inset, edge.length - inset];
  const tilt = Math.hypot(drop, reach);
  const normal = [(frame.out[0] * drop) / tilt, reach / tilt, (frame.out[1] * drop) / tilt];
  const off = TRIM.awningStandoff;
  pushPanel(buffers, [at(from, top, off), at(to, top, off), at(to, top - drop, reach), at(from, top - drop, reach)], normal, color);
  pushPanel(buffers, [at(from, top - drop, reach), at(to, top - drop, reach), at(to, top, off), at(from, top, off)], normal.map((value) => -value), color.clone().multiplyScalar(TRIM.awningUnderShade));
  pushBox(buffers, frame, [from, to], [top - drop - valance, top - drop], [reach - TRIM.valanceThick, reach], color);
}

function pushBlades(buffers, building, edge, frame) {
  const { share, thick, out, from, reach, colors } = ROW.blade;
  const target = buffers.glow ?? buffers;
  const top = from + (building.levels * CITY.levelHeight - from) * reach;
  if (building.levels < 2 || !edge.shop) return;
  const width = edge.length / edge.rowUnits;
  for (let unit = 0; unit < edge.rowUnits; unit += 1) {
    if (hash(building.index * 7 + unit, 90) >= share) continue;
    const at = unit * width + thick * 2;
    pushBox(target, frame, [at, at + thick], [from, top], out, tone(pick(colors, building.index + unit, 91)));
  }
}

function pushArcadeLamps(buffers, edge, frame) {
  const { every, size, color } = ROW.arcadeLamps;
  const count = Math.floor(edge.length / every);
  const depth = CITY.arcade.depth;
  for (let index = 0; index < count; index += 1) {
    const at = (index + 0.5) * every;
    pushBox(buffers, frame, [at - size[0] / 2, at + size[0] / 2], [CITY.arcade.clear - size[1], CITY.arcade.clear - 0.01], [-depth / 2 - size[2] / 2, -depth / 2 + size[2] / 2], tone(color));
  }
}

function pushShopGlow(buffers, edge, frame) {
  const { bay, gap, low, high, inset, color } = ROW.shopGlow;
  const count = Math.max(1, Math.floor(edge.length / bay));
  const pitch = edge.length / count;
  const back = -CITY.arcade.depth + inset;
  for (let index = 0; index < count; index += 1) {
    pushBox(buffers, frame, [index * pitch + gap / 2, (index + 1) * pitch - gap / 2], [low, high], [back, back + 0.02], tone(color));
  }
}

function pushEdge(buffers, building, edge, edgeIndex, traits) {
  const bays = rowBays(edge.length, edge.rowUnits ?? 0) ?? baysOf(edge.length);
  if (bays.count < 1) return;
  const frame = frameOf(edge);
  if (FULL && edge.rowUnits && !buffers.kit) pushBlades(buffers, building, edge, frame);
  const opening = edgeOpening(building, edge);
  for (let storey = 1; storey < Math.min(building.levels, DETAIL.frameLevels); storey += 1) {
    if (building.district?.windows === false || building.named?.windows === false || isBlankEdge(building, edge)) continue;
    for (let bay = 0; bay < bays.count; bay += 1) pushWindow(buffers, frame, windowRect(bay, storey, bays, rowOpening(opening, bay, bays, building.variant)), traits, hash(building.index * 13 + bay, storey + 40 + edgeIndex));
    if (traits.balcony && edge.length >= DETAIL.balcony.minLength) pushBalcony(buffers, frame, edge.length, storey, traits, building.index * 31 + storey);
  }
  const arcade = CITY.arcade?.streets ? hasArcade(edge) : Boolean(CITY.arcade) && edge.length >= CITY.arcade.minLength;
  const grounded = Boolean(buffers.kit) && pushGroundKit(buffers.kit, building, edge, arcade);
  if (arcade && buffers.glow && ROW?.arcadeLamps) pushArcadeLamps(buffers.glow, edge, frame);
  if (arcade && buffers.shopGlow && !grounded && building.named?.signs !== false) pushShopGlow(buffers.shopGlow, edge, frame);
  if (edge.shop && !arcade && hash(building.index, 50 + edgeIndex) < traits.share.awning) pushAwning(buffers, edge, frame, pick(traits.awnings, building.index, 51 + edgeIndex));
  if (buffers.kit && building.named?.signs !== false) pushStreetSigns(buffers.kit, building, edge, frame, arcade);
  if (buffers.kit && !grounded && STYLE.districts.length === 0) pushKitFront(buffers.kit, building, edge, frame, arcade);
}

const FRONTS = new WeakMap();

function frontOf(building) {
  if (!FRONTS.has(building)) {
    const open = building.edges.filter((edge) => edge.faces || edge.open);
    const longest = (best, edge) => (edge.length > (best?.length ?? 0) ? edge : best);
    FRONTS.set(building, building.edges.filter((edge) => edge.faces).reduce(longest, null) ?? open.reduce(longest, null));
  }
  return FRONTS.get(building);
}

function pushKitFront(kit, building, edge, frame, arcade) {
  if (arcade || (!edge.faces && frontOf(building) !== edge)) return;
  if (edge.shop) kitShopFront(kit, building, edge, frame);
  else if (HOUSE_KIT.homeUses.includes(building.use)) kitHomeFront(kit, building, edge, frame);
}

function pushRoofKit(buffers, building, share) {
  const pitched = roofOf(building) !== null;
  const [x, z] = building.center;
  if (pitched || !insideRing(x, z, building.ring)) return;
  if (buffers.kit && pushRooftop(buffers.kit, building, share)) return;
  if (hinted(buffers, roofTin(building), () => pushRoofExtras(buffers, building, share))) return;
  const { hut } = DETAIL.roof;
  if (building.district?.roofKit === false || hash(building.index, 60) > DETAIL.roof.share) return;
  const roof = building.levels * CITY.levelHeight;
  const frame = { origin: [x, z], along: [1, 0], out: [0, 1] };
  pushBox(buffers, frame, [-hut[0] / 2, hut[0] / 2], [roof, roof + hut[1]], [-hut[2] / 2, hut[2] / 2], COLORS.concrete);
  pushBox(buffers, frame, [-hut[0] / 2, hut[0] / 2], [roof, roof + hut[1]], [-hut[2] / 2, -hut[2] / 2 + TRIM.hutDoor], COLORS.concrete);
  if (share.tank && buffers.kit) kitTank(buffers.kit, [x, z], roof + hut[1]);
  else if (share.tank) pushTankOnHut(buffers, [x, z], roof + hut[1], COLORS.steel);
}

const roofTin = (building) => (hash(building.index, HOUSE_KIT.salts.rust) < HOUSE_KIT.shed.rustShare ? HOUSE_KIT.shed.rustTile : HOUSE_KIT.shed.wallTile);

function pushPipe(buffers, building) {
  if (buffers.kit) return kitPipe(buffers.kit, building);
  const edge = building.edges.find((candidate) => candidate.faces && !isBlankEdge(building, candidate));
  if (!edge) return;
  const { inset, size } = DETAIL.pipe;
  pushBox(buffers, frameOf(edge), [inset, inset + size], [0, building.levels * CITY.levelHeight], [0, size], COLORS.pipe);
}

function pushWear(kit, building) {
  building.edges.forEach((edge, index) => {
    const open = Boolean(edge.shop) || Boolean(edge.arcade) || hasArcade(edge);
    dressEdge(kit, frameOf(edge), { length: edge.length, roof: building.levels * CITY.levelHeight, levelHeight: CITY.levelHeight, levels: building.levels, front: Boolean(edge.faces) && !isBlankEdge(building, edge), open, seed: building.index * 19 + index });
  });
}

export function createDetailMaterial() {
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: DETAIL.roughness, metalness: DETAIL.metalness });
}

const dressed = (edge, building) => edge.faces || (FULL && CITY.openSides === true && Boolean(building.named) && edge.open);

const positionsOf = (buffers) => [buffers, buffers.glow, buffers.shopGlow, buffers.kit, ...buffers.tiled.values()].filter(Boolean).map((part) => part.position);

function pushBuilding(buffers, building) {
  if (building.named?.ownFaces) {
    pushCampusModels(buffers, building, building.named.fine ?? []);
    return;
  }
  if (!building.storeys) {
    pushPlainBuilding(buffers, building);
    return;
  }
  const marks = markOf(positionsOf(buffers));
  pushPlainBuilding(buffers, building);
  liftMarked(positionsOf(buffers), marks, storeyLift(building));
}

function pushPlainBuilding(buffers, building) {
  if (building.named?.cladOver) return;
  if ((!FULL && building.named?.lowDetail === false) || rampOf(building)) return;
  const traits = traitsOf(building);
  building.edges.forEach((edge, edgeIndex) => {
    if (dressed(edge, building) && edge.length >= FACADE.bay) pushEdge(buffers, building, edge, edgeIndex, traits);
  });
  if (buffers.kit && traits.parts) pushWear(buffers.kit, building);
  else if (building.district?.roofKit !== false) pushPipe(buffers, building);
  pushExtras(buffers, building, traits.balcony);
  pushRoofKit(buffers, building, traits.share);
  if (FULL && buffers.kit && building.named?.oldTown) pushOldTown(buffers.kit, building);
}

const inside = ([x, z], [x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const named = (buildings, split) => !split.names || buildings.some((building) => split.names.includes(building.name));
const placed = (buildings, split) => !split.within || buildings.some((building) => split.within.some((box) => inside(building.center, box)));
const splitFor = (buildings) => (CITY.kitSplit && named(buildings, CITY.kitSplit) && placed(buildings, CITY.kitSplit) ? CITY.kitSplit : null);

export function startFacadeDetail(buildings, material, labels, probe, roofs, house = null) {
  const sheet = createLabelSheet();
  const obstacles = [];
  const kit = house ? { kit: createKitBuffers(house), hints: [] } : {};
  const buffers = { ...createDetailBuffers(), ...createDetailOut(sheet, labels, obstacles, probe), ...(ROW?.blade?.glow ? { glow: createDetailBuffers() } : {}), ...(ROW?.shopGlow ? { shopGlow: createDetailBuffers() } : {}), ...kit };
  let next = 0;
  return {
    advance(deadline) {
      do {
        if (next < buildings.length) pushBuilding(buffers, buildings[next]);
        next += 1;
      } while (next < buildings.length && performance.now() < deadline);
      return next >= buildings.length;
    },
    finish() {
      const group = new THREE.Group();
      group.add(...(house ? splitByFacing(houseMesh(buffers, house.material), splitFor(buildings)) : [detailMesh(buffers, material)]), ...tiledMeshes(buffers, roofs));
      if (buffers.glow?.position.length > 0) group.add(detailMesh(buffers.glow, createSignGlowMaterial(ROW.blade.glow)));
      if (buffers.shopGlow?.position.length > 0) group.add(detailMesh(buffers.shopGlow, createSignGlowMaterial(ROW.shopGlow.material)));
      if (labels && !sheet.isEmpty()) group.add(sheet.mesh(labels.material));
      return { object: group, obstacles, dress: buffers.kit?.dress ?? [] };
    },
  };
}

export function buildFacadeDetail(buildings, material, labels, probe, roofs) {
  const job = startFacadeDetail(buildings, material, labels, probe, roofs);
  job.advance(Infinity);
  return job.finish().object;
}
