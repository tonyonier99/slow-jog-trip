import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { flatShape } from "./cityGeometry.js";
import { areaTile } from "./areaMaterial.js";
import { openRing, segmentsOf } from "./planMath.js";
import { createStrip } from "./ribbon.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";
import { keptRing } from "./convexClip.js";
import { frameOf } from "./planFrame.js";

const KIND = "terrace";
const MIN_POINTS = 3;

function withWorldUv(geometry, tile) {
  const position = geometry.getAttribute("position");
  const uv = Float32Array.from({ length: position.count * 2 }, (_, index) => (index % 2 === 0 ? position.getX(index >> 1) : position.getZ(index >> 1)) / tile);
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

function topMesh(rings, kind, look, top) {
  const shapes = rings.map((ring) => withWorldUv(flatShape(ring, top), areaTile(kind)));
  const mesh = new THREE.Mesh(mergeGeometries(shapes), look.strip(kind));
  mesh.receiveShadow = true;
  return mesh;
}

function edgeMesh(rings, kind, look, top) {
  const strip = createStrip(areaTile(kind));
  const low = -(BANK.drop + WATERSIDE.terrace.foot);
  rings.forEach((ring) => segmentsOf([...ring, ring[0]]).forEach(([a, b]) => strip.wall(a, b, low, top)));
  return strip.mesh(look.slope(kind));
}

export function buildTerraces(plan, look) {
  const group = new THREE.Group();
  const { ground } = frameOf(plan);
  const terraces = plan.areas.filter((area) => area.kind === KIND).map((area) => ({ ...area, ring: keptRing(openRing(area.ring), ground) })).filter((area) => area.ring.length >= MIN_POINTS);
  const top = -BANK.drop + WATERSIDE.terrace.lift;
  const kinds = [...new Set(terraces.map((area) => WATERSIDE.terrace.kinds[area.surface]))];
  kinds.forEach((kind) => {
    const rings = terraces.filter((area) => WATERSIDE.terrace.kinds[area.surface] === kind).map((area) => openRing(area.ring));
    group.add(topMesh(rings, kind, look, top), edgeMesh(rings, kind, look, top));
  });
  return group;
}
