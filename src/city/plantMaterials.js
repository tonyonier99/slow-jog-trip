import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { BARK_FRAGMENT_HEAD, BARK_VERTEX_BODY, BARK_VERTEX_HEAD, CITY_BARK, barkMapFragment } from "./barkLook.js";
import { LEAF_LIGHT_HEAD, LEAF_TINT, LEAF_WORLD, leafGlow } from "./leafLight.js";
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

const NEVER = 1e6;
export const MESH_ONLY = Object.freeze([NEVER, NEVER + 1]);

// fade 沒給就用 PLANT_LOD.fade（見 docs/技術規範.md 第 9 節第 92 條：山林近處的樹範圍短，過渡帶要跟著縮）。
export function fadeBand(meshRange, fade = PLANT_LOD.fade) {
  return meshRange > 0 ? [meshRange - fade, meshRange] : [-2, -1];
}

export const fadeVertex = ([from, to]) => `
${PLANT_ORIGIN}
vPlantFade = smoothstep(${f(from)}, ${f(to)}, distance(plantPlace[3].xyz, cameraPosition));`;

export const NEAR_ONLY = "if (vPlantFade > plantBayer(gl_FragCoord.xy)) discard;";
export const FAR_ONLY = "if (vPlantFade <= plantBayer(gl_FragCoord.xy)) discard;";

function withFade(material, band, key, extra = {}) {
  material.onBeforeCompile = (shader) => {
    const vertex = injectAfter(shader.vertexShader, "#include <common>", `varying float vPlantFade;\n${extra.vertexHead ?? ""}`);
    shader.vertexShader = injectAfter(vertex, "#include <begin_vertex>", `${fadeVertex(band)}\n${extra.vertexBody ?? ""}`);
    const head = injectAfter(shader.fragmentShader, "#include <common>", `varying float vPlantFade;\n${PLANT_BAYER}\n${extra.fragmentHead ?? ""}`);
    const faded = injectAfter(head, "#include <clipping_planes_fragment>", NEAR_ONLY);
    shader.fragmentShader = (extra.fragment ?? ((source) => source))(faded);
  };
  material.customProgramCacheKey = () => `${key}-${band.join("-")}`;
  return material;
}

function cityBarkMaterial(texture, band) {
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: PLANT_LOOK.barkRoughness });
  return withFade(material, band, "plant-bark-city", {
    vertexHead: BARK_VERTEX_HEAD,
    vertexBody: BARK_VERTEX_BODY,
    fragmentHead: BARK_FRAGMENT_HEAD,
    fragment: (source) => injectInstead(source, "#include <map_fragment>", barkMapFragment(CITY_BARK)),
  });
}

export function barkMaterial(kit, band) {
  if (kit.textures.cityBark) return cityBarkMaterial(kit.textures.cityBark, band);
  const { bark, barkNormal } = kit.textures;
  const scale = new THREE.Vector2(PLANT_LOOK.barkNormal, PLANT_LOOK.barkNormal);
  return withFade(new THREE.MeshStandardMaterial({ map: bark, normalMap: barkNormal, normalScale: scale, roughness: PLANT_LOOK.barkRoughness }), band, "plant-bark");
}

const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

export const PLANT_LEAF_COLOR = `
vec3 plantLeafColor(vec3 color) {
  return color * ${v3(PLANT_LOOK.leafGrade)};
}`;

const LEAF_SHADE = `
diffuseColor.rgb = plantLeafColor(diffuseColor.rgb);
${LEAF_TINT}
diffuseColor.rgb *= mix(${f(PLANT_LOOK.underside)}, 1.0, smoothstep(-0.9, 0.5, vPlantUp));`;

const EDGE_ON = `
{
  vec3 plantFace = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
  diffuseColor.a *= smoothstep(${f(PLANT_LOOK.edgeOn[0])}, ${f(PLANT_LOOK.edgeOn[1])}, abs(dot(plantFace, normalize(vViewPosition))));
}`;

export const leafSheen = (share) => `
material.specularColor *= mix(1.0, ${f(PLANT_LOOK.leafSpecular)}, ${share});
material.specularF90 *= mix(1.0, ${f(PLANT_LOOK.leafSpecular)}, ${share});`;

function leafFragment(source) {
  const dull = injectAfter(source, "#include <lights_physical_fragment>", leafSheen("1.0"));
  const thinned = injectAfter(dull, "#include <map_fragment>", EDGE_ON);
  const shaded = injectAfter(thinned, "#include <color_fragment>", LEAF_SHADE);
  const lit = injectAfter(shaded, "#include <lights_fragment_end>", leafGlow(f(PLANT_LOOK.leafGlow)));
  return injectAfter(lit, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
}

export function leafMaterial(kit, band) {
  const material = new THREE.MeshStandardMaterial({
    map: kit.textures.leaves,
    alphaTest: PLANT_LOOK.leafAlphaTest,
    alphaToCoverage: PLANT_LOD.alphaToCoverage,
    side: THREE.DoubleSide,
    vertexColors: true,
    roughness: PLANT_LOOK.leafRoughness,
  });
  return withFade(material, band, "plant-leaves", {
    vertexHead: "varying vec3 vLeafWorld;\nvarying float vPlantUp;",
    vertexBody: `${LEAF_WORLD}\nvPlantUp = normal.y;`,
    fragmentHead: `${LEAF_LIGHT_HEAD}\nvarying float vPlantUp;\n${PLANT_LEAF_COLOR}`,
    fragment: leafFragment,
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
