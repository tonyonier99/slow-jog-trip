import * as THREE from "three";
import { plantShrubs } from "../city/plantPlanting.js";
import { chainLinkMaterial, metricPlane } from "./chainLink.js";
import { PALISADE, WALK } from "./edgeConfig.js";
import { createFlat } from "./flatMesh.js";

function paverMaterial(textures) {
  const { texture, tint, roughness } = WALK.pavers;
  return new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint, roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
}

function walkMesh(walk, textures) {
  const flat = createFlat(WALK.pavers.tile);
  walk.strip.slice(1).forEach(([inner, outer], index) => {
    const [lastInner, lastOuter] = walk.strip[index];
    flat.quad([lastInner, inner, outer, lastOuter], WALK.lift);
  });
  flat.quad(walk.plaza, WALK.lift);
  return flat.mesh(paverMaterial(textures));
}

function barsMesh({ from, to, length, yaw }) {
  const { height, curb, bars } = PALISADE;
  const geometry = metricPlane(length, height).rotateY(yaw).translate((from[0] + to[0]) / 2, curb[1] + height / 2, (from[1] + to[1]) / 2);
  const mesh = new THREE.Mesh(geometry, chainLinkMaterial(bars.color, bars, "edge-palisade"));
  mesh.castShadow = false;
  return mesh;
}

export function buildEdgeGround(edge, textures, plants) {
  const group = new THREE.Group();
  if (!edge) return group;
  if (edge.walk) group.add(walkMesh(edge.walk, textures));
  if (edge.palisade) group.add(barsMesh(edge.palisade));
  if (edge.shrubs.length > 0) group.add(...plantShrubs(plants, edge.shrubs, 1));
  return group;
}
