// 規則見 docs/技術規範.md 第 9 節第 84、87 條：山上林下與路邊地表（有 CITY.groundCover 或區域設了 floor 的地點；目前只有 meilunshan）不是一片平綠：落葉土為底，用世界座標雜訊混進裸土、雜草叢與暗色草根，近處加一點凹凸。只改著色，不加三角形。
import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { bumpGlsl, v3, WEATHER_PARS } from "./hillWeather.js";

const f = (value) => value.toFixed(4);
const LAYERS = Object.freeze(["leaves", "dirt", "grass"]);
const sampler = (name) => `floor${name[0].toUpperCase()}${name.slice(1)}`;

const mixed = (layer, spec) => `texture2D(${sampler(layer)}, p / ${f(spec.tile)}).rgb * 0.6 + texture2D(${sampler(layer)}, p / ${f(spec.tile * spec.far)} + 0.37).rgb * 0.4`;

// spec.patchy：見 docs/技術規範.md 第 9 節第 87 條。
function patchy(F) {
  const P = F.patchy;
  if (!P) return "";
  const field = (scale, seed) => `(hwNoise(p * ${f(scale)} + ${f(seed)}) * 0.65 + hwNoise(p * ${f(scale * 3.3)} + ${f(seed + 7)}) * 0.35)`;
  return `
  float bare = smoothstep(${f(P.bare.from)}, ${f(P.bare.from + 0.12)}, ${field(P.bare.scale, 91)});
  floorTone = mix(floorTone, (${mixed("dirt", F.dirt)}) * ${v3(P.bare.tint)}, bare * ${f(P.bare.share)});
  float dry = smoothstep(${f(P.dry.from)}, ${f(P.dry.from + 0.2)}, ${field(P.dry.scale, 23)}) * grassy;
  floorTone = mix(floorTone, floorTone * ${v3(P.dry.tint)}, dry * ${f(P.dry.share)});
  float clump = smoothstep(${f(P.clump.from)}, 1.0, ${field(P.clump.scale, 61)}) * (1.0 - bare);
  floorTone = mix(floorTone, ${v3(P.clump.color)} * (0.7 + 0.6 * hwNoise(p * 9.0)), clump * ${f(P.clump.depth)});
  float rollAt = hwNoise(p * ${f(P.roll.scale)});
  vec2 rollSlope = vec2(hwNoise((p + vec2(${f(P.roll.step)}, 0.0)) * ${f(P.roll.scale)}) - rollAt, hwNoise((p + vec2(0.0, ${f(P.roll.step)})) * ${f(P.roll.scale)}) - rollAt) / ${f(P.roll.step * P.roll.scale)};
  floorTone *= 1.0 + ${f(P.roll.depth)} * clamp(dot(rollSlope, vec2(${f(P.roll.light[0])}, ${f(P.roll.light[1])})), -1.0, 1.0);
  hwRelief += clump * ${f(P.clump.relief)};`;
}

function body(F) {
  return `
{
  vec2 p = vFloorXZ;
  float dirtField = hwNoise(p * ${f(F.dirt.scale)}) * 0.65 + hwNoise(p * ${f(F.dirt.scale * 3.7)} + 5.0) * 0.35;
  float grassField = hwNoise(p * ${f(F.grass.scale)} + 11.0) * 0.6 + hwNoise(p * ${f(F.grass.scale * 4.1)} + 2.0) * 0.4;
  vec3 floorTone = (${mixed("leaves", F.leaves)}) * ${v3(F.leaves.tint)};
  floorTone = mix(floorTone, (${mixed("dirt", F.dirt)}) * ${v3(F.dirt.tint)}, smoothstep(${f(F.dirt.from)}, ${f(F.dirt.to)}, dirtField));
  float grassy = smoothstep(${f(F.grass.from)}, ${f(F.grass.to)}, grassField) * ${f(F.grass.share)};
  floorTone = mix(floorTone, (${mixed("grass", F.grass)}) * ${v3(F.grass.tint)}, grassy);
  float tuft = smoothstep(${f(F.tuft.from)}, 1.0, hwNoise(p * ${f(F.tuft.scale)}) * 0.7 + hwNoise(p * ${f(F.tuft.scale * 3.0)}) * 0.3);
  floorTone *= 1.0 - ${f(F.tuft.depth)} * tuft * (0.4 + 0.6 * grassy);
  floorTone *= mix(${f(F.shade[0])}, ${f(F.shade[1])}, hwNoise(p * ${f(F.shadeScale)} + 31.0));
  hwRelief = hwLuma(floorTone) * 2.0 + tuft;
  ${patchy(F)}
  diffuseColor.rgb = floorTone;
}`;
}

// spec.own：見 docs/技術規範.md 第 9 節第 214 條「第二輪：地面著色共用」（數字寫死在著色程式裡，同一張地圖有兩種 floor 時快取鍵要帶設定；沒設照舊共用）。
const floorKey = (spec) => (spec.own ? `hill-floor:${JSON.stringify(spec)}` : "hill-floor");

export function withHillFloor(material, spec, textures) {
  const maps = Object.fromEntries(LAYERS.map((layer) => [sampler(layer), textures.set(spec[layer].texture).map]));
  return extendShader(material, floorKey(spec), (shader) => {
    Object.entries(maps).forEach(([name, map]) => { shader.uniforms[name] = { value: map }; });
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vFloorXZ;"), "#include <begin_vertex>", "vFloorXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
    const uniforms = Object.keys(maps).map((name) => `uniform sampler2D ${name};`).join("\n");
    const head = injectAfter(shader.fragmentShader, "#include <common>", `varying vec2 vFloorXZ;\n${uniforms}\n${WEATHER_PARS}`);
    const coloured = injectAfter(head, "#include <color_fragment>", body(spec));
    const rough = injectAfter(coloured, "#include <roughnessmap_fragment>", `roughnessFactor = ${f(spec.roughness)};`);
    shader.fragmentShader = injectAfter(rough, "#include <normal_fragment_maps>", bumpGlsl(spec.bump));
  });
}

export function hillFloorCover(spec, textures) {
  const material = withHillFloor(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: spec.roughness }), spec, textures);
  return { material, tile: spec.leaves.tile };
}

// spec.checker：兩色方格，沿 angle 轉正（見 docs/技術規範.md 第 9 節第 120 條）；沒設定不加這段。
function checker(S) {
  const C = S.checker;
  if (!C) return "";
  const [c, s] = [Math.cos(C.angle), Math.sin(C.angle)];
  return `
  vec2 checkUv = vec2(p.x * ${f(c)} - p.y * ${f(s)}, p.x * ${f(s)} + p.y * ${f(c)}) / ${f(C.size)};
  vec2 checkAt = floor(checkUv);
  vec2 checkIn = abs(fract(checkUv) - 0.5) * 2.0;
  float checkSeam = smoothstep(${f(1 - C.joint)}, 1.0, max(checkIn.x, checkIn.y)) * near;
  slabTone *= mix(${f(C.tone[0])}, ${f(C.tone[1])}, mod(checkAt.x + checkAt.y, 2.0)) * mix(${f(C.each[0])}, ${f(C.each[1])}, hwHash(checkAt + 1.3));
  slabTone *= 1.0 - ${f(C.seam)} * checkSeam;`;
}

function slabBody(S) {
  return `
{
  vec2 p = vFloorXZ;
  vec2 cell = floor(p / ${f(S.size)});
  vec2 inCell = fract(p / ${f(S.size)}) * ${f(S.size)};
  float toJoint = min(min(inCell.x, ${f(S.size)} - inCell.x), min(inCell.y, ${f(S.size)} - inCell.y));
  float near = 1.0 - smoothstep(${f(S.fade[0])}, ${f(S.fade[1])}, length(vViewPosition));
  float joint = (1.0 - smoothstep(0.0, ${f(S.joint)}, toJoint)) * near;
  vec3 slabTone = diffuseColor.rgb * mix(${f(S.tone[0])}, ${f(S.tone[1])}, hwHash(cell + 3.7));
  slabTone *= 1.0 - ${f(S.stain.depth)} * smoothstep(${f(S.stain.from)}, 1.0, hwNoise(p * ${f(S.stain.scale)}) * 0.7 + hwNoise(p * ${f(S.stain.scale * 4.0)} + 9.0) * 0.3);
  float weeds = (1.0 - smoothstep(0.0, ${f(S.weeds.width)}, toJoint)) * smoothstep(${f(S.weeds.from)}, 1.0, hwNoise(p * ${f(S.weeds.scale)} + 21.0));
  slabTone = mix(slabTone, ${v3(S.weeds.color)} * (0.7 + 0.6 * hwNoise(p * 11.0)), weeds);
  slabTone *= 1.0 - ${f(S.jointDepth)} * joint;
  slabTone *= mix(${f(S.blot[0])}, ${f(S.blot[1])}, hwNoise(p * ${f(S.blotScale)} + 40.0));${checker(S)}
  diffuseColor.rgb = slabTone;
  hwRelief = -joint;
}`;
}

// 水泥廣場、停車場：切割縫、每塊深淺、水漬油污、縫裡長草。數字寫死在著色程式裡，所以快取鍵要帶上設定，兩種石板才不會共用同一份程式（見 docs/技術規範.md 第 9 節第 98 條）。
export function withHillSlab(material, spec) {
  return extendShader(material, `hill-slab:${JSON.stringify(spec)}`, (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vFloorXZ;"), "#include <begin_vertex>", "vFloorXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
    const head = injectAfter(shader.fragmentShader, "#include <common>", `varying vec2 vFloorXZ;\n${WEATHER_PARS}`);
    const coloured = injectAfter(head, "#include <color_fragment>", slabBody(spec));
    shader.fragmentShader = injectAfter(coloured, "#include <normal_fragment_maps>", bumpGlsl(spec.bump));
  });
}
