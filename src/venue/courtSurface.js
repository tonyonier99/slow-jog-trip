import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { flatShape } from "../city/cityGeometry.js";
import { withGroundNoise } from "../city/groundNoise.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { SURROUNDS } from "./venueKitConfig.js";
import { COURT_LOOK } from "./groundLookConfig.js";
import { NOISE_GLSL, glsl } from "./groundFrame.js";
import { CITY } from "../city/cityConfig.js";

const LUMA = "vec3(0.2126, 0.7152, 0.0722)";
const { fade, scuff } = COURT_LOOK;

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
  const base = new THREE.MeshStandardMaterial({ ...textures.set(COURT_LOOK.texture), color, roughness: COURT_LOOK.roughness, normalScale: relief, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  return extendShader(withGroundNoise(base), "venue-court-look", (shader) => {
    const head = injectAfter(shader.fragmentShader, "#include <common>", NOISE_GLSL);
    shader.fragmentShader = injectAfter(injectAfter(head, "#include <map_fragment>", DETAIL), "#include <color_fragment>", WEAR);
  });
}

export function metricShape(ring, lift, tile = COURT_LOOK.tile) {
  const geometry = flatShape(ring, lift);
  const position = geometry.getAttribute("position");
  const uvs = Array.from({ length: position.count }, (_, index) => [position.getX(index) / tile, position.getZ(index) / tile]).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return geometry;
}

const sportOf = (court) => (Object.hasOwn(SURROUNDS.courts.colors, court.sport) ? court.sport : "multi");
const colorsOf = (venueId) => ({ ...SURROUNDS.courts.colors, ...(SURROUNDS.courts.venues[venueId] ?? {}) });

export function buildCourtSurfaces(plan, textures) {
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
