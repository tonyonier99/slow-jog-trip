import * as THREE from "three";
import { injectAfter as after, injectInstead as instead } from "../shaderInject.js";
import { hash } from "../city/planMath.js";
import { VISTA, VISTAS } from "./vistaConfig.js";
import { cityRingGeometry } from "./vistaCity.js";

const DEG = Math.PI / 180;
const BEHIND_EVERYTHING = -10;
const smooth = (t) => t * t * (3 - 2 * t);

function valueNoise(x, seed) {
  const cell = Math.floor(x);
  return hash(cell, seed) + (hash(cell + 1, seed) - hash(cell, seed)) * smooth(x - cell);
}

const ridged = (x, seed) => 1 - Math.abs(2 * valueNoise(x, seed) - 1);
const fbm = (x, seed, octaves) => Array.from({ length: octaves }, (_, index) => ridged(x * 2 ** index, seed + index * 13) / 2 ** index).reduce((a, b) => a + b, 0) / (2 - 2 ** (1 - octaves));

function crestHeight(range, bearing) {
  const meters = bearing * DEG * range.radius;
  const [low, high] = range.height;
  const edge = Math.min(bearing - range.from, range.to - bearing) / VISTA.taperDeg;
  const taper = smooth(Math.min(1, Math.max(0, edge)));
  const swell = VISTA.swell.low + (1 - VISTA.swell.low) * valueNoise(meters / (range.crestMeters * VISTA.swell.every), range.seed + 5);
  return range.radius * (low + (high - low) * fbm(meters / range.crestMeters, range.seed, VISTA.octaves) * swell) * taper;
}

function crossSection(t) {
  const { crestAt, backDrop } = VISTA;
  return t <= crestAt ? smooth(t / crestAt) : 1 - backDrop * smooth((t - crestAt) / (1 - crestAt));
}

function rangeColor(range, meters, t, share) {
  const { patch, rock } = VISTA;
  const tone = patch.low + (patch.high - patch.low) * valueNoise(meters / patch.meters + t * patch.rows, range.seed + 41);
  const base = new THREE.Color(range.color).multiplyScalar(tone);
  return share > rock.from ? base.lerp(new THREE.Color(rock.color), rock.share * (share - rock.from) / (1 - rock.from)) : base;
}

const spurAt = (range, bearing, t) => (valueNoise((bearing * DEG * range.radius) / VISTA.spur.meters + t * VISTA.spur.rows, range.seed + 31) - 0.5) * 2;

function heightAt(range, crest, bearing, t) {
  const shape = crossSection(t);
  return crest * (shape + spurAt(range, bearing, t) * VISTA.spur.share * Math.sin(Math.PI * shape) * (1 - t));
}

function rangeGeometry(range) {
  const columns = Math.ceil((range.to - range.from) / VISTA.stepDeg) + 1;
  const rows = VISTA.rows + 1;
  const crests = Array.from({ length: columns }, (_, column) => crestHeight(range, range.from + column * VISTA.stepDeg));
  const peak = Math.max(...crests, 1);
  const positions = [];
  const colors = [];
  for (let row = 0; row < rows; row += 1) {
    const t = 1 - row / VISTA.rows;
    const radius = range.radius + range.depth * t;
    crests.forEach((crest, column) => {
      const bearing = range.from + column * VISTA.stepDeg;
      const y = row === rows - 1 ? VISTA.base : heightAt(range, crest, bearing, t);
      positions.push(Math.sin(bearing * DEG) * radius, y, -Math.cos(bearing * DEG) * radius);
      const color = rangeColor(range, bearing * DEG * range.radius, t, Math.max(0, y) / peak).multiplyScalar(1 + VISTA.spur.shade * spurAt(range, bearing, t));
      colors.push(color.r, color.g, color.b);
    });
  }
  const index = [];
  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const [a, b, c, d] = [row * columns + column, row * columns + column + 1, (row + 1) * columns + column + 1, (row + 1) * columns + column];
      index.push(a, d, b, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return { geometry, peak };
}

const FOLLOW = "transformed.xz += cameraPosition.xz;";
const NOISE = `
float vistaHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vistaNoise(vec2 p) {
  vec2 cell = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(vistaHash(cell), vistaHash(cell + vec2(1.0, 0.0)), f.x), mix(vistaHash(cell + vec2(0.0, 1.0)), vistaHash(cell + vec2(1.0, 1.0)), f.x), f.y);
}`;

const GULLIES = `
{
  vec2 g = vec2(atan(vSpot.x, -vSpot.z) * length(vSpot.xz), vSpot.y);
  float n = 0.6 * vistaNoise(g / vec2(${VISTA.gully.wide.toFixed(1)}, ${VISTA.gully.tall.toFixed(1)})) + 0.4 * vistaNoise(g / vec2(${(VISTA.gully.wide / 3).toFixed(1)}, ${(VISTA.gully.tall / 3).toFixed(1)}) + 5.3);
  diffuseColor.rgb *= mix(1.0 - uDetail, 1.0 + uDetail * 0.5, n);
  float storey = vSpot.y / max(uFloor, 0.001);
  float rows = smoothstep(0.3, 0.4, fract(storey)) * (1.0 - smoothstep(0.75, 0.85, fract(storey)));
  diffuseColor.rgb *= 1.0 - uWindows * rows * (1.0 - smoothstep(0.25, 0.5, fwidth(storey)));
}`;

function hazeMaterial({ haze, peak, detail = 0, floor = 0, windows = 0 }) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uHaze: { value: haze }, uPeak: { value: peak }, uDetail: { value: detail }, uFloor: { value: floor }, uWindows: { value: windows } });
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", "varying vec3 vSpot;"), "#include <begin_vertex>", `vSpot = position; ${FOLLOW}`);
    const head = after(shader.fragmentShader, "#include <common>", `uniform float uHaze; uniform float uPeak; uniform float uDetail; uniform float uFloor; uniform float uWindows; varying vec3 vSpot; ${NOISE}`);
    shader.fragmentShader = instead(after(head, "#include <color_fragment>", GULLIES), "#include <fog_fragment>", `float vRise = vSpot.y; gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(uHaze + ${VISTA.footMist.add.toFixed(3)} * (1.0 - smoothstep(0.0, ${VISTA.footMist.rise.toFixed(3)} * uPeak, vRise)), 0.0, 1.0));`);
  };
  material.customProgramCacheKey = () => "venue-vista";
  return material;
}

function placed(geometry, material, order) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}

export function buildVista(venueId) {
  const spec = VISTAS[venueId];
  const group = new THREE.Group();
  if (!spec) return group;
  const ranges = [...spec.ranges].sort((a, b) => b.radius - a.radius);
  ranges.forEach((range, index) => {
    const { geometry, peak } = rangeGeometry(range);
    group.add(placed(geometry, hazeMaterial({ haze: range.haze, peak, detail: VISTA.gully.contrast }), BEHIND_EVERYTHING + index * 2));
    if (range.clouds) group.add(placed(cloudGeometry(range, peak), cloudMaterial(range, peak), BEHIND_EVERYTHING + index * 2 + 1));
  });
  const rings = [...(spec.city?.rings ?? [])].sort((a, b) => b.radius - a.radius);
  rings.forEach((ring, index) => group.add(placed(cityRingGeometry(ring, spec.city), hazeMaterial({ haze: ring.haze, peak: 1, floor: spec.city.levelHeight, windows: VISTA.city.windows }), BEHIND_EVERYTHING + ranges.length * 2 + index)));
  return group;
}

function cloudGeometry(range, peak) {
  const { clouds } = VISTA;
  const radius = range.radius - clouds.inset;
  const columns = Math.ceil((range.to - range.from) / VISTA.stepDeg) + 1;
  const positions = [];
  [clouds.low, clouds.high].forEach((share) => {
    for (let column = 0; column < columns; column += 1) {
      const bearing = (range.from + column * VISTA.stepDeg) * DEG;
      positions.push(Math.sin(bearing) * radius, peak * share, -Math.cos(bearing) * radius);
    }
  });
  const index = [];
  for (let column = 0; column < columns - 1; column += 1) index.push(column, column + 1, columns + column + 1, column, columns + column + 1, columns + column);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  return geometry;
}

const CLOUD_HEAD = `uniform float uLow; uniform float uHigh; uniform float uFade; uniform float uSpan; varying vec3 vCloud; ${NOISE}`;

function cloudMaterial(range, peak) {
  const { clouds } = VISTA;
  const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uLow: { value: peak * clouds.low }, uHigh: { value: peak * clouds.high }, uFade: { value: clouds.fadeDeg }, uSpan: { value: range.to - range.from } });
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", "varying vec3 vCloud;"), "#include <begin_vertex>", `vCloud = vec3(atan(position.x, -position.z) * ${range.radius.toFixed(1)}, position.y, mod(degrees(atan(position.x, -position.z)) - ${range.from.toFixed(1)} + 360.0, 360.0)); ${FOLLOW}`);
    shader.fragmentShader = instead(after(shader.fragmentShader, "#include <common>", CLOUD_HEAD), "#include <fog_fragment>", `
      vec2 p = vec2(vCloud.x, vCloud.y * ${clouds.squash.toFixed(2)}) / ${clouds.meters.toFixed(1)};
      float n = 0.6 * vistaNoise(p) + 0.3 * vistaNoise(p * 2.3 + 7.1) + 0.1 * vistaNoise(p * 5.1 + 3.7);
      float rise = (vCloud.y - uLow) / (uHigh - uLow);
      float ends = smoothstep(0.0, uFade, min(vCloud.z, uSpan - vCloud.z));
      float envelope = smoothstep(0.0, 0.35, rise) * (1.0 - smoothstep(0.55, 1.0, rise)) * ends;
      float cover = smoothstep(${clouds.cover.toFixed(2)}, ${(clouds.cover + clouds.soft).toFixed(2)}, n * envelope + 0.25 * envelope);
      gl_FragColor = vec4(min(fogColor * ${clouds.bright.toFixed(2)}, vec3(1.0)), cover * ${clouds.opacity.toFixed(2)});`);
  };
  material.customProgramCacheKey = () => "venue-vista-cloud";
  return material;
}
