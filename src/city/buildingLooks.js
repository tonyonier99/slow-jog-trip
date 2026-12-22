import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";
import { baysOf, windowRect } from "./facadeLayout.js";
import { frameOf, pushBox, pushSolidBox } from "./detailBuffers.js";
import { pushSawtooth } from "./namedSawtooth.js";
import { pushCorridorDrips, pushCorridorPosts, pushEave, pushStairCore } from "./namedDetails.js";
import { pushBlocks, pushBrim } from "./namedBlocks.js";
import { pushCampusModels } from "./campusModels.js";
import { QUALITY } from "../quality.js";

const byName = (look, name) => Boolean(name) && (look.name === name || Boolean(look.names?.includes(name)));
const small = (look, building) => (look.upTo === undefined || (building.levels ?? 0) <= look.upTo) && (!look.unnamed || !building.name);
const byUse = (look, building) => Boolean(look.uses?.includes(building.use)) && small(look, building);
const byPlace = (look, center) => Boolean(look.at) && Math.hypot(center[0] - look.at[0], center[1] - look.at[1]) <= look.within;

export function namedLookOf(building, center) {
  return (CITY.looks ?? []).find((look) => byName(look, building.name) || byUse(look, building) || byPlace(look, center)) ?? null;
}

// 見 docs/技術規範.md 第 9 節第 185 條：具名外觀設 drawnLevels 時，外框的牆與近看細節只畫到這幾層（上面由專屬模型畫），倒影照舊讀 levels；沒設照舊。
export const asDrawn = (building) => (building.named?.drawnLevels ? { ...building, levels: building.named.drawnLevels } : building);

const longEdges = (building) => building.edges.filter((edge) => edge.length >= DRESS.band.minEdge);
const facingField = (edge) => edge.normal[0] * edge.mid[0] + edge.normal[1] * edge.mid[1] < 0;

function pushSills(out, building, edge, { storeys, out: reach, under }, paint) {
  const frame = frameOf(edge);
  const bays = baysOf(edge.length);
  storeys.filter((storey) => storey < building.levels).forEach((storey) => {
    for (let bay = 0; bay < bays.count; bay += 1) {
      const rect = windowRect(bay, storey, bays, building.opening);
      pushBox(out, frame, [rect.left - under.wider, rect.right + under.wider], [rect.low - under.gap - under.height, rect.low - under.gap], [0, reach], paint);
    }
  });
}

function pushSpandrels(out, building, spec) {
  const { storeys, color, share, out: reach, away, under, skip = [] } = spec;
  const paint = new THREE.Color(color);
  const skipped = (edge) => skip.some(({ at, within }) => Math.hypot(edge.mid[0] - at[0], edge.mid[1] - at[1]) < within);
  longEdges(building).filter((edge) => (!away || !facingField(edge)) && !skipped(edge)).forEach((edge) => {
    if (under) {
      pushSills(out, building, edge, spec, paint);
      return;
    }
    const frame = frameOf(edge);
    storeys.filter((storey) => storey < building.levels).forEach((storey) => {
      const floor = storey * CITY.levelHeight;
      pushBox(out, frame, [0, edge.length], [floor, floor + share * CITY.levelHeight], [0, reach], paint);
    });
  });
}

function pushPanels(out, building, { color, low, high, out: reach, every, share }, edges) {
  const paint = new THREE.Color(color);
  edges.forEach((edge) => {
    const frame = frameOf(edge);
    const count = Math.floor(edge.length / every);
    for (let storey = 0; storey < building.levels; storey += 1) {
      const floor = storey * CITY.levelHeight;
      for (let bay = 0; bay < count; bay += 1) {
        const start = (bay + (1 - share) / 2) * (edge.length / count);
        pushBox(out, frame, [start, start + (share * edge.length) / count], [floor + low * CITY.levelHeight, floor + high * CITY.levelHeight], [0, reach], paint);
      }
    }
  });
}

function pushColonnade(out, building, { infill, column, height, every, width, out: reach, sill }) {
  const [brick, white] = [new THREE.Color(infill), new THREE.Color(column)];
  longEdges(building).filter(facingField).forEach((edge) => {
    const frame = frameOf(edge);
    const count = Math.max(1, Math.round(edge.length / every));
    pushBox(out, frame, [0, edge.length], [0, sill], [0, reach / 2], brick);
    for (let index = 0; index <= count; index += 1) {
      const at = Math.min(edge.length - width / 2, Math.max(width / 2, (edge.length * index) / count));
      pushSolidBox(out, frame, [at - width / 2, at + width / 2], [0, height], [0, reach], white);
    }
  });
}

function pushArch(out, frame, [left, right], top, { steps: fine, lowSteps, drop, depth }, paint) {
  const steps = QUALITY.id === "low" ? lowSteps : fine;
  const radius = (right - left) / 2;
  const middle = (left + right) / 2;
  const spring = top - drop - radius;
  pushSolidBox(out, frame, [left, right], [spring + radius, top], [0, depth], paint);
  Array.from({ length: steps }, (_, step) => {
    const [low, high] = [spring + (radius * step) / steps, spring + (radius * (step + 1)) / steps];
    const half = Math.sqrt(Math.max(0, radius * radius - (high - spring) ** 2));
    pushSolidBox(out, frame, [left, middle - half], [low, high], [0, depth], paint);
    pushSolidBox(out, frame, [middle + half, right], [low, high], [0, depth], paint);
  });
}

function pushPilasters(out, building, top, { every, width, out: reach, above, color, deepFacing, arches }) {
  const paint = new THREE.Color(color);
  longEdges(building).forEach((edge) => {
    const depth = facingField(edge) ? deepFacing ?? reach : reach;
    const frame = frameOf(edge);
    const count = Math.max(1, Math.round(edge.length / every));
    const spots = Array.from({ length: count + 1 }, (_, index) => Math.min(edge.length - width / 2, Math.max(width / 2, (edge.length * index) / count)));
    spots.forEach((at) => pushSolidBox(out, frame, [at - width / 2, at + width / 2], [0, top + above], [0, depth], paint));
    if (arches) spots.slice(1).forEach((at, index) => pushArch(out, frame, [spots[index] + width / 2, at - width / 2], top + above, { ...arches, depth: depth * arches.depth }, paint));
  });
}

function pushStair(out, building, top, { color, cap, width, depth, rise }) {
  const edge = building.edges.reduce((best, item) => (item.length > best.length ? item : best));
  const frame = frameOf(edge);
  const lid = top + rise;
  pushSolidBox(out, frame, [-width, 0], [0, lid], [-depth, 0], new THREE.Color(color));
  pushSolidBox(out, frame, [-width - DRESS.coping.out * 2, DRESS.coping.out * 2], [lid, lid + DRESS.coping.height * 2], [-depth - DRESS.coping.out * 2, DRESS.coping.out * 2], new THREE.Color(cap));
}

function pushRoofTower(out, building, top, { size: [wide, tall, deep], along, color, mast }) {
  const edge = building.edges.reduce((best, item) => (item.length > best.length ? item : best));
  const frame = frameOf(edge);
  const at = edge.length * along;
  const paint = new THREE.Color(color);
  pushSolidBox(out, frame, [at - wide / 2, at + wide / 2], [top, top + tall], [-deep - DRESS.coping.back, -DRESS.coping.back], paint);
  if (mast) pushSolidBox(out, frame, [at - mast.width / 2, at + mast.width / 2], [top + tall, top + tall + mast.height], [-deep / 2 - mast.width / 2, -deep / 2 + mast.width / 2], new THREE.Color(mast.color));
}

function pushFascia(out, building, { color, share, low, high, out: reach }) {
  const edge = building.edges.reduce((best, item) => (item.length > best.length ? item : best));
  pushSolidBox(out, frameOf(edge), [0, edge.length * share], [low, high], [0, reach], new THREE.Color(color));
}

const gapTo = (edge, [x, z]) => Math.hypot(edge.mid[0] - x, edge.mid[1] - z);
const porchEdge = (building, near) => longEdges(building).reduce((best, item) => (gapTo(item, near) < gapTo(best, near) ? item : best));

function porchAlong(edge, [x, z], { along, width }) {
  const [dx, dz] = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  const s = (x - edge.a[0]) * dx + (z - edge.a[1]) * dz;
  return Math.min(edge.length - width / 2, Math.max(width / 2, s + (along - 0.5) * width));
}

function pushPorch(out, building, { color, post, along, width, depth, low, high, postSize, postInset, near, soffit, sign, plinth }) {
  const edge = porchEdge(building, near);
  const frame = frameOf(edge);
  const at = porchAlong(edge, near, { along, width });
  pushSolidBox(out, frame, [at - width / 2, at + width / 2], [low, high], [0, depth], new THREE.Color(color));
  pushSolidBox(out, frame, [at - width / 2 + soffit.inset, at + width / 2 - soffit.inset], [low - soffit.height, low], [0, depth - soffit.inset], new THREE.Color(soffit.color));
  const [s0, s1] = [at - (width * sign.share) / 2, at + (width * sign.share) / 2];
  pushBox(out, frame, [s0, s1], [low + (high - low) * sign.low, low + (high - low) * sign.high], [depth, depth + sign.proud], new THREE.Color(sign.color));
  [-1, 1].forEach((side) => {
    const x = at + side * (width / 2 - postSize);
    const span = [depth - postInset - postSize, depth - postInset];
    pushSolidBox(out, frame, [x - postSize / 2 - plinth.out, x + postSize / 2 + plinth.out], [0, plinth.height], [span[0] - plinth.out, span[1] + plinth.out], new THREE.Color(plinth.color));
    pushSolidBox(out, frame, [x - postSize / 2, x + postSize / 2], [plinth.height, low - soffit.height], span, new THREE.Color(post));
  });
}

function pushRailSlots(out, building, { color, every, width, low, high, proud }, edges) {
  const paint = new THREE.Color(color);
  const { depth } = DRESS.corridor;
  edges.forEach((edge) => {
    const frame = frameOf(edge);
    const count = Math.floor(edge.length / every);
    for (let storey = 1; storey < building.levels; storey += 1) {
      const floor = storey * CITY.levelHeight;
      for (let slot = 0; slot < count; slot += 1) {
        const start = (slot + 0.5) * (edge.length / count) - width / 2;
        pushBox(out, frame, [start, start + width], [floor + low, floor + high], [depth, depth + proud], paint);
      }
    }
  });
}

export function pushNamedDress(out, building, top, corridor, real = { out, top }) {
  const look = building.named;
  if (!look) return;
  const fronts = corridor ? [corridor] : longEdges(building).filter(facingField);
  if (look.spandrels) pushSpandrels(out, building, look.spandrels);
  if (look.panels) pushPanels(out, building, look.panels, fronts);
  if (look.colonnade) pushColonnade(out, building, look.colonnade);
  if (look.pilasters) pushPilasters(out, building, top, look.pilasters);
  if (look.stair) pushStair(out, building, top, look.stair);
  if (look.roofTower) pushRoofTower(out, building, top, look.roofTower);
  if (look.fascia) pushFascia(out, building, look.fascia);
  if (look.sawtooth) pushSawtooth(out, building, top, look.sawtooth);
  if (look.porch) pushPorch(real.out, building, look.porch);
  if (look.blocks) pushBlocks(real.out, building, look.blocks);
  if (look.brim) pushBrim(real.out, building, real.top, look.brim);
  if (look.models) pushCampusModels(real.out, building, look.models);
  if (look.railSlots && corridor && QUALITY.id === "high") pushRailSlots(out, building, look.railSlots, [corridor]);
  if (corridor) pushCorridorExtras(out, building, top, corridor);
}

function pushCorridorExtras(out, building, top, corridor) {
  const look = building.named;
  if (look.stairCore) pushStairCore(out, building, top, corridor, look.stairCore);
  if (look.eave) pushEave(out, top, corridor, look.eave);
  if (look.posts) pushCorridorPosts(out, building, corridor, look.posts);
  if (look.drips && QUALITY.id === "high") pushCorridorDrips(out, building, corridor, building.tone, look.drips);
}
