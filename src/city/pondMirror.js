import * as THREE from "three";
import { storeyLift } from "./storeyLift.js";
import { CITY } from "./cityConfig.js";
import { pondRingsOf } from "./pondConfig.js";
import { distanceToSegment, insideRing, openRing, ringArea, segmentsOf } from "./planMath.js";

// 規則見 docs/技術規範.md 第 9 節第 76 條（學思湖水面的倒影、靠岸變淺）。
const TAU = Math.PI * 2;
const half = (value) => THREE.DataUtils.toHalfFloat(value);
const glsl = (value) => value.toFixed(4);
const glslColor = (hex) => new THREE.Color(hex).toArray().map(glsl).join(", ");

export const MIRROR_VERTEX = Object.freeze({ head: "varying vec3 vMirrorWorld;", body: "vMirrorWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;" });

export const mirrorHead = () => `varying vec3 vMirrorWorld;
uniform sampler2D uMirrorSky;
uniform sampler2D uMirrorShore;
uniform vec4 uMirrorFrame;
uniform vec2 uMirrorCentre;
float mirrorHard = 0.0;
float mirrorHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mirrorNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(mirrorHash(cell), mirrorHash(cell + vec2(1.0, 0.0)), blend.x), mix(mirrorHash(cell + vec2(0.0, 1.0)), mirrorHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}`;

// 見 docs/技術規範.md 第 9 節第 104 條「淺水透底」：shore 設了 soft 時，草坡水塘的岸邊往外 soft.reach 公尺內透出池底顏色；沒設照舊。
const softShallow = (soft) => (soft ? `
  float softNear = 1.0 - smoothstep(0.0, 1.0, mirrorShoreAt.g);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${glslColor(soft.color)}), softNear * ${glsl(soft.share)});` : "");
// 見 docs/技術規範.md 第 9 節第 181 條「湖水色」：shore 設了 hard 時，石岸水塘（不是草坡）整片水色往 hard.color 拉、天空與倒影乘 hard.sky；沒設照舊。
const hardTint = (hard) => (hard ? `
  mirrorHard = mirrorShoreAt.b;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${glslColor(hard.color)}), mirrorHard * ${glsl(hard.share)});` : "");
export const mirrorShallow = ({ shore }) => `{
  vec4 mirrorShoreAt = texture2D(uMirrorShore, (vMirrorWorld.xz - uMirrorFrame.xy) / uMirrorFrame.zw);
  float shoreNear = 1.0 - smoothstep(0.0, 1.0, mirrorShoreAt.r);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${glslColor(shore.color)}), shoreNear * ${glsl(shore.share)});${softShallow(shore.soft)}${hardTint(shore.hard)}
}`;
const hardSky = (hard) => (hard ? `\n  reflectedLight.indirectSpecular *= mix(1.0, ${glsl(hard.sky)}, mirrorHard);` : "");

const hitOf = (t, h, soft) => `step(0.01, ${h}) * (1.0 - smoothstep(-${glsl(soft)}, ${glsl(soft)}, mirrorSlope - (${h} - vMirrorWorld.y) / max(${t} - mirrorShift, 1.0)))`;

const rippleLine = ([dx, dz, frequency, speed, height]) => `mirrorRipple += vec2(${glsl(dx)}, ${glsl(dz)}) * ${glsl(height)} * cos(dot(vec2(${glsl(dx)}, ${glsl(dz)}), vMirrorWorld.xz) * ${glsl(frequency)} + uWaterTime * ${glsl(speed)});`;

const tapLine = (index, { taps, spread }) => `mirrorTap(mirrorBase + ${glsl(taps > 1 ? (index / (taps - 1) - 0.5) * 2 * spread : 0)}, mirrorRay, mirrorCover, mirrorSum);`;

const tapFunction = ({ soft, tree, window, farShade }, storey) => `void mirrorTap(float mirrorU, vec3 mirrorRay, inout float mirrorCover, inout vec3 mirrorSum) {
  float mirrorAz = (mirrorU - 0.5) * ${glsl(TAU)};
  vec4 mirrorLayers = texture2D(uMirrorSky, vec2(mirrorU, 0.25));
  vec3 mirrorFar = texture2D(uMirrorSky, vec2(mirrorU, 0.75)).rgb * ${glsl(farShade)};
  float mirrorShift = dot(vMirrorWorld.xz - uMirrorCentre, vec2(cos(mirrorAz), sin(mirrorAz)));
  float mirrorSlope = mirrorRay.y / max(length(mirrorRay.xz), 0.0001);
  float nearHit = ${hitOf("mirrorLayers.x", "mirrorLayers.y", soft)};
  float farHit = ${hitOf("mirrorLayers.z", "mirrorLayers.w", soft)};
  float mirrorFloor = fract(((mirrorLayers.w - vMirrorWorld.y) - mirrorSlope * max(mirrorLayers.z - mirrorShift, 1.0)) / ${glsl(storey)});
  vec3 mirrorColor = mix(mirrorFar * mix(1.0, ${glsl(window.shade)}, step(${glsl(window.from)}, mirrorFloor)), vec3(${glslColor(tree)}), nearHit);
  float mirrorHit = max(nearHit, farHit);
  mirrorCover += mirrorHit;
  mirrorSum += mirrorColor * mirrorHit;
}`;

export const mirrorTapHead = (mirror, storey) => tapFunction(mirror, storey);

export const mirrorReflect = ({ light, share, calm, ripples, blur, skyPatch, shore }) => `{
  vec3 mirrorView = normalize(vMirrorWorld - cameraPosition);
  vec2 mirrorRipple = vec2(0.0);
  ${ripples.map(rippleLine).join("\n  ")}
  vec3 mirrorNormal = normalize(mix(vec3(0.0, 1.0, 0.0), inverseTransformDirection(normal, viewMatrix), ${glsl(calm)}) + vec3(mirrorRipple.x, 0.0, mirrorRipple.y));
  vec3 mirrorRay = reflect(mirrorView, mirrorNormal);
  float mirrorWobble = (mirrorNoise(vMirrorWorld.xz * ${glsl(blur.grain)} + vec2(uWaterTime * ${glsl(blur.drift)})) - 0.5) * ${glsl(blur.jitter)};
  float mirrorBase = atan(mirrorRay.z, mirrorRay.x) / ${glsl(TAU)} + 0.5 + mirrorWobble;
  float mirrorCover = 0.0;
  vec3 mirrorSum = vec3(0.0);
  ${Array.from({ length: blur.taps }, (_, index) => tapLine(index, blur)).join("\n  ")}
  vec3 mirrorColor = mirrorSum / max(mirrorCover, 0.0001);
  mirrorCover /= ${glsl(blur.taps)};
  float mirrorFresnel = 0.02 + 0.98 * pow(1.0 - clamp(dot(-mirrorView, mirrorNormal), 0.0, 1.0), 5.0);
  float mirrorPatch = mix(${glsl(1 - skyPatch.share)}, 1.0, mirrorNoise(vMirrorWorld.xz * ${glsl(skyPatch.scale)} + vec2(uWaterTime * ${glsl(skyPatch.drift)}, 0.0)));
  vec3 mirrorSkyPart = reflectedLight.indirectSpecular * mirrorPatch * ${glsl(skyPatch.dim)};
  reflectedLight.indirectSpecular = mix(mirrorSkyPart, mirrorColor * mirrorPatch * iblIrradiance * ${glsl(light)} * mirrorFresnel, mirrorCover * ${glsl(share)});${hardSky(shore.hard)}
}`;

function blankTexture(data, width, height, format) {
  const texture = new THREE.DataTexture(data, width, height, format, data instanceof Uint16Array ? THREE.HalfFloatType : THREE.UnsignedByteType);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createMirrorUniforms(mirror) {
  return {
    uMirrorSky: { value: blankTexture(new Uint16Array(mirror.bins * 2 * 4), mirror.bins, 2, THREE.RGBAFormat) },
    uMirrorShore: { value: blankTexture(new Uint8Array(4), 1, 1, THREE.RedFormat) },
    uMirrorFrame: { value: new THREE.Vector4(0, 0, 1, 1) },
    uMirrorCentre: { value: new THREE.Vector2() },
  };
}

function rayHit([cx, cz], [dx, dz], ring) {
  return segmentsOf([...ring, ring[0]]).reduce((best, [[ax, az], [bx, bz]]) => {
    const [ex, ez] = [bx - ax, bz - az];
    const cross = dx * ez - dz * ex;
    if (Math.abs(cross) < 1e-9) return best;
    const t = ((ax - cx) * ez - (az - cz) * ex) / cross;
    const s = ((ax - cx) * dz - (az - cz) * dx) / cross;
    return t > 0 && s >= 0 && s <= 1 ? Math.min(best, t) : best;
  }, Infinity);
}

function treeHit([cx, cz], [dx, dz], { x, z, radius }) {
  const [rx, rz] = [x - cx, z - cz];
  const along = rx * dx + rz * dz;
  const side = Math.abs(rx * dz - rz * dx);
  return along > 0 && side < radius ? along - Math.sqrt(radius * radius - side * side) : Infinity;
}

const higher = (best, t, h, color) => (t < Infinity && h / t > best.rise ? { t, h, rise: h / t, color } : best);
const NONE = Object.freeze({ t: 0, h: 0, rise: 0, color: 0x000000 });

function skylineTexture(texture, centre, solids, trees, { bins, reach }) {
  const data = texture.image.data;
  for (let bin = 0; bin < bins; bin += 1) {
    const angle = ((bin + 0.5) / bins) * TAU - Math.PI;
    const dir = [Math.cos(angle), Math.sin(angle)];
    const near = trees.reduce((best, tree) => higher(best, treeHit(centre, dir, tree), tree.height, 0), NONE);
    const far = solids.reduce((best, solid) => higher(best, Math.min(rayHit(centre, dir, solid.ring), reach), solid.height, solid.tone), NONE);
    const color = new THREE.Color(far.color);
    data.set([near.t, near.h, far.t, far.h].map(half), bin * 4);
    data.set([color.r, color.g, color.b, 1].map(half), (bins + bin) * 4);
  }
  texture.needsUpdate = true;
}

const FULL = 255;
const FORMATS = Object.freeze({ 1: THREE.RedFormat, 2: THREE.RGFormat, 4: THREE.RGBAFormat });
const channelsOf = ({ soft, hard }) => (hard ? 4 : soft ? 2 : 1);

function shoreTexel(x, z, { rings, edges }, { reach, soft, hard }, softs) {
  const inside = rings.findIndex((ring) => insideRing(x, z, ring));
  if (inside < 0) return null;
  const gapTo = (segments) => segments.reduce((least, [a, b]) => Math.min(least, distanceToSegment(x, z, a, b)), Infinity);
  const near = Math.round(Math.min(1, Math.min(...edges.map(gapTo)) / reach) * FULL);
  if (!soft && !hard) return [near];
  const softNear = soft && softs.includes(inside) ? Math.round(Math.min(1, gapTo(edges[inside]) / soft.reach) * FULL) : FULL;
  if (!hard) return [near, softNear];
  return [near, softNear, softs.includes(inside) ? 0 : FULL, FULL];
}

function shoreTexture(rings, shore, softs) {
  const { cell } = shore;
  const channels = channelsOf(shore);
  const xs = rings.flat().map(([x]) => x);
  const zs = rings.flat().map(([, z]) => z);
  const [minX, minZ] = [Math.min(...xs) - cell, Math.min(...zs) - cell];
  const [width, height] = [Math.ceil((Math.max(...xs) - minX) / cell) + 2, Math.ceil((Math.max(...zs) - minZ) / cell) + 2];
  const data = new Uint8Array(width * height * channels);
  const banks = { rings, edges: rings.map((ring) => segmentsOf([...ring, ring[0]])) };
  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      const texel = shoreTexel(minX + (col + 0.5) * cell, minZ + (row + 0.5) * cell, banks, shore, softs);
      if (texel) data.set(texel, (row * width + col) * channels);
    }
  }
  return { texture: blankTexture(data, width, height, FORMATS[channels]), frame: [minX, minZ, width * cell, height * cell] };
}

const treeOf = (plants, fallback) => ({ x, z, scale = 1, look }) => {
  const manifest = plants?.[look?.kit]?.manifest;
  return { x, z, height: (manifest?.height ?? fallback.height) * scale, radius: (manifest ? manifest.reach * 0.5 : fallback.radius) * scale };
};

export function aimMirror(uniforms, mirror, { buildings, trees, plants }) {
  const rings = pondRingsOf(CITY.venue).map(openRing);
  if (rings.length === 0) return;
  const main = rings.reduce((best, ring) => (Math.abs(ringArea(ring)) > Math.abs(ringArea(best)) ? ring : best));
  const centre = [main.reduce((sum, [x]) => sum + x, 0) / main.length, main.reduce((sum, [, z]) => sum + z, 0) / main.length];
  const close = ({ x, z }) => Math.hypot(x - centre[0], z - centre[1]) < mirror.reach;
  const solids = buildings.map((building) => ({ ring: building.ring, height: storeyLift(building)(building.levels * CITY.levelHeight), tone: building.tone ?? mirror.wall }));
  skylineTexture(uniforms.uMirrorSky.value, centre, solids, trees.filter(close).map(treeOf(plants, mirror.treeSize)), mirror);
  const shore = shoreTexture(rings, mirror.shore, CITY.pondWater?.soft ?? []);
  uniforms.uMirrorShore.value = shore.texture;
  uniforms.uMirrorFrame.value.set(...shore.frame);
  uniforms.uMirrorCentre.value.set(...centre);
}
