import * as THREE from "three";
import { numberSpots } from "./trackMarks.js";
import { TRACK, THIN_LINE } from "./venueConfig.js";
import { injectAfter } from "../shaderInject.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";
import { paintChips } from "./thinLines.js";
import { glsl } from "./groundFrame.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);

function digitsMap(count) {
  const { pixels, font, ink } = TRACK.numbers;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [pixels * count, pixels];
  const context = canvas.getContext("2d");
  context.font = font;
  context.fillStyle = ink;
  context.textAlign = "center";
  context.textBaseline = "middle";
  Array.from({ length: count }, (_, index) => context.fillText(String(index + 1), pixels * (index + 0.5), pixels / 2));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = TRACK.numbers.anisotropy;
  return map;
}

function corners({ x, z, heading: [fx, fz] }) {
  const { size, wide } = TRACK.numbers;
  const [rx, rz] = [-fz, fx];
  const at = (ahead, right) => [x + fx * ahead * (size / 2) + rx * right * (wide / 2), TRACK.numbers.lift, z + fz * ahead * (size / 2) + rz * right * (wide / 2)];
  return [at(-1, -1), at(-1, 1), at(1, 1), at(1, -1)];
}

const { wear } = THIN_LINE;
const NUMBER_WEAR = `
{
  float numberWorn = smoothstep(${glsl(wear.from)}, ${glsl(wear.to)}, texNoise(vNumberWorld / ${glsl(wear.meters)}) * 0.6 + texNoise(vNumberWorld / ${glsl(wear.fineMeters)}) * 0.4);
  diffuseColor.a *= 1.0 - ${glsl(wear.alpha)} * numberWorn;
  diffuseColor.rgb *= mix(1.0, ${glsl(wear.dirt)}, smoothstep(0.3, 0.7, texNoise(vNumberWorld / ${glsl(wear.dirtMeters)} + 3.0)));
${paintChips("vNumberWorld")}
}`;

function wornPaint(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNoiseTexture = noiseUniform;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vNumberWorld;"), "#include <begin_vertex>", "vNumberWorld = (modelMatrix * vec4(transformed, 1.0)).xz;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", `varying vec2 vNumberWorld;\n${NOISE_TEXTURE_GLSL}`), "#include <color_fragment>", NUMBER_WEAR);
  };
  material.customProgramCacheKey = () => "venue-lane-numbers-worn";
  return material;
}

export function laneNumbers(track, chute) {
  const spots = numberSpots(track, chute);
  const cell = 1 / track.lanes;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(spots.flatMap((spot) => corners(spot).flat()), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(spots.flatMap(({ lane }) => [(lane - 1) * cell, 0, lane * cell, 0, lane * cell, 1, (lane - 1) * cell, 1]), 2));
  geometry.setIndex(spots.flatMap((_, index) => QUAD.map((corner) => index * 4 + corner)));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, wornPaint(new THREE.MeshStandardMaterial({ map: digitsMap(track.lanes), transparent: true, depthWrite: false, roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })));
  mesh.receiveShadow = true;
  return mesh;
}
