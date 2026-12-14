import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { hash } from "./planMath.js";
import { ROOF_TILES } from "./roofConfig.js";

const glsl = (value) => value.toFixed(4);

const planeUv = (meters) => `
vec3 tileNormal = normalize( normal );
vec3 tileRise = vec3( 0.0, 1.0, 0.0 ) - tileNormal * tileNormal.y;
float tileSteep = length( tileRise );
vec3 tileUp = tileSteep > ${glsl(ROOF_TILES.steepFrom)} ? tileRise / tileSteep : vec3( 0.0, 0.0, 1.0 );
vec2 tileUv = vec2( dot( position, cross( tileUp, tileNormal ) ), dot( position, tileUp ) ) * ${glsl(1 / meters)};
#ifdef USE_MAP
vMapUv = tileUv;
#endif
#ifdef USE_NORMALMAP
vNormalMapUv = tileUv;
#endif
#ifdef USE_ROUGHNESSMAP
vRoughnessMapUv = tileUv;
#endif
`;

function tileMaterial(textures, texture) {
  const meters = ROOF_TILES.meters[texture];
  if (!meters) throw new Error(`屋頂材質「${texture}」沒有設定每格幾公尺（roofConfig.js）`);
  const material = new THREE.MeshStandardMaterial({ ...textures.set(texture), vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(shader.vertexShader, "#include <uv_vertex>", planeUv(meters));
  };
  material.customProgramCacheKey = () => `roof-tiles-${meters}`;
  return material;
}

export function roofTilesOf(building) {
  const look = { ...CITY, ...(building.district ?? {}) };
  if (!look.roofTexture) return null;
  const worn = 1 - ROOF_TILES.weathering * hash(building.index, ROOF_TILES.weatherSalt);
  return { texture: look.roofTexture, tint: new THREE.Color(look.roofTint).multiplyScalar(worn) };
}

export function createRoofMaterials(textures) {
  const made = new Map();
  return Object.freeze({
    of(texture) {
      if (!made.has(texture)) made.set(texture, tileMaterial(textures, texture));
      return made.get(texture);
    },
  });
}
