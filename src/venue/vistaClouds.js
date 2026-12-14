import * as THREE from "three";
import { injectAfter as after, injectInstead as instead } from "../shaderInject.js";
import { VISTA } from "./vistaConfig.js";
import { FOLLOW, NOISE, glsl } from "./vistaGlsl.js";

const DEG = Math.PI / 180;

function cloudGeometry(range, crestAt) {
  const { clouds } = VISTA;
  const radius = range.radius - clouds.inset;
  const columns = Math.ceil((range.to - range.from) / VISTA.stepDeg) + 1;
  const positions = [];
  const crests = [];
  [clouds.low - clouds.ragged.depth, clouds.high].forEach((share) => {
    for (let column = 0; column < columns; column += 1) {
      const bearing = range.from + column * VISTA.stepDeg;
      const crest = crestAt(bearing);
      positions.push(Math.sin(bearing * DEG) * radius, crest * share, -Math.cos(bearing * DEG) * radius);
      crests.push(crest);
    }
  });
  const index = [];
  for (let column = 0; column < columns - 1; column += 1) index.push(column, column + 1, columns + column + 1, column, columns + column + 1, columns + column);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aCrest", new THREE.Float32BufferAttribute(crests, 1));
  geometry.setIndex(index);
  return geometry;
}

const cloudNoise = (octaves) => octaves.map(({ weight, scale, shift }) => `${glsl(weight)} * vistaNoise(${scale === 1 && shift === 0 ? "p" : `p * ${glsl(scale)} + ${glsl(shift)}`})`).join(" + ");

const CLOUD_HEAD = `uniform float uFade; uniform float uSpan; varying vec3 vCloud; varying float vCrest; ${NOISE}`;

function cloudShader(clouds) {
  const { ragged, cluster } = clouds;
  return `
      vec2 p = vec2(vCloud.x, vCloud.y * ${clouds.squash.toFixed(2)}) / ${clouds.meters.toFixed(1)};
      float n = ${cloudNoise(clouds.octaves)};
      float base = vCrest * (${glsl(clouds.low)} - ${glsl(ragged.depth)} * vistaNoise(vec2(vCloud.x / ${glsl(ragged.meters)}, ${glsl(ragged.shift)})));
      float rise = (vCloud.y - base) / max(vCrest * ${glsl(clouds.high - clouds.low)}, 1.0);
      float ends = smoothstep(0.0, uFade, min(vCloud.z, uSpan - vCloud.z));
      float clump = smoothstep(${glsl(cluster.from)}, ${glsl(cluster.to)}, vistaNoise(vec2(vCloud.x / ${glsl(cluster.meters)}, ${glsl(cluster.shift)})));
      float envelope = smoothstep(0.0, ${glsl(clouds.envelope.rise)}, rise) * (1.0 - smoothstep(${glsl(clouds.envelope.fall[0])}, ${glsl(clouds.envelope.fall[1])}, rise)) * ends * clump;
      float cover = smoothstep(${clouds.cover.toFixed(2)}, ${(clouds.cover + clouds.soft).toFixed(2)}, n * envelope + ${glsl(clouds.body)} * envelope);
      float shade = mix(${glsl(clouds.underside)}, 1.0, smoothstep(0.0, ${glsl(clouds.envelope.fall[0])}, rise));
      gl_FragColor = vec4(min(fogColor * ${clouds.bright.toFixed(2)} * shade, vec3(1.0)), cover * ${clouds.opacity.toFixed(2)});`;
}

function cloudMaterial(range) {
  const { clouds } = VISTA;
  const material = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uFade: { value: clouds.fadeDeg }, uSpan: { value: range.to - range.from } });
    shader.vertexShader = after(after(shader.vertexShader, "#include <common>", "attribute float aCrest; varying vec3 vCloud; varying float vCrest;"), "#include <begin_vertex>", `vCrest = aCrest; vCloud = vec3(atan(position.x, -position.z) * ${range.radius.toFixed(1)}, position.y, mod(degrees(atan(position.x, -position.z)) - ${range.from.toFixed(1)} + 360.0, 360.0)); ${FOLLOW}`);
    shader.fragmentShader = instead(after(shader.fragmentShader, "#include <common>", CLOUD_HEAD), "#include <fog_fragment>", cloudShader(clouds));
  };
  material.customProgramCacheKey = () => "venue-vista-cloud";
  return material;
}

export function buildClouds(range, crestAt) {
  return { geometry: cloudGeometry(range, crestAt), material: cloudMaterial(range) };
}
