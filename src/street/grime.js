import { injectAfter } from "../shaderInject.js";

const NOISE = `
varying vec3 vGrimePos;
float grimeHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float grimeNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(grimeHash(i), grimeHash(i + vec2(1.0, 0.0)), f.x), mix(grimeHash(i + vec2(0.0, 1.0)), grimeHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float grimeFbm(vec2 p) { return 0.5 * grimeNoise(p) + 0.3 * grimeNoise(p * 2.3) + 0.2 * grimeNoise(p * 5.1); }
`;

export const GRIME_PROFILES = Object.freeze({
  wall: Object.freeze({ coords: "vec2(vGrimePos.x + vGrimePos.z, vGrimePos.y)", base: 0.6, baseHeight: 1.6, blotch: 0.5, streak: 0.5, color: [0.4, 0.38, 0.34] }),
  ground: Object.freeze({ coords: "vGrimePos.xz", base: 0, baseHeight: 1, blotch: 0.55, streak: 0, color: [0.52, 0.52, 0.52] }),
});

const glsl = (value) => value.toFixed(3);

function fragmentFor({ coords, base, baseHeight, blotch, streak, color }) {
  return `
  vec2 gUv = ${coords};
  float gBlotch = smoothstep(0.42, 0.78, grimeFbm(gUv * 0.45));
  float gStreak = smoothstep(0.5, 0.85, grimeFbm(vec2(gUv.x * 7.0, gUv.y * 0.3)));
  float gBase = smoothstep(${glsl(baseHeight)}, 0.0, vGrimePos.y);
  float gDirt = clamp(gBase * ${glsl(base)} + gBlotch * ${glsl(blotch)} + gStreak * ${glsl(streak)}, 0.0, 0.8);
  diffuseColor.rgb *= mix(vec3(1.0), vec3(${color.map(glsl).join(", ")}), gDirt);
  `;
}

export function withGrime(material, profileName) {
  const profile = GRIME_PROFILES[profileName];
  material.userData.grime = profileName;
  material.customProgramCacheKey = () => `grime-${profileName}`;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec3 vGrimePos;"), "#include <begin_vertex>", "vGrimePos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", NOISE), "#include <map_fragment>", fragmentFor(profile));
  };
  return material;
}
