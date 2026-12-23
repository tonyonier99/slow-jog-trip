// 規則見 docs/技術規範.md 第 9 節第 66、68、209 條。
import * as THREE from "three";
import { VEHICLES } from "./vehicleConfig.js";

const { plate, paint, scan, coat, dust, clear } = VEHICLES;
const f = (value) => value.toFixed(4);

const VERTEX_HEAD = `varying vec3 vTint;
varying float vPlate;
varying vec3 vScan;
varying vec3 vBody;
varying vec3 vBodyNormal;
attribute float accessory;
attribute float instanceLayer;
`;
const FRAGMENT_HEAD = `varying vec3 vTint;
varying float vPlate;
varying vec3 vScan;
varying vec3 vBody;
varying vec3 vBodyNormal;
uniform sampler2D scanMap;
uniform sampler2D scanMask;
uniform sampler2D dustMap;
uniform vec3 dustColor;
`;
const HIDE_ACCESSORY = `#include <begin_vertex>
vBody = position;
vBodyNormal = normal;
#ifdef USE_INSTANCING
float accessoryBit = floor(accessory + 0.5);
if (accessoryBit > 0.5) transformed *= mod(floor((floor(instanceLayer + 0.5) + 0.5) / exp2(accessoryBit - 1.0)), 2.0);
#endif`;
const VERTEX_COLOR = `vColor = color;
vTint = vec3(1.0);
#ifdef USE_INSTANCING_COLOR
vTint = instanceColor.xyz;
#endif`;
const VERTEX_PLATE = `#include <uv_vertex>
vPlate = 0.0;
vScan = vec3(uv - vec2(${f(scan.shift)}, 0.0), step(${f(scan.from)}, uv.x));
#ifdef USE_INSTANCING
if (uv.x < ${f(scan.from)} && uv.y > ${f(plate.from)} && uv.y < ${f(plate.to)}) {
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
bool scanned = vScan.z > 0.5;
vec4 scanColor = texture2D(scanMap, vScan.xy);
vec3 scanLook = texture2D(scanMask, vScan.xy).rgb;
diffuseColor *= scanned ? scanColor : atlasColor;
#endif`;
const FRAGMENT_COLOR = `vec3 atlasLook = texture2D(roughnessMap, vRoughnessMapUv).rgb;
float paintMask = scanned ? scanLook.r : atlasLook.r;
vec3 paintTint = vTint * mix(1.0, ${f(paint.keep)}, smoothstep(${f(paint.from)}, ${f(paint.to)}, dot(vTint, vec3(0.2126, 0.7152, 0.0722))));
diffuseColor.rgb *= (scanned ? mix(vec3(1.0), vColor.rgb, scanLook.b) : vColor.rgb) * mix(vec3(1.0), paintTint, paintMask);`;
const FRAGMENT_ROUGH = `#include <roughnessmap_fragment>
if (scanned) roughnessFactor = scanLook.g;`;
const FRAGMENT_METAL = `#include <metalnessmap_fragment>
if (scanned) metalnessFactor = 0.0;`;
const FRAGMENT_DUST = `
float dustGrain = smoothstep(${f(dust.contrast[0])}, ${f(dust.contrast[1])}, texture2D(dustMap, vec2(vBody.x + vBody.y * 0.31, vBody.z + vBody.y) * ${f(dust.tile)}).g);
float dustShare = smoothstep(${f(dust.from)}, ${f(dust.to)}, vBody.y) * ${f(dust.low)} * mix(0.35, 1.0, dustGrain) + max(vBodyNormal.y, 0.0) * ${f(dust.top)} * dustGrain;
dustShare *= 1.0 - vPlate;
diffuseColor.rgb = mix(diffuseColor.rgb, dustColor * mix(0.35, 1.0, vColor.r), dustShare);
roughnessFactor = min(1.0, roughnessFactor + dustShare * ${f(dust.rough)});`;
const FRAGMENT_COAT = `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
float coatShare = max(paintMask * ${f(coat.paint)}, (1.0 - step(${f(coat.glossyBelow)}, scanned ? scanLook.g : atlasLook.g)) * (1.0 - metalnessFactor) * ${f(coat.glossy)});
material.clearcoat *= coatShare * (1.0 - dustShare) * (scanned ? ${f(coat.scan)} : 1.0);
if (scanned) material.clearcoatRoughness = ${f(coat.scanRoughness)};
#endif`;
const FRAGMENT_CLEAR = `float clearEdge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), ${f(clear.power)});
float clearShare = mix(vColor.a, 1.0, clearEdge * ${f(clear.edge)});
gl_FragColor = vec4(totalDiffuse * clearShare + totalSpecular, clearShare);`;

const withVertex = (source) => VERTEX_HEAD + source.replace("#include <begin_vertex>", HIDE_ACCESSORY).replace("#include <color_vertex>", VERTEX_COLOR).replace("#include <uv_vertex>", VERTEX_PLATE);

function withFragment(source, { fine, glass }) {
  const base = source.replace("#include <map_fragment>", FRAGMENT_MAP).replace("#include <color_fragment>", FRAGMENT_COLOR)
    .replace("#include <roughnessmap_fragment>", FRAGMENT_ROUGH).replace("#include <metalnessmap_fragment>", FRAGMENT_METAL + (fine ? FRAGMENT_DUST : ""));
  const coated = fine ? base.replace("#include <lights_physical_fragment>", FRAGMENT_COAT) : base;
  return FRAGMENT_HEAD + (glass ? coated.replace("#include <opaque_fragment>", FRAGMENT_CLEAR).replace("#include <premultiplied_alpha_fragment>", "") : coated);
}

const GLASS_LOOK = Object.freeze({ transparent: true, premultipliedAlpha: true, depthWrite: false });

// fine：近看用的材質（車漆多一層清漆、下緣有灰）；glass：半透明的玻璃與燈殼。都不給就是原本遠近共用的那一種。
export function vehicleMaterial({ map, roughnessMap, scanMap, scanMask, dustMap }, { fine = false, glass = false } = {}) {
  const shared = { map, roughnessMap, metalnessMap: roughnessMap, roughness: 1, metalness: 1, vertexColors: true, ...(glass ? GLASS_LOOK : {}) };
  const material = fine ? new THREE.MeshPhysicalMaterial({ ...shared, clearcoat: 1, clearcoatRoughness: coat.roughness }) : new THREE.MeshStandardMaterial(shared);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { scanMap: { value: scanMap }, scanMask: { value: scanMask }, dustMap: { value: dustMap }, dustColor: { value: new THREE.Color(dust.color) } });
    shader.vertexShader = withVertex(shader.vertexShader);
    shader.fragmentShader = withFragment(shader.fragmentShader, { fine, glass });
  };
  material.customProgramCacheKey = () => `vehicleAtlas|${fine}|${glass}`;
  return material;
}

export function vehicleShadowMaterial({ map }) {
  return new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: map, transparent: true, opacity: VEHICLES.shadow.opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
