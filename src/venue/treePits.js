import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { withGroundNoise } from "../city/groundNoise.js";
import { distanceToSegment } from "../city/planMath.js";
import { TREE_PIT } from "./groundLookConfig.js";
import { CITY } from "../city/cityConfig.js";

function nearRoad(roads, x, z) {
  return roads.some(({ line }) => line.slice(1).some((to, index) => distanceToSegment(x, z, line[index], to) < TREE_PIT.roadClear));
}

// 見 docs/技術規範.md 第 9 節第 152 條（CITY.pitMedians：雙向分隔路中間的圖資樹由分隔島自己種，不另做樹穴；沒設定照舊）。
function inMedian(roads, x, z) {
  return (CITY.pitMedians ?? []).some(({ name, reach }) => roads.filter((road) => road.name === name && road.line.slice(1).some((to, index) => distanceToSegment(x, z, road.line[index], to) < reach)).length > 1);
}

export function pitSpots(layout, plan) {
  const planted = plan.perimeter?.trees ?? [];
  const mapped = plan.points
    .filter((point) => point.kind === "tree")
    .map(({ at }) => at)
    .filter(([x, z]) => Math.hypot(x - layout.track.centre[0], z - layout.track.centre[1]) < TREE_PIT.reach && !nearRoad(plan.roads, x, z) && !inMedian(plan.roads, x, z));
  // 規則見 docs/技術規範.md 第 9 節第 146 條（EDGE 列樹設了 pit 的也做樹穴）。
  const edged = (plan.edge?.trees ?? []).filter((tree) => tree[5]).map(([x, z]) => [x, z]);
  return [...planted, ...mapped, ...edged].map(([x, z]) => ({ x, z, yaw: layout.track.locate(x, z).yaw }));
}

function curbs({ x, z, yaw }) {
  const { size, curb } = TREE_PIT;
  const [thick, high] = curb;
  const sides = [[0, (size - thick) / 2, size, thick], [0, -(size - thick) / 2, size, thick], [(size - thick) / 2, 0, thick, size - thick * 2], [-(size - thick) / 2, 0, thick, size - thick * 2]];
  return sides.map(([lx, lz, w, d]) => new THREE.BoxGeometry(w, high, d).translate(lx, high / 2, lz).rotateY(yaw).translate(x, 0, z));
}

function soil({ x, z, yaw }) {
  const inner = TREE_PIT.size - TREE_PIT.curb[0] * 2;
  const geometry = new THREE.PlaneGeometry(inner, inner).rotateX(-Math.PI / 2).rotateY(yaw).translate(x, TREE_PIT.soilLift, z);
  const position = geometry.getAttribute("position");
  const uvs = Array.from({ length: position.count }, (_, index) => [position.getX(index) / TREE_PIT.soilTile, position.getZ(index) / TREE_PIT.soilTile]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return geometry;
}

function meshOf(geometries, material, castShadow) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildTreePits(layout, plan, textures) {
  const spots = pitSpots(layout, plan);
  if (spots.length === 0) return [];
  const curbMaterial = new THREE.MeshStandardMaterial({ ...textures.set(TREE_PIT.curbTexture), color: TREE_PIT.curbTint, roughness: TREE_PIT.roughness });
  const soilMaterial = withGroundNoise(new THREE.MeshStandardMaterial({ ...textures.set(TREE_PIT.soilTexture), color: TREE_PIT.soilTint, roughness: TREE_PIT.roughness }));
  return [meshOf(spots.flatMap(curbs), curbMaterial, true), meshOf(spots.map(soil), soilMaterial, false)];
}
