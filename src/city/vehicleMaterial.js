import * as THREE from "three";
import { VEHICLES } from "./vehicleConfig.js";

const { plate, paint, bake, coat, dust, clear } = VEHICLES;
const { steer } = VEHICLES.pose;
const f = (value) => value.toFixed(4);

const VERTEX_HEAD = `varying vec3 vTint;
varying float vPlate;
varying vec3 vBake;
varying vec3 vBody;
varying vec3 vBodyNormal;
attribute float accessory;
attribute float instanceLayer;
`;
const FRAGMENT_HEAD = `varying vec3 vTint;
varying float vPlate;
varying vec3 vBake;
varying vec3 vBody;
varying vec3 vBodyNormal;
uniform sampler2D bakeMap;
uniform sampler2D bakeMask;
uniform sampler2D dustMap;
uniform vec3 dustColor;
`;
const STEER_NORMAL = `#include <beginnormal_vertex>
float steerAngle = 0.0;
vec3 steerAxis = vec3(${f(steer.axis[0])}, ${f(steer.axis[1])}, 0.0);
#ifdef USE_INSTANCING
float steerLevel = floor(instanceLayer / ${f(steer.unit)} + 0.001);
if (steerLevel > 0.5) steerAngle = (steerLevel - ${f(steer.middle)}) * ${f(steer.step)} * floor(accessory / ${f(steer.accessories)} + 0.01) / ${f(steer.parts)};
objectNormal = steerTurn(objectNormal, steerAxis, steerAngle);
#endif`;
const STEER_TURN = `vec3 steerTurn(vec3 v, vec3 axis, float angle) {
  return v * cos(angle) + cross(axis, v) * sin(angle) + axis * dot(axis, v) * (1.0 - cos(angle));
}
`;
const HIDE_ACCESSORY = `#include <begin_vertex>
vBody = position;
vBodyNormal = normal;
#ifdef USE_INSTANCING
vec3 steerPivot = vec3(${f(steer.pivot[0])}, ${f(steer.pivot[1])}, 0.0);
transformed = steerTurn(transformed - steerPivot, steerAxis, steerAngle) + steerPivot;
float accessoryBit = mod(floor(accessory + 0.5), ${f(steer.accessories)});
if (accessoryBit > 0.5) transformed *= mod(floor((floor(instanceLayer + 0.5) + 0.5) / exp2(accessoryBit - 1.0)), 2.0);
#endif`;
const VERTEX_COLOR = `vColor = color;
vTint = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
vTint = instanceColor.xyz;
#endif`;
const VERTEX_PLATE = `#include <uv_vertex>
vPlate = 0.0;
vBake = vec3(uv - vec2(${f(bake.shift)}, 0.0), step(${f(bake.from)}, uv.x));
#ifdef USE_INSTANCING
if (uv.x < ${f(bake.from)} && uv.y > ${f(plate.from)} && uv.y < ${f(plate.to)}) {
  float plateVariant = floor(fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453) * ${f(plate.variants)});
  vec2 plateShift = vec2(mod(plateVariant, ${f(plate.columns)}) * ${f(plate.across)}, -floor(plateVariant / ${f(plate.columns)}) * ${f(plate.down)});
  vMapUv += plateShift;
  vRoughnessMapUv += plateShift;
  vMetalnessMapUv += plateShift;
  vPlate = 1.0;
}
#endif`;
const FRAGMENT_MAP = `#ifdef USE_MAP
vec4 atlasColor = vPlate > 0.5 ? texture2D(map, vMapUv, ${f(plate.sharpen)}) : texture2D(map, vMapUv);
bool baked = vBake.z > 0.5;
vec4 bakeColor = texture2D(bakeMap, vBake.xy);
vec3 bakeLook = texture2D(bakeMask, vBake.xy).rgb;
if (!baked) diffuseColor *= atlasColor;
#endif`;
const FRAGMENT_COLOR = `vec3 atlasLook = texture2D(roughnessMap, vRoughnessMapUv).rgb;
float paintMask = baked ? smoothstep(0.0, ${f(bake.painted)}, bakeLook.r) : atlasLook.r;
vec3 paintTint = vTint * mix(1.0, ${f(paint.keep)}, smoothstep(${f(paint.from)}, ${f(paint.to)}, dot(vTint, vec3(0.2126, 0.7152, 0.0722))));
if (baked) diffuseColor.rgb = (bakeColor.rgb + paintTint * bakeLook.r * bakeLook.r) * vColor.rgb;
else diffuseColor.rgb *= vColor.rgb * mix(vec3(1.0), paintTint, paintMask);`;
const FRAGMENT_ROUGH = `#include <roughnessmap_fragment>
if (baked) roughnessFactor = bakeLook.g;`;
const FRAGMENT_METAL = `#include <metalnessmap_fragment>
if (baked) metalnessFactor = bakeLook.b;`;
const FRAGMENT_DUST = `
float dustGrain = smoothstep(${f(dust.contrast[0])}, ${f(dust.contrast[1])}, texture2D(dustMap, vec2(vBody.x + vBody.y * 0.31, vBody.z + vBody.y) * ${f(dust.tile)}).g);
float dustShare = smoothstep(${f(dust.from)}, ${f(dust.to)}, vBody.y) * ${f(dust.low)} * mix(0.35, 1.0, dustGrain) + max(vBodyNormal.y, 0.0) * ${f(dust.top)} * dustGrain;
dustShare *= 1.0 - vPlate;
diffuseColor.rgb = mix(diffuseColor.rgb, dustColor * mix(0.35, 1.0, vColor.r), dustShare);
roughnessFactor = min(1.0, roughnessFactor + dustShare * ${f(dust.rough)});`;
const FRAGMENT_COAT = `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
float coatShare = max(paintMask * ${f(coat.paint)}, (1.0 - step(${f(coat.glossyBelow)}, baked ? bakeLook.g : atlasLook.g)) * (1.0 - metalnessFactor) * ${f(coat.glossy)});
material.clearcoat *= coatShare * (1.0 - dustShare);
#endif`;
const FRAGMENT_CLEAR = `float clearEdge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), ${f(clear.power)});
float clearShare = mix(vColor.a, 1.0, clearEdge * ${f(clear.edge)});
gl_FragColor = vec4(totalDiffuse * clearShare + totalSpecular, clearShare);`;

const withVertex = (source) => VERTEX_HEAD + STEER_TURN + source.replace("#include <beginnormal_vertex>", STEER_NORMAL).replace("#include <begin_vertex>", HIDE_ACCESSORY).replace("#include <color_vertex>", VERTEX_COLOR).replace("#include <uv_vertex>", VERTEX_PLATE);

function withFragment(source, { fine, glass }) {
  const base = source.replace("#include <map_fragment>", FRAGMENT_MAP).replace("#include <color_fragment>", FRAGMENT_COLOR)
    .replace("#include <roughnessmap_fragment>", FRAGMENT_ROUGH).replace("#include <metalnessmap_fragment>", FRAGMENT_METAL + (fine ? FRAGMENT_DUST : ""));
  const coated = fine ? base.replace("#include <lights_physical_fragment>", FRAGMENT_COAT) : base;
  return FRAGMENT_HEAD + (glass ? coated.replace("#include <opaque_fragment>", FRAGMENT_CLEAR).replace("#include <premultiplied_alpha_fragment>", "") : coated);
}

const GLASS_LOOK = Object.freeze({ transparent: true, premultipliedAlpha: true, depthWrite: false });

export function vehicleMaterial({ map, roughnessMap, bakeMap, bakeMask, dustMap }, { fine = false, glass = false } = {}) {
  const shared = { map, roughnessMap, metalnessMap: roughnessMap, roughness: 1, metalness: 1, vertexColors: true, ...(glass ? GLASS_LOOK : {}) };
  const material = fine ? new THREE.MeshPhysicalMaterial({ ...shared, clearcoat: 1, clearcoatRoughness: coat.roughness }) : new THREE.MeshStandardMaterial(shared);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { bakeMap: { value: bakeMap }, bakeMask: { value: bakeMask }, dustMap: { value: dustMap }, dustColor: { value: new THREE.Color(dust.color) } });
    shader.vertexShader = withVertex(shader.vertexShader);
    shader.fragmentShader = withFragment(shader.fragmentShader, { fine, glass });
  };
  material.customProgramCacheKey = () => `vehicleAtlas|${fine}|${glass}`;
  return material;
}

export function vehicleShadowMaterial({ map }) {
  return new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: map, transparent: true, opacity: VEHICLES.shadow.opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
