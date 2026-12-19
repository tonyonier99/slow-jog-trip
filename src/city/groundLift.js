// 規則見 docs/技術規範.md 第 9 節第 72 條：只有設定了高程的地點才呼叫 installGroundLift，其他地點的著色程式一個字都不變。
import * as THREE from "three";
import { GROUND } from "./groundConfig.js";
import { surfaceAt } from "./groundHeight.js";
import { coarseSpan, spanAround } from "./groundCullSpan.js";
import { CITY } from "./cityConfig.js";

const LIFTED_SHADERS = Object.freeze(["basic", "lambert", "phong", "standard", "physical", "toon", "matcap", "normal", "depth", "distanceRGBA", "points", "dashed"]);
const NORMAL_STEP = 1.5;
const PARS_ANCHOR = "clipping_planes_pars_vertex";

// three.js 會替每個材質複製一份貼圖類的 uniform（UniformsUtils.clone），每份都會重新上傳到顯示晶片；高度圖只有一張，複製時回傳自己。
class SharedHeightMap extends THREE.DataTexture {
  clone() {
    return this;
  }
}

const HEIGHT_AT = /* glsl */ `
uniform sampler2D groundHeightMap;
uniform vec4 groundFrame;
float groundTexel( ivec2 spot ) {
  return texelFetch( groundHeightMap, clamp( spot, ivec2( 0 ), ivec2( groundFrame.w ) - 1 ), 0 ).r;
}
float groundHeightAt( vec2 xz ) {
  vec2 grid = clamp( ( xz - groundFrame.xy ) * groundFrame.z, vec2( 0.0 ), vec2( groundFrame.w - 1.001 ) );
  vec2 corner = floor( grid );
  vec2 part = grid - corner;
  ivec2 at = ivec2( corner );
  float top = mix( groundTexel( at ), groundTexel( at + ivec2( 1, 0 ) ), part.x );
  float bottom = mix( groundTexel( at + ivec2( 0, 1 ) ), groundTexel( at + ivec2( 1, 1 ) ), part.x );
  return mix( top, bottom, part.y );
}
`;

const PARS = /* glsl */ `
#define GROUND_LIFT
${HEIGHT_AT}
#if !defined( USE_SKINNING ) && !defined( USE_INSTANCING )
attribute vec2 groundPin;
#endif
`;

const LIFT = /* glsl */ `
#if defined( GROUND_LIFT ) && !defined( USE_SKINNING ) && !defined( GROUND_FIXED )
{
  mat4 groundPlace = modelMatrix;
  #ifdef USE_INSTANCING
    groundPlace = groundPlace * instanceMatrix;
    #ifdef GROUND_SPREAD
      float groundLevel = groundHeightAt( ( groundPlace * vec4( transformed, 1.0 ) ).xz );
    #else
      float groundLevel = groundHeightAt( groundPlace[ 3 ].xz );
    #endif
  #else
    float groundLevel = groundPin.x > 0.5 ? groundPin.y : groundHeightAt( ( groundPlace * vec4( transformed, 1.0 ) ).xz );
  #endif
  transformed += inverse( mat3( groundPlace ) ) * vec3( 0.0, groundLevel, 0.0 );
}
#endif
`;

const TILT = /* glsl */ `
#if defined( GROUND_LIFT ) && !defined( USE_SKINNING ) && !defined( GROUND_FIXED ) && !defined( USE_INSTANCING )
{
  vec3 groundNormal = normalize( mat3( modelMatrix ) * objectNormal );
  if ( groundPin.x < 0.5 && abs( groundNormal.y ) > 0.3 ) {
    vec2 groundSpot = ( modelMatrix * vec4( position, 1.0 ) ).xz;
    float run = ${NORMAL_STEP.toFixed(2)};
    float east = ( groundHeightAt( groundSpot + vec2( run, 0.0 ) ) - groundHeightAt( groundSpot - vec2( run, 0.0 ) ) ) / ( 2.0 * run );
    float south = ( groundHeightAt( groundSpot + vec2( 0.0, run ) ) - groundHeightAt( groundSpot - vec2( 0.0, run ) ) ) / ( 2.0 * run );
    objectNormal = inverse( mat3( modelMatrix ) ) * normalize( groundNormal + vec3( -east, 0.0, -south ) * groundNormal.y );
  }
}
#endif
`;

function heightTexture(field) {
  const texture = new SharedHeightMap(field.heights, field.columns, field.rows, THREE.RedFormat, THREE.FloatType);
  Object.assign(texture, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, flipY: false });
  texture.needsUpdate = true;
  return texture;
}

function patchChunks() {
  const chunks = THREE.ShaderChunk;
  [PARS_ANCHOR, "project_vertex", "beginnormal_vertex"].forEach((name) => {
    if (typeof chunks[name] !== "string") throw new Error(`著色程式片段 ${name} 不見了（three.js 版本可能改了名稱）`);
  });
  chunks[PARS_ANCHOR] = `${chunks[PARS_ANCHOR]}\n${PARS}`;
  chunks.project_vertex = `${LIFT}\n${chunks.project_vertex}`;
  chunks.beginnormal_vertex = `${chunks.beginnormal_vertex}\n${TILT}`;
}

function addUniforms(texture, field) {
  const frame = new THREE.Vector4(field.west, field.north, 1 / field.cell, field.columns);
  LIFTED_SHADERS.forEach((id) => {
    const shader = THREE.ShaderLib[id];
    if (!shader) throw new Error(`three.js 沒有 ${id} 著色程式（版本可能改了）`);
    if (shader.vertexShader.includes("<project_vertex>") && !shader.vertexShader.includes(`<${PARS_ANCHOR}>`)) throw new Error(`${id} 著色程式沒有 ${PARS_ANCHOR}，地面高低接不上`);
    Object.assign(shader.uniforms, { groundHeightMap: { value: texture }, groundFrame: { value: frame } });
  });
}

// CITY.ground.cull（{ cell, most }）：用物件周圍粗格的地面最低／最高來包球（同時涵蓋被抬高與高度已是絕對值的物件），不再用整張圖的最陡坡度；
// 涵蓋超過 most 格的大物件與沒設定的地點照舊（見 docs/技術規範.md 第 9 節第 116 條）。
const materialsOf = (object) => [object.material].flat().filter(Boolean);
const fixedOnly = (object) => materialsOf(object).every((material) => material.defines && "GROUND_FIXED" in material.defines);
const liftedOnly = (object) => materialsOf(object).every((material) => !material.isShaderMaterial && !(material.defines && "GROUND_FIXED" in material.defines));

function widened(sphere, object, field, span, most) {
  const local = span ? spanAround(span, sphere.center.x, sphere.center.z, sphere.radius, most) : null;
  if (!local) {
    sphere.center.y += surfaceAt(sphere.center.x, sphere.center.z);
    sphere.radius += sphere.radius * field.slope + field.rise + GROUND.cull.margin;
    return sphere;
  }
  const lifted = liftedOnly(object);
  const [low, high] = fixedOnly(object) ? [0, 0] : lifted ? [local.low, local.high] : [Math.min(local.low, 0), Math.max(local.high, 0)];
  sphere.center.y += (low + high) / 2;
  sphere.radius += (high - low) / 2 + GROUND.cull.margin;
  return sphere;
}

function liftCulling(field) {
  const sphere = new THREE.Sphere();
  const tight = CITY.ground?.cull ?? null;
  const span = tight ? coarseSpan(field, tight.cell) : null;
  THREE.Frustum.prototype.intersectsObject = function intersectsLifted(object) {
    const source = object.boundingSphere !== undefined ? object : object.geometry;
    if (source.boundingSphere === null) (object.boundingSphere !== undefined ? object.computeBoundingSphere() : source.computeBoundingSphere());
    sphere.copy(source.boundingSphere).applyMatrix4(object.matrixWorld);
    if (!object.isSkinnedMesh) widened(sphere, object, field, span, tight?.most);
    return this.intersectsSphere(sphere);
  };
}

export function installGroundLift(field) {
  if (field.columns !== field.rows) throw new Error("地面高低格網要是正方形");
  const texture = heightTexture(field);
  patchChunks();
  addUniforms(texture, field);
  liftCulling(field);
  return texture;
}

export function spreadOnGround(material) {
  material.defines = { ...(material.defines ?? {}), GROUND_SPREAD: "" };
  material.needsUpdate = true;
}

export function keepFlat(root) {
  root.traverse((node) => {
    [node.material].flat().filter(Boolean).forEach((material) => {
      material.defines = { ...(material.defines ?? {}), GROUND_FIXED: "" };
      material.needsUpdate = true;
    });
  });
}
