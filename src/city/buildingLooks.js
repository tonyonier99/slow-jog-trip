import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushSolidBox } from "./detailBuffers.js";
import { pushSawtooth } from "./namedSawtooth.js";
import { QUALITY } from "../quality.js";

export function namedLookOf(building, center) {
  return (CITY.looks ?? []).find((look) => (look.name && look.name === building.name) || (look.at && Math.hypot(center[0] - look.at[0], center[1] - look.at[1]) <= look.within)) ?? null;
}

const longEdges = (building) => building.edges.filter((edge) => edge.length >= DRESS.band.minEdge);
const facingField = (edge) => edge.normal[0] * edge.mid[0] + edge.normal[1] * edge.mid[1] < 0;

function pushSpandrels(out, building, { storeys, color, share, out: reach, away }) {
  const paint = new THREE.Color(color);
  longEdges(building).filter((edge) => !away || !facingField(edge)).forEach((edge) => {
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

function pushPilasters(out, building, top, { every, width, out: reach, above, color, deepFacing }) {
  const paint = new THREE.Color(color);
  longEdges(building).forEach((edge) => {
    const depth = facingField(edge) ? deepFacing ?? reach : reach;
    const frame = frameOf(edge);
    const count = Math.max(1, Math.round(edge.length / every));
    for (let index = 0; index <= count; index += 1) {
      const at = Math.min(edge.length - width / 2, Math.max(width / 2, (edge.length * index) / count));
      pushSolidBox(out, frame, [at - width / 2, at + width / 2], [0, top + above], [0, depth], paint);
    }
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
  pushSolidBox(out, frame, [at - mast.width / 2, at + mast.width / 2], [top + tall, top + tall + mast.height], [-deep / 2 - mast.width / 2, -deep / 2 + mast.width / 2], new THREE.Color(mast.color));
}

function pushFascia(out, building, { color, share, low, high, out: reach }) {
  const edge = building.edges.reduce((best, item) => (item.length > best.length ? item : best));
  pushSolidBox(out, frameOf(edge), [0, edge.length * share], [low, high], [0, reach], new THREE.Color(color));
}

function pushPorch(out, building, { color, post, along, width, depth, low, high, postSize, postInset }) {
  const edge = longEdges(building).filter((item) => !facingField(item)).reduce((best, item) => (item.length > best.length ? item : best));
  const frame = frameOf(edge);
  const at = edge.length * along;
  pushSolidBox(out, frame, [at - width / 2, at + width / 2], [low, high], [0, depth], new THREE.Color(color));
  [-1, 1].forEach((side) => {
    const x = at + side * (width / 2 - postSize);
    pushSolidBox(out, frame, [x - postSize / 2, x + postSize / 2], [0, low], [depth - postInset - postSize, depth - postInset], new THREE.Color(post));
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

export function pushNamedDress(out, building, top, corridor) {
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
  if (look.porch) pushPorch(out, building, look.porch);
  if (look.railSlots && corridor && QUALITY.id === "high") pushRailSlots(out, building, look.railSlots, [corridor]);
}
