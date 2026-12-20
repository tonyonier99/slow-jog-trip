import * as THREE from "three";
import { hash } from "../city/planMath.js";
import { injectAfter } from "../shaderInject.js";
import { NOISE_GLSL, glsl } from "./groundFrame.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { withGroundNoise } from "../city/groundNoise.js";
import { LOT_GRAVEL, LOT_STAIN, LOT_SURFACE } from "./groundLookConfig.js";
import { metricShape } from "./courtSurface.js";
import { stallsOf } from "./lotDetail.js";
import { campusFloors } from "../city/campusFloors.js";

const CORNERS = Object.freeze([[-1, -1], [1, -1], [1, 1], [-1, 1]]);
const { tyre } = LOT_STAIN;

const SHADE = `
{
  vec2 stainEdge = 1.0 - smoothstep(0.55, 1.0, abs(vStain));
  float stainBlot = venueNoise(vStainWorld / ${glsl(LOT_STAIN.meters)}) * 0.65 + venueNoise(vStainWorld / ${glsl(LOT_STAIN.fineMeters)}) * 0.35;
  float stainOil = smoothstep(${glsl(LOT_STAIN.from)}, ${glsl(LOT_STAIN.to)}, stainBlot * (1.0 - 0.6 * length(vStain * vec2(1.0, 0.7))));
  float stainTyre = (1.0 - smoothstep(${glsl(tyre.width / 2)}, ${glsl(tyre.width)}, abs(abs(vStain.x * ${glsl(LOT_STAIN.size[0] / 2)}) - ${glsl(tyre.gap / 2)}))) * ${glsl(tyre.depth)} * stainEdge.y;
  diffuseColor.a *= clamp(max(stainOil * stainEdge.x * stainEdge.y, stainTyre * (0.6 + 0.4 * stainBlot)), 0.0, 1.0) * ${glsl(LOT_STAIN.depth)};
}`;

function stainMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: LOT_STAIN.color, roughness: 0.6, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  material.onBeforeCompile = (shader) => {
    const vertex = injectAfter(shader.vertexShader, "#include <common>", "attribute vec2 stain;\nvarying vec2 vStain;\nvarying vec2 vStainWorld;");
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", "vStain = stain;\nvStainWorld = position.xz;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", `varying vec2 vStain;\nvarying vec2 vStainWorld;\n${NOISE_GLSL}`), "#include <color_fragment>", SHADE);
  };
  material.customProgramCacheKey = () => "venue-lot-stain";
  return material;
}

export function buildLotStains(plan) {
  const stalls = stallsOf(plan).filter((_, index) => hash(index, LOT_STAIN.salt) < LOT_STAIN.share);
  if (stalls.length === 0) return null;
  const [width, depth] = LOT_STAIN.size;
  const lift = LOT_SURFACE.lift + LOT_STAIN.lift;
  const quads = stalls.map((stall) => CORNERS.map(([sx, sz]) => stall.at((sx * width) / 2, (sz * depth) / 2)));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(quads.flatMap((quad) => quad.flatMap(([x, z]) => [x, lift, z])), 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(quads.flatMap(() => CORNERS.flatMap(() => [0, 1, 0])), 3));
  geometry.setAttribute("stain", new THREE.Float32BufferAttribute(quads.flatMap(() => CORNERS.flat()), 2));
  geometry.setIndex(quads.flatMap((_, index) => [0, 2, 1, 0, 3, 2].map((corner) => index * 4 + corner)));
  const mesh = new THREE.Mesh(geometry, stainMaterial());
  mesh.receiveShadow = true;
  return mesh;
}

// 規則見 docs/技術規範.md 第 9 節第 127 條：標 gravel 的停車場另用碎石地面（gravel 是數字時只在這麼多公尺內畫）；沒標照舊。
function gravelLotMesh(lot, material) {
  const mesh = new THREE.Mesh(metricShape(lot.ring, LOT_SURFACE.lift, LOT_GRAVEL.tile), material);
  mesh.receiveShadow = true;
  return typeof lot.gravel === "number" ? nearOnly(mesh, lot.gravel) : mesh;
}

export function nearOnly(object, range) {
  const box = new THREE.Box3().setFromObject(object);
  const centre = box.getCenter(new THREE.Vector3()).setY(0);
  object.position.sub(centre);
  const lod = new THREE.LOD();
  lod.position.copy(centre);
  lod.addLevel(object, 0);
  lod.addLevel(new THREE.Object3D(), range);
  return lod;
}

export function buildLotSurfaces(plan, textures) {
  const lots = plan.areas.filter((area) => area.kind === "lot");
  const gravel = lots.filter((area) => area.gravel);
  const material = gravel.length > 0 ? withGroundNoise(new THREE.MeshStandardMaterial({ ...textures.set(LOT_GRAVEL.texture), color: LOT_GRAVEL.tint, roughness: LOT_GRAVEL.roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })) : null;
  return [buildLotSurface(lots.filter((area) => !area.gravel), textures), ...gravel.map((lot) => gravelLotMesh(lot, material))].filter(Boolean);
}

function buildLotSurface(lots, textures) {
  if (lots.length === 0) return null;
  const material = campusFloors(textures, "lot")(withGroundNoise(new THREE.MeshStandardMaterial({ ...textures.set(LOT_SURFACE.texture), color: LOT_SURFACE.tint, roughness: LOT_SURFACE.roughness, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
  const mesh = new THREE.Mesh(mergeGeometries(lots.map(({ ring }) => metricShape(ring, LOT_SURFACE.lift, LOT_SURFACE.tile))), material);
  mesh.receiveShadow = true;
  return mesh;
}
