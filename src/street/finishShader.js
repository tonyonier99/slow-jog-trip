import * as THREE from "three";
import { POST } from "./streetConfig.js";

const VERTEX = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

const FRAGMENT = `
uniform sampler2D tScene;
uniform sampler2D tOcclusion;
uniform sampler2D tBloom;
uniform float uOcclusion;
uniform float uBloom;
uniform float uContrast;
uniform float uSaturation;
uniform float uBrightSaturation;
uniform float uVignette;
uniform float uVignetteStart;
varying vec2 vUv;
const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
const float CORNER = 1.414;
const float BRIGHT_FROM = ${POST.grade.brightFrom.toFixed(3)};
const float BRIGHT_TO = ${POST.grade.brightTo.toFixed(3)};

void main() {
  vec3 lit = texture2D(tScene, vUv).rgb * mix(1.0, texture2D(tOcclusion, vUv).r, uOcclusion);
  vec4 glow = texture2D(tBloom, vUv);
  gl_FragColor = vec4(lit + glow.rgb * glow.a * uBloom, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 graded = clamp(gl_FragColor.rgb, 0.0, 1.0);
  vec3 color = mix(0.5 * pow(2.0 * graded, vec3(uContrast)), (graded - 0.5) * uContrast + 0.5, step(0.5, graded));
  float luma = dot(color, LUMA);
  color = mix(vec3(luma), color, uSaturation + uBrightSaturation * smoothstep(BRIGHT_FROM, BRIGHT_TO, luma));
  color *= 1.0 - uVignette * smoothstep(uVignetteStart, 1.0, distance(vUv, vec2(0.5)) * CORNER);
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;

export function setFinishLook(material, { contrast, saturation, brightSaturation, bloom }) {
  const { uniforms } = material;
  uniforms.uContrast.value = contrast;
  uniforms.uSaturation.value = saturation;
  uniforms.uBrightSaturation.value = brightSaturation;
  uniforms.uBloom.value = uniforms.tBloom.value ? bloom : 0;
}

export function createFinishMaterial({ scene, occlusion, bloom }) {
  const { vignette, vignetteStart } = POST.grade;
  const { contrast, saturation, brightSaturation, bloom: glow } = POST.looks.soft;
  return new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: scene },
      tOcclusion: { value: occlusion },
      tBloom: { value: bloom },
      uOcclusion: { value: occlusion ? 1 : 0 },
      uBloom: { value: bloom ? glow : 0 },
      uContrast: { value: contrast },
      uSaturation: { value: saturation },
      uBrightSaturation: { value: brightSaturation },
      uVignette: { value: vignette },
      uVignetteStart: { value: vignetteStart },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
}
