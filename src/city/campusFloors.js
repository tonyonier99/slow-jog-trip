// 規則見 docs/技術規範.md 第 9 節第 82、85 條（校內地面分區鋪面、磚面裂縫、無障礙車位）。
import * as THREE from "three";
import { extendShader, injectAfter, injectBefore } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { FLOOR_KINDS } from "./campusFloorConfig.js";

const f = (value) => Number(value).toFixed(4);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

const HEAD = `
varying vec3 vCfPos;
varying float vCfUp;
uniform sampler2D cfGrain;
float cfHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cfNoise(vec2 p) {
  vec2 c = floor(p);
  vec2 b = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(cfHash(c), cfHash(c + vec2(1.0, 0.0)), b.x), mix(cfHash(c + vec2(0.0, 1.0)), cfHash(c + vec2(1.0, 1.0)), b.x), b.y);
}
vec3 cfGrid(vec2 p, vec2 size) {
  vec2 q = p / size;
  vec2 l = fract(q) * size;
  return vec3(floor(q), min(min(l.x, size.x - l.x), min(l.y, size.y - l.y)));
}
vec3 cfRun(vec2 p, vec2 size) {
  float row = floor(p.y / size.y);
  float x = p.x / size.x + 0.5 * mod(row, 2.0);
  vec2 l = vec2(fract(x) * size.x, fract(p.y / size.y) * size.y);
  return vec3(floor(x), row, min(min(l.x, size.x - l.x), min(l.y, size.y - l.y)));
}
vec3 cfHerring(vec2 p, float unit) {
  vec2 q = p / unit;
  vec2 c = floor(q);
  vec2 fr = fract(q);
  float m = mod(c.x - c.y, 4.0);
  vec2 start = m < 0.5 ? c : m < 1.5 ? c - vec2(1.0, 0.0) : m < 2.5 ? c - vec2(0.0, 1.0) : c;
  vec2 l = m < 1.5 ? vec2(fr.x + m, fr.y) : vec2(fr.x, fr.y + (m < 2.5 ? 1.0 : 0.0));
  vec2 span = m < 1.5 ? vec2(2.0, 1.0) : vec2(1.0, 2.0);
  return vec3(start, min(min(l.x, span.x - l.x), min(l.y, span.y - l.y)) * unit);
}
float cfLine(float dist, float width, float aa) {
  return 1.0 - smoothstep(width - aa, width + aa, dist);
}
`;

const VERTEX_HEAD = "varying vec3 vCfPos;\nvarying float vCfUp;";
const VERTEX_BODY = "vCfPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvCfUp = normalize(mat3(modelMatrix) * objectNormal).y;";

function meanTone(list) {
  const total = list.reduce((sum, { share }) => sum + share, 0);
  const mixed = list.reduce((acc, { color, share }) => acc.add(new THREE.Color(color).multiplyScalar(share / total)), new THREE.Color(0, 0, 0));
  return `vec3(${mixed.toArray().map(f).join(", ")})`;
}

function toneChain(list) {
  const total = list.reduce((sum, { share }) => sum + share, 0);
  const steps = list.slice(0, -1).reduce((acc, { color, share }) => {
    const edge = acc.edge + share / total;
    return { edge, code: `${acc.code}${acc.code ? " : " : ""}pick < ${f(edge)} ? ${v3(color)}` };
  }, { edge: 0, code: "" });
  return steps.code ? `(${steps.code} : ${v3(list[list.length - 1].color)})` : v3(list[0].color);
}

function cellOf(spec) {
  const [w, h] = spec.size;
  const p = spec.axis === "z" ? "wp.yx" : "wp";
  if (spec.layout === "run") return `cfRun(${p}, vec2(${f(w)}, ${f(h)}))`;
  if (spec.layout === "herring") return `cfHerring(wp, ${f(h)})`;
  return `cfGrid(wp, vec2(${f(w)}, ${f(h)}))`;
}

// 見 docs/技術規範.md 第 9 節第 187 條「廣場」：band 可另設 everyZ（南北向間距）與 cross（交叉點的顏色）；沒設照舊。
function bandCode({ band }) {
  if (!band) return "";
  const [ax, az] = band.axes;
  const near = (axis) => {
    const every = f(axis === "y" ? (band.everyZ ?? band.every) : band.every);
    return `abs(fract(wp.${axis} / ${every} + 0.5) - 0.5) * ${every}`;
  };
  const parts = [ax ? `step(${near("x")}, ${f(band.width / 2)})` : "0.0", az ? `step(${near("y")}, ${f(band.width / 2)})` : "0.0"];
  return `col = mix(col, ${v3(band.color)} * mix(0.92, 1.06, cfHash(cell.xy + 4.1)), max(${parts[0]}, ${parts[1]}));${band.cross ? `\n  col = mix(col, ${v3(band.cross)}, ${parts[0]} * ${parts[1]});` : ""}`;
}

function checkerCode({ checker }) {
  if (!checker) return "";
  const { cell, border, colors } = checker;
  return `{
    vec2 big = floor(wp / ${f(cell)});
    vec2 inBig = fract(wp / ${f(cell)}) * ${f(cell)};
    float inside = step(${f(border / 2)}, min(min(inBig.x, ${f(cell)} - inBig.x), min(inBig.y, ${f(cell)} - inBig.y)));
    vec3 square = mod(big.x + big.y, 2.0) < 0.5 ? ${v3(colors[0])} : ${v3(colors[1])};
    col = mix(col, square * mix(0.9, 1.08, cfHash(cell.xy + 6.3)), inside);
  }`;
}

function crackCode({ cracks }) {
  if (!cracks) return "";
  const { meters, keep, depth, color } = cracks;
  return `{
    float crackN = cfNoise(wp / ${f(meters)}) * 0.7 + cfNoise(wp / ${f(meters * 0.31)}) * 0.3;
    float crackLine = 1.0 - smoothstep(0.6, 1.6, abs(crackN - 0.5) / max(fwidth(crackN), 0.0001));
    float crackOn = step(${f(1 - keep)}, cfNoise(wp / ${f(meters * 2.3)} + 17.0)) * nearFade;
    col = mix(col, ${v3(color)}, crackLine * crackOn * ${f(depth)});
  }`;
}

const fieldCode = ({ field }) => (field ? `col *= mod(floor(wp.x / ${f(field.cell)}) + floor(wp.y / ${f(field.cell)}), 2.0) < 0.5 ? ${f(field.dark)} : 1.0;` : "");

function kindFunction(name, index, spec) {
  const [w, h] = spec.size;
  return `
vec3 cfKind${index}(vec2 wp, float nearFade, float aa) {
  vec3 cell = ${cellOf(spec)};
  float pick = cfHash(cell.xy + ${f(index * 13.7)});
  float toneFade = nearFade * (1.0 - smoothstep(0.2, 0.6, aa / ${f(Math.min(w, h))}));
  vec3 col = mix(${meanTone(spec.tones)}, ${toneChain(spec.tones)}, toneFade) * mix(1.0, mix(0.93, 1.06, cfHash(cell.xy + 2.9)), toneFade);
  ${fieldCode(spec)}
  ${checkerCode(spec)}
  ${bandCode(spec)}
  float joint = cfLine(cell.z, ${f(spec.joint.width)}, aa);
  float mean = ${f((2 * spec.joint.width) / Math.min(w, h))};
  joint = mix(joint, mean, smoothstep(0.35, 1.0, aa / ${f(spec.joint.width)}));
  col = mix(col, ${v3(spec.joint.color)}, joint);
  ${crackCode(spec)}
  return cfAlbedo * col * (1.0 + ${f(spec.grain)} * (dot(texture2D(cfGrain, wp / cfGrainMeters).rgb, vec3(0.3333)) / cfGrainMean - 1.0))
    * (1.0 - ${f(spec.stain)} * smoothstep(0.5, 0.85, cfNoise(wp / cfStainBig) * 0.65 + cfNoise(wp / cfStainSmall) * 0.35));
}`;
}

// 見 docs/技術規範.md 第 9 節第 190 條「北側廣場」：zone 設 turn（軸心、轉角）時 rect 是轉過的座標，給跟大樓一起斜的鋪面帶用；沒設照舊。
function turnedSpot({ pivot: [x, z], tilt }) {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)].map(f);
  const spot = `(wp - vec2(${f(x)}, ${f(z)}))`;
  return `vec2(${f(x)} + ${spot}.x * ${cos} - ${spot}.y * ${sin}, ${f(z)} + ${spot}.x * ${sin} + ${spot}.y * ${cos})`;
}

function zoneSelect(zones, names) {
  return zones.map(({ kind, rect: [west, north, east, south], turn }) => {
    const id = names.indexOf(kind);
    const p = turn ? turnedSpot(turn) : "wp";
    return `if (${p}.x > ${f(west)} && ${p}.y > ${f(north)} && ${p}.x < ${f(east)} && ${p}.y < ${f(south)}) cfKind = ${id};`;
  }).join("\n  ");
}

function patchCode(patches) {
  if (!patches) return "";
  const [w, h] = patches.cell;
  const [low, high] = patches.fill;
  return `if (cfKind < 0 && vCfUp > 0.5) {
    vec2 pq = vec2(vCfPos.x / ${f(w)} + 0.5 * mod(floor(vCfPos.z / ${f(h)}), 2.0), vCfPos.z / ${f(h)});
    vec2 pc = floor(pq);
    vec2 pHalf = mix(vec2(${f(low)}), vec2(${f(high)}), vec2(cfHash(pc + 1.7), cfHash(pc + 8.3))) * 0.5;
    vec2 off = (fract(pq) - 0.5) * vec2(${f(w)}, ${f(h)});
    vec2 edge = (pHalf - abs(off / vec2(${f(w)}, ${f(h)}))) * vec2(${f(w)}, ${f(h)});
    float inPatch = step(cfHash(pc + 3.1), ${f(patches.share)}) * step(0.0, min(edge.x, edge.y));
    float seam = inPatch * (1.0 - smoothstep(${f(patches.seam.width)}, ${f(patches.seam.width * 2)}, min(edge.x, edge.y)));
    diffuseColor.rgb *= mix(1.0, ${f(patches.tone)}, inPatch) * mix(1.0, ${f(patches.seam.tone)}, seam);
  }`;
}

function paintCode(paints) {
  if (!paints || paints.length === 0) return "";
  const one = ({ rect: [west, north, east, south], fill, border, width, share }) => `{
    vec2 pd = min(wp - vec2(${f(west)}, ${f(north)}), vec2(${f(east)}, ${f(south)}) - wp);
    float pIn = step(0.0, min(pd.x, pd.y));
    float pEdge = pIn * (1.0 - step(${f(width)}, min(pd.x, pd.y)));
    diffuseColor.rgb = mix(diffuseColor.rgb, cfAlbedo * ${v3(fill)}, pIn * ${f(share)});
    diffuseColor.rgb = mix(diffuseColor.rgb, cfAlbedo * ${v3(border)}, pEdge);
  }`;
  return `if (vCfUp > 0.5) {
    vec2 wp = vCfPos.xz;
    ${paints.map(one).join("\n    ")}
  }`;
}

// 見 docs/技術規範.md 第 9 節第 121 條「鋪面中遠距離」：用既有的牆面細紋貼圖（grainTexture）放大到幾十公尺取樣，做大尺度明暗；沒設 mottle 照舊。
function mottleCode(mottle) {
  if (!mottle) return "";
  const layer = ({ meters, depth }) => `(1.0 + ${f(depth)} * (dot(texture2D(cfGrain, wp / ${f(meters)} + ${f(meters * 0.013)}).rgb, vec3(0.3333)) / cfGrainMean - 1.0))`;
  return `diffuseColor.rgb *= clamp(${mottle.map(layer).join(" * ")}, ${f(1 - mottle.reduce((sum, { depth }) => sum + depth, 0))}, 1.4);`;
}

function bodyCode(floors, names) {
  const [toneNear, toneFar] = floors.fade.tone;
  const calls = names.map((_, index) => `cfKind == ${index} ? cfKind${index}(wp, toneFade, aa)`).join(" : ");
  return `
int cfKind = -1;
float cfFlat = 0.0;
{
  vec2 wp = vCfPos.xz;
  ${zoneSelect(floors.zones, names)}
  if (cfKind >= 0 && vCfUp > 0.5) {
    float toneFade = 1.0 - smoothstep(${f(toneNear)}, ${f(toneFar)}, length(vViewPosition));
    float aa = max(length(fwidth(wp)) * ${f(floors.fade.joint)}, 0.0005);
    diffuseColor.rgb = ${calls} : diffuseColor.rgb;
    ${mottleCode(floors.mottle)}
    cfFlat = 1.0;
  }
  ${patchCode(floors.patches)}
  ${paintCode(floors.paints)}
}
`;
}

function floorsShader(floors) {
  const names = [...new Set(floors.zones.map(({ kind }) => kind))];
  const [big, small] = floors.stainMeters;
  const consts = `const float cfGrainMeters = ${f(floors.grainMeters)};\nconst float cfGrainMean = ${f(floors.grainMean)};\nconst float cfAlbedo = ${f(floors.albedo)};\nconst float cfStainBig = ${f(big)};\nconst float cfStainSmall = ${f(small)};`;
  const kinds = names.map((name, index) => kindFunction(name, index, FLOOR_KINDS[name])).join("\n");
  return { head: `${HEAD}\n${consts}\n${kinds}`, body: bodyCode(floors, names) };
}

const SAME = (material) => material;
const OWN_ONLY = Object.freeze(["lot", "road"]);

function wrapWith(floors, grain, layer) {
  const zones = floors.zones.filter((zone) => (zone.only ? zone.only === layer : !OWN_ONLY.includes(layer)));
  if (zones.length === 0) return SAME;
  const patches = layer === "lot" ? floors.lotPatches : null;
  const paints = layer === "lot" ? floors.lotPaints : null;
  const { head, body } = floorsShader({ ...floors, zones, patches, paints });
  return (material) => extendShader(material, `campus-floors-${layer}`, (shader) => {
    shader.uniforms.cfGrain = { value: grain };
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const headed = injectAfter(shader.fragmentShader, "#include <common>", head);
    const coloured = injectBefore(headed, "#include <roughnessmap_fragment>", body);
    const flattened = injectAfter(coloured, "#include <normal_fragment_maps>", "normal = normalize(mix(normal, nonPerturbedNormal, cfFlat));");
    shader.fragmentShader = floors.roughness === undefined ? flattened : injectAfter(flattened, "#include <roughnessmap_fragment>", `roughnessFactor = mix(roughnessFactor, ${f(floors.roughness)}, cfFlat);`);
  });
}


// 見 docs/技術規範.md 第 9 節第 130 條：floors.pavingOffset 有設時步道材質多一級深度偏移；沒設照舊。
// 見 docs/技術規範.md 第 9 節第 113 條：floors.roughness 有設時，鋪面區的粗糙度統一成這個值（原本人字磚貼圖的粗糙度圖在新鋪面上留下一格格深色方塊）；沒設照舊。
export function campusFloors(textures, layer) {
  const floors = CITY.campusFloors;
  if (!floors) return SAME;
  const wrap = wrapWith(floors, textures.set(floors.grainTexture).map, layer);
  if (layer !== "paving" || !floors.pavingOffset) return wrap;
  return (material) => Object.assign(wrap(material), { polygonOffset: true, polygonOffsetFactor: floors.pavingOffset, polygonOffsetUnits: floors.pavingOffset });
}
