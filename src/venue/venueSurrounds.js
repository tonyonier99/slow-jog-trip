import * as THREE from "three";
import { flatShape } from "../city/cityGeometry.js";
import { assemble, beam, piece, post } from "../city/landmarkParts.js";
import { createFlat } from "./flatMesh.js";
import { lineMesh } from "./thinLines.js";
import { SURROUNDS } from "./venueKitConfig.js";
import { CITY } from "../city/cityConfig.js";
import { metricPlane } from "./chainLink.js";
import { surroundMaterials, withoutSeeThroughShadows } from "./courtMaterials.js";
import { WALL_FENCE } from "./groundLookConfig.js";
import { buildCourtDetail } from "./courtDetail.js";
import { buildPoolDetail } from "./poolDetail.js";
import { buildLotDetail } from "./lotDetail.js";
import { buildLotParking } from "./lotCarModel.js";
import { buildPerimeterPlants, perimeterPieces } from "./perimeterBuild.js";

const closed = (ring) => [...ring, ring[0]];

function flats(items, lift, material) {
  const group = new THREE.Group();
  items.forEach(({ ring }) => {
    const mesh = new THREE.Mesh(flatShape(ring, lift), material);
    mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}

const paint = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
// 見 docs/技術規範.md 第 9 節第 142 條「泳池水面」：城市設定 poolWater 覆寫水色、粗糙度、金屬感；沒設照舊。
const poolLook = (pool) => ({ ...pool, ...(CITY.poolWater ?? {}) });

function fenceRun(from, to) {
  const { height } = SURROUNDS.fence;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const count = Math.max(1, Math.round(length / WALL_FENCE.postEvery));
  const posts = Array.from({ length: count + 1 }, (_, index) => post("steel", WALL_FENCE.post / 2, height, [from[0] + ((to[0] - from[0]) * index) / count, 0, from[1] + ((to[1] - from[1]) * index) / count], 8));
  const sheet = piece("wallMesh", metricPlane(length, height).rotateY(yaw).translate((from[0] + to[0]) / 2, height / 2, (from[1] + to[1]) / 2));
  return [sheet, ...posts, beam("steel", [from[0], height, from[1]], [to[0], height, to[1]], [WALL_FENCE.rail, WALL_FENCE.rail])];
}

function buildWallFences(plan) {
  const pieces = plan.walls.filter(({ kind }) => kind !== "wall").flatMap(({ line }) => line.slice(1).flatMap((to, index) => fenceRun(line[index], to)));
  return pieces.length > 0 ? withoutSeeThroughShadows(assemble(pieces, surroundMaterials())) : new THREE.Group();
}

export function buildSurrounds(plan, plants, textures = null) {
  const group = new THREE.Group();
  const { courts, line } = SURROUNDS;
  const pool = poolLook(SURROUNDS.pool);
  if (plan.pools.length > 0) group.add(flats(plan.pools, pool.lift, paint(pool.color, pool.roughness, pool.metalness)));
  const outlines = createFlat();
  plan.courts.forEach(({ ring }) => outlines.path(closed(ring), line.width, courts.lift + line.lift));
  plan.pools.forEach(({ ring }) => outlines.path(closed(ring), pool.rim, pool.lift + line.lift));
  if (plan.courts.length + plan.pools.length > 0) group.add(lineMesh(outlines, line.color));
  group.add(buildCourtDetail(plan), buildPoolDetail(plan), buildLotDetail(plan), buildLotParking(plan, textures), buildPerimeterPlants(plan.perimeter, plants), buildWallFences(plan));
  return group;
}

export function wallPieces(plan) {
  const { wall } = SURROUNDS;
  const walls = plan.walls
    .filter(({ kind }) => kind === "wall")
    .flatMap(({ line }) => line.slice(1).map((to, index) => beam("concrete", [line[index][0], wall.height / 2, line[index][1]], [to[0], wall.height / 2, to[1]], [wall.thick, wall.height])));
  return [...walls, ...perimeterPieces(plan.perimeter)];
}
