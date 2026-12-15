import * as THREE from "three";
import { CITY, FIELDS, RICE } from "./cityConfig.js";
import { fieldPlots } from "./cityGeometry.js";
import { distanceToSegment, insideRing, openRing, segmentsOf } from "./planMath.js";
import { profileOf } from "./roadProfile.js";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { loadTexture } from "./textureLoad.js";

const glsl = (value) => value.toFixed(4);
const vec = (values) => `vec${values.length}(${values.map(glsl).join(", ")})`;
const hex = (color) => `#${color.toString(16).padStart(6, "0")}`;
const { sway } = RICE;
const RICE_SHADER = Object.freeze({
  fullTurn: Math.PI * 2,
  widthJitter: Object.freeze([0.8, 1.2]),
  ripple: Object.freeze({ alongX: 0.9, alongZ: 0.7, seed: 6 }),
  luma: Object.freeze([0.2126, 0.7152, 0.0722]),
  earFrom: 0.55,
  rootTo: 0.6,
});
const NEAR_FIELD = Object.freeze({ maskTexels: 2 });

function tracePath(context, points, toPixel) {
  context.beginPath();
  points.forEach(([x, z], index) => (index === 0 ? context.moveTo(toPixel(x), toPixel(z)) : context.lineTo(toPixel(x), toPixel(z))));
}

function paintPlots(plan, plots) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = RICE.maskSize;
  const context = canvas.getContext("2d");
  const scale = RICE.maskSize / plan.size;
  const toPixel = (meters) => (meters + plan.size / 2) * scale;
  plots.forEach(({ ring, tint }) => {
    tracePath(context, ring, toPixel);
    context.fillStyle = hex(tint);
    context.fill();
  });
  context.globalCompositeOperation = "destination-out";
  context.lineCap = context.lineJoin = "round";
  plan.roads.forEach((road) => {
    const profile = profileOf(road);
    if (!profile) return;
    tracePath(context, road.line, toPixel);
    context.lineWidth = (profile.carriage + profile.sidewalk * 2 + RICE.roadGap * 2) * scale;
    context.stroke();
  });
  plan.buildings.forEach(({ ring }) => {
    tracePath(context, ring, toPixel);
    context.closePath();
    context.lineWidth = RICE.buildingGap * 2 * scale;
    context.fill();
    context.stroke();
  });
  const mask = new THREE.CanvasTexture(canvas);
  mask.colorSpace = THREE.SRGBColorSpace;
  mask.flipY = false;
  mask.generateMipmaps = false;
  mask.minFilter = mask.magFilter = THREE.LinearFilter;
  return mask;
}

function clumpGeometry() {
  const corners = [];
  const uvs = [];
  const indices = [];
  for (let blade = 0; blade < RICE.blades; blade += 1) {
    const angle = (blade / RICE.blades) * Math.PI;
    const [across, along] = [Math.cos(angle) / 2, Math.sin(angle) / 2];
    const first = blade * 4;
    corners.push(-across, 0, -along, across, 0, along, across, 1, along, -across, 1, -along);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

function lattice() {
  const [rowGap, plantGap] = RICE.spacing;
  const patch = RICE.fadeTo * 2;
  const [rows, plants] = [Math.floor(patch / rowGap), Math.floor(patch / plantGap)];
  const homes = new Float32Array(rows * plants * 2);
  const seeds = new Float32Array(rows * plants * 2);
  for (let index = 0; index < rows * plants; index += 1) {
    const [row, plant] = [Math.floor(index / plants), index % plants];
    homes.set([(row + 0.5) * (patch / rows), (plant + 0.5 + (Math.random() - 0.5) * RICE.jitter) * (patch / plants)], index * 2);
    seeds.set([Math.random(), Math.random()], index * 2);
  }
  return { homes, seeds, count: rows * plants };
}

const DECLARE = `
uniform sampler2D riceMask;
uniform vec2 riceCenter;
uniform float riceTime;
attribute vec2 riceHome;
attribute vec2 riceSeed;
varying vec3 vRiceTint;
varying float vRiceUp;
`;

function vertexPlacement(size, rowDirection) {
  const patch = RICE.fadeTo * 2;
  const [dx, dz] = rowDirection;
  return `
vec2 riceRow = ${vec([dx, dz])};
vec2 riceSide = vec2(-riceRow.y, riceRow.x);
vec2 riceLocal = vec2(dot(riceCenter, riceRow), dot(riceCenter, riceSide));
vec2 riceCell = floor((riceLocal - riceHome) / ${glsl(patch)} + 0.5) * ${glsl(patch)} + riceHome;
vec2 riceAt = riceRow * riceCell.x + riceSide * riceCell.y;
vec4 ricePlot = texture2D(riceMask, (riceAt + ${glsl(size / 2)}) / ${glsl(size)});
float riceGrow = step(0.5, ricePlot.a) * (1.0 - smoothstep(${glsl(RICE.fadeFrom)}, ${glsl(RICE.fadeTo)}, distance(riceAt, riceCenter)));
float riceTurn = riceSeed.x * ${glsl(RICE_SHADER.fullTurn)};
vec2 riceSpread = mat2(cos(riceTurn), -sin(riceTurn), sin(riceTurn), cos(riceTurn)) * position.xz * ${glsl(RICE.width)} * mix(${RICE_SHADER.widthJitter.map(glsl).join(", ")}, riceSeed.y);
float riceTall = mix(${glsl(RICE.height[0])}, ${glsl(RICE.height[1])}, riceSeed.y) * riceGrow;
float riceGust = max(0.0, sin(dot(riceAt, ${vec(sway.direction)}) * ${glsl((Math.PI * 2) / sway.gustLength)} - riceTime * ${glsl(sway.gustSpeed)}));
float riceLean = (${glsl(sway.ripple)} * sin(riceTime * ${glsl(sway.speed)} + riceAt.x * ${glsl(RICE_SHADER.ripple.alongX)} + riceAt.y * ${glsl(RICE_SHADER.ripple.alongZ)} + riceSeed.x * ${glsl(RICE_SHADER.ripple.seed)}) + ${glsl(sway.gust)} * riceGust) * position.y * position.y;
vec3 transformed = vec3(riceAt.x + riceSpread.x * riceGrow + ${glsl(sway.direction[0])} * riceLean, position.y * riceTall, riceAt.y + riceSpread.y * riceGrow + ${glsl(sway.direction[1])} * riceLean);
vRiceTint = ricePlot.rgb * (1.0 + ${glsl(sway.shine)} * riceGust);
vRiceUp = position.y;
`;
}

const SHADE = `
#include <map_fragment>
{
  float riceDetail = clamp(dot(diffuseColor.rgb, ${vec(RICE_SHADER.luma)}) / ${glsl(RICE.meanLight)}, ${glsl(RICE.detail[0])}, ${glsl(RICE.detail[1])});
  vec3 riceTone = mix(vRiceTint, vRiceTint * ${vec(RICE.ear)}, smoothstep(${glsl(RICE_SHADER.earFrom)}, 1.0, vRiceUp));
  diffuseColor.rgb = riceTone * riceDetail * mix(${glsl(RICE.rootShade)}, 1.0, smoothstep(0.0, ${glsl(RICE_SHADER.rootTo)}, vRiceUp));
}
`;

function riceMaterial(mask, cards, size, rowDirection) {
  const material = new THREE.MeshStandardMaterial({ map: cards, alphaTest: RICE.alphaTest, side: THREE.DoubleSide, roughness: 1, metalness: 0 });
  const uniforms = { riceMask: { value: mask }, riceCenter: { value: new THREE.Vector2() }, riceTime: { value: 0 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const upright = injectInstead(DECLARE + shader.vertexShader, "#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);");
    const placed = injectInstead(upright, "#include <begin_vertex>", vertexPlacement(size, rowDirection));
    shader.vertexShader = injectAfter(placed, "#include <uv_vertex>", `vMapUv.x = (floor(riceSeed.y * ${glsl(RICE.cells)} * 0.999) + uv.x) / ${glsl(RICE.cells)};`);
    const shaded = injectInstead("varying vec3 vRiceTint;\nvarying float vRiceUp;\n" + shader.fragmentShader, "#include <map_fragment>", SHADE);
    shader.fragmentShader = injectAfter(shaded, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "city-rice";
  return { material, uniforms };
}

function plotShape(ring) {
  const open = openRing(ring);
  const xs = open.map(([x]) => x);
  const zs = open.map(([, z]) => z);
  return { ring: open, edges: segmentsOf([...open, open[0]]), minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
}

const boxGap = (shape, x, z) => Math.hypot(Math.max(shape.minX - x, 0, x - shape.maxX), Math.max(shape.minZ - z, 0, z - shape.maxZ));

export function nearAnyPlot(shapes, reach) {
  const near = (shape, x, z) => boxGap(shape, x, z) <= reach && (insideRing(x, z, shape.ring) || shape.edges.some(([a, b]) => distanceToSegment(x, z, a, b) <= reach));
  return ({ x, z }) => shapes.some((shape) => near(shape, x, z));
}

export function riceReach(plan) {
  return RICE.fadeTo + RICE.width + (plan.size / RICE.maskSize) * NEAR_FIELD.maskTexels;
}

export function createRiceField(plan) {
  const plots = fieldPlots(plan);
  const group = new THREE.Group();
  if (plots.length === 0 || CITY.riceFields === false) return { group, follow: () => {}, ready: Promise.resolve() };
  const { texture: cards, ready } = loadTexture(RICE.texture, "稻田");
  cards.colorSpace = THREE.SRGBColorSpace;
  const nearField = nearAnyPlot(plots.map(({ ring }) => plotShape(ring)), riceReach(plan));
  const { material, uniforms } = riceMaterial(paintPlots(plan, plots), cards, plan.size, FIELDS.rowDirection);
  const geometry = clumpGeometry();
  const { homes, seeds, count } = lattice();
  geometry.setAttribute("riceHome", new THREE.InstancedBufferAttribute(homes, 2));
  geometry.setAttribute("riceSeed", new THREE.InstancedBufferAttribute(seeds, 2));
  geometry.instanceCount = count;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  group.add(mesh);
  return {
    group,
    ready,
    follow(player, seconds) {
      mesh.visible = nearField(player);
      uniforms.riceCenter.value.set(player.x, player.z);
      uniforms.riceTime.value = seconds;
    },
  };
}
