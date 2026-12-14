import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";
import { frameOf, pushBox, pushSolidBox } from "./detailBuffers.js";

export function namedLookOf(building, center) {
  return (CITY.looks ?? []).find((look) => (look.name && look.name === building.name) || (look.at && Math.hypot(center[0] - look.at[0], center[1] - look.at[1]) <= look.within)) ?? null;
}

const longEdges = (building) => building.edges.filter((edge) => edge.length >= DRESS.band.minEdge);
const facingField = (edge) => edge.normal[0] * edge.mid[0] + edge.normal[1] * edge.mid[1] < 0;

function pushSpandrels(out, building, { storeys, color, share, out: reach }) {
  const paint = new THREE.Color(color);
  longEdges(building).forEach((edge) => {
    const frame = frameOf(edge);
    storeys.filter((storey) => storey < building.levels).forEach((storey) => {
      const floor = storey * CITY.levelHeight;
      pushBox(out, frame, [0, edge.length], [floor, floor + share * CITY.levelHeight], [0, reach], paint);
    });
  });
}

function pushPanels(out, building, { color, low, high, out: reach, every, share }) {
  const paint = new THREE.Color(color);
  longEdges(building).filter(facingField).forEach((edge) => {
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

function pushPilasters(out, building, top, { every, width, out: reach, above, color }) {
  const paint = new THREE.Color(color);
  longEdges(building).forEach((edge) => {
    const frame = frameOf(edge);
    const count = Math.max(1, Math.round(edge.length / every));
    for (let index = 0; index <= count; index += 1) {
      const at = Math.min(edge.length - width / 2, Math.max(width / 2, (edge.length * index) / count));
      pushSolidBox(out, frame, [at - width / 2, at + width / 2], [0, top + above], [0, reach], paint);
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

export function pushNamedDress(out, building, top) {
  const look = building.named;
  if (!look) return;
  if (look.spandrels) pushSpandrels(out, building, look.spandrels);
  if (look.panels) pushPanels(out, building, look.panels);
  if (look.colonnade) pushColonnade(out, building, look.colonnade);
  if (look.pilasters) pushPilasters(out, building, top, look.pilasters);
  if (look.stair) pushStair(out, building, top, look.stair);
}
