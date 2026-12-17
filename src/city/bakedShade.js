// 規則見 docs/技術規範.md 第 9 節第 64 條。
import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { QUALITY } from "../quality.js";

const f = (value) => value.toFixed(4);
const EMPTY = new THREE.DataTexture(new Uint8Array(4), 1, 1);
EMPTY.needsUpdate = true;
const PRESENT = 255;
const NOT_BAKED = 404;

function loadAtlas(url) {
  return new THREE.TextureLoader().loadAsync(url).then(
    (texture) => {
      texture.flipY = false;
      texture.colorSpace = THREE.NoColorSpace;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.needsUpdate = true;
      return texture;
    },
    () => {
      throw new Error(`地面遮蔽圖下載失敗：${url}`);
    },
  );
}

function indexTexture(layout) {
  const [width, height] = layout.grid;
  const data = new Uint8Array(width * height * 4);
  layout.cells.forEach(([ix, iz], slot) => {
    const at = ((iz - layout.origin[1]) * width + (ix - layout.origin[0])) * 4;
    data.set([slot % layout.columns, Math.floor(slot / layout.columns), PRESENT, PRESENT], at);
  });
  const texture = new THREE.DataTexture(data, width, height);
  texture.needsUpdate = true;
  return texture;
}

function validLayout(layout) {
  const fields = ["cell", "texels", "gutter", "slot", "columns"];
  return fields.every((field) => Number.isFinite(layout?.[field])) && Array.isArray(layout.cells) && Array.isArray(layout.grid) && Array.isArray(layout.atlas) && Array.isArray(layout.origin);
}

async function loadLayout(url) {
  const response = await fetch(url);
  if (response.status === NOT_BAKED) return null;
  if (!response.ok) throw new Error(`地面遮蔽格子清單下載失敗（${response.status}）`);
  const layout = await response.json().catch(() => {
    throw new Error("地面遮蔽格子清單讀不出來（不是合法的 JSON）");
  });
  if (!validLayout(layout)) throw new Error("地面遮蔽格子清單缺少欄位");
  return layout;
}

function switchOn(uniforms, layout, atlas) {
  uniforms.uShadeAtlas.value = atlas;
  uniforms.uShadeIndex.value = indexTexture(layout);
  uniforms.uShadeGrid.value.set(layout.origin[0] * layout.cell, layout.origin[1] * layout.cell, layout.cell);
  uniforms.uShadeSlot.value.set(layout.slot / layout.atlas[0], layout.slot / layout.atlas[1], layout.gutter, layout.texels);
  uniforms.uShadeOn.value = 1;
}

async function loadShade(config, uniforms) {
  const layout = await loadLayout(config.files.cells);
  if (!layout) return;
  const atlas = await loadAtlas(QUALITY.id === "low" ? config.files.low : config.files.high);
  switchOn(uniforms, layout, atlas);
}

function sharedUniforms(config, report) {
  const uniforms = {
    uShadeAtlas: { value: EMPTY },
    uShadeIndex: { value: EMPTY },
    uShadeGrid: { value: new THREE.Vector3() },
    uShadeSlot: { value: new THREE.Vector4() },
    uShadeOn: { value: 0 },
  };
  loadShade(config, uniforms).catch((error) => report(error.message));
  return uniforms;
}

const FRAGMENT_HEAD = `
uniform sampler2D uShadeAtlas;
uniform sampler2D uShadeIndex;
uniform vec3 uShadeGrid;
uniform vec4 uShadeSlot;
uniform float uShadeOn;
varying vec3 vShadePos;
varying vec3 vShadeNormal;
vec4 bakedShadeAt(vec2 p) {
  vec2 local = (p - uShadeGrid.xy) / uShadeGrid.z;
  ivec2 cell = ivec2(floor(local));
  ivec2 grid = textureSize(uShadeIndex, 0);
  if (uShadeOn < 0.5 || any(lessThan(cell, ivec2(0))) || any(greaterThanEqual(cell, grid))) return vec4(1.0, 1.0, 0.0, 0.0);
  vec4 slot = texelFetch(uShadeIndex, cell, 0);
  if (slot.b < 0.5) return vec4(1.0, 1.0, 0.0, 0.0);
  vec2 inSlot = (uShadeSlot.z + fract(local) * uShadeSlot.w) / (uShadeSlot.w + 2.0 * uShadeSlot.z);
  return vec4(texture2D(uShadeAtlas, (floor(slot.xy * 255.0 + 0.5) + inSlot) * uShadeSlot.xy).rgb, 1.0);
}
`;

function lightingBody(config) {
  const tier = config.direct[QUALITY.id];
  const { up, band, below } = config.flat;
  return `
{
  vec3 shadeN = normalize(vShadeNormal) * faceDirection;
  vec4 shade = bakedShadeAt(vShadePos.xz + shadeN.xz * ${f(config.push)});
  float shadeRise = vShadePos.y - (${f(config.height.low)} + shade.b * ${f(config.height.span)});
  float shadeSide = (1.0 - smoothstep(0.0, ${f(config.rise)}, shadeRise)) * step(${f(below)}, shadeRise);
  float shadeTop = 1.0 - smoothstep(${f(band[0])}, ${f(band[1])}, abs(shadeRise));
  float shadeWeight = shade.a * mix(shadeSide, shadeTop, smoothstep(${f(up[0])}, ${f(up[1])}, shadeN.y)) * (1.0 - smoothstep(${f(config.fade[0])}, ${f(config.fade[1])}, length(vViewPosition)));
  float shadeSky = mix(1.0, pow(shade.r, ${f(config.strength.sky)}), shadeWeight);
  float shadeTouch = mix(1.0, pow(shade.g, ${f(config.strength.contact)}), shadeWeight);
  reflectedLight.indirectDiffuse *= shadeSky * shadeTouch;
  reflectedLight.indirectSpecular *= shadeSky * shadeTouch;
  float shadeDirect = mix(1.0, shadeTouch, ${f(tier.contact)}) * mix(1.0, shadeSky, ${f(tier.sky)});
  reflectedLight.directDiffuse *= shadeDirect;
  reflectedLight.directSpecular *= shadeDirect;
}
`;
}

function withBakedShade(material, uniforms, body) {
  return extendShader(material, "baked-shade", (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec3 vShadePos;\nvarying vec3 vShadeNormal;"), "#include <begin_vertex>", "vShadePos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvShadeNormal = mat3(modelMatrix) * objectNormal;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <aomap_fragment>", body);
  });
}

const takesShade = (node, water) => {
  const material = node.material;
  if (!node.isMesh || node.isInstancedMesh || Array.isArray(material) || !material?.isMeshStandardMaterial) return false;
  return material !== water && !material.transparent && !(material.alphaTest > 0) && !material.alphaToCoverage;
};

export function createBakedShade(config, report) {
  const uniforms = sharedUniforms(config, report);
  const body = lightingBody(config);
  const receivers = new Set(config.receivers);
  const sharedVariants = new WeakMap();
  const shared = new WeakSet();
  const variantOf = (material, keep) => {
    if (!keep.has(material)) return withBakedShade(material, uniforms, body);
    if (!sharedVariants.has(material)) {
      const variant = withBakedShade(material, uniforms, body);
      sharedVariants.set(material, variant);
      shared.add(variant);
    }
    return sharedVariants.get(material);
  };
  return Object.freeze({
    dress(group, { keep, water }) {
      if (!receivers.has(group.name)) return group;
      group.traverse((node) => {
        if (takesShade(node, water)) node.material = variantOf(node.material, keep);
      });
      return group;
    },
    isShared: (material) => shared.has(material),
  });
}
