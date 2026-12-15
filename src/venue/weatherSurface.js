import { glsl, glslVec3 } from "./groundFrame.js";
import { BRUSH, CLOTH_LOOK, SEAT_WEAR, WEATHER } from "./weatherConfig.js";

const TAU = "6.28318";

export const SURFACE_HEAD = `
uniform sampler2D uWeatherSurface;
uniform sampler2D uWeatherSurfaceRough;
vec2 weatherSurfUv;
float weatherSurfLuma;
float weatherWorn;`;

function chipBody({ chips }) {
  if (!chips) return "";
  return `
  float weatherRed = weatherSurfColor.r - max(weatherSurfColor.g, weatherSurfColor.b);
  float weatherLow = mix(1.0, ${glsl(chips.low)}, smoothstep(0.0, ${glsl(chips.lowHeight)}, vWeatherPos.y - ${glsl(WEATHER.ground)}));
  float weatherChip = smoothstep(${glsl(chips.from)}, ${glsl(chips.to)}, weatherRed) * ${glsl(chips.depth)} * weatherLow;
  vec3 weatherBare = mix(${glslVec3(chips.color)}, ${glslVec3(chips.rust)}, smoothstep(0.4, 0.8, texNoise(weatherFace / ${glsl(chips.rustMeters)} + 51.0)) * ${glsl(chips.rustShare)});
  diffuseColor.rgb = mix(diffuseColor.rgb, weatherBare * (0.75 + 0.5 * texNoise(weatherFace / ${glsl(chips.grainMeters)})), weatherChip);
  weatherWorn = max(weatherWorn, weatherChip);`;
}

export function surfaceColour(surface) {
  return `
{
  weatherWorn = 0.0;
  weatherSurfUv = weatherFace / ${glsl(surface.meters)};
  vec3 weatherSurfColor = texture2D(uWeatherSurface, weatherSurfUv).rgb;
  weatherSurfLuma = dot(weatherSurfColor, ${glslVec3(WEATHER.luma)}) / ${glsl(surface.mean)};
  diffuseColor.rgb *= clamp(1.0 + ${glsl(surface.detail)} * (weatherSurfLuma - 1.0), ${glsl(surface.range[0])}, ${glsl(surface.range[1])});${chipBody(surface)}
}`;
}

export function surfaceRough(surface) {
  const chipRough = surface.chips ? surface.chips.roughness : 1;
  return `
roughnessFactor = clamp(mix(roughnessFactor, roughnessFactor * texture2D(uWeatherSurfaceRough, weatherSurfUv).g * 2.0, ${glsl(surface.rough)}), ${glsl(WEATHER.roughRange[0])}, ${glsl(WEATHER.roughRange[1])});
roughnessFactor = mix(roughnessFactor, ${glsl(chipRough)}, weatherWorn);`;
}

export function surfaceHeight(surface) {
  return `weatherHeight += weatherSurfLuma * ${glsl(surface.reliefMm / 1000)};`;
}

export function seatColour(uvMeters) {
  const { nose, joint, seat, touchUp } = SEAT_WEAR;
  return `
{
  vec2 seatAt = vWeatherUv * ${glsl(uvMeters)};
  float seatTouch = smoothstep(${glsl(touchUp.from)}, ${glsl(touchUp.to)}, texNoise(seatAt / ${glsl(touchUp.meters)} + 61.0));
  diffuseColor.rgb *= 1.0 + ${glsl(touchUp.depth)} * (seatTouch - 0.5);
  float seatNose = (1.0 - smoothstep(0.0, ${glsl(nose.width)}, seatAt.y)) * smoothstep(0.3, 0.7, texNoise(vec2(seatAt.x / ${glsl(nose.breakMeters)}, 3.0) + texNoise(seatAt * 40.0) * 0.6));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(nose.color)} * (0.8 + 0.4 * weatherSurfLuma), seatNose * ${glsl(nose.depth)});
  weatherWorn = max(weatherWorn, seatNose * ${glsl(nose.depth)});
  float seatJointAt = abs(fract(seatAt.x / ${glsl(joint.every)} + 0.5) - 0.5) * ${glsl(joint.every)};
  float seatSpread = fwidth(seatAt.x);
  float seatJoint = (1.0 - smoothstep(${glsl(joint.width)}, ${glsl(joint.width)} + seatSpread * 1.5, seatJointAt)) * (1.0 - smoothstep(${glsl(joint.fade[0])}, ${glsl(joint.fade[1])}, seatSpread));
  diffuseColor.rgb *= 1.0 - ${glsl(joint.depth)} * seatJoint;
  float seatPad = smoothstep(${glsl(seat.from)}, ${glsl(seat.from + 0.1)}, seatAt.y) * (0.5 + 0.5 * cos(seatAt.x * ${TAU} / ${glsl(seat.every)}));
  diffuseColor.rgb *= 1.0 + ${glsl(seat.depth)} * (seatPad - 0.5) * (1.0 - smoothstep(${glsl(seat.fade[0])}, ${glsl(seat.fade[1])}, seatSpread));
}`;
}

export function seatRough() {
  const { sheen } = SEAT_WEAR;
  return `roughnessFactor = mix(${glsl(sheen.roughness)}, ${glsl(sheen.worn)}, max(weatherWorn, weatherDirt));`;
}

export function seatSheen() {
  const { sheen } = SEAT_WEAR;
  return `
reflectedLight.indirectSpecular *= ${glsl(sheen.indirect)};
reflectedLight.directSpecular *= ${glsl(sheen.direct)};`;
}

function grommetOf(edge, sign) {
  const { grommet: g, tie } = CLOTH_LOOK;
  return `
  {
    vec2 clothRel = vec2((fract(weatherFace.x / ${glsl(g.every)}) - 0.5) * ${glsl(g.every)}, vWeatherPos.y - (${glsl(edge)} ${sign} ${glsl(g.inset)}));
    float clothR = length(clothRel);
    float clothRing = smoothstep(${glsl(g.radius + g.ring)}, ${glsl(g.radius)}, clothR) * smoothstep(${glsl(g.radius - g.ring)}, ${glsl(g.radius)}, clothR);
    float clothHole = 1.0 - smoothstep(${glsl(g.radius - g.ring * 1.2)}, ${glsl(g.radius - g.ring)}, clothR);
    float clothTie = step(abs(clothRel.x), ${glsl(tie.width)}) * step(0.0, (clothRel.y) * ${sign === "-" ? "1.0" : "-1.0"}) * step(abs(clothRel.y), ${glsl(tie.length)});
    diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(g.color)}, clothRing);
    clothAlpha = mix(clothAlpha, 0.0, clothHole);
    diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(tie.color)}, clothTie);
    clothAlpha = max(clothAlpha, clothTie);
  }`;
}

function clothFolds() {
  const { fold, edges, grommet } = CLOTH_LOOK;
  return `
  float clothEdgeAt = min(vWeatherPos.y - ${glsl(edges[0])}, ${glsl(edges[1])} - vWeatherPos.y);
  float clothWave = sin((weatherFace.x / ${glsl(fold.pitch)} + ${glsl(fold.wobble)} * texNoise(vec2(weatherFace.x * 0.6, vWeatherPos.y * 0.35))) * ${TAU});
  float clothScallop = (0.5 - 0.5 * cos(weatherFace.x * ${TAU} / ${glsl(grommet.every)})) * exp(-clothEdgeAt / ${glsl(fold.scallopReach)});
  float clothSag = sin(weatherFace.x * ${TAU} / ${glsl(fold.sagEvery)}) * sin(clamp(clothEdgeAt / ${glsl(edges[1] - edges[0])}, 0.0, 0.5) * ${TAU});`;
}

function clothShading() {
  const { fold, edges, grommet, rust } = CLOTH_LOOK;
  return `
  diffuseColor.rgb *= 1.0 + ${glsl(fold.shade)} * clothWave * (0.4 + 0.6 * texNoise(vec2(weatherFace.x * 0.3, vWeatherPos.y * 0.6) + 17.0)) - ${glsl(fold.scallopShade)} * clothScallop;
  float clothRustX = abs(fract(weatherFace.x / ${glsl(grommet.every)}) - 0.5) * ${glsl(grommet.every)};
  float clothRustCell = step(1.0 - ${glsl(rust.share)}, texNoise(vec2(floor(weatherFace.x / ${glsl(grommet.every)}) * 7.31, 5.0)));
  float clothRustRun = (1.0 - smoothstep(0.0, ${glsl(rust.length)}, ${glsl(edges[1])} - vWeatherPos.y)) * (1.0 - smoothstep(${glsl(rust.width * 0.3)}, ${glsl(rust.width)}, clothRustX * (1.0 + 0.6 * texNoise(vec2(weatherFace.x * 30.0, vWeatherPos.y * 4.0)))));
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(rust.tint)}, clothRustRun * clothRustCell * ${glsl(rust.depth)});`;
}

export function clothColour() {
  const { see, hem, edges } = CLOTH_LOOK;
  return `
{${clothFolds()}${clothShading()}
  float clothFar = smoothstep(${glsl(see.fade[0])}, ${glsl(see.fade[1])}, length(fwidth(weatherSurfUv)) * 8.0);
  float clothOpen = 1.0 - smoothstep(${glsl(see.open[0])}, ${glsl(see.open[1])}, weatherSurfLuma);
  float clothAlpha = mix(1.0 - clothOpen * ${glsl(1 - see.near)}, ${glsl(see.far)}, clothFar);
  float clothEdge = min(vWeatherPos.y - ${glsl(edges[0])}, ${glsl(edges[1])} - vWeatherPos.y);
  float clothHem = 1.0 - smoothstep(${glsl(hem.width)}, ${glsl(hem.width)} + 0.01, clothEdge);
  diffuseColor.rgb *= mix(1.0, ${glsl(hem.shade)}, clothHem);
  clothAlpha = max(clothAlpha, clothHem);${grommetOf(edges[1], "-")}${grommetOf(edges[0], "+")}
  diffuseColor.a *= clothAlpha;
}`;
}

export function clothHeight() {
  const { fold } = CLOTH_LOOK;
  return `
{${clothFolds()}
  weatherHeight += (clothWave * ${glsl(fold.height)} + clothScallop * ${glsl(fold.height * 0.8)}) * weatherNear + clothSag * ${glsl(fold.sag)};
}`;
}

export function brushColour() {
  const { width, length, depth, drip } = BRUSH;
  return `
{
  float brushStroke = texNoise(vec2(weatherFace.x / ${glsl(width)}, weatherFace.y / ${glsl(length)}) + 71.0) * 0.6 + texNoise(vec2(weatherFace.x / ${glsl(width * 0.3)}, weatherFace.y / ${glsl(length * 0.5)}) + 9.0) * 0.4;
  diffuseColor.rgb *= 1.0 + ${glsl(depth)} * (brushStroke - 0.5) * 2.0;
  float brushDrip = smoothstep(${glsl(drip.from)}, 1.0, texNoise(vec2(weatherFace.x / ${glsl(drip.every)}, weatherFace.y / ${glsl(drip.length)}) + 83.0)) * weatherUpright;
  diffuseColor.rgb *= 1.0 - ${glsl(drip.depth)} * brushDrip;
}`;
}
