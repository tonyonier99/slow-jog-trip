import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { BARK_FRAGMENT_HEAD, BARK_VERTEX_BODY, BARK_VERTEX_HEAD, barkKeyOf, barkLookOf, barkMapFragment, barkNormalFragment } from "./barkLook.js";
import { LEAF_LIGHT_HEAD, LEAF_TINT, LEAF_WORLD, crownScatter, leafGlow } from "./leafLight.js";
import { ACTIVE_CITY } from "./cityConfig.js";
import { SWAP_HEAD, SWAP_UNIFORMS, swapFade } from "./plantSwap.js";
import { PLANT_LOD, PLANT_LOOK } from "./treeConfig.js";

const f = (value) => value.toFixed(3);

export const PLANT_BAYER = `
float plantBayer(vec2 pixel) {
  ivec2 cell = ivec2(mod(pixel, 4.0));
  const float order[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
  return (order[cell.x + cell.y * 4] + 0.5) / 16.0;
}`;

export const PLANT_ORIGIN = `
#ifdef USE_INSTANCING
mat4 plantPlace = modelMatrix * instanceMatrix;
#else
mat4 plantPlace = modelMatrix;
#endif`;

export const PLANT_ROOT = `
vec3 plantRoot = plantPlace[3].xyz;
#if defined( GROUND_LIFT ) && !defined( GROUND_FIXED )
plantRoot.y += groundHeightAt(plantRoot.xz);
#endif`;

const NEVER = 1e6;
export const MESH_ONLY = Object.freeze([NEVER, NEVER + 1]);

export function fadeBand(meshRange, fade = PLANT_LOD.fade) {
  return meshRange > 0 ? [meshRange - fade, meshRange] : [-2, -1];
}

export const fadeVertex = ([from, to]) => `
${PLANT_ORIGIN}
${PLANT_ROOT}
vPlantFade = smoothstep(${f(from)}, ${f(to)}, distance(plantRoot, cameraPosition));`;

export const swapBand = (range) => Object.freeze(range > 0 ? { swap: true, range, id: `swap${range}` } : { swap: true, range: 0, id: "swap0" });

const bandVertex = (band) => (band.swap ? `${PLANT_ORIGIN}\n${swapFade("vPlantFade", "plantPlace[3].xz", band.range)}` : fadeVertex(band));
const bandId = (band) => (band.swap ? band.id : band.join("-"));

export const NEAR_ONLY = "if (vPlantFade > plantBayer(gl_FragCoord.xy)) discard;";
export const FAR_ONLY = "if (vPlantFade <= plantBayer(gl_FragCoord.xy)) discard;";

function withFade(material, band, key, extra = {}) {
  material.onBeforeCompile = (shader) => {
    const vertex = injectAfter(shader.vertexShader, "#include <common>", `varying float vPlantFade;\n${band.swap ? SWAP_HEAD : ""}\n${extra.vertexHead ?? ""}`);
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", `${bandVertex(band)}\n${extra.vertexBody ?? ""}`);
    const head = injectAfter(shader.fragmentShader, "#include <common>", `varying float vPlantFade;\n${PLANT_BAYER}\n${extra.fragmentHead ?? ""}`);
    const faded = injectAfter(head, "#include <clipping_planes_fragment>", NEAR_ONLY);
    Object.assign(shader.uniforms, band.swap ? SWAP_UNIFORMS : {}, extra.uniforms ?? {});
    shader.fragmentShader = (extra.fragment ?? ((source) => source))(faded);
  };
  material.customProgramCacheKey = () => `${key}-${bandId(band)}`;
  return material;
}

function cityBarkMaterial(kit, band) {
  const { cityBark, cityBarkNormal } = kit.textures;
  const look = barkLookOf(kit);
  const material = new THREE.MeshStandardMaterial({ map: cityBark, roughness: PLANT_LOOK.barkRoughness });
  return withFade(material, band, `plant-bark-city${barkKeyOf(kit)}`, {
    vertexHead: BARK_VERTEX_HEAD,
    vertexBody: BARK_VERTEX_BODY,
    fragmentHead: BARK_FRAGMENT_HEAD,
    uniforms: { uBarkNormal: { value: cityBarkNormal } },
    fragment: (source) => injectAfter(injectInstead(source, "#include <map_fragment>", barkMapFragment(look)), "#include <normal_fragment_maps>", barkNormalFragment(look)),
  });
}

export function barkMaterial(kit, band) {
  if (kit.textures.cityBark) return cityBarkMaterial(kit, band);
  const { bark, barkNormal } = kit.textures;
  const scale = new THREE.Vector2(PLANT_LOOK.barkNormal, PLANT_LOOK.barkNormal);
  return withFade(new THREE.MeshStandardMaterial({ map: bark, normalMap: barkNormal, normalScale: scale, roughness: PLANT_LOOK.barkRoughness }), band, "plant-bark");
}

const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

const LEAF_DEPTH = PLANT_LOOK.leafDepth;
export const PLANT_LEAF_COLOR = `
vec3 plantLeafColor(vec3 color) {
  float depth = pow(max(dot(color, vec3(0.2126, 0.7152, 0.0722)), 1e-4) / ${f(LEAF_DEPTH.ref)}, ${f(LEAF_DEPTH.power)});
  return color * ${v3(PLANT_LOOK.leafGrade)} * clamp(depth, ${f(LEAF_DEPTH.least)}, ${f(LEAF_DEPTH.most)});
}`;

const LITTER_TOUCH = PLANT_LOOK.litterCities.includes(ACTIVE_CITY) ? `diffuseColor.rgb *= ${v3(PLANT_LOOK.litterTint)}` : "discard";

const LEAF_SHADE = `
diffuseColor.rgb = plantLeafColor(diffuseColor.rgb);
${LEAF_TINT}
diffuseColor.rgb *= mix(${f(PLANT_LOOK.underside)}, 1.0, smoothstep(-0.9, 0.5, vPlantUp));
if (vPlantUp >= ${f(PLANT_LOOK.litterUp)}) ${LITTER_TOUCH};`;

const LITTER_SMALL = `
#ifdef USE_INSTANCING
if (normal.y >= ${f(PLANT_LOOK.litterUp)} && length(instanceMatrix[0].xyz) > ${f(PLANT_LOOK.litterMaxScale)}) transformed = vec3(0.0);
#endif`;

const EDGE_ON = `
{
  vec3 plantFace = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
  if (vPlantUp < ${f(PLANT_LOOK.litterUp)}) diffuseColor.a *= smoothstep(${f(PLANT_LOOK.edgeOn[0])}, ${f(PLANT_LOOK.edgeOn[1])}, abs(dot(plantFace, normalize(vViewPosition))));
}`;

export const leafSheen = (share) => `
material.specularColor *= mix(1.0, ${f(PLANT_LOOK.leafSpecular)}, ${share});
material.specularF90 *= mix(1.0, ${f(PLANT_LOOK.leafSpecular)}, ${share});`;

const leafCover = (cover) => `
{
  vec2 leafTexel = vMapUv * vec2(textureSize(map, 0));
  float leafLevel = 0.5 * log2(max(max(dot(dFdx(leafTexel), dFdx(leafTexel)), dot(dFdy(leafTexel), dFdy(leafTexel))), 1.0));
  diffuseColor.a = min(diffuseColor.a * (1.0 + leafLevel * ${f(cover)}), 1.0);
}`;

const fineMap = (bias) => `diffuseColor *= texture2D(map, vMapUv, ${f(bias)});`;

const LEAF_NORMAL = "normal = normalize(vNormal);";
const LEAF_RELIEF = `
{
  vec2 leafSlope = texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0;
  normal = normalize(normalize(vNormal) + (tbn[0] * leafSlope.x + tbn[1] * leafSlope.y) * faceDirection * ${f(PLANT_LOOK.leafRelief)});
}`;

const leafFragment = (relief, edgeOn, fine) => (source) => {
  const dull = injectAfter(source, "#include <lights_physical_fragment>", leafSheen("1.0"));
  const sampled = fine ? fineMap(fine.bias) : "#include <map_fragment>";
  const thinned = injectInstead(dull, "#include <map_fragment>", `${sampled}\n${relief ? leafCover(fine?.cover ?? PLANT_LOOK.leafCover) : ""}\n${edgeOn ? EDGE_ON : ""}`);
  const shaded = injectAfter(thinned, "#include <color_fragment>", LEAF_SHADE);
  const lit = injectAfter(shaded, "#include <lights_fragment_end>", `${leafGlow(f(PLANT_LOOK.leafGlow))}\n${crownScatter}`);
  return relief ? injectAfter(lit, "#include <normal_fragment_maps>", LEAF_RELIEF) : injectAfter(lit, "#include <normal_fragment_begin>", LEAF_NORMAL);
};

export function leafMaterial(kit, band, { edgeOn = !kit.manifest?.flatLeaves } = {}) {
  const relief = kit.textures.leavesNormal ?? null;
  const fine = kit.manifest?.leafFine ?? null;
  const material = new THREE.MeshStandardMaterial({
    map: kit.textures.leaves,
    ...(relief ? { normalMap: relief } : {}),
    alphaTest: PLANT_LOOK.leafAlphaTest,
    alphaToCoverage: PLANT_LOD.alphaToCoverage,
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: PLANT_LOOK.leafRoughness,
  });
  return withFade(material, band, `${relief ? "plant-leaves-relief" : "plant-leaves"}${edgeOn ? "" : "-solid"}${fine ? `-fine${fine.bias}_${fine.cover}` : ""}`, {
    vertexHead: "varying vec3 vLeafWorld;\nvarying float vPlantUp;",
    vertexBody: `${LITTER_SMALL}\n${LEAF_WORLD}\nvPlantUp = normal.y;`,
    fragmentHead: `${LEAF_LIGHT_HEAD}\nvarying float vPlantUp;\n${PLANT_LEAF_COLOR}`,
    fragment: leafFragment(Boolean(relief), edgeOn, fine),
  });
}

export function decalMaterial(kit) {
  return new THREE.MeshBasicMaterial({
    map: kit.textures.shadow,
    transparent: true,
    opacity: PLANT_LOOK.decalOpacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}
