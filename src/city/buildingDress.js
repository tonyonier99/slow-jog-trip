import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushShell, pushSlab, pushSolidBox } from "./detailBuffers.js";
import { hash, insideRing, ringArea } from "./planMath.js";
import { QUALITY } from "../quality.js";
import { pushNamedDress } from "./buildingLooks.js";
import { ROW } from "./rowLayout.js";
import { hasArcade } from "./arcade.js";
import { liftFrom, storeyLift } from "./storeyLift.js";
import { isBlankEdge } from "./edgeWindows.js";

const between = ([low, high], share) => low + (high - low) * share;
const ledge = () => (CITY.leanDress ? pushSlab : pushBox);
const lip = () => (CITY.leanDress ? pushShell : pushBox);
const awning = () => (CITY.leanDress ? pushSlab : pushSolidBox);
const shaded = (color, by) => color.clone().multiplyScalar(by);
const longest = (edges) => edges.reduce((best, edge) => (edge.length > best.length ? edge : best));

function facing(edge, building) {
  const [cx, cz] = building.center;
  const far = Math.hypot(cx, cz) || 1;
  return -(edge.normal[0] * cx + edge.normal[1] * cz) / far;
}

function corridorEdge(building) {
  const { corridor } = DRESS;
  if (building.named?.corridor === false) return null;
  if (!(corridor.uses.includes(building.use) || building.named?.corridor) || building.levels < corridor.minLevels) return null;
  const long = building.edges.filter((edge) => edge.length >= corridor.minEdge);
  if (long.length === 0) return null;
  const near = building.named?.corridorAt;
  const score = near ? (edge) => -Math.hypot(edge.mid[0] - near[0], edge.mid[1] - near[1]) : (edge) => edge.length * (1 + facing(edge, building));
  return long.reduce((best, edge) => (score(edge) > score(best) ? edge : best));
}

function pushCorridor(out, edge, building, tone) {
  const { depth, slab, rail, rim, shade } = DRESS.corridor;
  const frame = frameOf(edge);
  const span = [0, edge.length];
  for (let storey = 1; storey <= building.levels; storey += 1) {
    const floor = storey * CITY.levelHeight;
    pushSolidBox(out, frame, span, [floor - slab, floor], [0, depth], shaded(tone, shade));
    if (storey < building.levels) pushBox(out, frame, span, [floor, floor + rail], [depth - rim, depth], tone);
  }
}

function pushShades(out, building, tone, skip) {
  const { minEdge, depth, thick, above } = DRESS.shade;
  building.edges.filter((edge) => edge !== skip && edge.length >= minEdge).forEach((edge) => {
    const frame = frameOf(edge);
    for (let storey = 0; storey < building.levels; storey += 1) {
      const at = storey * CITY.levelHeight + above;
      pushSolidBox(out, frame, [0, edge.length], [at - thick, at], [0, depth], tone);
    }
  });
}

function pushBands(out, building, tone, skip) {
  const { height, out: reach, minEdge, shade } = DRESS.band;
  building.edges.filter((edge) => edge !== skip && edge.length >= minEdge && !isBlankEdge(building, edge)).forEach((edge) => {
    const frame = frameOf(edge);
    for (let storey = 1; storey < building.levels; storey += 1) {
      const at = storey * CITY.levelHeight;
      ledge()(out, frame, [0, edge.length], [at - height, at + DRESS.band.above], [0, reach], shaded(tone, shade));
    }
  });
}

function pushCoping(out, building, tone, top) {
  const { height, out: reach, back, shade } = DRESS.coping;
  building.edges.forEach((edge) => lip()(out, frameOf(edge), [-reach, edge.length + reach], [top - height, top], [-back, reach], shaded(tone, shade)));
}

function roofFrame(building) {
  const edge = longest(building.edges);
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  return { origin: building.center, along, out: [-along[1], along[0]] };
}

const fits = (building, frame, [s0, s1], [t0, t1]) =>
  [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].every(([s, t]) => insideRing(frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t, building.ring));

function pushRoofHouse(out, building, tone, roof) {
  const { roofHouse, tank } = DRESS;
  if (building.levels < roofHouse.minLevels || ringArea(building.ring) < roofHouse.minArea) return;
  const frame = roofFrame(building);
  const [w, d] = roofHouse.size;
  const shift = (hash(building.index, 71) - 0.5) * w;
  const span = [shift - w / 2, shift + w / 2];
  if (!fits(building, frame, span, [-d / 2, d / 2])) return;
  const lid = roof + roofHouse.height;
  pushSolidBox(out, frame, span, [roof, lid], [-d / 2, d / 2], shaded(tone, roofHouse.shade));
  pushBox(out, frame, [span[0] - roofHouse.lip, span[1] + roofHouse.lip], [lid, lid + roofHouse.lip], [-d / 2 - roofHouse.lip, d / 2 + roofHouse.lip], shaded(tone, roofHouse.shade));
  if (hash(building.index, 72) >= tank.share) return;
  const [tw, tl] = tank.size;
  const steel = new THREE.Color(tank.color);
  pushSolidBox(out, frame, [shift - tl / 2, shift + tl / 2], [lid + tank.legs, lid + tank.legs + tank.height], [-tw / 2, tw / 2], steel);
  const { long, wide, shade } = tank.stand;
  pushBox(out, frame, [shift - (tl * long) / 2, shift + (tl * long) / 2], [lid, lid + tank.legs], [-(tw * wide) / 2, (tw * wide) / 2], shaded(steel, shade));
}

function pushCondensers(out, building, roof) {
  const { count, size, color, inset, along } = DRESS.condensers;
  const steel = new THREE.Color(color);
  const total = Math.round(between(count, hash(building.index, 73)));
  for (let index = 0; index < total; index += 1) {
    const edge = building.edges[Math.floor(hash(building.index + index, 74) * building.edges.length)];
    const s = edge.length * between(along, hash(building.index + index, 75));
    const frame = frameOf(edge);
    if (!fits(building, frame, [s - size[0] / 2, s + size[0] / 2], [-inset - size[2], -inset])) continue;
    pushSolidBox(out, frame, [s - size[0] / 2, s + size[0] / 2], [roof, roof + size[1]], [-inset - size[2], -inset], steel);
  }
}

function pushUnitCanopies(out, building, edge) {
  const { height, thick, depth } = DRESS.canopy;
  const { skip, lift, gap, colors } = ROW.canopy;
  const width = edge.length / edge.rowUnits;
  for (let unit = 0; unit < edge.rowUnits; unit += 1) {
    const roll = hash(building.index * 11 + unit, 77);
    if (roll < skip) continue;
    const top = height + between(lift, hash(building.index * 11 + unit, 78));
    const color = new THREE.Color(colors[Math.floor(hash(building.index * 11 + unit, 79) * colors.length)]);
    awning()(out, frameOf(edge), [unit * width + gap, (unit + 1) * width - gap], [top - thick, top], [0, depth], color);
  }
}

function pushCanopies(out, building, tone, skip) {
  const { height, thick, depth, margin, minEdge, shade, share } = DRESS.canopy;
  building.edges
    .filter((edge) => edge !== skip && edge.faces && !isBlankEdge(building, edge) && !hasArcade(edge) && edge.length >= minEdge && hash(building.index + Math.round(edge.mid[0]), 76) < share)
    .forEach((edge) => {
      if (QUALITY.id === "high" && edge.rowUnits > 1) pushUnitCanopies(out, building, edge);
      else awning()(out, frameOf(edge), [margin, edge.length - margin], [height - thick, height], [0, depth], shaded(tone, shade));
    });
}

const emptyOut = () => ({ position: [], normal: [], color: [] });

// 見 docs/技術規範.md 第 9 節第 93 條：有自己樓高的棟，照層畫的部分換算高度，照實際公尺寫的模型（real）原樣併上。
function joined(out, real, building) {
  if (out === real) return out;
  liftFrom(out.position, 0, storeyLift(building));
  return { position: [...out.position, ...real.position], normal: [...out.normal, ...real.normal], color: [...out.color, ...real.color] };
}

export function dressOf(building, toneHex, { top, flat }) {
  const out = emptyOut();
  const real = building.storeys ? emptyOut() : out;
  const tone = new THREE.Color(toneHex);
  const roof = building.levels * CITY.levelHeight;
  const corridor = corridorEdge(building);
  if (corridor) pushCorridor(out, corridor, building, tone);
  const sloped = Boolean(building.named?.ramp);
  if (corridor) pushShades(out, building, tone, corridor);
  else if (QUALITY.id === "high" && !sloped) pushBands(out, building, tone, corridor);
  if (!sloped) pushCanopies(out, building, tone, corridor);
  pushNamedDress(out, building, top, corridor, { out: real, top: storeyLift(building)(top) });
  if (!flat) return joined(out, real, building);
  // 見 docs/技術規範.md 第 9 節第 185 條：drawnLevels 的棟，外框頂在專屬模型裡面，不畫壓頂。
  if (top > roof && !building.named?.drawnLevels) pushCoping(out, building, tone, top);
  pushRoofHouse(out, building, tone, roof);
  if (QUALITY.id === "high") pushCondensers(out, building, roof);
  return joined(out, real, building);
}
