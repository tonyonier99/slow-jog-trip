// 規則見 docs/技術規範.md 第 9 節第 72 條：有高程的地點（CITY.ground）才走這裡；其他地點 loadGround 回傳 null，後面每一步都原樣跳過。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { withObstacles } from "./cityCollision.js";
import { GROUND } from "./groundConfig.js";
import { drapeParts } from "./groundDrape.js";
import { gridHeight, loadGroundGrid, shapeGround } from "./groundField.js";
import { useGround } from "./groundHeight.js";
import { installGroundLift, keepFlat } from "./groundLift.js";
import { buildFootings, pinBuildings, settleFootprints } from "./groundPins.js";
import { groundFeatures, ledgeEdges, stairWidth, wallObstacles } from "./groundPlan.js";
import { buildStairs, buildStatueSite } from "./groundStairs.js";
import { buildLedgeWalls } from "./ledgeWalls.js";
import { landmarkDecks, pinRing, walkable } from "./landmarkDecks.js";
import { stairRuns } from "./stairPlan.js";
import { planForest } from "./forestPlan.js";
import { buildForest } from "./forestBuild.js";
import { buildRoadside } from "./roadsideBuild.js";
import { buildLeafWalls } from "./shrineLeafWalls.js";
import { buildVerge } from "./forestVerge.js";
import { buildFlowerSpray } from "./flowerSpray.js";
import { buildHillProps, propStops } from "./hillProps.js";

export function loadGround(report) {
  if (!CITY.ground) return Promise.resolve(null);
  return loadGroundGrid(CITY.ground.grid).catch((error) => {
    report(`${error.message}，這張地圖先用平的地面`);
    return null;
  });
}

const loadModel = (url) => import("three/addons/loaders/GLTFLoader.js").then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url)).then((gltf) => gltf.scene);

function statueStops(statue) {
  return statue ? [{ x: statue.at[0], z: statue.at[1], radius: statue.obstacle }] : [];
}

// CITY.landmarkSkirt === false：地標（自己有台基或土丘）不補坡下露出的地基；見 docs/技術規範.md 第 9 節第 153 條。沒設照舊。
const withoutSkirt = (site) => ({ ...site, skirt: false });

export function prepareGround(grid, prepared) {
  if (!grid) return prepared;
  const field = shapeGround(grid, prepared.plan.size, groundFeatures(prepared.plan, CITY.ground));
  const surface = (x, z) => gridHeight(field, x, z);
  // CITY.stepPaths、landmarkDecks：見 docs/技術規範.md 第 9 節第 174 條「第四輪」。
  const runs = stairRuns([...prepared.plan.roads, ...(CITY.stepPaths ?? [])], stairWidth, surface);
  useGround(field, runs);
  installGroundLift(field);
  const { found } = prepared.landmarks;
  const landmarkSites = settleFootprints(found.map(({ building }) => building.ring)).map((site, index) => (walkable(found[index].spec) ? { ...site, ring: pinRing(found[index].box) } : site));
  useGround(field, runs, landmarkDecks(found, landmarkSites.map(({ level }) => level)));
  const sites = [...settleFootprints(prepared.buildings.map(({ ring }) => ring)), ...(CITY.landmarkSkirt === false ? landmarkSites.map(withoutSkirt) : landmarkSites)];
  const edges = ledgeEdges(CITY.ground.ledges, surface);
  const forest = planForest(prepared.plan, prepared.collision.probe, CITY.forest);
  const collision = withObstacles(prepared.collision, [...wallObstacles(edges, GROUND.wallStop), ...statueStops(CITY.statue), ...propStops(CITY.hillProps), ...(forest?.obstacles ?? [])]);
  return { ...prepared, collision, ground: Object.freeze({ field, runs, edges, forest, sites }) };
}

export function dressGround(world, prepared, report) {
  if (!prepared.ground) return null;
  keepFlat(world.backdrop.group);
  const parts = world.parts.filter((part) => part !== world.backdrop.group);
  pinBuildings(parts, prepared.ground.sites);
  drapeParts(parts, prepared.ground.field);
  const group = new THREE.Group();
  group.add(buildFootings(prepared.ground.sites, world.kit.textures), buildLedgeWalls(prepared.ground.edges, CITY.ground.wall, CITY.ground.rail, world.kit.textures), buildStairs(prepared.ground.runs), buildStatueSite(CITY.statue, loadModel, report, CITY.signFaces), buildForest(prepared.ground.forest, world.kit.loaded.plants, CITY.forest), buildRoadside(CITY.roadside, world.kit.textures), buildVerge(prepared.plan, CITY.verge, world.kit.textures), buildFlowerSpray(CITY.flowerSpray, prepared.ground.forest?.shrubs, report), buildHillProps(CITY.hillSigns, CITY.hillProps, CITY.signFaces, world.kit.textures), buildLeafWalls(CITY.leafWalls, world.kit.loaded.plants));
  return group;
}
