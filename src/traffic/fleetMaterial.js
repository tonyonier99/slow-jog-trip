import * as THREE from "three";
import { VEHICLES } from "../city/vehicleConfig.js";
import { MOTION } from "./lookConfig.js";

const { plate, paint, bake } = VEHICLES;
const { steer } = VEHICLES.pose;
const f = (value) => value.toFixed(4);

const VERTEX_HEAD = `uniform sampler2D fleetState;
attribute vec4 look;
attribute vec4 axle;
varying vec3 vTint;
varying vec3 vBake;
varying vec4 vLook;
varying float vPlate;
vec3 turned(vec3 v, vec3 axis, float angle) {
  return v * cos(angle) + cross(axis, v) * sin(angle) + axis * dot(axis, v) * (1.0 - cos(angle));
}
`;
const VERTEX_NORMAL = `#include <beginnormal_vertex>
#ifdef USE_BATCHING
int fleetId = int(getIndirectIndex(gl_DrawID));
vec4 state = texelFetch(fleetState, ivec2(fleetId, 0), 0);
float spin = axle.z > 0.0 ? -state.x * axle.z : (axle.z < 0.0 ? state.z : 0.0);
bool wheelSteer = look.y > ${f(MOTION.carSteer - 0.5)};
vec3 barAxis = vec3(${f(steer.axis[0])}, ${f(steer.axis[1])}, 0.0);
objectNormal = turned(objectNormal, vec3(0.0, 0.0, 1.0), spin);
objectNormal = turned(objectNormal, wheelSteer ? vec3(0.0, 1.0, 0.0) : barAxis, state.y * min(look.y, 1.0));
#endif`;
const VERTEX_PLACE = `#include <begin_vertex>
#ifdef USE_BATCHING
transformed = turned(transformed - vec3(axle.xy, 0.0), vec3(0.0, 0.0, 1.0), spin) + vec3(axle.xy, 0.0);
vec3 barPivot = wheelSteer ? vec3(axle.x, 0.0, axle.w) : vec3(${f(steer.pivot[0])}, ${f(steer.pivot[1])}, 0.0);
transformed = turned(transformed - barPivot, wheelSteer ? vec3(0.0, 1.0, 0.0) : barAxis, state.y * min(look.y, 1.0)) + barPivot;
#endif`;
const VERTEX_COLOR = `vColor = color;
vLook = look;
vTint = vec3(1.0);
#ifdef USE_BATCHING_COLOR
vTint = getBatchingColor(getIndirectIndex(gl_DrawID)).rgb;
#endif`;
const VERTEX_UV = `#include <uv_vertex>
vPlate = 0.0;
vBake = vec3(uv - vec2(${f(bake.shift)}, 0.0), 0.0);
#ifdef USE_BATCHING
if (look.x < 0.5 && uv.y > ${f(plate.from)} && uv.y < ${f(plate.to)}) {
  float variant = texelFetch(fleetState, ivec2(int(getIndirectIndex(gl_DrawID)), 0), 0).w;
  vec2 shift = vec2(mod(variant, ${f(plate.columns)}) * ${f(plate.across)}, -floor(variant / ${f(plate.columns)}) * ${f(plate.down)});
  vMapUv += shift;
  vRoughnessMapUv += shift;
  vMetalnessMapUv += shift;
  vPlate = 1.0;
}
#endif`;
const FRAGMENT_HEAD = `varying vec3 vTint;
varying vec3 vBake;
varying vec4 vLook;
varying float vPlate;
uniform sampler2D bakeMap;
uniform sampler2D bakeMask;
uniform sampler2D riderMap;
`;
const FRAGMENT_MAP = `vec4 atlasColor = texture2D(map, vMapUv, vPlate > 0.5 ? ${f(plate.sharpen)} : 0.0);
vec4 bakeColor = texture2D(bakeMap, vBake.xy);
vec3 bakeLook = texture2D(bakeMask, vBake.xy).rgb;
vec4 riderColor = texture2D(riderMap, vBake.xy + vec2(${f(bake.shift)}, 0.0));`;
const FRAGMENT_COLOR = `vec3 atlasLook = texture2D(roughnessMap, vRoughnessMapUv).rgb;
vec3 fleetLook = atlasLook;
vec3 paintTint = vTint * mix(1.0, ${f(paint.keep)}, smoothstep(${f(paint.from)}, ${f(paint.to)}, dot(vTint, vec3(0.2126, 0.7152, 0.0722))));
if (vLook.x < 0.5) diffuseColor.rgb = atlasColor.rgb * vColor.rgb * mix(vec3(1.0), paintTint, atlasLook.r);
else if (vLook.x < 1.5) {
  fleetLook = bakeLook;
  diffuseColor.rgb = (bakeColor.rgb + paintTint * bakeLook.r * bakeLook.r) * vColor.rgb;
} else {
  fleetLook = vec3(0.0, vLook.zw);
  diffuseColor.rgb = vLook.x < 2.5 ? riderColor.rgb * vColor.rgb : vColor.rgb * mix(vec3(1.0), vTint, step(3.1, vLook.x));
}`;

const swapped = (source, pairs) => pairs.reduce((text, [from, to]) => {
  if (!text.includes(from)) throw new Error(`車流的材質接不上：找不到 ${from}`);
  return text.replace(from, to);
}, source);

const withVertex = (source) => VERTEX_HEAD.concat(swapped(source, [
  ["#include <beginnormal_vertex>", VERTEX_NORMAL], ["#include <begin_vertex>", VERTEX_PLACE], ["#include <color_vertex>", VERTEX_COLOR], ["#include <uv_vertex>", VERTEX_UV],
]));
const withFragment = (source) => FRAGMENT_HEAD.concat(swapped(source, [
  ["#include <map_fragment>", FRAGMENT_MAP], ["#include <color_fragment>", FRAGMENT_COLOR],
  ["#include <roughnessmap_fragment>", "float roughnessFactor = fleetLook.g;"], ["#include <metalnessmap_fragment>", "float metalnessFactor = fleetLook.b;"],
]));

const ON_GROUND = Object.freeze({ GROUND_FIXED: "" });
export const fleetShadow = () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, defines: { ...ON_GROUND } });

export function fleetMaterial({ map, roughnessMap, bakeMap, bakeMask, riderMap, stateMap }) {
  const material = new THREE.MeshStandardMaterial({ defines: { STANDARD: "", ...ON_GROUND }, map, roughnessMap, metalnessMap: roughnessMap, roughness: 1, metalness: 1, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { bakeMap: { value: bakeMap }, bakeMask: { value: bakeMask }, riderMap: { value: riderMap }, fleetState: { value: stateMap } });
    shader.vertexShader = withVertex(shader.vertexShader);
    shader.fragmentShader = withFragment(shader.fragmentShader);
  };
  material.customProgramCacheKey = () => "trafficFleet";
  return material;
}
