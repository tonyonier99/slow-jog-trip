import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { glsl, glslVec3 } from "./groundFrame.js";
import { SHOT_RING } from "./fieldWearConfig.js";
import { MARKS } from "./detailConfig.js";
import { KIT } from "./venueKitConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";
import { shotLevels } from "./shotRing.js";
import { CITY } from "../city/cityConfig.js";

// 出處：docs/技術規範.md 第 9 節第 38 條（鉛球區：圈內鞋底磨痕、落地區的球坑）。
const DEG = Math.PI / 180;
const { marks, lines, arcs } = SHOT_RING;
// 規則見 docs/技術規範.md 第 9 節第 146 條（落地區在紅色 D 區的場地另給一組粉塵，沒設照舊）。
const { dents, scuffs } = marks;
const dust = marks.dustByVenue?.[CITY.venue] ?? marks.dust;
const RADIUS = KIT.shotCircle.radius;
const HALF = (MARKS.sector.angleDeg * DEG) / 2;

const FRAGMENT_HEAD = `varying vec2 vMarkAt;
${NOISE_TEXTURE_GLSL}
vec4 markRand(vec2 cell) { return texelFetch(uNoiseTexture, ivec2(mod(cell, 256.0)), 0); }`;

const PAD = `
  float markAngle = atan(markP.x, markP.y);
  float markStreak = smoothstep(0.6, 0.85, texNoise(vec2(markAngle * ${glsl(RADIUS / scuffs.arcMeters)}, markR / ${glsl(scuffs.width)})));
  float markBand = smoothstep(${glsl(scuffs.inner)}, ${glsl(scuffs.inner + 0.15)}, markR) * (1.0 - smoothstep(${glsl(scuffs.outer - 0.06)}, ${glsl(scuffs.outer)}, markR));
  float markFront = mix(${glsl(1 - scuffs.front)}, 1.0, smoothstep(-0.6, 0.9, markP.y / ${glsl(RADIUS)}));
  float markScuff = markStreak * markBand * markFront * ${glsl(scuffs.alpha)};
  float markChalk = smoothstep(0.55, 0.85, texNoise(markP / ${glsl(scuffs.chalkMeters)} + 4.0)) * ${glsl(scuffs.chalkAlpha)};
  markColour = mix(${glslVec3(scuffs.chalk)}, ${glslVec3(scuffs.color)}, markScuff / max(markScuff + markChalk, 0.001));
  markAlpha = max(markScuff, markChalk);`;

const SECTOR = `
  float markInside = 1.0 - smoothstep(${glsl(HALF)}, ${glsl(HALF + 0.03)}, abs(atan(markP.x, markP.y)));
  vec2 markCell = floor(markP / ${glsl(dents.cell)});
  vec4 markR4 = markRand(markCell + vec2(31.0, 77.0));
  vec2 markCentre = (markCell + 0.5 + (markR4.yz - 0.5) * ${glsl(dents.jitter)}) * ${glsl(dents.cell)};
  float markFar = (length(markCentre) - ${glsl(dents.peak)}) / ${glsl(dents.spread)};
  float markHere = step(markR4.x, ${glsl(dents.density)} * exp(-markFar * markFar)) * step(${glsl(dents.from)}, length(markCentre)) * step(length(markCentre), ${glsl(dents.to)});
  float markSize = mix(${glsl(dents.radius[0])}, ${glsl(dents.radius[1])}, markR4.w);
  vec2 markOut = normalize(markCentre);
  vec2 markRel = markP - markCentre;
  vec2 markSkid = vec2(dot(markRel, markOut) / ${glsl(dents.skid)}, dot(markRel, vec2(-markOut.y, markOut.x)));
  float markD = length(markSkid) / markSize * (1.0 - ${glsl(dents.ragged / 2)} + ${glsl(dents.ragged)} * texNoise(markP / ${glsl(dents.raggedMeters)} + 3.0));
  float markNear = 1.0 - smoothstep(0.3, 0.8, length(fwidth(markP)) / markSize);
  float markPit = (1.0 - smoothstep(0.55, 1.0, markD)) * markHere * markNear;
  float markRing = exp(-pow((markD - 1.2) / 0.25, 2.0)) * markHere * markNear;
  float markDust = smoothstep(0.45, 0.85, texNoise(markP / ${glsl(dust.meters)} + 8.0)) * ${glsl(dust.alpha)} * smoothstep(${glsl(dents.from - 1)}, ${glsl(dents.peak)}, markR);
  markColour = mix(mix(${glslVec3(dust.color)}, ${glslVec3(dents.dust)}, markRing), ${glslVec3(dents.pit)}, markPit);
  markAlpha = max(max(markPit * ${glsl(dents.shade)}, markRing * ${glsl(dents.ring)}), markDust) * markInside;`;

const FRAGMENT_BODY = `
{
  vec2 markP = vMarkAt;
  float markR = length(markP);
  vec3 markColour = vec3(0.0);
  float markAlpha = 0.0;
  if (markR < ${glsl(RADIUS)}) {${PAD}
  } else {${SECTOR}
  }
  diffuseColor = vec4(markColour, markAlpha * diffuseColor.a);
}`;

function markMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: marks.roughness, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNoiseTexture = noiseUniform;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "attribute vec2 markAt;\nvarying vec2 vMarkAt;"), "#include <begin_vertex>", "vMarkAt = markAt;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_BODY);
  };
  material.customProgramCacheKey = () => "venue-shot-marks";
  return material;
}

function fanAt({ x, z, yaw }) {
  const local = [];
  const disc = Array.from({ length: marks.steps * 2 + 1 }, (_, index) => (index / (marks.steps * 2)) * Math.PI * 2);
  disc.slice(1).forEach((angle, index) => local.push([[0, 0], [RADIUS * Math.sin(disc[index]), RADIUS * Math.cos(disc[index])], [RADIUS * Math.sin(angle), RADIUS * Math.cos(angle)], shotLevels().pad + marks.padLift]));
  const turns = Array.from({ length: marks.steps + 1 }, (_, index) => -HALF * 1.1 + (HALF * 2.2 * index) / marks.steps);
  const at = (radius, angle) => [radius * Math.sin(angle), radius * Math.cos(angle)];
  turns.slice(1).forEach((angle, index) => {
    const [a, b] = [turns[index], angle];
    local.push([at(RADIUS + lines.width, a), at(marks.sectorReach, a), at(marks.sectorReach, b), marks.lift], [at(RADIUS + lines.width, a), at(marks.sectorReach, b), at(RADIUS + lines.width, b), marks.lift]);
  });
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const world = ([u, w]) => [x + u * cos + w * sin, z - u * sin + w * cos];
  return local.map(([a, b, c, lift]) => ({ corners: [a, b, c], lift, world }));
}

export function shotMarks(kit) {
  const triangles = kit.filter((item) => item.kind === "shotCircle").flatMap(fanAt);
  const positions = triangles.flatMap(({ corners, lift, world }) => corners.flatMap((corner) => [world(corner)[0], lift, world(corner)[1]]));
  const marksAt = triangles.flatMap(({ corners }) => corners.flat());
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("markAt", new THREE.Float32BufferAttribute(marksAt, 2));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(positions.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
  const mesh = new THREE.Mesh(geometry, markMaterial());
  mesh.receiveShadow = true;
  mesh.renderOrder = marks.order;
  return mesh;
}

export function shotLines({ x, z, yaw }) {
  const from = RADIUS + KIT.shotCircle.rim;
  const along = (angle, radius) => [x + radius * Math.sin(yaw + angle), z + radius * Math.cos(yaw + angle)];
  const sideLines = [-1, 1].map((side) => [along((side * Math.PI) / 2, from), along((side * Math.PI) / 2, from + lines.reach)]);
  const count = Math.floor((arcs.to - arcs.from) / arcs.every) + 1;
  const steps = Math.ceil((HALF * 2) / (arcs.stepDeg * DEG));
  const arcLines = Array.from({ length: count }, (_, index) => arcs.from + index * arcs.every).map((radius) => Array.from({ length: steps + 1 }, (_, index) => along(-HALF + (HALF * 2 * index) / steps, radius)));
  return [...sideLines, ...arcLines];
}
