// 規則見 docs/技術規範.md 第 9 節第 75、87 條：山上小路的路肩鋪一條落葉與青苔（路面邊緣稀、往外漸密），只有設定了 CITY.verge 的地點。高度是絕對值（GROUND_FIXED）。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { ROADS } from "./cityConfig.js";
import { groundAt } from "./groundHeight.js";
import { clearOfFixtures } from "./hillThicketPlan.js";
import { distanceToSegment, insideRing } from "./planMath.js";
import { offsetPieces } from "./roadProfile.js";

const f = (value) => value.toFixed(4);

function skipped(x, z, config) {
  return !insideRing(x, z, config.area) || config.skipNear.some(({ at, radius }) => Math.hypot(x - at[0], z - at[1]) < radius);
}

// three.js 影子的法線偏移照頂點法線走，三角形朝下會往地底取樣而整片變黑；彎道內側折回的四邊形不畫（見 docs/技術規範.md 第 9 節第 87 條）。
const upward = ([a, b, c]) => (b.at[2] - a.at[2]) * (c.at[0] - a.at[0]) - (b.at[0] - a.at[0]) * (c.at[2] - a.at[2]) > 0;
const folded = (piece, far) => (piece.b[0] - piece.a[0]) * (far.b[0] - far.a[0]) + (piece.b[1] - piece.a[1]) * (far.b[1] - far.a[1]) <= 0;

// config.overRoads：路肩片落在別條路面上就不畫；config.taper：一段路肩的頭尾那片外緣收成 0，讓雜訊把端點咬碎、不留直角（見 docs/技術規範.md 第 9 節第 96 條）。
function onOtherRoad([x, z], others) {
  return others.some((other) => other.line.some((point, index) => index > 0 && distanceToSegment(x, z, other.line[index - 1], point) < other.half));
}

// config.selfCross：急彎內側那片的中點落在同一條路另一段的路面上就不畫（見 docs/技術規範.md 第 9 節第 106 條）。
const centreOf = (piece, far) => [(piece.mid[0] + far.mid[0]) / 2, (piece.mid[1] + far.mid[1]) / 2];

// config.fixtures：護欄、花台跟路之間不鋪路肩片（會從牆面穿出來）；見 docs/技術規範.md 第 9 節第 217 條，沒設照舊。
function keptPieces(road, side, config, others) {
  const half = (road.width ?? ROADS[road.class].width) / 2;
  const inner = offsetPieces(road.line, side * (half - config.inner), config.step);
  const outer = offsetPieces(road.line, side * (half + config.outer), config.step);
  const own = [{ line: road.line, half }];
  const free = config.fixtures ? clearOfFixtures(config.fixtures) : () => true;
  return inner.map((piece, index) => {
    const far = outer[index];
    const crossed = config.selfCross && onOtherRoad(centreOf(piece, far), own);
    const drop = !free(...far.mid) || skipped(...piece.mid, config) || folded(piece, far) || (config.overRoads && onOtherRoad(far.mid, others)) || crossed;
    return drop ? null : { piece, far };
  });
}

function sideBand(road, side, config, out, others) {
  const lift = ROADS[road.class].lift;
  const kept = keptPieces(road, side, config, others);
  kept.forEach((entry, index) => {
    if (!entry) return;
    const { piece, far } = entry;
    const [startEnd, finishEnd] = config.taper ? [!kept[index - 1], !kept[index + 1]] : [false, false];
    const corner = ([x, z], high, t) => ({ at: [x, high ? groundAt(x, z) + config.lift : groundAt(x, z) + lift + config.lift / 4, z], t });
    const quad = [corner(piece.a, false, 0), corner(piece.b, false, 0), corner(far.b, true, finishEnd ? 0 : 1), corner(far.a, true, startEnd ? 0 : 1)];
    (upward(quad) ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).forEach((k) => {
      out.positions.push(...quad[k].at);
      out.uvs.push(quad[k].at[0] / config.tile, quad[k].at[2] / config.tile);
      out.across.push(quad[k].t);
    });
  });
}

// config.gravel：路肩靠路面那一側撒碎石（另一張貼圖），一段一段不連續（見 docs/技術規範.md 第 9 節第 116 條）；沒設定照舊。
function gravelGlsl(config) {
  const G = config.gravel;
  if (!G) return "";
  const tint = new THREE.Color(G.tint).toArray().map(f).join(", ");
  return `\nfloat vergeGrit = (1.0 - smoothstep(${f(G.reach[0])}, ${f(G.reach[1])}, vVerge + (vergeNoise(vVergeAt * ${f(G.rag)}) - 0.5) * 0.3)) * smoothstep(${f(G.from)}, ${f(G.from + 0.2)}, vergeNoise(vVergeAt * ${f(G.patch)} + 31.0));\ndiffuseColor.rgb = mix(diffuseColor.rgb, texture2D(vergeGravel, vVergeAt / ${f(G.tile)}).rgb * vec3(${tint}), vergeGrit * ${f(G.share)});`;
}

// config.feather：外緣也用雜訊咬碎，不留筆直的硬邊（見 docs/技術規範.md 第 9 節第 217 條）；沒設照舊只有內緣。
function vergeMaterial(maps, config, gravel) {
  const n = config.noise;
  const material = new THREE.MeshStandardMaterial({ map: maps.map, normalMap: maps.normalMap, color: config.tint, roughness: config.roughness, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  material.defines = { GROUND_FIXED: "" };
  material.customProgramCacheKey = () => "forest-verge";
  material.onBeforeCompile = (shader) => {
    if (gravel) shader.uniforms.vergeGravel = { value: gravel };
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float vergeT;\nvarying float vVerge;\nvarying vec2 vVergeAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvVerge = vergeT;\nvVergeAt = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${gravel ? "uniform sampler2D vergeGravel;" : ""}\nvarying float vVerge;\nvarying vec2 vVergeAt;\nfloat vergeNoise(vec2 p) { vec2 i = floor(p); vec2 u = fract(p); u = u * u * (3.0 - 2.0 * u); float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453); float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453); float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453); float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453); return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }`)
      .replace("#include <map_fragment>", `#include <map_fragment>\nfloat vergeN = vergeNoise(vVergeAt * ${f(n.coarse)}) * ${f(n.blend)} + vergeNoise(vVergeAt * ${f(n.fine)}) * ${f(1 - n.blend)};\nif (${config.feather ? "1.0 - abs(vVerge * 2.0 - 1.0)" : "vVerge"} + (vergeN - 0.5) * ${f(config.edgeNoise)} < ${f(config.cut)}) discard;\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(${new THREE.Color(config.moss).toArray().map(f).join(", ")}) * ${f(n.mossBoost)}, step(1.0 - ${f(config.mossShare)}, vergeNoise(vVergeAt * ${f(n.moss)} + ${f(n.mossShift)})));${gravelGlsl(config)}`);
  };
  return material;
}

export function buildVerge(plan, config, textures) {
  const group = new THREE.Group();
  group.name = "forest-verge";
  if (!config || !config.qualities.includes(QUALITY.id)) return group;
  const out = { positions: [], uvs: [], across: [] };
  const others = config.overRoads ? plan.roads.filter((road) => !road.deck && ROADS[road.class]).map((road) => ({ ...road, half: (road.width ?? ROADS[road.class].width) / 2 })) : [];
  const own = (road) => others.find((other) => other.line === road.line) ?? road;
  plan.roads.filter((road) => config.classes.includes(road.class) && !road.deck && !road.steps).forEach((road) => [-1, 1].forEach((side) => sideBand(road, side, config, out, others.filter((other) => other !== own(road)))));
  if (out.positions.length === 0) return group;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(out.uvs, 2));
  geometry.setAttribute("vergeT", new THREE.Float32BufferAttribute(out.across, 1));
  geometry.computeVertexNormals();
  group.add(Object.assign(new THREE.Mesh(geometry, vergeMaterial(textures.set(config.texture), config, config.gravel ? textures.set(config.gravel.texture).map : null)), { receiveShadow: true }));
  return group;
}
