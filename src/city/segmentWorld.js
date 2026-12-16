// 規則見 docs/技術規範.md 第 9 節第 52、53 條。
import * as THREE from "three";
import { prepareCity } from "./cityPlan.js";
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
import { planPromenade } from "./promenadePlan.js";
import { buildPromenade } from "./riverPromenade.js";
import { buildPavilion, pavilionStops } from "./riverPavilion.js";
import { buildTreeGround } from "./treeGround.js";
import { buildRoadMarks } from "./riverRoadMarks.js";
import { buildFixtures, fixtureStops } from "./riverFixtures.js";
import { withObstacles } from "./cityCollision.js";

const GROUND_ORDER = -1;

function underneath(group) {
  group.traverse((node) => {
    node.renderOrder = GROUND_ORDER;
  });
  return group;
}

function partMakers(prepared, kit, pits) {
  const { plan, buildings, clutter, placed, parked, collision, canopies, waterside, promenade } = prepared;
  const frame = frameOf(plan);
  const probe = collision.probe;
  const shown = { ...plan, roads: plan.roads.filter((road) => !road.ghost) };
  return [
    () => underneath(buildGround(plan, kit.water.material, waterside, pits, kit.groundSurface, kit.look)),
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
    () => buildCars(parked.cars),
    () => buildBuildings(buildings, kit.facade.materials, kit.roofs),
    () => buildShopSigns(buildings, kit.locale),
    () => buildCanopies(canopies, shown.roads, kit.labels),
    () => buildBridgePlates(waterside, plan.reaches),
  ];
}

function withPromenade(prepared) {
  const promenade = planPromenade(prepared.waterside, prepared.collision.probe, prepared.plan.reaches);
  const stops = [...(promenade?.obstacles ?? []), ...pavilionStops(prepared.plan), ...fixtureStops(prepared.plan, promenade)];
  return { ...prepared, promenade, collision: stops.length > 0 ? withObstacles(prepared.collision, stops) : prepared.collision };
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
  const details = createDetailCells(prepared.buildings, (nearby) => startFacadeDetail(nearby, kit.detailMaterial, kit.labels, prepared.collision.probe, kit.roofs), prepared.live);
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
      made.prepared = withPromenade(prepareCity(plan));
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
