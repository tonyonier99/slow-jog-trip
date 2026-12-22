import { CITY } from "./cityConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";

// 見 docs/技術規範.md 第 9 節第 104 條「遠看立面凹凸」：城市設了 facadeLook 時，用它蓋過共用的值；沒設照舊。
const W = { ...FACADE_LOOK.weather, ...(CITY.facadeLook?.weather ?? {}) };
const f = (value) => value.toFixed(3);
const LEVEL = f(CITY.levelHeight);

export const WALL_PATCH = `
diffuseColor.rgb *= 1.0 + ${f(W.patchDepth)} * (vnoise(vWall.xy / ${f(W.patchMeters)} + vSeed * 2.0) - 0.5) * 2.0;
if (vFacade.z > 0.5) {
  float fromTop = max(vFacade.z * ${LEVEL} - vWall.y, 0.0);
  float topRuns = 0.4 + 0.6 * smoothstep(0.3, 0.8, vnoise(vec2(vWall.x * 2.3 + vSeed * 5.0, 7.0)));
  diffuseColor.rgb *= 1.0 - ${f(W.topDepth)} * exp(-fromTop / ${f(W.topReach)}) * topRuns;
}
`;

export const SILL_DRIPS = `
{
  float belowOwn = step(ly, low - 0.035);
  float sillRise = mix(1.0 + low - ly, low - ly, belowOwn) * ${LEVEL};
  float hasSill = mix(step(storeyId + 1.5, vFacade.z), 1.0 - ground, belowOwn);
  float column = inside(lx, left - 0.02, right + 0.02) * (1.0 - inside(ly, low - 0.035, high));
  float runs = smoothstep(0.45, 0.85, vnoise(vec2(vWall.x * ${f(W.dripColumns)}, storeyId * 3.7 + vSeed)));
  diffuseColor.rgb *= 1.0 - ${f(W.dripDepth)} * column * hasSill * runs * exp(-sillRise / ${f(W.dripReach)});
}
`;

export const TRIM_STREAK = `${f(W.streakDepth)} * upright`;

export const TRIM_WEATHER = `
else {
  float faceUp = dot(normalize(vNormal), viewMatrix[1].xyz);
  diffuseColor.rgb *= mix(1.0, ${f(W.soffitShade)}, step(faceUp, -0.5));
  diffuseColor.rgb *= 1.0 - ${f(W.ledgeDirt)} * step(0.5, faceUp) * smoothstep(0.35, 0.8, vnoise(vWall.xy * 0.5 + vSeed));
  float upright = 1.0 - step(0.5, abs(faceUp));
  diffuseColor.rgb *= 1.0 - ${TRIM_STREAK} * smoothstep(0.5, 0.88, vnoise(vec2(vWall.x * ${f(W.streakColumns)} + vSeed, vWall.y * 0.25)));
  diffuseColor.rgb *= 1.0 + ${f(W.patchDepth)} * (vnoise(vWall.xy / ${f(W.patchMeters)} + vSeed * 2.0) - 0.5) * 2.0;
}
`;
