import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { metricShape } from "./courtSurface.js";
import { glsl, glslVec3 } from "./groundFrame.js";
import { LANE_COVER, LANE_GRATE, LANE_LAMP, LANE_LAWN_WEAR, LANE_LIFT, LANE_PAINT, LANE_PAVER, LANE_RED, STRIP } from "./southLaneConfig.js";
import { lengthOf, segmentsOf, yawOf } from "./southLaneWall.js";

const NOISE = `
float laneHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float laneNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(laneHash(i), laneHash(i + vec2(1.0, 0.0)), f.x), mix(laneHash(i + vec2(0.0, 1.0)), laneHash(i + vec2(1.0, 1.0)), f.x), f.y);
}`;

export function lanePaverMaterial(base) {
  const { base: look, size: [wide, long], joint, shade, tone, far, wear, stain, spot, dirt, chip } = LANE_PAVER;
  return extendShader(base, "lane-paver", (shader) => {
    const headed = injectAfter(shader.fragmentShader, "#include <common>", NOISE);
    shader.fragmentShader = injectAfter(headed, "#include <map_fragment>", `
{
  vec2 slabAt = vMapUv * ${glsl(look.meters)};
  vec2 slabSize = vec2(${glsl(wide)}, ${glsl(long)});
  vec2 slabUv = slabAt / slabSize;
  float slabColumn = floor(slabUv.x);
  slabUv.y += 0.5 * mod(slabColumn, 2.0) + 0.13 * mod(slabColumn, 5.0);
  vec2 slabSpread = fwidth(slabAt / slabSize);
  vec2 slabNear = 1.0 - smoothstep(vec2(${glsl(far[0])}), vec2(${glsl(far[1])}), slabSpread);
  float slabClose = min(slabNear.x, slabNear.y);
  vec2 slabGap = (0.5 - abs(fract(slabUv) - 0.5)) * slabSize;
  float slabJoint = ${glsl(joint / 2)} * (1.0 + ${glsl(wear)} * (laneNoise(slabAt * 3.1) * 2.0 - 0.6));
  vec2 slabBlur = max(slabSpread * slabSize, vec2(0.002));
  vec2 slabLine = 1.0 - smoothstep(vec2(slabJoint), vec2(slabJoint) + slabBlur, slabGap);
  vec2 slabId = floor(slabUv);
  float slabTone = laneHash(slabId) - 0.5;
  float slabCorner = step(1.0 - ${glsl(chip)}, laneHash(slabId + 7.3)) * (1.0 - smoothstep(0.035, 0.05, slabGap.x + slabGap.y + 0.03 * laneNoise(slabAt * 40.0)));
  float slabStain = smoothstep(0.42, 0.8, laneNoise(slabAt / ${glsl(stain.meters)}) * 0.65 + laneNoise(slabAt / ${glsl(stain.meters * 0.23)}) * 0.35);
  float slabSpot = smoothstep(${glsl(spot.from)}, ${glsl(spot.to)}, laneNoise(slabAt / ${glsl(spot.meters)} + 31.0));
  float slabDirt = (1.0 - smoothstep(0.0, ${glsl(dirt.reach)}, min(slabGap.x, slabGap.y))) * laneNoise(slabAt * 5.0);
  diffuseColor.rgb *= 1.0 + slabTone * ${glsl(tone * 2)} * slabClose;
  diffuseColor.rgb *= mix(vec3(1.0), ${glslVec3(stain.tint)}, slabStain * ${glsl(stain.depth)} * 2.0);
  diffuseColor.rgb *= 1.0 - (slabSpot * ${glsl(spot.depth)} + slabDirt * ${glsl(dirt.depth)}) * slabClose;
  diffuseColor.rgb *= mix(1.0, ${glsl(shade)}, max(max(slabLine.x * slabNear.x, slabLine.y * slabNear.y), slabCorner * slabClose));
}`);
  });
}

export function laneLawnMaterial(base) {
  const { meters, tint, from, to, depth } = LANE_LAWN_WEAR;
  return extendShader(base, "lane-lawn", (shader) => {
    const headed = injectAfter(shader.fragmentShader, "#include <common>", NOISE);
    const dull = injectAfter(headed, "#include <lights_fragment_end>", "reflectedLight.directSpecular *= 0.05;\nreflectedLight.indirectSpecular *= 0.1;");
    shader.fragmentShader = injectAfter(dull, "#include <map_fragment>", `
{
  vec2 lawnAt = vMapUv * ${glsl(LANE_LAWN_WEAR.tile)};
  float lawnBare = laneNoise(lawnAt / ${glsl(meters)}) * 0.5 + laneNoise(lawnAt / ${glsl(meters * 0.3)}) * 0.3 + laneNoise(lawnAt * 6.0) * 0.2;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(tint)}, smoothstep(${glsl(from)}, ${glsl(to)}, lawnBare) * ${glsl(depth)});
  diffuseColor.rgb *= 0.72 + 0.56 * laneNoise(lawnAt * 9.0);
}`);
  });
}

export function laneRedMaterial(base) {
  const { meters, wide, from, to } = LANE_RED;
  return extendShader(base, "lane-red", (shader) => {
    const withUv = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vLaneRed;"), "#include <begin_vertex>", "vLaneRed = position.xz;");
    shader.vertexShader = withUv;
    const headed = injectAfter(shader.fragmentShader, "#include <common>", `varying vec2 vLaneRed;${NOISE}`);
    shader.fragmentShader = injectAfter(headed, "#include <color_fragment>", `
{
  float redLeft = laneNoise(vLaneRed / ${glsl(meters)}) * 0.55 + laneNoise(vLaneRed / ${glsl(wide)} + 9.0) * 0.45;
  if (redLeft > ${glsl(from)} + (${glsl(to)} - ${glsl(from)}) * laneHash(floor(vLaneRed * 60.0))) discard;
  diffuseColor.rgb *= 0.82 + 0.4 * laneNoise(vLaneRed * 7.0);
}`);
  });
}

function grateParts([x, z]) {
  const { size: [wide, deep], thick, bars, bar, rim } = LANE_GRATE;
  const slats = Array.from({ length: bars }, (_, index) => box("laneGrateBar", [bar, thick, deep], [x - wide / 2 + (wide * (index + 0.5)) / bars, LANE_LIFT + thick / 2, z]));
  const frame = [-1, 1].flatMap((side) => [box("laneGrateBar", [wide + rim * 2, thick * 1.2, rim], [x, LANE_LIFT + thick / 2, z + (side * (deep + rim)) / 2]), box("laneGrateBar", [rim, thick * 1.2, deep], [x + (side * (wide + rim)) / 2, LANE_LIFT + thick / 2, z])]);
  return [box("laneGrate", [wide, thick, deep], [x, LANE_LIFT, z]), ...slats, ...frame, box("laneGrateBar", [wide, thick, bar], [x, LANE_LIFT + thick / 2, z])];
}

function ribParts([x, z], [wide, deep], reach) {
  const { thick, rib } = LANE_COVER;
  const top = LANE_LIFT + thick;
  const rows = (half) => { const count = Math.floor((half - 0.04) / rib.every); return Array.from({ length: count * 2 + 1 }, (_, index) => (index - count) * rib.every); };
  const long = (v, half) => Math.max(0.05, reach(v, half) * 2 - 0.05);
  return [...rows(deep).map((v) => box("laneCoverRib", [long(v, wide), rib.high, rib.wide], [x, top, z + v])), ...rows(wide).map((v) => box("laneCoverRib", [rib.wide, rib.high, long(v, deep)], [x + v, top, z]))];
}

function coverParts({ kind, at: [x, z] }) {
  const { round, square: [wide, deep], thick, sides, ring } = LANE_COVER;
  if (kind === "round") return [post("laneCoverRib", round + ring, thick * 0.9, [x, LANE_LIFT, z], sides), post("laneCover", round, thick, [x, LANE_LIFT, z], sides), ...ribParts([x, z], [round, round], (v) => Math.sqrt(Math.max(0, round * round - v * v)))];
  return [box("laneCoverRib", [wide + ring * 2, thick * 0.9, deep + ring * 2], [x, LANE_LIFT, z]), box("laneCover", [wide, thick, deep], [x, LANE_LIFT, z]), ...ribParts([x, z], [wide / 2, deep / 2], (v, half) => half)];
}

const paintParts = (points) => segmentsOf(points).map(([a, b]) => beam("laneRed", [a[0], LANE_LIFT + LANE_PAINT.lift, a[1]], [b[0], LANE_LIFT + LANE_PAINT.lift, b[1]], [LANE_PAINT.width, LANE_PAINT.thick]));

function lampParts({ at: [x, z], yaw }) {
  const { base, radius, height, arm, head, sides, armThick } = LANE_LAMP;
  const tube = arm.slice(1).map(([out, y], index) => beam("lanePole", [0, arm[index][1], arm[index][0]], [0, y, out], [armThick, armThick]));
  const [reach, top] = arm.at(-1);
  const parts = [box("laneKerb", base, [0, 0, 0]), post("lanePole", radius, height, [0, 0, 0], sides), ...tube, box("laneLamp", head, [0, top - head[1], reach])];
  return parts.map((item) => posed(item, { yaw, at: [x, 0, z] }));
}

function kerbParts({ line, width }) {
  return segmentsOf(line).flatMap((segment) => {
    const [a, b] = segment;
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [box("laneKerb", [lengthOf(segment), STRIP.high, width], [0, 0, width / 2])].map((item) => posed(item, { yaw: yawOf(segment), at: [mid[0], 0, mid[1]] }));
  });
}

const planterParts = ({ ring, high }) => segmentsOf([...ring, ring[0]]).map(([a, b]) => beam("laneStone", [a[0], high / 2, a[1]], [b[0], high / 2, b[1]], [0.35, high]));

export function laneGroundPieces({ pavers, asphalts, lawns, lawnLook = "laneGrass", grates, covers, paints, lamps, strips, planters }) {
  const flat = (look, lift) => (ring) => piece(look, metricShape(ring, lift, 1));
  return [
    ...pavers.map(flat("lanePaver", LANE_LIFT)), ...asphalts.map(flat("laneAsphalt", LANE_LIFT)), ...lawns.map(flat(lawnLook, LANE_LIFT + 0.02)), ...planters.map(({ ring, high }) => flat("laneGrass", high - 0.08)(ring)),
    ...grates.flatMap(grateParts), ...covers.flatMap(coverParts), ...paints.flatMap(paintParts), ...lamps.flatMap(lampParts), ...strips.flatMap(kerbParts), ...planters.flatMap(planterParts),
  ];
}

export const stripRing = ({ line, width }) => [...line, ...[...line].reverse().map(([x, z]) => [x, z + width])];

export const stripHedge = ({ line, width }) => {
  const { width: wide, height, tint, cards } = STRIP.hedge;
  return { line: line.map(([x, z]) => [x, z + width / 2]), box: { width: wide, height, lift: STRIP.high }, scale: 1, lift: 0, tint, cards };
};
