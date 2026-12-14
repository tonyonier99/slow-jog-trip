import * as THREE from "three";
import { injectAfter as inject } from "../shaderInject.js";
import { RIVER, SHORE } from "./cityConfig.js";
import { insideRing, segmentsOf } from "./planMath.js";
import { cutLine } from "./waterPlan.js";

const UP = Object.freeze([0, 1, 0]);
const QUAD = Object.freeze([0, 2, 3, 0, 3, 1]);
const glsl = (value) => value.toFixed(4);
const vec3 = (hex) => {
  const color = new THREE.Color(hex);
  return `vec3(${glsl(color.r)}, ${glsl(color.g)}, ${glsl(color.b)})`;
};

export function shoreRuns(ring, half) {
  const runs = ring.reduce((found, [x, z]) => (Math.abs(x) < half && Math.abs(z) < half ? [...found.slice(0, -1), [...found.at(-1), [x, z]]] : [...found, []]), [[]]);
  return runs.filter((run) => run.length > 1);
}

function pieceOf([a, b], seaRing, onSand) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const left = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const leftIsSea = insideRing(mid[0] + left[0] * SHORE.probe, mid[1] + left[1] * SHORE.probe, seaRing);
  const inland = leftIsSea ? [-left[0], -left[1]] : left;
  return { a, b, length, inland, beach: onSand(mid[0] + inland[0] * SHORE.probe, mid[1] + inland[1] * SHORE.probe) };
}

function stretchesOf(pieces) {
  return pieces.reduce((found, piece) => {
    if (!piece.beach) return [...found, []];
    return [...found.slice(0, -1), [...found.at(-1), piece]];
  }, [[]]).filter((stretch) => stretch.length > 1);
}

function mitre(previous, next) {
  if (!previous || !next) return (previous ?? next).inland;
  const sum = [previous.inland[0] + next.inland[0], previous.inland[1] + next.inland[1]];
  const length = Math.hypot(sum[0], sum[1]);
  if (length < SHORE.mitreFloor) return next.inland;
  const unit = [sum[0] / length, sum[1] / length];
  const stretch = 1 / Math.max(SHORE.mitreFloor, unit[0] * next.inland[0] + unit[1] * next.inland[1]);
  return [unit[0] * stretch, unit[1] * stretch];
}

function railsOf(stretch) {
  const starts = stretch.reduce((sums, piece) => [...sums, sums.at(-1) + piece.length], [0]);
  const points = [...stretch.map((piece) => piece.a), stretch.at(-1).b];
  return points.map((point, index) => ({ point, lean: mitre(stretch[index - 1], stretch[index]), along: starts[index], shown: index === 0 || index === points.length - 1 ? 0 : 1 }));
}

function pushStretch(buffers, stretch) {
  const rails = railsOf(stretch);
  const corner = (rail, across) => ({
    position: [rail.point[0] + rail.lean[0] * across, SHORE.lift, rail.point[1] + rail.lean[1] * across],
    shore: [rail.along, across, rail.shown],
  });
  rails.slice(1).forEach((rail, index) => {
    const corners = [corner(rails[index], -SHORE.seaReach), corner(rails[index], SHORE.sandReach), corner(rail, -SHORE.seaReach), corner(rail, SHORE.sandReach)];
    QUAD.forEach((at) => {
      buffers.position.push(...corners[at].position);
      buffers.shore.push(...corners[at].shore);
      buffers.normal.push(...UP);
    });
  });
}

const VERTEX_HEAD = "attribute vec3 shore;\nvarying vec3 vShore;";
const VERTEX_BODY = "vShore = shore;";
const FRAGMENT_HEAD = `uniform float uWaterTime;
varying vec3 vShore;
float shoreHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float shoreNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(shoreHash(cell), shoreHash(cell + vec2(1.0, 0.0)), u.x), mix(shoreHash(cell + vec2(0.0, 1.0)), shoreHash(cell + vec2(1.0, 1.0)), u.x), u.y);
}`;

function fragmentBody() {
  const { swash, film, foam } = SHORE;
  return `{
  float along = vShore.x;
  float across = vShore.y;
  float drift = shoreNoise(vec2(along * ${glsl(swash.drift)}, uWaterTime * ${glsl(swash.driftPace)}));
  float beat = 0.5 + 0.5 * sin(uWaterTime * ${glsl(swash.pace)} + drift * ${glsl(swash.turns * Math.PI * 2)});
  float ragged = (shoreNoise(vec2(along * ${glsl(swash.raggedScale)}, uWaterTime * ${glsl(swash.raggedPace)})) - 0.5) * ${glsl(swash.ragged)};
  float edge = max(${glsl(swash.least)}, ${glsl(swash.runup)} * beat + ragged);
  float high = ${glsl(swash.runup + swash.ragged / 2)};
  float damp = (1.0 - smoothstep(high - ${glsl(swash.drying)}, high + ${glsl(swash.dryEdge)}, across)) * smoothstep(-${glsl(film.blend)}, ${glsl(film.blend)}, across);
  float sheet = 1.0 - smoothstep(edge - ${glsl(film.lip)}, edge, across);
  float depth = 1.0 - smoothstep(0.0, edge, across);
  float seaward = smoothstep(-${glsl(SHORE.seaReach)}, -${glsl(SHORE.seaReach * film.fadeFrom)}, across);
  float lace = shoreNoise(vec2(along * ${glsl(foam.laceAlong)}, across * ${glsl(foam.laceAcross)} - uWaterTime * ${glsl(foam.lacePace)}));
  float crest = smoothstep(edge - ${glsl(foam.width)}, edge - ${glsl(foam.width * foam.core)}, across) * sheet;
  float patches = smoothstep(${glsl(foam.patchFrom)}, ${glsl(foam.patchTo)}, shoreNoise(vec2(along * ${glsl(foam.patchAlong)}, across * ${glsl(foam.patchAcross)} + uWaterTime * ${glsl(foam.patchPace)}))) * sheet * depth * ${glsl(foam.patchShare)};
  float white = clamp(crest * (${glsl(1 - foam.laceShare)} + ${glsl(foam.laceShare)} * smoothstep(${glsl(foam.laceFrom)}, ${glsl(foam.laceTo)}, lace)) + patches, 0.0, 1.0);
  vec3 tone = mix(${vec3(SHORE.wetColor)}, ${vec3(film.color)}, sheet * depth);
  float cover = max(damp * ${glsl(SHORE.wetOpacity)}, sheet * mix(${glsl(film.thin)}, ${glsl(film.deep)}, depth));
  cover = max(cover, white * ${glsl(SHORE.foamOpacity)});
  diffuseColor = vec4(mix(tone, ${vec3(SHORE.foamColor)}, white), cover * seaward * vShore.z);
}`;
}

function shoreMaterial(time) {
  const material = new THREE.MeshStandardMaterial({ roughness: SHORE.roughness, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: SHORE.offset, polygonOffsetUnits: SHORE.offset });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = time;
    shader.vertexShader = inject(inject(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const toned = inject(inject(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", fragmentBody());
    shader.fragmentShader = inject(toned, "#include <lights_fragment_end>", `reflectedLight.indirectSpecular *= ${glsl(RIVER.skyShare)};`);
  };
  material.customProgramCacheKey = () => "city-shoreline";
  return material;
}

export function buildShoreline(plan, time) {
  const sands = plan.areas.filter((area) => area.kind === "sand");
  const onSand = (x, z) => sands.some((area) => insideRing(x, z, area.ring));
  const buffers = { position: [], normal: [], shore: [] };
  plan.areas.filter((area) => area.name === SHORE.seaName).forEach((sea) => {
    shoreRuns(sea.ring, plan.size / 2).forEach((run) => {
      const pieces = segmentsOf(run).flatMap((segment) => cutLine(segment, SHORE.pieceStep)).map((piece) => pieceOf(piece, sea.ring, onSand));
      stretchesOf(pieces).forEach((stretch) => pushStretch(buffers, stretch));
    });
  });
  const geometry = new THREE.BufferGeometry();
  Object.entries(buffers).forEach(([name, values]) => geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3)));
  const mesh = new THREE.Mesh(geometry, shoreMaterial(time));
  mesh.receiveShadow = true;
  mesh.visible = buffers.position.length > 0;
  return mesh;
}
