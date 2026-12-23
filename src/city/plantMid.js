// 規則見 docs/技術規範.md 第 9 節第 218 條「三級」：中距離的樹，枝幹與葉卡併成一塊、一次畫完；影子也用這一塊。
import * as THREE from "three";
import { extendShader, injectAfter, injectBefore } from "../shaderInject.js";
import { barkKeyOf, barkLookOf } from "./barkLook.js";
import { FAR_ONLY, leafMaterial } from "./plantMaterials.js";
import { swapFade } from "./plantSwap.js";
import { PLANT_TIER } from "./treeConfig.js";

const f = (value) => value.toFixed(3);

const LUMA = "vec3(0.2126, 0.7152, 0.0722)";
const WOOD_HEAD = "varying float vWood;\nvarying float vPlantNear;\nvarying float vWoodHeight;\nuniform sampler2D uWood;";
const WOOD_VERTEX = (nearBand) => `
vWood = step(${f(PLANT_TIER.solidFrom)}, uv.x);
vWoodHeight = position.y;
${swapFade("vPlantNear", "plantPlace[3].xz", nearBand.range)}`;

const woodColor = ({ gray, gain, foot }) => `
{
  vec3 wood = texture2D(uWood, vMapUv - vec2(${f(PLANT_TIER.woodShift)}, 0.0)).rgb;
  wood = mix(wood, vec3(dot(wood, ${LUMA})), ${f(gray)}) * ${f(gain)};
  wood *= mix(${f(foot.shade)}, 1.0, smoothstep(${f(foot.from)}, ${f(foot.to)}, vWoodHeight));
  if (vWood > 0.5) diffuseColor = vec4(wood, 1.0);
}`;

const KEEP_LIGHT = "vec3 woodDirect = reflectedLight.directDiffuse;\nvec3 woodIndirect = reflectedLight.indirectDiffuse;";
const WOOD_LIGHT = "if (vWood > 0.5) { reflectedLight.directDiffuse = woodDirect; reflectedLight.indirectDiffuse = woodIndirect; }";

function woodPatch(kit, nearBand) {
  return (shader) => {
    Object.assign(shader.uniforms, { uWood: { value: kit.textures.cityBark } });
    const vertex = injectAfter(shader.vertexShader, "#include <common>", "varying float vWood;\nvarying float vPlantNear;\nvarying float vWoodHeight;");
    shader.vertexShader = injectBefore(vertex, "#include <project_vertex>", WOOD_VERTEX(nearBand));
    const steps = [
      [injectAfter, "#include <common>", WOOD_HEAD],
      [injectAfter, "#include <clipping_planes_fragment>", FAR_ONLY.replace("vPlantFade", "vPlantNear")],
      [injectBefore, "#include <alphatest_fragment>", woodColor(barkLookOf(kit))],
      [injectBefore, "#include <clearcoat_normal_fragment_begin>", "if (vWood > 0.5) normal = normalize(vNormal);"],
      [injectAfter, "#include <lights_fragment_end>", KEEP_LIGHT],
      [injectBefore, "#include <aomap_fragment>", WOOD_LIGHT],
    ];
    shader.fragmentShader = steps.reduce((source, [inject, anchor, addition]) => inject(source, anchor, addition), shader.fragmentShader);
  };
}

export function midMaterial(kit, farBand, nearBand) {
  return extendShader(leafMaterial(kit, farBand), `wood-${nearBand.id}${barkKeyOf(kit)}`, woodPatch(kit, nearBand));
}

// 影子用同一塊網格；影子的著色只讀葉叢圖的透明度，枝幹就指到圖上不透明的一點。
export function shadeGeometry(kit) {
  const { mid } = kit.meshes;
  const [u, v] = kit.manifest.solidTexel;
  const uv = mid.getAttribute("uv");
  const moved = Float32Array.from({ length: uv.count * 2 }, (_, slot) => {
    const index = Math.floor(slot / 2);
    const wood = uv.getX(index) > PLANT_TIER.solidFrom;
    if (slot % 2 === 0) return wood ? u : uv.getX(index);
    return wood ? v : uv.getY(index);
  });
  const geometry = new THREE.BufferGeometry();
  ["position", "normal", "color"].forEach((name) => geometry.setAttribute(name, mid.getAttribute(name)));
  geometry.setAttribute("uv", new THREE.BufferAttribute(moved, 2));
  geometry.setIndex(mid.index);
  return geometry;
}
