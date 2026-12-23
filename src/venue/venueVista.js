import * as THREE from "three";
import { injectAfter as after, injectInstead as instead } from "../shaderInject.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { VISTA, VISTAS } from "./vistaConfig.js";
import { cityRingGeometry } from "./vistaCity.js";
import { fringeGeometry } from "./vistaFringe.js";
import { buildClouds } from "./vistaClouds.js";
import { FOLLOW, NOISE, glsl } from "./vistaGlsl.js";
import { buildTown } from "./vistaTown.js";
import { buildTerrainRing } from "../city/terrainRing.js";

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
  const ridge = fbm(meters / range.crestMeters, range.seed, range.octaves ?? VISTA.octaves) ** (range.sharp ?? 1);
  return range.radius * (low + (high - low) * ridge * swell) * taper;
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

const spurAt = (range, bearing, t) => (valueNoise((bearing * DEG * range.radius) / (range.spurMeters ?? VISTA.spur.meters) + t * VISTA.spur.rows, range.seed + 31) - 0.5) * 2;

function heightAt(range, crest, bearing, t) {
  const shape = crossSection(t);
  return crest * (shape + spurAt(range, bearing, t) * (range.spurShare ?? VISTA.spur.share) * Math.sin(Math.PI * shape) * (1 - t));
}

const grainOf = (range) => ({ steps: range.rows ?? VISTA.rows, stepDeg: VISTA.stepDeg, ...(QUALITY.id === "low" && range.lite ? { steps: range.lite.rows, stepDeg: range.lite.stepDeg } : {}) });

function rangeGeometry(range) {
  const { steps, stepDeg } = grainOf(range);
  const columns = Math.ceil((range.to - range.from) / stepDeg) + 1;
  const rows = steps + 1;
  const crests = Array.from({ length: columns }, (_, column) => crestHeight(range, range.from + column * stepDeg));
  const peak = Math.max(...crests, 1);
  const positions = [];
  const colors = [];
  for (let row = 0; row < rows; row += 1) {
    const t = 1 - row / steps;
    const radius = range.radius + range.depth * t;
    crests.forEach((crest, column) => {
      const bearing = range.from + column * stepDeg;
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

const { gully, canopy, city: cityLook, fringeGrid: grid } = VISTA;

const GULLIES = `
{
  vec2 g = vec2(atan(vSpot.x, -vSpot.z) * length(vSpot.xz), vSpot.y);
  float n = ${glsl(gully.mix[0])} * vistaNoise(g / vec2(${gully.wide.toFixed(1)}, ${gully.tall.toFixed(1)})) + ${glsl(gully.mix[1])} * vistaNoise(g / vec2(${(gully.wide / gully.fine).toFixed(1)}, ${(gully.tall / gully.fine).toFixed(1)}) + ${glsl(gully.shift)});
  diffuseColor.rgb *= mix(1.0 - uDetail, 1.0 + uDetail * ${glsl(gully.lift)}, n);
  vec2 cg = g / ${glsl(canopy.meters)};
  float grain = ${glsl(canopy.mix[0])} * vistaNoise(cg) + ${glsl(canopy.mix[1])} * vistaNoise(cg * ${glsl(canopy.fine)} + ${glsl(canopy.shift)});
  diffuseColor.rgb *= 1.0 + uCanopy * (grain - 0.5) * 2.0 * (1.0 - smoothstep(${glsl(canopy.fade[0])}, ${glsl(canopy.fade[1])}, length(fwidth(cg))));
  float storey = vSpot.y / max(uFloor, 0.001);
  float rows = smoothstep(${glsl(cityLook.band[0])}, ${glsl(cityLook.band[1])}, fract(storey)) * (1.0 - smoothstep(${glsl(cityLook.band[2])}, ${glsl(cityLook.band[3])}, fract(storey)));
  float cols = 1.0;
  float slab = 0.0;
  if (uColumns > 0.0) {
    vec3 facing = normalize(cross(dFdx(vSpot), dFdy(vSpot)));
    float side = 1.0 - step(0.5, abs(facing.y));
    float cell = fract((abs(facing.x) > abs(facing.z) ? vSpot.z : vSpot.x) / uColumns);
    cols = side * smoothstep(${glsl(grid.cols[0])}, ${glsl(grid.cols[1])}, cell) * (1.0 - smoothstep(${glsl(grid.cols[2])}, ${glsl(grid.cols[3])}, cell));
    slab = side * (1.0 - smoothstep(0.0, ${glsl(grid.slab)}, fract(storey)));
  }
  float near = 1.0 - smoothstep(${glsl(cityLook.fade[0])}, ${glsl(cityLook.fade[1])}, fwidth(storey));
  diffuseColor.rgb *= 1.0 - uWindows * rows * cols * near;
  diffuseColor.rgb *= 1.0 + ${glsl(grid.slabLift)} * slab * near;
}`;

function hazeMaterial({ haze, peak, detail = 0, floor = 0, windows = 0, canopy: grain = 0, follow = true, columns = 0 }) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, depthWrite: !follow });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uHaze: { value: haze }, uPeak: { value: peak }, uDetail: { value: detail }, uFloor: { value: floor }, uWindows: { value: windows }, uCanopy: { value: grain }, uColumns: { value: columns } });
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", "varying vec3 vSpot;"), "#include <begin_vertex>", `vSpot = position; ${follow ? FOLLOW : ""}`);
    const head = after(shader.fragmentShader, "#include <common>", `uniform float uHaze; uniform float uPeak; uniform float uDetail; uniform float uFloor; uniform float uWindows; uniform float uCanopy; uniform float uColumns; varying vec3 vSpot; ${NOISE}`);
    shader.fragmentShader = instead(after(head, "#include <color_fragment>", GULLIES), "#include <fog_fragment>", `float vRise = vSpot.y; gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(uHaze + ${VISTA.footMist.add.toFixed(3)} * (1.0 - smoothstep(0.0, ${VISTA.footMist.rise.toFixed(3)} * uPeak, vRise)), 0.0, 1.0));`);
  };
  material.customProgramCacheKey = () => (follow ? "venue-vista" : "venue-vista-fixed");
  return material;
}

function placed(geometry, material, order) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}

function fringeMesh(fringe, city) {
  const mesh = new THREE.Mesh(fringeGeometry(fringe, city), hazeMaterial({ haze: fringe.haze, peak: 1, floor: city.levelHeight, windows: grid.windows, follow: false, columns: grid.columns }));
  mesh.receiveShadow = false;
  return mesh;
}

export function buildVista(venueId, terrain = null, { plan = null, textures = null, walkable = [] } = {}) {
  const spec = VISTAS[venueId];
  const group = new THREE.Group();
  if (!spec) return group;
  if (terrain) group.add(buildTerrainRing(terrain));
  const ranges = [...(terrain && spec.terrainRanges ? spec.terrainRanges : spec.ranges)].sort((a, b) => b.radius - a.radius);
  ranges.forEach((range, index) => {
    const { geometry, peak } = rangeGeometry(range);
    group.add(placed(geometry, hazeMaterial({ haze: range.haze, peak, detail: VISTA.gully.contrast, canopy: range.canopy ?? 0 }), BEHIND_EVERYTHING + index * 2));
    if (!range.clouds) return;
    const clouds = buildClouds(range, (bearing) => crestHeight(range, bearing));
    group.add(placed(clouds.geometry, clouds.material, BEHIND_EVERYTHING + index * 2 + 1));
  });
  const rings = [...(spec.city?.rings ?? [])].sort((a, b) => b.radius - a.radius);
  rings.forEach((ring, index) => group.add(placed(cityRingGeometry(ring, spec.city), hazeMaterial({ haze: ring.haze, peak: 1, floor: spec.city.levelHeight, windows: VISTA.city.windows }), BEHIND_EVERYTHING + ranges.length * 2 + index)));
  if (textures) buildTown(venueId, plan, textures, walkable).forEach((mesh) => group.add(mesh));
  if (spec.fringe) group.add(fringeMesh(spec.fringe, spec.city));
  return group;
}
