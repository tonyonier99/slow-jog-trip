import { glsl, glslVec3 } from "./groundFrame.js";
import { CAST_CONCRETE, SEAT_MARKS } from "./fieldWearConfig.js";
import { WEATHER } from "./weatherConfig.js";

// 出處：docs/技術規範.md 第 9 節第 38 條（看台與司令台）。
const { panel, ties, damp, moss, tide } = CAST_CONCRETE;
const [PANEL_X, PANEL_Y] = panel.size;

const SEAMS = `
  vec2 castPanel = weatherFace / vec2(${glsl(PANEL_X)}, ${glsl(PANEL_Y)});
  vec2 castSpread = max(fwidth(weatherFace), vec2(0.00001));
  float castNear = (1.0 - smoothstep(${glsl(panel.fade[0])}, ${glsl(panel.fade[1])}, max(castSpread.x, castSpread.y))) * weatherUpright;
  vec2 castGap = abs(fract(castPanel + 0.5) - 0.5) * vec2(${glsl(PANEL_X)}, ${glsl(PANEL_Y)});
  float castSeam = max(1.0 - smoothstep(${glsl(panel.width)}, ${glsl(panel.width)} + castSpread.x * 1.5, castGap.x), 1.0 - smoothstep(${glsl(panel.width)}, ${glsl(panel.width)} + castSpread.y * 1.5, castGap.y));
  diffuseColor.rgb *= 1.0 - ${glsl(panel.shade)} * castSeam * castNear;
  vec2 castIn = fract(castPanel) * vec2(${glsl(PANEL_X)}, ${glsl(PANEL_Y)});
  vec2 castTie = vec2(min(abs(castIn.x - ${glsl(ties.inset[0])}), abs(castIn.x - ${glsl(PANEL_X - ties.inset[0])})), min(abs(castIn.y - ${glsl(ties.inset[1])}), abs(castIn.y - ${glsl(PANEL_Y - ties.inset[1])})));
  diffuseColor.rgb *= 1.0 - ${glsl(ties.shade)} * (1.0 - smoothstep(${glsl(ties.radius * 0.6)}, ${glsl(ties.radius)}, length(castTie))) * castNear;`;

const WATER = `
  float castRag = (texNoise(vec2(weatherFace.x / ${glsl(damp.meters)}, 3.0)) - 0.5) * ${glsl(damp.ragged)};
  float castDamp = (1.0 - smoothstep(${glsl(damp.height * 0.6)}, ${glsl(damp.height)}, vWeatherPos.y - ${glsl(WEATHER.ground)} + castRag)) * weatherUpright;
  diffuseColor.rgb *= 1.0 - ${glsl(damp.shade)} * castDamp;
  float castRun = smoothstep(${glsl(tide.from)}, ${glsl(tide.to)}, texNoise(vec2(weatherFace.x / ${glsl(tide.meters)}, weatherFace.y / ${glsl(tide.length)}) + 5.0)) * smoothstep(0.4, 0.8, texNoise(vec2(weatherFace.x / ${glsl(tide.mask)}, 9.0)));
  diffuseColor.rgb *= 1.0 - ${glsl(tide.shade)} * castRun * weatherUpright;
  float castMossField = texNoise(weatherFace / ${glsl(moss.meters)} + 29.0) * 0.7 + texNoise(weatherFace / ${glsl(moss.fine)} + 2.0) * 0.3;
  float castMoss = smoothstep(${glsl(moss.from)}, ${glsl(moss.to)}, castMossField) * max(castDamp * ${glsl(moss.low)}, weatherUp * ${glsl(moss.ledge)});
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(moss.tint)} * ${glsl(moss.dark)}, castMoss);
  weatherDirt = max(weatherDirt, castMoss * 0.5);`;

export const CAST_WEAR = Object.freeze({ id: "cast", uv: false, colour: `\n{${SEAMS}${WATER}\n}` });

export const castWearFor = (key) => (CAST_CONCRETE.keys.includes(key) ? CAST_WEAR : null);

export function seatMarks(meters) {
  const { every, width, reach, ink, wear, major, fade } = SEAT_MARKS;
  const colour = `
{
  vec2 markAt = vWeatherUv * ${glsl(meters)};
  float markSpread = max(fwidth(markAt.x), 0.00001);
  float markNear = 1.0 - smoothstep(${glsl(fade[0])}, ${glsl(fade[1])}, markSpread);
  float markX = abs(fract(markAt.x / ${glsl(every)} + 0.5) - 0.5) * ${glsl(every)};
  float markMajor = step(mod(floor(markAt.x / ${glsl(every)} + 0.5), ${glsl(major.every)}), 0.5);
  float markReach = mix(${glsl(reach)}, ${glsl(major.reach)}, markMajor);
  float markLine = (1.0 - smoothstep(${glsl(width)}, ${glsl(width)} + markSpread * 1.5, markX)) * (1.0 - smoothstep(markReach - 0.01, markReach, markAt.y)) * step(0.0, markAt.y);
  float markKeep = smoothstep(${glsl(wear.from)}, ${glsl(wear.to)}, texNoise(markAt / ${glsl(wear.meters)} + 37.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glslVec3(ink)} * (0.85 + 0.3 * weatherSurfLuma), markLine * markKeep * markNear * step(0.6, weatherUp));
}`;
  return Object.freeze({ id: `marks${meters}`, uv: true, colour });
}
