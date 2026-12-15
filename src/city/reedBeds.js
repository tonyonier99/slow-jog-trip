import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { QUALITY } from "../quality.js";
import { RICE } from "./cityConfig.js";
import { hash, insideRing, openRing } from "./planMath.js";
import { loadTexture } from "./textureLoad.js";
import { BANK, WATERSIDE } from "./watersideConfig.js";
import { REEDS } from "./qijiaochuanLook.js";

const REED_KIND = "reed";
const TERRACE_KIND = "terrace";
const SALTS = Object.freeze({ angle: 971, reach: 972, tall: 973, cell: 974, turn: 975 });
const LUMA = "vec3(0.2126, 0.7152, 0.0722)";
const glsl = (value) => value.toFixed(4);
const vec = (values) => `vec${values.length}(${values.map(glsl).join(", ")})`;

function clumpGeometry() {
  const corners = [];
  const uvs = [];
  const indices = [];
  for (let blade = 0; blade < REEDS.blades; blade += 1) {
    const angle = (blade / REEDS.blades) * Math.PI;
    const [across, along] = [Math.cos(angle) / 2, Math.sin(angle) / 2];
    const first = blade * 4;
    corners.push(-across, 0, -along, across, 0, along, across, 1, along, -across, 1, -along);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

function clumpsOf(plan) {
  const terraces = plan.areas.filter((area) => area.kind === TERRACE_KIND).map((area) => openRing(area.ring));
  const onTerrace = (x, z) => terraces.some((ring) => insideRing(x, z, ring));
  const [terraceTop, waterTop] = [-BANK.drop + WATERSIDE.terrace.lift, -BANK.drop];
  const perSpot = REEDS.clumps[QUALITY.id];
  return plan.points.filter((point) => point.kind === REED_KIND).flatMap(({ at: [x, z] }, spot) =>
    Array.from({ length: perSpot }, (_, index) => {
      const seed = spot * 13 + index;
      const angle = hash(seed, SALTS.angle) * Math.PI * 2;
      const reach = hash(seed, SALTS.reach) * REEDS.spacing * REEDS.jitter * 2;
      const [cx, cz] = [x + Math.cos(angle) * reach, z + Math.sin(angle) * reach];
      const tall = REEDS.height[0] + hash(seed, SALTS.tall) * (REEDS.height[1] - REEDS.height[0]);
      return [cx, onTerrace(cx, cz) ? terraceTop : waterTop, cz, tall, hash(seed, SALTS.cell), hash(seed, SALTS.turn)];
    }),
  );
}

const DECLARE = `
attribute vec4 reedAt;
attribute vec2 reedSeed;
varying float vReedUp;
`;

const PLACE = `
float reedTurn = reedSeed.y * 6.2831853;
vec2 reedSpread = mat2(cos(reedTurn), -sin(reedTurn), sin(reedTurn), cos(reedTurn)) * position.xz * ${glsl(REEDS.width)};
vec3 transformed = vec3(reedAt.x + reedSpread.x, reedAt.y + position.y * reedAt.w, reedAt.z + reedSpread.y);
vReedUp = position.y;
`;

const SHADE = `
#include <map_fragment>
{
  vec3 reedTexel = diffuseColor.rgb / max(diffuse, vec3(0.001));
  float reedDetail = clamp(dot(reedTexel, ${LUMA}) / ${glsl(REEDS.meanLight)}, ${glsl(REEDS.detail[0])}, ${glsl(REEDS.detail[1])});
  float reedSat = (max(max(reedTexel.r, reedTexel.g), reedTexel.b) - min(min(reedTexel.r, reedTexel.g), reedTexel.b)) / max(max(max(reedTexel.r, reedTexel.g), reedTexel.b), 0.001);
  float reedPlume = (1.0 - smoothstep(${glsl(REEDS.plumeSat[0])}, ${glsl(REEDS.plumeSat[1])}, reedSat)) * smoothstep(${glsl(REEDS.plumeFrom[0])}, ${glsl(REEDS.plumeFrom[1])}, vReedUp);
  vec3 reedLeaf = diffuse * reedDetail * mix(${glsl(REEDS.rootShade)}, 1.0, smoothstep(0.0, 0.6, vReedUp));
  diffuseColor.rgb = mix(reedLeaf, ${vec(REEDS.plume)} * mix(0.8, 1.15, reedDetail / ${glsl(REEDS.detail[1])}), reedPlume);
}
`;

function reedMaterial(cards) {
  const material = new THREE.MeshStandardMaterial({ map: cards, color: REEDS.tint, alphaTest: REEDS.alphaTest, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    const upright = injectInstead(DECLARE + shader.vertexShader, "#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);");
    const placed = injectInstead(upright, "#include <begin_vertex>", PLACE);
    shader.vertexShader = injectAfter(placed, "#include <uv_vertex>", `vMapUv.x = (floor(reedSeed.x * ${glsl(RICE.cells)} * 0.999) + uv.x) / ${glsl(RICE.cells)};`);
    const shaded = injectInstead("varying float vReedUp;\n" + shader.fragmentShader, "#include <map_fragment>", SHADE);
    shader.fragmentShader = injectAfter(shaded, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "city-reeds";
  return material;
}

export function buildReedBeds(plan) {
  const group = new THREE.Group();
  const clumps = clumpsOf(plan);
  if (clumps.length === 0) return group;
  const { texture: cards } = loadTexture(RICE.texture, "水邊草叢");
  cards.colorSpace = THREE.SRGBColorSpace;
  const geometry = clumpGeometry();
  geometry.setAttribute("reedAt", new THREE.InstancedBufferAttribute(Float32Array.from(clumps.flatMap(([x, y, z, tall]) => [x, y, z, tall])), 4));
  geometry.setAttribute("reedSeed", new THREE.InstancedBufferAttribute(Float32Array.from(clumps.flatMap(([, , , , cell, turn]) => [cell, turn])), 2));
  geometry.instanceCount = clumps.length;
  const mesh = new THREE.Mesh(geometry, reedMaterial(cards));
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  group.add(mesh);
  return group;
}
