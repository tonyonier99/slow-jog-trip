import * as THREE from "three";

const glsl = (value) => value.toFixed(4);
const glslColor = (hex) => new THREE.Color(hex).toArray().map(glsl).join(", ");

export const stillHead = ({ still }) => `
vec2 stillHit(vec2 dir) {
  vec2 from = vMirrorWorld.xz - uMirrorCentre;
  float along = dot(from, dir);
  return from + dir * (sqrt(max(along * along + ${glsl(still.shell ** 2)} - dot(from, from), 1.0)) - along);
}
float stillTap(float turn, float slope) {
  float angle = (turn - 0.5) * 6.28318;
  vec4 layers = texture2D(uMirrorSky, vec2(turn, 0.25));
  float gap = max(distance(vec2(cos(angle), sin(angle)) * layers.z, vMirrorWorld.xz - uMirrorCentre), 4.0);
  float top = (layers.w - vMirrorWorld.y) / gap;
  return smoothstep(${glsl(still.tall[0])}, ${glsl(still.tall[1])}, top) * (1.0 - smoothstep(-${glsl(still.edge)}, ${glsl(still.edge)}, slope - top));
}`;

export const stillNormal = `
normal = normalize(mix(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, mirrorHard));`;

const tapLines = ({ taps, spread }) => Array.from({ length: taps }, (_, index) => {
  const side = (index / (taps - 1) - 0.5) * 2;
  return `stillWall += stillTap(stillTurn + ${glsl(side * spread)}, stillSlope) * ${glsl(1 - Math.abs(side) * 0.7)};`;
}).join("\n  ");
const weightOf = ({ taps }) => Array.from({ length: taps }, (_, index) => 1 - Math.abs((index / (taps - 1) - 0.5) * 2) * 0.7).reduce((sum, value) => sum + value, 0);

export const stillReflect = ({ still }) => `if (mirrorHard > 0.0) {
  vec3 stillView = vMirrorWorld - cameraPosition;
  float stillAway = max(length(stillView.xz), 0.001);
  float stillNear = 1.0 - smoothstep(${glsl(still.ripple.from)}, ${glsl(still.ripple.to)}, stillAway);
  vec2 stillAt = vMirrorWorld.xz * ${glsl(still.ripple.grain)};
  float stillWave = mirrorNoise(stillAt + uWaterTime * vec2(0.5, 0.2)) + mirrorNoise(stillAt * 2.3 - uWaterTime * vec2(0.3, 0.6)) - 1.0;
  float stillSlope = -stillView.y / stillAway + stillWave * stillNear * ${glsl(still.ripple.height)};
  vec2 stillShell = stillHit(stillView.xz / stillAway);
  float stillTurn = atan(stillShell.y, stillShell.x) / 6.28318 + 0.5;
  float stillWall = 0.0;
  ${tapLines(still)}
  stillWall /= ${glsl(weightOf(still))};
  float stillFresnel = 0.02 + 0.98 * pow(1.0 - clamp(stillSlope / sqrt(1.0 + stillSlope * stillSlope), 0.0, 1.0), 5.0);
  float stillOpen = smoothstep(${glsl(still.bank[0])}, ${glsl(still.bank[1])}, stillSlope);
  vec3 stillBack = mix(vec3(${glslColor(still.green)}), vec3(${glslColor(still.heaven)}), stillOpen);
  vec3 stillLight = mix(stillBack, vec3(${glslColor(still.wall)}), stillWall * ${glsl(still.share)}) * iblIrradiance * stillFresnel;
  stillLight *= 1.0 + stillWave * stillNear * ${glsl(still.ripple.shade)};
  reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, stillLight, mirrorHard);
  reflectedLight.directSpecular *= 1.0 - mirrorHard;
}`;
