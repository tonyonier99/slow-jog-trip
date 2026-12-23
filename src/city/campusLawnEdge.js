// 規則見 docs/技術規範.md 第 9 節第 216 條「草地邊緣」。
import * as THREE from "three";
import { extendShader, injectAfter, injectBefore } from "../shaderInject.js";
import { CAMPUS_LAWN as L } from "./campusLawnConfig.js";
import { CAMPUS_SCANNED } from "./campusScanConfig.js";
import { spreadBands } from "./pavingSpread.js";
import { insideRing } from "./planMath.js";
import { profileOf } from "./roadProfile.js";

const f = (value) => value.toFixed(4);
const vec = (values) => `vec${values.length}(${values.map(f).join(", ")})`;
const STRAIGHT = 1;
const DIAGONAL = Math.SQRT2;
const CHANNELS = 4;
const HALF_INK = 127;
const MARGIN = 1;
const HALF_CELL = 0.5;

function sheetOf([west, north, east, south]) {
  const { perMeter } = L.map;
  return Object.freeze({ corner: [west, north], span: [east - west, south - north], columns: Math.round((east - west) * perMeter), rows: Math.round((south - north) * perMeter) });
}

function trace(context, { corner }, points) {
  context.beginPath();
  points.forEach((spot, index) => {
    const at = spot.map((value, axis) => (value - corner[axis]) * L.map.perMeter);
    if (index === 0) context.moveTo(...at);
    else context.lineTo(...at);
  });
}

// 步道會往旁邊鋪滿到房子為止，蓋住的草地不算草地。
function bandRing({ a, b, minus, plus }) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
  return [[a, plus], [a, -minus], [b, -minus], [b, plus]].map(([[x, z], by]) => [x + nx * by, z + nz * by]);
}

function inkRoads(context, sheet, roads, probe) {
  context.fillStyle = context.strokeStyle = "#000";
  context.lineCap = "square";
  roads.map((road) => [road, profileOf(road)]).filter(([road, profile]) => profile && !road.skip).forEach(([road, profile]) => {
    context.lineWidth = profile.width * L.map.perMeter;
    trace(context, sheet, road.line);
    context.stroke();
    if (!profile.spread) return;
    spreadBands(road.line, profile.width / 2, probe).map(bandRing).forEach((ring) => {
      trace(context, sheet, ring);
      context.fill();
    });
  });
}

function inkedLawns(sheet, { rings, roads, probe }) {
  const { columns, rows } = sheet;
  const canvas = Object.assign(document.createElement("canvas"), { width: columns, height: rows });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.fillStyle = "#000";
  context.fillRect(0, 0, columns, rows);
  context.fillStyle = "#fff";
  rings.forEach((ring) => {
    trace(context, sheet, ring);
    context.fill();
  });
  inkRoads(context, sheet, roads, probe);
  return context.getImageData(0, 0, columns, rows).data;
}

// 兩趟掃過去，每格記到最近一格非草地的距離（格）。
function distances(pixels, columns) {
  const far = Float32Array.from({ length: pixels.length / CHANNELS }, (_, index) => (pixels[index * CHANNELS] > HALF_INK ? Infinity : 0));
  const relax = (index, steps) => steps.forEach(([shift, cost]) => {
    const other = far[index + shift];
    if (other + cost < far[index]) far[index] = other + cost;
  });
  const down = [[-1, STRAIGHT], [-columns, STRAIGHT], [-columns - 1, DIAGONAL], [-columns + 1, DIAGONAL]];
  const up = down.map(([shift, cost]) => [-shift, cost]);
  for (let index = columns + 1; index < far.length; index += 1) if (far[index] > 0) relax(index, down);
  for (let index = far.length - columns - 2; index >= 0; index -= 1) if (far[index] > 0) relax(index, up);
  return far;
}

function edgeTexture(sheet, ground) {
  const scale = 255 / (L.map.reach * L.map.perMeter);
  const data = Uint8Array.from(distances(inkedLawns(sheet, ground), sheet.columns), (cells) => Math.min(255, Math.max(0, cells - HALF_CELL) * scale));
  const texture = new THREE.DataTexture(data, sheet.columns, sheet.rows, THREE.RedFormat);
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

const PLACED = "varying vec2 vLawnAt;";
const HEAD = `${PLACED}
uniform sampler2D uLawnEdge;
uniform sampler2D uLawnLitter;
uniform vec4 uLawnSheet;
float lawnHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lawnNoise(vec2 p) {
  vec2 c = floor(p);
  vec2 b = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(lawnHash(c), lawnHash(c + vec2(1.0, 0.0)), b.x), mix(lawnHash(c + vec2(0.0, 1.0)), lawnHash(c + vec2(1.0, 1.0)), b.x), b.y);
}`;
const { litter: T, long: G, weeds: W, leaves: V, far: F } = L;
const BODY = `{
  vec2 at = vLawnAt;
  float inner = texture2D(uLawnEdge, (at - uLawnSheet.xy) / uLawnSheet.zw).r * ${f(L.map.reach)};
  float rag = lawnNoise(at * 9.0) * 0.5 + lawnNoise(at * 31.0) * 0.5;
  float fray = lawnNoise(at * 23.0) * 0.5 + lawnNoise(at * 61.0) * 0.5;
  float drift = lawnNoise(at / 0.9 + 4.0) * 0.6 + lawnNoise(at / 0.27 + 8.0) * 0.4;
  if (inner < fray * ${f(L.fringe)}) discard;
  diffuseColor.rgb *= mix(vec3(1.0), ${vec(F.tone)}, smoothstep(${F.range.map(f).join(", ")}, length(vViewPosition)));
  float weed = smoothstep(${f(W.from)}, ${f(W.to)}, lawnNoise(at / ${f(W.meters)} + 40.0) * 0.6 + lawnNoise(at / ${f(W.meters * 0.31)}) * 0.4);
  diffuseColor.rgb *= mix(vec3(1.0), ${vec(W.tone)}, weed * ${f(W.share)});
  diffuseColor.rgb *= mix(vec3(1.0), ${vec(G.tone)}, (1.0 - smoothstep(0.3, ${f(G.to)}, inner + drift * 0.4)) * ${f(G.share)});
  vec3 leaf = texture2D(uLawnLitter, at.yx / ${f(V.meters)} + 0.3).rgb;
  float fallen = smoothstep(${f(V.from)}, ${f(V.to)}, leaf.r - leaf.b) * smoothstep(${V.spread.map(f).join(", ")}, lawnNoise(at / ${f(V.zone)} + 63.0) * 0.7 + lawnNoise(at / 0.6) * 0.3);
  diffuseColor.rgb = mix(diffuseColor.rgb, leaf * ${f(V.tone)}, fallen * ${f(V.share)});
  vec3 soil = texture2D(uLawnLitter, at / ${f(T.meters)}).rgb;
  soil = mix(soil, vec3(dot(soil, vec3(0.2126, 0.7152, 0.0722))), ${f(T.grey)}) * ${vec(new THREE.Color(T.tint).toArray())};
  float bare = 1.0 - smoothstep(${f(T.from)}, ${f(T.to)}, inner + (drift - 0.35) * ${f(T.wander)} + (rag - 0.5) * 0.25);
  diffuseColor.rgb = mix(diffuseColor.rgb, soil, bare * ${f(T.share)});
}`;

const boundsOf = (rings) => {
  const spots = rings.flat();
  const reach = (axis, pick) => pick(...spots.map((spot) => spot[axis]));
  return [Math.floor(reach(0, Math.min)) - MARGIN, Math.floor(reach(1, Math.min)) - MARGIN, Math.ceil(reach(0, Math.max)) + MARGIN, Math.ceil(reach(1, Math.max)) + MARGIN];
};

// gate 是「這個像素要不要套」的著色程式條件（同一個材質還有別塊草地時用）。
export function turfEdged(material, textures, { rings, roads = [], probe = null, rect = boundsOf(rings), gate = "true" }) {
  if (!CAMPUS_SCANNED || rings.length === 0) return material;
  const sheet = sheetOf(rect);
  const added = { uLawnEdge: { value: edgeTexture(sheet, { rings, roads, probe }) }, uLawnLitter: { value: textures.set(T.texture).map }, uLawnSheet: { value: new THREE.Vector4(...sheet.corner, ...sheet.span) } };
  return extendShader(material, `campus-lawn-edge-${gate}`, (shader) => {
    Object.assign(shader.uniforms, added);
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", PLACED), "#include <begin_vertex>", "vLawnAt = (modelMatrix * vec4(transformed, 1.0)).xz;");
    shader.fragmentShader = injectBefore(injectAfter(shader.fragmentShader, "#include <common>", HEAD), "#include <roughnessmap_fragment>", `if (${gate}) ${BODY}`);
  });
}

const within = ([west, north, east, south]) => (points) => points.some(([x, z]) => x > west && z > north && x < east && z < south);
const boxed = (ring) => ({ ring, box: boundsOf([ring]) });
const holds = ({ ring, box: [west, north, east, south] }, x, z) => x > west && z > north && x < east && z < south && insideRing(x, z, ring);
function probeOf(plan, near) {
  const [houses, pools] = [plan.buildings, plan.pools ?? []].map((items) => items.map(({ ring }) => ring).filter(near).map(boxed));
  return { inBuilding: (x, z) => houses.some((house) => holds(house, x, z)), inWater: (x, z) => pools.some((pool) => holds(pool, x, z)) };
}

// 校內草地：邊緣參差、露土積葉、沒割到的長草、雜草與落葉；沒開 CITY.campusScan 或不是精緻以上時照舊。
export function lawnEdged(material, kind, plan, textures) {
  if (!CAMPUS_SCANNED || !L.kinds.includes(kind)) return material;
  const rings = plan.areas.filter((area) => L.kinds.includes(area.kind)).map(({ ring }) => ring);
  const near = within(L.map.rect);
  return turfEdged(material, textures, { rings, roads: plan.roads.filter(({ line }) => near(line)), probe: probeOf(plan, near), rect: L.map.rect });
}
