import * as THREE from "three";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { LEAF_LIGHT_HEAD, LEAF_TINT, LEAF_WORLD, crownScatterFor, leafGlow } from "./leafLight.js";
import { FAR_ONLY, PLANT_BAYER, PLANT_LEAF_COLOR, PLANT_ORIGIN, leafSheen } from "./plantMaterials.js";
import { SWAP_HEAD, SWAP_UNIFORMS, swapFade } from "./plantSwap.js";
import { PLANT_LOD, PLANT_LOOK } from "./treeConfig.js";
import { QUALITY } from "../quality.js";

const f = (value) => value.toFixed(4);
const CORNERS = Object.freeze([[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]);

const VARYINGS = "varying vec2 vPlantUvA;\nvarying vec2 vPlantUvB;\nvarying float vPlantBlend;\nvarying mat3 vPlantBasis;\nvarying float vPlantFade;\nvarying vec3 vLeafWorld;\nvarying float vPlantLayer;";

function sharedLayout(kits) {
  const [{ views, columns }] = kits.map(({ manifest }) => manifest.impostor);
  const odd = kits.find(({ manifest }) => manifest.impostor.views !== views || manifest.impostor.columns !== columns);
  if (odd) throw new Error(`植物貼片 ${odd.id} 的方向數或欄數跟其他種不同，不能放在同一組`);
  return { views, columns, rows: Math.ceil(views / columns) };
}

function vertexHead(kits, { views, columns, rows }) {
  const shapes = kits.map(({ manifest }) => `vec2(${f(manifest.impostor.size)}, ${f(manifest.impostor.bottom)})`).join(", ");
  return `${VARYINGS}
${BARK ? "varying vec2 vPlantCard;" : ""}
attribute vec2 plantCorner;
attribute float instanceLayer;
const vec2 PLANT_SHAPES[${kits.length}] = vec2[${kits.length}](${shapes});
vec2 plantTile(float frame, vec2 corner) {
  float view = mod(frame, ${f(views)});
  float column = mod(view, ${f(columns)});
  float row = floor(view / ${f(columns)});
  return vec2((column + corner.x + 0.5) / ${f(columns)}, 1.0 - (row + 1.0 - corner.y) / ${f(rows)});
}`;
}

function billboard(views, kitCount, band) {
  return `
${PLANT_ORIGIN}
vPlantLayer = clamp(floor(instanceLayer + 0.5), 0.0, ${f(kitCount - 1)});
vec2 plantShape = PLANT_SHAPES[int(vPlantLayer)];
vec3 plantEye = (inverse(plantPlace) * vec4(cameraPosition, 1.0)).xyz;
vec2 plantLook = length(plantEye.xz) > 0.0001 ? normalize(plantEye.xz) : vec2(0.0, 1.0);
float plantTurn = atan(plantLook.x, plantLook.y) / ${f((Math.PI * 2) / views)};
float plantFrame = floor(plantTurn);
vPlantBlend = plantTurn - plantFrame;
vPlantUvA = plantTile(plantFrame, plantCorner);
vPlantUvB = plantTile(plantFrame + 1.0, plantCorner);
vec3 transformed = vec3(plantLook.y, 0.0, -plantLook.x) * plantCorner.x * plantShape.x + vec3(0.0, plantShape.y + plantCorner.y * plantShape.x, 0.0);
vPlantBasis = mat3(viewMatrix * plantPlace);
${swapFade("vPlantFade", "plantPlace[3].xz", band.range)}
${BARK ? "vPlantCard = vec2(plantCorner.x * plantShape.x, plantShape.y + plantCorner.y * plantShape.x);" : ""}
${LEAF_WORLD}`;
}

function picker(name, uniform, count) {
  const branches = Array.from({ length: count - 1 }, (_, index) => `if (vPlantLayer < ${f(index + 0.5)}) return texture2D(${uniform}${index}, uv);`).join("\n  ");
  return `vec4 ${name}(vec2 uv) {\n  ${branches}\n  return texture2D(${uniform}${count - 1}, uv);\n}`;
}

// 近處放大時顏色在幾個貼圖格內平均、法線改讀較粗的一層，蓋掉壓縮方塊；只有設了 PLANT_LOD.impostorSoft 才用（見 docs/技術規範.md 第 9 節第 92 條）。
const magnifyOf = ({ from, to }) => `1.0 - smoothstep(${f(from)}, ${f(to)}, max(fwidth(uv).x, fwidth(uv).y) * float(textureSize(uPlantColor0, 0).x))`;

const softColor = (soft) => `
vec4 plantSoftColorAt(vec2 uv) {
  vec4 centre = plantColorAt(uv);
  float magnify = ${magnifyOf(soft)};
  if (magnify <= 0.0) return centre;
  vec2 reach = ${f(soft.reach)} / vec2(textureSize(uPlantColor0, 0));
  vec4 sum = vec4(centre.rgb, 1.0) * centre.a;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(i == 0 ? 1.0 : i == 1 ? -1.0 : 0.0, i == 2 ? 1.0 : i == 3 ? -1.0 : 0.0) * reach;
    vec4 near = plantColorAt(uv + o);
    vec4 skew = plantColorAt(uv + o + o.yx * vec2(1.0, -1.0));
    sum += vec4(near.rgb, 1.0) * near.a + vec4(skew.rgb, 1.0) * skew.a;
  }
  vec4 soft = vec4(mix(centre.rgb, sum.a > 0.0 ? sum.rgb / sum.a : centre.rgb, magnify), centre.a);
  ${soft.detail ? detailGrain(soft.detail) : ""}
  return soft;
}`;

// impostorSoft.detail：近處放大時疊一層葉片尺度的細碎明暗，邊緣跟著碎開，不再是一片放大的糊圖（見 docs/技術規範.md 第 9 節第 106 條）；沒設定照舊。
const detailGrain = (D) => `
  vec2 grainAt = uv * vec2(textureSize(uPlantColor0, 0)) * ${f(D.scale)};
  vec2 cell = floor(grainAt);
  vec2 part = fract(grainAt);
  part = part * part * (3.0 - 2.0 * part);
  float g00 = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
  float g10 = fract(sin(dot(cell + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float g01 = fract(sin(dot(cell + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float g11 = fract(sin(dot(cell + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  float grain = mix(mix(g00, g10, part.x), mix(g01, g11, part.x), part.y);
  soft.rgb *= mix(1.0, ${f(1 - D.depth)} + ${f(2 * D.depth)} * grain, magnify);
  soft.a *= mix(1.0, ${f(1 - D.edge)} + ${f(2 * D.edge)} * grain, magnify);`;

const softNormal = (soft, count) => {
  const branches = Array.from({ length: count - 1 }, (_, index) => `if (vPlantLayer < ${f(index + 0.5)}) return textureLod(uPlantNormal${index}, uv, ${f(soft.normalLod)});`).join("\n  ");
  return `
vec4 plantCoarseNormalAt(vec2 uv) {
  ${branches}
  return textureLod(uPlantNormal${count - 1}, uv, ${f(soft.normalLod)});
}
vec4 plantSoftNormalAt(vec2 uv) {
  return mix(plantNormalAt(uv), plantCoarseNormalAt(uv), ${magnifyOf(soft)});
}`;
};

const SOFT = PLANT_LOD.impostorSoft ?? null;
const COLOR_AT = SOFT ? "plantSoftColorAt" : "plantColorAt";
const NORMAL_AT = SOFT ? "plantSoftNormalAt" : "plantNormalAt";
const BARK = SOFT?.bark ?? null;
const softHead = (count) => (SOFT ? `${softColor(SOFT)}\n${softNormal(SOFT, count)}` : "");

// impostorSoft.bark（{ texture, meters, strength }）：放大時貼片的樹幹部分（法線 a＝0）疊樹皮貼圖，除以貼圖平均色保持原本明暗；沒設照舊（第 147 條）。
const BARK_HEAD = BARK ? `varying vec2 vPlantCard;\nuniform sampler2D uPlantBark;\nfloat plantMagnify(vec2 uv) { return ${magnifyOf(SOFT)}; }` : "";
const BARK_SAMPLE = BARK ? `
{
  vec3 barkTone = texture2D(uPlantBark, vPlantCard / ${f(BARK.meters)}).rgb / max(textureLod(uPlantBark, vec2(0.5), 20.0).rgb, vec3(0.02));
  diffuseColor.rgb *= mix(vec3(1.0), barkTone, (1.0 - plantLeaf) * plantMagnify(vPlantUvA) * ${f(BARK.strength)});
}` : "";

const SAMPLE = `
vec4 plantColor = mix(${COLOR_AT}(vPlantUvA), ${COLOR_AT}(vPlantUvB), vPlantBlend);
vec4 plantNormal = mix(${NORMAL_AT}(vPlantUvA), ${NORMAL_AT}(vPlantUvB), vPlantBlend);
float plantLeaf = plantNormal.a;
diffuseColor *= plantColor;${BARK_SAMPLE}`;

const TINT = `
#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
diffuseColor.rgb *= mix(vec3(1.0), vColor.rgb, plantLeaf);
#endif
diffuseColor.rgb = mix(diffuseColor.rgb, plantLeafColor(diffuseColor.rgb), plantLeaf);
${LEAF_TINT}
diffuseColor.rgb *= ${f(PLANT_LOOK.impostorLight)};`;

function fragmentHead(count) {
  const samplers = Array.from({ length: count }, (_, index) => `uniform sampler2D uPlantColor${index};\nuniform sampler2D uPlantNormal${index};`).join("\n");
  return `${VARYINGS}\n${samplers}\n${BARK_HEAD}\n${picker("plantColorAt", "uPlantColor", count)}\n${picker("plantNormalAt", "uPlantNormal", count)}\n${softHead(count)}\n${PLANT_BAYER}\n${PLANT_LEAF_COLOR}\n${LEAF_LIGHT_HEAD.replace("varying vec3 vLeafWorld;", "")}`;
}

function fragment(source, count) {
  const head = injectAfter(source, "#include <common>", fragmentHead(count));
  const faded = injectAfter(head, "#include <clipping_planes_fragment>", FAR_ONLY);
  const sampled = injectInstead(injectInstead(faded, "#include <map_fragment>", SAMPLE), "#include <color_fragment>", TINT);
  const dull = injectAfter(sampled, "#include <lights_physical_fragment>", leafSheen("plantLeaf"));
  const lit = injectAfter(dull, "#include <lights_fragment_end>", `${leafGlow(`plantLeaf * ${f(PLANT_LOOK.leafGlow)}`)}\n${crownScatterFor("plantLeaf")}`);
  return injectAfter(lit, "#include <normal_fragment_begin>", "normal = normalize(vPlantBasis * (plantNormal.xyz * 2.0 - 1.0));");
}

let sharedBark = null;
function barkTexture() {
  if (sharedBark) return sharedBark;
  const url = `assets/textures/${QUALITY.textures.folder}/${BARK.texture}_diff.webp`;
  sharedBark = new THREE.TextureLoader().load(url, undefined, undefined, () => { throw new Error(`貼片樹皮貼圖載入失敗：${url}`); });
  sharedBark.colorSpace = THREE.SRGBColorSpace;
  sharedBark.wrapS = sharedBark.wrapT = THREE.RepeatWrapping;
  return sharedBark;
}

export function impostorMaterial(kits, band) {
  const layout = sharedLayout(kits);
  const material = new THREE.MeshStandardMaterial({ alphaTest: PLANT_LOOK.impostorAlphaTest, alphaToCoverage: PLANT_LOD.alphaToCoverage, roughness: PLANT_LOOK.leafRoughness });
  const own = kits.flatMap(({ textures: kit }, index) => [[`uPlantColor${index}`, { value: kit.impostor }], [`uPlantNormal${index}`, { value: kit.impostorNormal }]]);
  const textures = BARK ? [...own, ["uPlantBark", { value: barkTexture() }]] : own;
  material.onBeforeCompile = (shader) => {
    textures.forEach(([name, uniform]) => { shader.uniforms[name] = uniform; });
    Object.assign(shader.uniforms, SWAP_UNIFORMS);
    shader.vertexShader = injectInstead(injectAfter(shader.vertexShader, "#include <common>", `${SWAP_HEAD}\n${vertexHead(kits, layout)}`), "#include <begin_vertex>", billboard(layout.views, kits.length, band));
    shader.fragmentShader = fragment(shader.fragmentShader, kits.length);
  };
  material.customProgramCacheKey = () => `plant-impostor${SOFT ? "-soft" : ""}${SOFT?.detail ? "-grain" : ""}${BARK ? "-bark" : ""}-${kits.map(({ id }) => id).join("-")}-${band.id}`;
  return material;
}

export function impostorGeometry(kits) {
  const size = Math.max(...kits.map(({ manifest }) => manifest.impostor.size));
  const bottom = Math.min(...kits.map(({ manifest }) => manifest.impostor.bottom));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(CORNERS.flatMap(([x, y]) => [x * size, bottom + y * size, 0]), 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(CORNERS.flatMap(() => [0, 0, 1]), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(CORNERS.flatMap(([x, y]) => [x + 0.5, y]), 2));
  geometry.setAttribute("plantCorner", new THREE.Float32BufferAttribute(CORNERS.flat(), 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}

export function decalGeometry(span) {
  return new THREE.PlaneGeometry(span, span).rotateX(-Math.PI / 2).translate(0, PLANT_LOOK.decalLift, 0);
}
