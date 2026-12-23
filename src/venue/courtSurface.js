import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { flatShape } from "../city/cityGeometry.js";
import { withGroundNoise } from "../city/groundNoise.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { SURROUNDS } from "./venueKitConfig.js";
import { COURT_LOOK } from "./groundLookConfig.js";
import { NOISE_GLSL, glsl } from "./groundFrame.js";
import { courtPoint } from "./courtFrame.js";
import { courtsIn, SPECS } from "./courtLayout.js";
import { CITY } from "../city/cityConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 85 條（CITY.courtLook 調舊化程度、CITY.mergeCourts 把各色球場併成一次繪製；沒設就照舊）。
const LUMA = "vec3(0.2126, 0.7152, 0.0722)";
const { fade, scuff } = { ...COURT_LOOK, ...(CITY.courtLook ?? {}) };
// 見 docs/技術規範.md 第 9 節第 123 條「球場綠」：CITY.courtLook.sheen 可調粗糙度與環境反射（沒設照舊）。
const SHEEN = CITY.courtLook?.sheen ?? Object.freeze({ roughness: COURT_LOOK.roughness });

const DETAIL = `diffuseColor.rgb = diffuse * ${glsl(COURT_LOOK.shade)} * mix(1.0, dot(sampledDiffuseColor.rgb, ${LUMA}) / ${glsl(COURT_LOOK.meanLuma)}, ${glsl(COURT_LOOK.detail)});`;

const WEAR = `
{
  float courtLuma = dot(diffuseColor.rgb, ${LUMA});
  float courtFade = smoothstep(${glsl(fade.from)}, ${glsl(fade.to)}, venueNoise(vGround / ${glsl(fade.meters)}));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(courtLuma), 0.5) * ${glsl(fade.lift)}, courtFade * ${glsl(fade.depth)});
  float courtMarks = venueNoise(vGround / ${glsl(scuff.meters)}) * 0.5 + venueNoise(vGround / ${glsl(scuff.broadMeters)}) * 0.5;
  float courtZone = smoothstep(0.4, 0.7, venueNoise(vGround / ${glsl(scuff.zoneMeters)} + 31.0));
  diffuseColor.rgb *= 1.0 - ${glsl(scuff.depth)} * smoothstep(${glsl(scuff.from)}, ${glsl(scuff.to)}, courtMarks) * courtZone;
}`;

function courtMaterial(textures, color) {
  const relief = new THREE.Vector2(COURT_LOOK.relief, COURT_LOOK.relief);
  const base = new THREE.MeshStandardMaterial({ ...textures.set(COURT_LOOK.texture), color, ...SHEEN, normalScale: relief, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  return extendShader(withGroundNoise(base), "venue-court-look", (shader) => {
    const head = injectAfter(shader.fragmentShader, "#include <common>", NOISE_GLSL);
    shader.fragmentShader = injectAfter(injectAfter(head, "#include <map_fragment>", DETAIL), "#include <color_fragment>", WEAR);
  });
}

export const metricShape = (ring, lift, tile = COURT_LOOK.tile) => withGroundUv(flatShape(ring, lift), tile);

function withGroundUv(geometry, tile = COURT_LOOK.tile) {
  const position = geometry.getAttribute("position");
  const uvs = Array.from({ length: position.count }, (_, index) => [position.getX(index) / tile, position.getZ(index) / tile]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return geometry;
}

const sportOf = (court) => (Object.hasOwn(SURROUNDS.courts.colors, court.sport) ? court.sport : "multi");
const colorsOf = (venueId) => ({ ...SURROUNDS.courts.colors, ...(SURROUNDS.courts.venues[venueId] ?? {}) });

function tinted(geometry, color) {
  const tint = new THREE.Color(color);
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let index = 0; index < count; index += 1) tint.toArray(colors, index * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

// 見 docs/技術規範.md 第 9 節第 198 條「球場外圍色」（SURROUNDS.courts.rims：比賽區照原色、往外 grow 公尺以外換成 color；沒設照舊整塊一色）。
function playRect(court, grow) {
  const [s, t] = SPECS[court.sport].size.map((size) => (size / 2) * court.scale + grow);
  return [[-s, -t], [s, -t], [s, t], [-s, t]].map((point) => courtPoint(court, point));
}

function rimmed(court, courts, color, { color: rim, grow }) {
  const inner = courtsIn(court, courts).map((item) => playRect(item, grow));
  const { lift } = SURROUNDS.courts;
  return [tinted(withGroundUv(flatShape(court.ring, lift, inner)), rim), ...inner.map((ring) => tinted(metricShape(ring, lift), color))];
}

function mergedCourts(plan, textures) {
  const rims = SURROUNDS.courts.rims[CITY.venue] ?? {};
  const paintOf = (court, sport, color) => (rims[sport] ? rimmed(court, plan.courts, color, rims[sport]) : [tinted(metricShape(court.ring, SURROUNDS.courts.lift), color)]);
  const parts = Object.entries(colorsOf(CITY.venue)).flatMap(([sport, color]) => plan.courts.filter((court) => sportOf(court) === sport).flatMap((court) => paintOf(court, sport, color)));
  const group = new THREE.Group();
  if (parts.length === 0) return group;
  const material = courtMaterial(textures, 0xffffff);
  material.vertexColors = true;
  const mesh = new THREE.Mesh(mergeGeometries(parts), material);
  mesh.receiveShadow = true;
  return group.add(mesh);
}

export function buildCourtSurfaces(plan, textures) {
  if (CITY.mergeCourts) return mergedCourts(plan, textures);
  const group = new THREE.Group();
  Object.entries(colorsOf(CITY.venue)).forEach(([sport, color]) => {
    const mine = plan.courts.filter((court) => sportOf(court) === sport);
    if (mine.length === 0) return;
    const mesh = new THREE.Mesh(mergeGeometries(mine.map(({ ring }) => metricShape(ring, SURROUNDS.courts.lift))), courtMaterial(textures, color));
    mesh.receiveShadow = true;
    group.add(mesh);
  });
  return group;
}
