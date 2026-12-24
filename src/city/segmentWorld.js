import * as THREE from "three";
import { buildGround } from "./cityGeometry.js";
import { createPitMask, cutMeshes } from "./pitMask.js";
import { buildRiverbank } from "./riverbank.js";
import { buildTerraces } from "./riverTerraces.js";
import { buildReedBeds } from "./reedBeds.js";
import { buildRoads } from "./roadGeometry.js";
import { buildFurniture } from "./streetFurniture.js";
import { buildPoles } from "./utilityPoles.js";
import { buildClutter } from "./streetClutter.js";
import { buildCars } from "./parkedCars.js";
import { buildBuildings } from "./buildingGeometry.js";
import { buildShopSigns } from "./shopSigns.js";
import { buildCanopies } from "./canopies.js";
import { createDetailCells } from "./detailCells.js";
import { startFacadeDetail } from "./facadeDetail.js";
import { ringRefresher } from "./instances.js";
import { frameOf } from "./planFrame.js";
import { buildBridgePlates } from "./bridgePlates.js";
import { buildPromenade } from "./riverPromenade.js";
import { buildPavilion } from "./riverPavilion.js";
import { buildTreeGround } from "./treeGround.js";
import { buildRoadMarks } from "./riverRoadMarks.js";
import { buildFixtures } from "./riverFixtures.js";
import { prepareSegment } from "./segmentPrepare.js";
import { areaTile } from "./areaMaterial.js";
import { buildRiverCars } from "./riverCarMesh.js";
import { plantGrass } from "./riverBlades.js";
import { buildTufts } from "./riverTufts.js";
import { buildGreenhouses, isGreenhouse } from "./greenhouses.js";
import { plantHedges, plantWoods } from "./plantPlanting.js";
import { plantFarmPalms } from "./farmPalms.js";
import { buildRoadside } from "./roadsideKit.js";
import { WOODS } from "./riverDressConfig.js";
import { QUALITY } from "../quality.js";

const GROUND_ORDER = -1;

function underneath(group) {
  group.traverse((node) => {
    node.renderOrder = GROUND_ORDER;
  });
  return group;
}

const HIGH = QUALITY.id === "high";
const MEADOW = "meadow";

function meadowOf(plan, kit) {
  return plan.reaches?.length > 0 ? { material: kit.look.slope(MEADOW), tile: areaTile(MEADOW) } : null;
}

function beltParts(prepared, kit) {
  const { belts } = prepared;
  if (!HIGH || !belts) return [];
  return [
    ["woods", () => groupOf(plantWoods(kit.loaded.plants, [...belts.trees, ...belts.woods], WOODS.meshRange))],
    ["hedges", () => groupOf(plantHedges(kit.loaded.plants, belts.hedges))],
    ["palms", () => plantFarmPalms(belts.palms)],
  ];
}

function groupOf(children) {
  const group = new THREE.Group();
  children.forEach((child) => group.add(child));
  return group;
}

function segmentParts(prepared, kit, pits) {
  const { plan, clutter, placed, parked, collision, canopies, waterside, promenade } = prepared;
  const buildings = prepared.buildings.filter((building) => !isGreenhouse(building));
  const frame = frameOf(plan);
  const probe = collision.probe;
  const shown = { ...plan, roads: plan.roads.filter((road) => !road.ghost) };
  return [
    ["ground", () => underneath(buildGround(plan, kit.water.material, waterside, pits, kit.groundSurface, kit.look, meadowOf(plan, kit)))],
    ["tufts", () => buildTufts(promenade, plan, waterside, probe)],
    ["greenhouses", () => buildGreenhouses(prepared.buildings, kit.detailMaterial)],
    ...beltParts(prepared, kit),
    ["riverbank", () => buildRiverbank(waterside, buildings, probe, { side: frame.side, centre: frame.centre, textures: kit.textures, trim: kit.detailMaterial, look: kit.look, reaches: plan.reaches })],
    ["promenade", () => buildPromenade(promenade, kit)],
    ["pavilion", () => buildPavilion(plan, kit.detailMaterial)],
    ["fixtures", () => buildFixtures(plan, waterside, promenade, kit.detailMaterial)],
    ["terraces", () => buildTerraces(plan, kit.look)],
    ["reeds", () => buildReedBeds(plan)],
    ["roads", () => cutMeshes(buildRoads(shown, probe, kit.mats), pits, "road")],
    ["furniture", () => buildFurniture(plan, placed, kit.loaded)],
    ["treeGround", () => buildTreeGround(placed.trees)],
    ["roadMarks", () => buildRoadMarks(promenade, waterside.gates, kit.locale.font)],
    ["poles", () => buildPoles(placed.poles, placed.wires)],
    ["clutter", () => buildClutter(clutter.byKind, kit.loaded, kit.textures)],
    ["roadside", () => buildRoadside(prepared.roadside)],
    ["cars", () => buildCars(parked.cars, kit.textures)],
    ["riverCars", () => buildRiverCars(prepared.riverCars ?? [], kit.detailMaterial, kit.textures)],
    ["buildings", () => buildBuildings(buildings, kit.facade.materials, kit.roofs)],
    ["shopSigns", () => buildShopSigns(buildings, kit.locale)],
    ["canopies", () => buildCanopies(canopies, shown.roads, kit.labels)],
    ["bridgePlates", () => buildBridgePlates(waterside, plan.reaches)],
  ];
}

function namedPart([name, make], kit) {
  const made = make();
  made.name = name;
  return kit.shade ? kit.shade.dress(made, { keep: kit.keep, water: kit.water.material }) : made;
}

function released(group, pits, keep, shade) {
  const materials = new Set();
  group.traverse((node) => {
    node.geometry?.dispose();
    if (node.isInstancedMesh) node.dispose();
    [node.material].flat().filter(Boolean).forEach((material) => materials.add(material));
  });
  materials.forEach((material) => {
    if (keep.has(material) || shade?.isShared(material)) return;
    if (material.userData.ownMap) material.map.dispose();
    material.dispose();
  });
  pits.texture?.dispose();
}

function finishedWorld(prepared, group, pits, kit) {
  const details = createDetailCells(prepared.buildings.filter((building) => !isGreenhouse(building)), (nearby) => startFacadeDetail(nearby, kit.detailMaterial, kit.labels, prepared.collision.probe, kit.roofs, kit.house), prepared.live);
  group.add(details.group);
  const refresh = ringRefresher(group);
  const clearGrass = plantGrass(prepared.plan, prepared.promenade);
  return {
    group,
    pits,
    collision: prepared.collision,
    lamps: prepared.promenade?.lamps ?? [],
    ways: prepared.promenade?.ways ?? [],
    update(player) {
      details.update(player);
      refresh(player);
    },
    dispose() {
      clearGrass();
      released(group, pits, kit.keep, kit.shade);
    },
  };
}

export function startSegmentWorld(plan, kit) {
  const group = new THREE.Group();
  const made = { prepared: null, pits: null, world: null };
  const steps = [
    () => {
      made.prepared = prepareSegment(plan);
    },
    () => {
      const frame = frameOf(made.prepared.plan);
      made.pits = createPitMask(made.prepared.waterside, frame.side, frame.centre);
      steps.splice(2, 0, ...segmentParts(made.prepared, kit, made.pits).map((entry) => () => group.add(namedPart(entry, kit))));
    },
    () => {
      made.world = finishedWorld(made.prepared, group, made.pits, kit);
    },
  ];
  let next = 0;
  return {
    step() {
      steps[next]();
      next += 1;
      return next >= steps.length ? made.world : null;
    },
  };
}
