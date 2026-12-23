import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { BOX_GLSL, FRAME_GLSL, frameUniforms, glsl, glslVec3 } from "./groundFrame.js";
import { RUBBER_LOOK } from "./groundLookConfig.js";
import { agingGlsl, agingKey } from "./rubberAging.js";
import { NOISE_TEXTURE_GLSL, noiseUniform } from "./noiseTexture.js";
import { FLOOD_NIGHT } from "./venueFloods.js";

const { worn, stride, patch, stain, dust, scuff, spikes, puddle, grain, bendRadius } = RUBBER_LOOK;

const FUNCTIONS = `uniform float uFloodNight;
${FRAME_GLSL}${BOX_GLSL}${NOISE_TEXTURE_GLSL}
uniform vec2 uRubberLane;
uniform float uRubberDust;
float rubberWet;
float rubberDust;
float rubberAlong(vec2 uw) {
  float straightHalf = uVenueTrack.x;
  if (abs(uw.x) <= straightHalf) return uw.y < 0.0 ? uw.x + straightHalf : 5000.0 - uw.x;
  float side = sign(uw.x);
  vec2 away = vec2(side * (uw.x - side * straightHalf), uw.y);
  return 2000.0 * side + atan(away.y, away.x) * ${glsl(bendRadius)};
}`;

const zoneOf = ([from, to, depth]) => `smoothstep(${glsl(from - spikes.ramp)}, ${glsl(from)}, rubberRun) * (1.0 - smoothstep(${glsl(to)}, ${glsl(to + spikes.ramp)}, rubberRun)) * ${glsl(depth)}`;

const SPIKES = `
  {
    float rubberRun = rubberUW.y < 0.0 ? rubberAlong(rubberUW) : -100.0;
    float rubberZone = max(${spikes.zones.map(zoneOf).join(", 0.0) + max(")}, 0.0) * rubberOn;
    vec2 rubberSpikeAt = vGround / ${glsl(spikes.meters)};
    float rubberSpikeNear = 1.0 - smoothstep(${glsl(spikes.fade[0])}, ${glsl(spikes.fade[1])}, length(fwidth(rubberSpikeAt)));
    float rubberSpike = smoothstep(${glsl(spikes.from)}, ${glsl(spikes.to)}, texNoise(rubberSpikeAt + 29.0)) * rubberSpikeNear;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(spikes.scuffTint)}, rubberZone * ${glsl(spikes.scuffShare)} * (0.4 + 0.6 * rubberStride));
    diffuseColor.rgb *= 1.0 - rubberZone * rubberSpike * ${glsl(spikes.depth)};
  }`;

const PUDDLES = `
  {
    float rubberPool = texNoise(vGround / ${glsl(puddle.meters)} + 77.0) * 0.75 + texNoise(vGround / ${glsl(puddle.fineMeters)} + 5.0) * 0.25;
    float rubberRing = 1.0 - smoothstep(0.0, ${glsl(puddle.ring)} + fwidth(rubberPool), abs(rubberPool - ${glsl(puddle.level)}));
    float rubberSilt = smoothstep(${glsl(puddle.level)}, ${glsl(puddle.level + 0.04)}, rubberPool);
    diffuseColor.rgb *= mix(1.0, mix(${glsl(puddle.silt)}, ${glsl(puddle.ringLift)}, rubberRing), max(rubberSilt, rubberRing) * ${glsl(puddle.share)});
  }`;

const SHADE = `
{
  vec2 rubberUW = venueLocal(vGround);
  float rubberOff = venueRim(rubberUW);
  float rubberOn = step(0.0, rubberOff) * step(rubberOff, uRubberLane.y) * step(0.5, uRubberLane.x);
  vec3 rubberBase = diffuseColor.rgb;
  float rubberBreak = venueNoise(vGround / ${glsl(worn.breakMeters)}) * 0.6 + venueNoise(vGround / ${glsl(worn.breakMeters * 0.3)}) * 0.4;
  float rubberInner = 1.0 - smoothstep(${glsl(worn.lanes[0])}, ${glsl(worn.lanes[1])}, rubberOff);
  float rubberLane = fract(rubberOff / max(uRubberLane.x, 0.001));
  float rubberStride = 1.0 - smoothstep(${glsl(stride.half)}, ${glsl(stride.half + stride.soft)}, abs(rubberLane - ${glsl(stride.centre)}));
  float rubberWorn = clamp(rubberInner * (0.5 + 0.5 * rubberBreak) * ${glsl(worn.depth)} + rubberStride * ${glsl(stride.depth)} * (0.4 + 0.6 * rubberBreak), 0.0, 1.0) * rubberOn;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(worn.tint)}, rubberWorn);
  vec2 rubberGrid = vec2(rubberAlong(rubberUW) / ${glsl(patch.along)}, rubberOff / max(uRubberLane.x, 0.001));
  vec2 rubberCell = floor(rubberGrid);
  float rubberPick = step(${glsl(1 - patch.share)}, venueHash(rubberCell + 7.0)) * rubberOn;
  vec2 rubberLow = vec2(${glsl(patch.inset)}) + vec2(venueHash(rubberCell + 3.0), 0.0) * 0.3;
  vec2 rubberHigh = vec2(1.0 - ${glsl(patch.inset)}) - vec2(venueHash(rubberCell + 5.0), 0.0) * 0.3;
  float rubberPatch = rubberPick * venueBox(fract(rubberGrid), rubberLow, rubberHigh);
  diffuseColor.rgb = mix(diffuseColor.rgb, rubberBase * ${glslVec3(patch.tint)}, rubberPatch);
  float rubberField = venueNoise(vGround / ${glsl(stain.meters)}) * 0.7 + venueNoise(vGround / ${glsl(stain.fineMeters)}) * 0.3;
  rubberWet = smoothstep(${glsl(stain.from)}, ${glsl(stain.to)}, rubberField) * (1.0 - rubberPatch);
  diffuseColor.rgb *= mix(1.0, ${glsl(stain.tint)}, rubberWet);
  float rubberSun = texNoise(vGround / ${glsl(dust.meters)} + 21.0) * 0.6 + texNoise(vGround / ${glsl(dust.fineMeters)} + 9.0) * 0.4;
  rubberDust = smoothstep(${glsl(dust.from)}, ${glsl(dust.to)}, rubberSun) * uRubberDust;
  float rubberGrey = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(rubberGrey) * ${glsl(dust.lift)} + ${glslVec3(dust.color)}, rubberDust);
  diffuseColor.rgb *= 1.0 + ${glsl(grain.mottleDepth)} * (texNoise(vGround / ${glsl(grain.mottleMeters)} + 47.0) - 0.5) * 2.0;
  diffuseColor.rgb *= 1.0 + ${glsl(grain.depth)} * (texNoise(vGround / ${glsl(grain.meters)} + 37.0) - 0.5) * 2.0;
  float rubberScuff = smoothstep(${glsl(scuff.from)}, ${glsl(scuff.to)}, texNoise(vGround / ${glsl(scuff.meters)} + 4.0));
  diffuseColor.rgb *= 1.0 - ${glsl(scuff.depth)} * rubberScuff;
${SPIKES}${PUDDLES}
`;

const grainOf = (shade, detail) => `diffuseColor.rgb = diffuse * ${glslVec3(shade)} * mix(1.0, dot(sampledDiffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / ${glsl(RUBBER_LOOK.meanLuma)}, ${glsl(detail)});`;

// 規則見 docs/技術規範.md 第 9 節第 122 條：場地可以換掉貼圖明暗的強度（detail），沒設照舊、著色器鍵不變。
const lookKey = (shade, detail, aging) => `venue-rubber-look-${shade.join(",")}${detail === RUBBER_LOOK.detail ? "" : `-detail${detail}`}${agingKey(aging)}`;

const FLOOD_GLARE = `reflectedLight.directSpecular *= mix(1.0, ${glsl(RUBBER_LOOK.floodSpecular)}, uFloodNight) * ${glsl(RUBBER_LOOK.sheen.direct)};
reflectedLight.indirectSpecular *= ${glsl(RUBBER_LOOK.sheen.indirect)};`;

const ROUGH = `roughnessFactor = min(1.0, roughnessFactor * mix(1.0, ${glsl(stain.roughness)}, rubberWet) + rubberDust * ${glsl(dust.roughness)});`;

export function withRubberLook(material, track, { lanes, shade = RUBBER_LOOK.shade, dustDepth = dust.depth, detail = RUBBER_LOOK.detail, aging = null }) {
  const uniforms = { ...frameUniforms(track), uRubberDust: { value: dustDepth }, uRubberLane: { value: new THREE.Vector2(lanes ? track.laneWidth : 0, track.width) }, uNoiseTexture: noiseUniform, uFloodNight: FLOOD_NIGHT };
  return extendShader(material, lookKey(shade, detail, aging), (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const head = injectAfter(shader.fragmentShader, "#include <common>", FUNCTIONS);
    const grained = injectAfter(head, "#include <map_fragment>", grainOf(shade, detail));
    const shaded = injectAfter(injectAfter(grained, "#include <color_fragment>", `${SHADE}${agingGlsl(aging)}\n}`), "#include <roughnessmap_fragment>", ROUGH);
    shader.fragmentShader = injectAfter(shaded, "#include <lights_fragment_end>", FLOOD_GLARE);
  });
}
