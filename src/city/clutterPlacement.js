import { CITY, CLUTTER, FURNITURE } from "./cityConfig.js";
import { yawOf } from "./furniturePlacement.js";
import { hash } from "./planMath.js";
import { hasArcade } from "./arcade.js";
import { QUALITY } from "../quality.js";

const paletteFor = (kind) => (kind === "planter" ? FURNITURE.leafColors : kind === "moto" ? CLUTTER.moto.tints : CLUTTER.tints);

function kindFor(roll) {
  let passed = 0;
  return Object.keys(CITY.clutter).find((kind) => {
    passed += CITY.clutter[kind];
    return roll < passed;
  });
}

function homeSlots(building, edge, edgeIndex) {
  const homes = CITY.homeScooters;
  const count = Math.floor(edge.length / homes.slot);
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  return Array.from({ length: count }, (_, slot) => ({ slot, salt: building.index * 31 + edgeIndex * 11 + slot }))
    .filter(({ salt }) => hash(salt, 74) < homes.share)
    .map(({ slot, salt }) => {
      const travel = (slot + 0.5 + (hash(salt, 75) - 0.5) * homes.jitter) * homes.slot;
      const out = CLUTTER.standoff.moto + hash(salt, 76) * homes.spread;
      return {
        kind: "moto",
        x: edge.a[0] + along[0] * travel + edge.normal[0] * out,
        z: edge.a[1] + along[1] * travel + edge.normal[1] * out,
        yaw: yawOf(along) + Math.PI / 2 + (hash(salt, 77) - 0.5) * homes.turn,
        tint: paletteFor("moto")[Math.floor(hash(salt, 78) * paletteFor("moto").length)],
      };
    });
}

const homeEdge = (building, edge) => Boolean(CITY.homeScooters) && QUALITY.id !== "low" && !edge.shop && edge.faces && CITY.homeScooters.uses.includes(building.use) && edge.length >= CITY.homeScooters.slot;

function slotsAlong(building, edge, edgeIndex) {
  const count = Math.floor(edge.length / CLUTTER.slot);
  const along = [(edge.b[0] - edge.a[0]) / edge.length, (edge.b[1] - edge.a[1]) / edge.length];
  const covered = CITY.arcade?.streets ? hasArcade(edge) : CITY.arcade && edge.length >= CITY.arcade.minLength;
  const arcade = covered ? CLUTTER.arcadeExtra : 0;
  return Array.from({ length: count }, (_, slot) => {
    const salt = building.index * 29 + edgeIndex * 7 + slot;
    const kind = kindFor(hash(salt, 70));
    const travel = (slot + 0.3 + hash(salt, 71) * 0.4) * CLUTTER.slot;
    const out = CLUTTER.standoff[kind] + arcade;
    return {
      kind,
      x: edge.a[0] + along[0] * travel + edge.normal[0] * out,
      z: edge.a[1] + along[1] * travel + edge.normal[1] * out,
      yaw: yawOf(along) + (hash(salt, 72) - 0.5) * CLUTTER.jitter,
      tint: paletteFor(kind)[Math.floor(hash(salt, 73) * paletteFor(kind).length)],
    };
  }).filter((item) => item.kind);
}

export function placeClutter(buildings, probe) {
  const items = buildings
    .filter((building) => building.district?.signs !== false && building.named?.clutter !== false && building.named?.signs !== false)
    .flatMap((building) => building.edges.flatMap((edge, edgeIndex) => (edge.shop && edge.length >= CLUTTER.slot ? slotsAlong(building, edge, edgeIndex) : homeEdge(building, edge) ? homeSlots(building, edge, edgeIndex) : [])))
    .filter(({ x, z }) => !probe.inBuilding(x, z) && !probe.inCarriageway(x, z) && !probe.inWater(x, z))
    .filter(({ kind, x, z }) => probe.offFootway(x, z, CLUTTER.radius[kind] + CITY.bodyRadius + FURNITURE.footwayGap)[0] === x);
  const byKind = Object.fromEntries(Object.keys(CLUTTER.standoff).map((kind) => [kind, items.filter((item) => item.kind === kind)]));
  const obstacles = items.map(({ kind, x, z }) => ({ x, z, radius: CLUTTER.radius[kind] }));
  return { byKind, obstacles };
}
