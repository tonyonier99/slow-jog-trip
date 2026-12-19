import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { THIN_LINE } from "./venueConfig.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";
import { LINE_PAINT } from "./fieldWearConfig.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CITY } from "../city/cityConfig.js";

// 出處：docs/技術規範.md 第 1.2 節「地上的線」。
const viewport = { value: new THREE.Vector2(1, 1) };
const glsl = (value) => value.toFixed(4);
const TINY = "0.000001";
const IN_FRONT = "0.0001";

const VERTEX_HEAD = "attribute vec3 across;\nuniform vec2 uLineViewport;\nvarying float vLineShare;\nvarying float vLineSide;\nvarying float vLineInner;\nvarying vec2 vLineWorld;";
const VERTEX_BODY = `
{
  float lineWide = length( across.xy );
  vec3 lineHalf = vec3( across.x, 0.0, across.y ) * 0.5;
  vec3 lineCentre = position + lineHalf;
  vec3 lineAhead = lineCentre + vec3( -across.y, 0.0, across.x ) * ( ${glsl(THIN_LINE.aheadMeters)} / max( lineWide, ${TINY} ) );
  mat4 lineClip = projectionMatrix * modelViewMatrix;
  vec4 clipCentre = lineClip * vec4( lineCentre, 1.0 );
  vec4 clipEdge = lineClip * vec4( position, 1.0 );
  vec4 clipAhead = lineClip * vec4( lineAhead, 1.0 );
  float lineSeen = step( ${TINY}, lineWide ) * step( ${IN_FRONT}, min( clipCentre.w, min( clipEdge.w, clipAhead.w ) ) );
  vec2 screenCentre = clipCentre.xy / max( clipCentre.w, ${IN_FRONT} );
  vec2 screenHalf = ( clipEdge.xy / max( clipEdge.w, ${IN_FRONT} ) - screenCentre ) * uLineViewport * 0.5;
  vec2 screenAlong = ( clipAhead.xy / max( clipAhead.w, ${IN_FRONT} ) - screenCentre ) * uLineViewport * 0.5;
  float thickPixels = max( abs( screenHalf.x * screenAlong.y - screenHalf.y * screenAlong.x ) / max( length( screenAlong ), ${TINY} ), ${TINY} );
  float lineGrow = mix( 1.0, clamp( ${glsl(THIN_LINE.minHalfPixels)} / thickPixels, 1.0, ${glsl(THIN_LINE.maxGrow)} ), lineSeen );
  float lineReach = mix( 1.0, min( lineGrow + ${glsl(THIN_LINE.padPixels)} / thickPixels, ${glsl(THIN_LINE.maxGrow * 2)} ), lineSeen );
  vLineShare = min( 1.0, ${glsl(THIN_LINE.boost)} / lineGrow );
  vLineSide = across.z;
  vLineInner = lineGrow / lineReach;
  transformed = lineCentre - lineHalf * lineReach;
  vLineWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;
}`;
// CITY.lineWear 見 docs/技術規範.md 第 9 節第 119 條（蓋過線的磨損大小與強度；沒設照舊）。
const wear = { ...THIN_LINE.wear, ...(CITY.lineWear ?? {}) };

export function paintChips(world) {
  return `
  {
    vec2 chipAt = ${world} / ${glsl(wear.chipMeters)};
    float chipNear = 1.0 - smoothstep( ${glsl(wear.chipFade[0])}, ${glsl(wear.chipFade[1])}, length( fwidth( chipAt ) ) );
    diffuseColor.a *= 1.0 - smoothstep( ${glsl(wear.chip[0])}, ${glsl(wear.chip[1])}, texNoise( chipAt + 13.0 ) ) * chipNear;
    vec2 grainAt = ${world} / ${glsl(wear.grainMeters)};
    float grainNear = 1.0 - smoothstep( 0.3, 0.9, length( fwidth( grainAt ) ) );
    diffuseColor.rgb *= 1.0 - ${glsl(wear.grain)} * grainNear * smoothstep( 0.55, 0.8, texNoise( grainAt ) );
  }`;
}
const FRAGMENT_HEAD = `varying float vLineShare;
varying float vLineSide;
varying float vLineInner;
varying vec2 vLineWorld;
${NOISE_TEXTURE_GLSL}`;
const FRAGMENT_BODY = `
{
  float lineSlope = max( length( vec2( dFdx( vLineSide ), dFdy( vLineSide ) ) ), ${TINY} );
  diffuseColor.a *= vLineShare * clamp( ( vLineInner - abs( vLineSide ) ) / lineSlope + 0.5, 0.0, 1.0 );
  vec2 lineWearAt = vLineWorld / ${glsl(wear.meters)};
  float lineWorn = smoothstep( ${glsl(wear.from)}, ${glsl(wear.to)}, texNoise( lineWearAt ) * 0.6 + texNoise( vLineWorld / ${glsl(wear.fineMeters)} ) * 0.4 );
  vec4 lineCell = texelFetch( uNoiseTexture, ivec2( mod( floor( vLineWorld / ${glsl(LINE_PAINT.repaint.cell)} ), 256.0 ) ), 0 );
  float lineFresh = step( 1.0 - ${glsl(LINE_PAINT.repaint.share)}, lineCell.g );
  float lineScrub = smoothstep( ${glsl(LINE_PAINT.scrub.from)}, ${glsl(LINE_PAINT.scrub.to)}, texNoise( vLineWorld / ${glsl(LINE_PAINT.scrub.meters)} + 29.0 ) ) * ( 1.0 - lineFresh );
  lineWorn = max( lineWorn * mix( 1.0, ${glsl(LINE_PAINT.repaint.wearKeep)}, lineFresh ), lineScrub * ${glsl(LINE_PAINT.scrub.alpha)} );
  diffuseColor.rgb *= mix( 1.0, ${glsl(LINE_PAINT.repaint.bright)}, lineFresh );
  diffuseColor.a *= 1.0 - ${glsl(wear.alpha)} * lineWorn;
  diffuseColor.rgb *= mix( 1.0, ${glsl(wear.dirt)}, smoothstep( 0.3, 0.7, texNoise( vLineWorld / ${glsl(wear.dirtMeters)} + 3.0 ) ) );
${paintChips("vLineWorld")}
}`;

function thinLineMaterial(color, roughness) {
  const material = new THREE.MeshStandardMaterial({ color, roughness, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLineViewport = viewport;
    shader.uniforms.uNoiseTexture = noiseUniform;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", FRAGMENT_BODY);
  };
  material.customProgramCacheKey = () => "venue-thin-line";
  return material;
}

function measureViewport(renderer) {
  const target = renderer.getRenderTarget();
  if (target) viewport.value.set(target.width, target.height);
  else renderer.getDrawingBufferSize(viewport.value);
}

// 規則見 docs/技術規範.md 第 9 節第 109 條（opacity：整組線一起變淡，沒給照舊 1）。
export function lineMesh(flat, color, { roughness = THIN_LINE.roughness, order = THIN_LINE.order.base, opacity = 1 } = {}) {
  const material = thinLineMaterial(color, roughness);
  material.opacity = opacity;
  const mesh = flat.mesh(material);
  mesh.renderOrder = order;
  mesh.onBeforeRender = measureViewport;
  return mesh;
}

function painted(flat, color) {
  const geometry = flat.geometry();
  const tint = new THREE.Color(color);
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) tint.toArray(colors, index * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

// 見 docs/技術規範.md 第 9 節第 85 條：CITY.mergeLines 設了就把同一組、只差顏色的線併成一次繪製；沒設就照舊一色一個網格。
export function lineMeshes(parts, options = {}) {
  if (!CITY.mergeLines) return parts.map(({ flat, color }) => lineMesh(flat, color, options));
  const filled = parts.filter(({ flat }) => flat.geometry().getAttribute("position").count > 0);
  if (filled.length < 2) return filled.map(({ flat, color }) => lineMesh(flat, color, options));
  const merged = mergeGeometries(filled.map(({ flat, color }) => painted(flat, color)));
  const mesh = lineMesh({ mesh: (material) => new THREE.Mesh(merged, material) }, 0xffffff, options);
  mesh.material.vertexColors = true;
  mesh.receiveShadow = true;
  return [mesh];
}
