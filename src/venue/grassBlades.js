import * as THREE from "three";
import { setSpan } from "../drawSpan.js";
import { injectAfter, injectInstead } from "../shaderInject.js";
import { glsl, glslVec3 } from "./groundFrame.js";
import { GRASS_GLSL } from "./grassLook.js";
import { BLADES, GRASS_LOOK } from "./groundLookConfig.js";
import { GROUND_NOISE } from "../city/cityConfig.js";
import { uploadOnce } from "../leanMemory.js";

const CORNERS = Object.freeze([[-1, 0], [1, 0], [0, 1]]);

const VERTEX_HEAD = `attribute vec2 bladeCell;
uniform float uBladeTile;
varying vec3 vBladeTone;
varying vec3 vBladeGround;
varying vec2 vBladeUv;
${GRASS_GLSL}
vec3 bladeGround(vec2 p, vec2 uw) {
  float patchField = venueNoise(p / ${glsl(GROUND_NOISE.patchMeters)}) * 0.65 + venueNoise(p / ${glsl(GROUND_NOISE.patchMeters * 0.31)}) * 0.35;
  float shade = (1.0 + ${glsl(GROUND_NOISE.patchDepth)} * (patchField - 0.5) * 2.0) * (1.0 - ${glsl(GROUND_NOISE.stainDepth)} * smoothstep(0.55, 0.85, venueNoise(p / ${glsl(GROUND_NOISE.stainMeters)} + 17.0)));
  float tri = abs(fract(uw.x / ${glsl(GRASS_LOOK.stripe.width * 2)}) - 0.5) * 2.0;
  float band = smoothstep(0.5 - ${glsl(GRASS_LOOK.stripe.soft)}, 0.5 + ${glsl(GRASS_LOOK.stripe.soft)}, tri) * 2.0 - 1.0;
  float facing = dot(normalize(p - cameraPosition.xz + vec2(0.0001)), vec2(uVenueFrame.w, -uVenueFrame.z));
  shade *= 1.0 + ${glsl(GRASS_LOOK.stripe.depth)} * uGrassShare.y * band * sign(facing) * max(abs(facing), 0.3);
  shade *= 1.0 - ${glsl(GRASS_LOOK.clover.depth)} * smoothstep(${glsl(GRASS_LOOK.clover.from)}, ${glsl(GRASS_LOOK.clover.to)}, venueNoise(p / ${glsl(GRASS_LOOK.clover.meters)}));
  return mix(vec3(1.0), ${glslVec3(GRASS_LOOK.dry.tint)}, grassDry(p)) * shade;
}`;

const VERTEX_BODY = `vec3 transformed;
{
  vec2 bladeWorldCell = floor(cameraPosition.xz / ${glsl(BLADES.cell)}) + bladeCell;
  vec2 bladeSeed = bladeWorldCell + vec2(position.z * 7.13, position.z * 3.71);
  vec2 bladeRoot = (bladeWorldCell + vec2(venueHash(bladeSeed), venueHash(bladeSeed + 11.1))) * ${glsl(BLADES.cell)};
  float bladeFade = 1.0 - smoothstep(${glsl(BLADES.fadeFrom)}, ${glsl(BLADES.range)}, length(bladeRoot - cameraPosition.xz));
  vec2 bladeUW = venueLocal(bladeRoot);
  float bladeInside = (1.0 - smoothstep(-${glsl(BLADES.edgeMargin + 0.3)}, -${glsl(BLADES.edgeMargin)}, venueRim(bladeUW))) * (1.0 - smoothstep(uGrassShare.w - 0.3, uGrassShare.w, abs(bladeUW.x)));
  float bladeClump = smoothstep(0.15, 0.6, venueNoise(bladeRoot / ${glsl(BLADES.spread * 6)}));
  float bladeHigh = mix(${glsl(BLADES.height[0])}, ${glsl(BLADES.height[1])}, venueHash(bladeSeed + 23.7)) * bladeFade * bladeInside * (1.0 - grassWear(bladeRoot, bladeUW)) * (0.55 + 0.45 * bladeClump);
  float bladeTurn = venueHash(bladeSeed + 37.3) * 6.2831853;
  vec2 bladeDir = vec2(cos(bladeTurn), sin(bladeTurn));
  float bladeWide = mix(${glsl(BLADES.width[0])}, ${glsl(BLADES.width[1])}, venueHash(bladeSeed + 51.9));
  float bladeUp = position.y;
  vec2 bladeFlat = bladeRoot + vec2(-bladeDir.y, bladeDir.x) * position.x * bladeWide * 0.5 + bladeDir * ${glsl(BLADES.lean)} * bladeHigh * bladeUp * bladeUp;
  transformed = vec3(bladeFlat.x, ${glsl(BLADES.lift)} + bladeHigh * bladeUp, bladeFlat.y);
  vBladeTone = vec3(bladeUp, 0.0, venueHash(bladeSeed + 67.1));
  vBladeGround = bladeGround(bladeRoot, bladeUW);
  vBladeUv = bladeRoot / uBladeTile;
}`;

const FRAGMENT_HEAD = `uniform sampler2D uBladeMap;
varying vec3 vBladeTone;
varying vec3 vBladeGround;
varying vec2 vBladeUv;`;

const FRAGMENT_SHADE = `
{
  diffuseColor.rgb *= textureLod(uBladeMap, vBladeUv, ${glsl(BLADES.mipLevel)}).rgb * vBladeGround;
  diffuseColor.rgb *= mix(mix(${glsl(BLADES.base[0])}, ${glsl(BLADES.base[1])}, vBladeTone.z), mix(${glsl(BLADES.tip[0])}, ${glsl(BLADES.tip[1])}, vBladeTone.z), vBladeTone.x);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(BLADES.tipTint)}, vBladeTone.x * vBladeTone.z);
}`;

const angleOf = ([i, j]) => Math.atan2(j, i);

function cellsAround() {
  const reach = Math.ceil(BLADES.range / BLADES.cell) + 1;
  const span = Array.from({ length: reach * 2 + 1 }, (_, index) => index - reach);
  const cells = span.flatMap((i) => span.map((j) => [i, j])).filter(([i, j]) => Math.hypot(i, j) * BLADES.cell <= BLADES.range + BLADES.cell);
  return [...cells].sort((one, other) => angleOf(one) - angleOf(other));
}

function bladeGeometry(cells) {
  const blades = Array.from({ length: BLADES.perTuft }, (_, index) => index);
  const positions = cells.flatMap(() => blades.flatMap((blade) => CORNERS.flatMap(([side, up]) => [side, up, blade])));
  const owners = cells.flatMap((cell) => blades.flatMap(() => CORNERS.flatMap(() => cell)));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("bladeCell", new THREE.Float32BufferAttribute(owners, 2));
  return geometry;
}

function bladeMaterial({ map, tile, tint }, uniforms) {
  const material = new THREE.MeshStandardMaterial({ color: tint, roughness: BLADES.roughness, side: THREE.DoubleSide });
  const own = { uBladeMap: { value: map }, uBladeTile: { value: tile } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, own);
    const head = injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD);
    const normal = injectInstead(head, "#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0.0, 1.0, 0.0);");
    shader.vertexShader = injectInstead(normal, "#include <begin_vertex>", VERTEX_BODY);
    const fragment = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_SHADE);
    shader.fragmentShader = injectAfter(fragment, "#include <normal_fragment_begin>", "normal = normalize( vNormal );");
  };
  material.customProgramCacheKey = () => "venue-grass-blades";
  return material;
}

function firstAtLeast(angles, wanted) {
  let [low, high] = [0, angles.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (angles[middle] < wanted) low = middle + 1;
    else high = middle;
  }
  return low;
}

function inView(angles, camera, forward) {
  const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect) + THREE.MathUtils.degToRad(BLADES.viewMarginDeg);
  camera.getWorldDirection(forward);
  const from = THREE.MathUtils.euclideanModulo(Math.atan2(forward.z, forward.x) - half + Math.PI, 2 * Math.PI) - Math.PI;
  const start = firstAtLeast(angles, from);
  return [start, firstAtLeast(angles, from + 2 * half) - start];
}

function nearGrass(track, infieldHalf, camera) {
  const { x, z } = camera.position;
  const [u] = track.local(x, z);
  return track.locate(x, z).offset < BLADES.range && Math.abs(u) < infieldHalf + BLADES.range;
}

export function grassBlades(look, map, uniforms, track) {
  const cells = cellsAround();
  const angles = [...cells.map(angleOf), ...cells.map((cell) => angleOf(cell) + 2 * Math.PI)];
  const geometry = bladeGeometry(cells);
  const total = geometry.getAttribute("position").count;
  geometry.setIndex(Array.from({ length: total * 2 }, (_, corner) => corner % total));
  const perCell = BLADES.perTuft * CORNERS.length;
  const mesh = new THREE.Mesh(uploadOnce(geometry), bladeMaterial({ map, tile: look.tile, tint: look.tint }, uniforms));
  const infieldHalf = uniforms.uGrassShare.value.w;
  const forward = new THREE.Vector3();
  mesh.onBeforeRender = (renderer, scene, camera) => {
    const near = nearGrass(track, infieldHalf, camera);
    const [start, count] = near && camera.isPerspectiveCamera ? inView(angles, camera, forward) : [0, near ? cells.length : 0];
    setSpan(geometry, start * perCell, count * perCell);
  };
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
}
