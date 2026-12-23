// 規則見 docs/技術規範.md 第 9 節第 215 條「柏油路面」。
import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { extendShader, injectAfter, injectInstead } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { ROAD_SCAN as R } from "./roadScanConfig.js";

const f = (value) => Number(value).toFixed(4);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const RICH = QUALITY.id === "high";
export const ROAD_SCANNED = Boolean(CITY.roadScan) && RICH;

const HEAD = `
uniform sampler2D uRoadWear;
vec4 roadRelief = vec4(0.5, 0.5, 1.0, 0.9);
float scanTar = 0.0;
vec2 scanHash(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
mat2 scanTurn(float a) { float c = cos(a); float s = sin(a); return mat2(c, s, -s, c); }
void scanCorner(vec2 id, vec2 uv, vec2 dx, vec2 dy, float share, inout vec4 color, inout vec4 relief, inout float total) {
  vec2 roll = scanHash(id);
  mat2 turn = scanTurn(roll.x * 6.2832);
  vec2 at = turn * uv + roll * 7.0;
  vec4 seen = textureGrad(map, at, turn * dx, turn * dy);
  vec4 bump = textureGrad(normalMap, at, turn * dx, turn * dy);
  float weight = pow(share, ${f(R.hex.sharp)}) * (0.4 + dot(seen.rgb, vec3(1.2)));
  bump.xy = (bump.xy * 2.0 - 1.0) * turn;
  color += seen * weight;
  relief += bump * weight;
  total += weight;
}
vec4 scanAsphalt(vec2 uv) {
  vec2 dx = dFdx(uv);
  vec2 dy = dFdy(uv);
  vec2 skew = mat2(1.0, 0.0, -0.57735, 1.1547) * uv * ${f(R.hex.grid)};
  vec2 base = floor(skew);
  vec3 part = vec3(fract(skew), 0.0);
  part.z = 1.0 - part.x - part.y;
  vec4 color = vec4(0.0);
  vec4 relief = vec4(0.0);
  float total = 0.0;
  float s = step(0.0, -part.z);
  float s2 = 2.0 * s - 1.0;
  scanCorner(base + vec2(s), uv, dx, dy, -part.z * s2, color, relief, total);
  scanCorner(base + vec2(s, 1.0 - s), uv, dx, dy, s - part.y * s2, color, relief, total);
  scanCorner(base + vec2(1.0 - s, s), uv, dx, dy, s - part.x * s2, color, relief, total);
  relief /= total;
  roadRelief = vec4(relief.xy * 0.5 + 0.5, 1.0, relief.b);
  return color / total;
}
vec4 scanCell(vec2 wp, float cell, float tile, float salt, float share) {
  vec2 id = floor(wp / cell);
  vec2 roll = scanHash(id + salt);
  vec2 spot = (fract(wp / cell) - 0.5) * cell;
  float reach = 1.0 - smoothstep(cell * 0.3, cell * 0.48, length(spot * vec2(1.0, 0.8 + 0.6 * roll.y)));
  mat2 turn = scanTurn(roll.x * 6.2832);
  vec2 g = turn * (wp / tile);
  return vec4(g + roll * 5.0, reach * step(1.0 - share, scanHash(id + salt + 3.7).x), 0.0);
}`;

const crack = (spec, salt, channel) => `
  {
    vec4 spot = scanCell(wp, ${f(spec.cell)}, ${f(spec.tile)}, ${f(salt)}, ${f(spec.share)});
    vec2 flatAt = wp / ${f(spec.tile)};
    float mark = textureGrad(uRoadWear, spot.xy, dFdx(flatAt), dFdy(flatAt)).${channel} * spot.z;
    diffuseColor.rgb *= 1.0 - ${f(spec.depth)} * smoothstep(0.12, 0.7, mark) * near;
  }`;

const TAR = `
  {
    vec2 id = floor(wp / ${f(R.tar.cell)});
    vec2 roll = scanHash(id + 71.0);
    vec2 spot = scanTurn(roll.x * 6.2832) * ((fract(wp / ${f(R.tar.cell)}) - 0.5) * ${f(R.tar.cell)});
    float bend = (wearNoise(vec2(spot.x * 0.7, roll.y * 90.0)) - 0.5) * ${f(R.tar.bend)} + (wearNoise(vec2(spot.x * 2.6, roll.y * 50.0)) - 0.5) * ${f(R.tar.bend * 0.35)};
    float wide = ${f(R.tar.width)} * (0.6 + 0.8 * wearNoise(vec2(spot.x * 5.0, roll.x * 40.0)));
    float edge = max(fwidth(spot.y), 0.006);
    scanTar = (1.0 - smoothstep(wide - edge * 0.5, wide + edge, abs(spot.y - bend))) * step(abs(spot.x), ${f(R.tar.cell * 0.45)} * (0.4 + 0.6 * roll.y)) * step(${f(1 - R.tar.share)}, scanHash(id + 77.0).x) * step(length(spot), ${f(R.tar.cell * 0.49)});
    diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(R.tar.color)}, scanTar * ${f(R.tar.depth)} * near);
  }`;

// CITY.calmLanes 的範圍（校內路面平整）不畫裂縫與灌縫膠。
const calmRect = CITY.calmLanes?.rect;
const CALM = calmRect ? `near *= 1.0 - step(${f(calmRect[0])}, wp.x) * step(${f(calmRect[1])}, wp.y) * step(wp.x, ${f(calmRect[2])}) * step(wp.y, ${f(calmRect[3])});` : "";

const BODY = `
{
  vec2 wp = vWearPos.xz;
  float near = 1.0 - smoothstep(${f(R.fade[0])}, ${f(R.fade[1])}, length(vViewPosition));
  ${CALM}
  float broad = texture2D(uRoadWear, wp / ${f(R.broad.wide)}).b + texture2D(uRoadWear, scanTurn(${f(R.broad.turn)}) * wp / ${f(R.broad.wider)}).b - 1.0;
  diffuseColor.rgb *= 1.0 + ${f(R.broad.depth)} * broad;${crack(R.line, 11, "r")}${crack(R.net, 29, "g")}${TAR}
}`;

const M = R.manhole;
const T = R.trench;
// aAcross.y 為負是人孔蓋四周那塊：x 與 -(y + 10) 是離中心的公尺數。
const ALONG = `
if (vAcross.y > 0.5) {
  vec2 id = floor(vWearPos.xz / ${f(T.cell)});
  vec2 roll = scanHash(id + 5.0);
  float lane = abs(vAcross.x - (roll.x - 0.5) * 2.0 * ${f(T.from)} * vAcross.y);
  float dug = step(lane, ${f(T.width / 2)}) * step(${f(1 - T.share)}, roll.y);
  float seam = dug * (1.0 - smoothstep(0.0, ${f(T.seam)}, ${f(T.width / 2)} - lane));
  diffuseColor.rgb *= mix(1.0, ${f(T.tone)}, dug) * (1.0 - 0.35 * seam);
} else if (vAcross.y < -5.0) {
  vec2 spot = abs(vec2(vAcross.x, vAcross.y + 10.0));
  float inner = ${f(M.half)} - max(spot.x, spot.y) + (wearNoise(vWearPos.xz * 9.0) - 0.5) * 0.05;
  if (inner < 0.0 || length(vViewPosition) > ${f(M.range)}) discard;
  diffuseColor.rgb *= ${f(M.tone)} * (1.0 - 0.45 * (1.0 - smoothstep(0.0, ${f(M.seam)}, inner)));
}`;

const RELIEF = `
vec3 mapN = roadRelief.xyz * 2.0 - 1.0;
mapN.xy *= normalScale * ${f(R.relief.depth)} * (1.0 - smoothstep(${f(R.relief.near[0])}, ${f(R.relief.near[1])}, length(vViewPosition))) * (1.0 - scanTar);
normal = normalize(tbn * mapN);`;

function patched(shader, wear) {
  shader.uniforms.uRoadWear = { value: wear };
  const head = injectInstead(shader.fragmentShader, "#include <map_fragment>", `diffuseColor *= scanAsphalt(vMapUv);\ndiffuseColor.rgb *= ${f(R.gain)};`);
  const shaded = injectAfter(injectAfter(head, "#include <clipping_planes_pars_fragment>", HEAD), "#include <color_fragment>", BODY);
  const rough = injectInstead(shaded, "#include <roughnessmap_fragment>", `float roughnessFactor = mix(roughness * roadRelief.w, ${f(R.tar.rough)}, scanTar);`);
  shader.fragmentShader = injectInstead(rough, "#include <normal_fragment_maps>", RELIEF);
}

const files = (textures) => textures.files(R.files[QUALITY.id]);

// 換掉柏油的貼圖；沒設 CITY.roadScan 的地點原樣回傳。要接在 wornGround 裡（用它的 vWearPos 與雜訊）。
export function withRoadScan(material, textures) {
  if (!CITY.roadScan) return material;
  const scanned = ROAD_SCANNED ? extendShader(material, "road-scan", (shader) => patched(shader, textures.tiled(R.wear))) : extendShader(material, "road-scan-lite", () => {});
  Object.assign(scanned, files(textures));
  scanned.userData = { ...scanned.userData, tile: R.tile };
  return scanned;
}

const withRoadDigs = (material) => extendShader(material, "road-digs", (shader) => {
  shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <color_fragment>", ALONG);
});

// 車道用：柏油加上順著路走的補丁（要有 CITY.roadTracks 給的 aAcross）。
export const scannedRoad = (material, textures) => {
  const scanned = withRoadScan(material, textures);
  return ROAD_SCANNED && CITY.roadTracks ? withRoadDigs(scanned) : scanned;
};

// 人孔蓋四周的方塊，跟車道排在同一個網格裡。
export function manholePads(strip, spots) {
  const { half, lift } = M;
  spots.forEach(({ x, z, yaw }) => {
    const [c, s] = [Math.cos(yaw) * half, Math.sin(yaw) * half];
    const corner = (a, b) => ({ x: x + a * c + b * s, z: z - a * s + b * c, side: [a * half, b * half - 10] });
    const [p, q, r, t] = [corner(-1, -1), corner(-1, 1), corner(1, 1), corner(1, -1)];
    strip.triangles([p, q, r, p, r, t], lift);
  });
}
