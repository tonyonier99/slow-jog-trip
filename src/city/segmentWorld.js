// 規則見 docs/技術規範.md 第 9 節第 52、53 條。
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
  return [() => groupOf(plantWoods(kit.loaded.plants, [...belts.trees, ...belts.woods], WOODS.meshRange)), () => groupOf(plantHedges(kit.loaded.plants, belts.hedges)), () => plantFarmPalms(belts.palms)];
}

function groupOf(children) {
  const group = new THREE.Group();
  children.forEach((child) => group.add(child));
  return group;
}

function partMakers(prepared, kit, pits) {
  const { plan, clutter, placed, parked, collision, canopies, waterside, promenade } = prepared;
  const buildings = prepared.buildings.filter((building) => !isGreenhouse(building));
  const frame = frameOf(plan);
  const probe = collision.probe;
  const shown = { ...plan, roads: plan.roads.filter((road) => !road.ghost) };
  return [
    () => underneath(buildGround(plan, kit.water.material, waterside, pits, kit.groundSurface, kit.look, meadowOf(plan, kit))),
    () => buildTufts(promenade, plan, waterside, probe),
    () => buildGreenhouses(prepared.buildings, kit.detailMaterial),
    ...beltParts(prepared, kit),
    () => buildRiverbank(waterside, buildings, probe, { side: frame.side, centre: frame.centre, textures: kit.textures, trim: kit.detailMaterial, look: kit.look, reaches: plan.reaches }),
    () => buildPromenade(promenade, kit),
    () => buildPavilion(plan, kit.detailMaterial),
    () => buildFixtures(plan, waterside, promenade, kit.detailMaterial),
    () => buildTerraces(plan, kit.look),
    () => buildReedBeds(plan),
    () => cutMeshes(buildRoads(shown, probe, kit.mats), pits, "road"),
    () => buildFurniture(plan, placed, kit.loaded),
    () => buildTreeGround(placed.trees),
    () => buildRoadMarks(promenade, waterside.gates, kit.locale.font),
    () => buildPoles(placed.poles, placed.wires),
    () => buildClutter(clutter.byKind, kit.loaded),
    () => buildRoadside(prepared.roadside),
    () => buildCars(parked.cars),
    () => buildRiverCars(prepared.riverCars ?? [], kit.detailMaterial),
    () => buildBuildings(buildings, kit.facade.materials, kit.roofs),
    () => buildShopSigns(buildings, kit.locale),
    () => buildCanopies(canopies, shown.roads, kit.labels),
    () => buildBridgePlates(waterside, plan.reaches),
  ];
}


function released(group, pits, keep) {
  const materials = new Set();
  group.traverse((node) => {
    node.geometry?.dispose();
    if (node.isInstancedMesh) node.dispose();
    [node.material].flat().filter(Boolean).forEach((material) => materials.add(material));
  });
  materials.forEach((material) => {
    if (keep.has(material)) return;
    if (material.userData.ownMap) material.map.dispose();
    material.dispose();
  });
  pits.texture?.dispose();
}

function finishedWorld(prepared, group, pits, kit) {
  const details = createDetailCells(prepared.buildings.filter((building) => !isGreenhouse(building)), (nearby) => startFacadeDetail(nearby, kit.detailMaterial, kit.labels, prepared.collision.probe, kit.roofs), prepared.live);
  group.add(details.group);
  const refresh = ringRefresher(group);
  return {
    group,
    collision: prepared.collision,
    lamps: prepared.promenade?.lamps ?? [],
    ways: prepared.promenade?.ways ?? [],
    update(player) {
      details.update(player);
      refresh(player);
    },
    dispose: () => released(group, pits, kit.keep),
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
      steps.splice(2, 0, ...partMakers(made.prepared, kit, made.pits).map((make) => () => group.add(make())));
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
