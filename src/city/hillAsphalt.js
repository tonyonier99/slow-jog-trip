// 規則見 docs/技術規範.md 第 9 節第 84、87 條：有 CITY.hillAsphalt 的地點（目前只有 meilunshan），窄路（山上小路）比寬路（新興路）更舊：灰化、龜裂、路緣崩邊、落葉、青苔、樹下水漬。要先有 CITY.roadTracks（讀 vAcross）。
import { extendShader, injectAfter } from "../shaderInject.js";
import { v3 } from "./hillWeather.js";
import { QUALITY } from "../quality.js";
import { junctionGlsl } from "./groundWear.js";
import { CITY } from "./cityConfig.js";

const f = (value) => value.toFixed(4);

// spec.dark：見 docs/技術規範.md 第 9 節第 174 條「第四輪」；沒設不產生程式碼。
function darkGlsl(D) {
  if (!D) return "";
  const zones = D.zones.map(({ at, radius }) => `darkZone = max(darkZone, 1.0 - smoothstep(${f(radius - D.blend)}, ${f(radius)}, length(vWearPos.xz - vec2(${f(at[0])}, ${f(at[1])}))));`).join("\n  ");
  return `
if (vAcross.y > 0.5) {
  float darkZone = 0.0;
  ${zones}
  float darkLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, (0.5 + darkLuma) * ${v3(D.tone)}, darkZone * ${f(D.share)});
}`;
}

const HEAD = `
uniform sampler2D hillLeaves;
float hillHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hillCells(vec2 p) { vec2 i = floor(p); vec2 u = fract(p); float near = 9.0; float next = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y));
    vec2 c = o + vec2(hillHash(i + o), hillHash(i + o + 17.0)) - u; float d = dot(c, c);
    if (d < near) { next = near; near = d; } else if (d < next) next = d; }
  return sqrt(next) - sqrt(near); }
`;

// spec.clear：見 docs/技術規範.md 第 9 節第 87 條。
const clearGlsl = (H) => (H.clear ?? []).map(({ at, radius }) => `clearOut *= smoothstep(${f(radius - 2)}, ${f(radius)}, length(hp - vec2(${f(at[0])}, ${f(at[1])})));`).join("\n  ");

// H.sealed：灌了瀝青的裂縫（黑亮細線，網狀一片一片＋沿路縱向一道），H.patches：補過的長方形補丁（顏色較新、邊緣一圈接縫）；見 docs/技術規範.md 第 9 節第 116 條。沒設定不產生程式碼。
function sealedGlsl(S) {
  if (!S) return "";
  return `
  float sealRidge = abs(wearNoise(hp * ${f(S.scale)}) + 0.5 * wearNoise(hp * ${f(S.scale * 2.3)} + 7.0) - 0.75);
  float sealNet = (1.0 - smoothstep(${f(S.width * 0.5)}, ${f(S.width)}, sealRidge)) * smoothstep(${f(S.from)}, ${f(S.from + 0.12)}, wearNoise(hp * ${f(S.patch)} + 61.0));
  float sealLong = (1.0 - smoothstep(${f(S.width * 0.6)}, ${f(S.width * 1.2)}, abs(abs(vAcross.x) - ${f(S.lane)} - (wearNoise(hp * 0.35) - 0.5) * 0.5))) * smoothstep(0.35, 0.55, wearNoise(hp * 0.05 + 13.0));
  hillSealed = max(sealNet, sealLong) * near;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(S.color)}, hillSealed * ${f(S.depth)});`;
}

function patchGlsl(R) {
  if (!R) return "";
  return `
  vec2 mendCell = floor(hp / ${f(R.cell)});
  vec2 mendIn = fract(hp / ${f(R.cell)}) * ${f(R.cell)};
  vec2 mendSize = mix(vec2(${f(R.size[0])}), vec2(${f(R.size[1])}), vec2(hillHash(mendCell + 3.1), hillHash(mendCell + 8.7)));
  vec2 mendLow = (${f(R.cell)} - mendSize) * vec2(hillHash(mendCell + 1.9), hillHash(mendCell + 6.2));
  vec2 mendEdge = min(mendIn - mendLow, mendLow + mendSize - mendIn);
  float mendHere = step(0.0, min(mendEdge.x, mendEdge.y)) * step(${f(1 - R.share)}, hillHash(mendCell + 4.4)) * step(abs(vAcross.x) + 0.3, vAcross.y);
  float mendSeam = mendHere * (1.0 - smoothstep(0.0, ${f(R.seam)}, min(mendEdge.x, mendEdge.y)));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(R.color)} * (0.9 + 0.2 * wearNoise(hp * 3.0)), mendHere * ${f(R.depth)});
  diffuseColor.rgb *= 1.0 - ${f(R.seamDepth)} * mendSeam * near;`;
}

function body(H) {
  const inner = H.leaves.innerBy?.[QUALITY.id] ?? H.leaves.inner;
  return `
if (vAcross.y > 0.5) {
  vec2 hp = vWearPos.xz;
  float old = mix(${f(H.street)}, 1.0, 1.0 - smoothstep(${f(H.narrow[0])}, ${f(H.narrow[1])}, vAcross.y));
  float near = 1.0 - smoothstep(${f(H.fade[0])}, ${f(H.fade[1])}, length(vViewPosition));
  float luma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(luma) * ${v3(H.oxide)}, old * ${f(H.grey)});
  ${junctionGlsl(CITY.roadJunctions, "hp")}
  float toEdge = vAcross.y - abs(vAcross.x)${CITY.roadJunctions?.length ? " + (1.0 - junctionCalm) * vAcross.y" : ""};
  float rag = (wearNoise(hp * ${f(H.edge.rag)}) - 0.5) * ${f(H.edge.ragWidth)};
  float alligator = (1.0 - smoothstep(0.0, ${f(H.alligator.line)}, hillCells(hp * ${f(H.alligator.scale)}))) * smoothstep(${f(H.alligator.from)}, ${f(H.alligator.to)}, wearNoise(hp * ${f(H.alligator.patch)} + 3.0) + (1.0 - smoothstep(0.0, ${f(H.alligator.edge)}, toEdge)) * 0.5);
  diffuseColor.rgb *= 1.0 - ${f(H.alligator.depth)} * alligator * old * near;
  float damp = smoothstep(0.45, 0.8, wearNoise(hp * ${f(H.damp.scale)} + 51.0)) * old;
  diffuseColor.rgb *= 1.0 - ${f(H.damp.depth)} * damp;${patchGlsl(H.patches)}${sealedGlsl(H.sealed)}
  vec3 leaf = texture2D(hillLeaves, hp / ${f(H.leaves.tile)}).rgb * ${v3(H.leaves.tint)};
  float verge = 1.0 - smoothstep(0.0, ${f(H.leaves.edge)}, toEdge + rag);
  float strewn = smoothstep(${f(H.leaves.from)}, ${f(H.leaves.to)}, wearNoise(hp * ${f(H.leaves.scale)}) * 0.6 + wearNoise(hp * ${f(H.leaves.scale * 5)} + 9.0) * 0.4);
  float clearOut = 1.0;
  ${clearGlsl(H)}
  float litter = clamp(verge * (0.8 + 0.2 * strewn) + strewn * ${f(inner)} * old, 0.0, 1.0) * mix(${f(H.leaves.street)}, 1.0, old) * clearOut;
  diffuseColor.rgb = mix(diffuseColor.rgb, leaf, litter);
  float moss = smoothstep(0.5, 0.8, wearNoise(hp * ${f(H.moss.scale)} + 77.0)) * max(verge, alligator) * old * clearOut;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(H.moss.color)} * (0.7 + 0.6 * wearNoise(hp * 7.0)), moss * ${f(H.moss.depth)});
  hillLitter = max(litter, moss);
}
`;
}

export function withHillAsphalt(material, spec, textures) {
  const leaves = textures.set(spec.leaves.texture).map;
  return extendShader(material, "hill-asphalt", (shader) => {
    shader.uniforms.hillLeaves = { value: leaves };
    const head = injectAfter(shader.fragmentShader, "#include <common>", `${HEAD}\nfloat hillLitter = 0.0;\nfloat hillSealed = 0.0;`);
    const shaded = injectAfter(head, "#include <color_fragment>", body(spec));
    shader.fragmentShader = injectAfter(shaded, "#include <roughnessmap_fragment>", `roughnessFactor = mix(roughnessFactor, ${f(spec.leaves.roughness)}, hillLitter);${spec.sealed ? `\nroughnessFactor = mix(roughnessFactor, ${f(spec.sealed.roughness)}, hillSealed);` : ""}${darkGlsl(spec.dark)}`);
  });
}
