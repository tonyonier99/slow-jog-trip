import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { metricShape } from "./courtSurface.js";
import { glsl } from "./groundFrame.js";
import { LANE_COVER, LANE_GRATE, LANE_LAMP, LANE_LIFT, LANE_PAINT, LANE_PAVER, STRIP } from "./southLaneConfig.js";
import { lengthOf, segmentsOf, yawOf } from "./southLaneWall.js";

// 巷道鋪面、水溝蓋、紅線、路燈、巷子對面的矮綠帶。規則見 docs/技術規範.md 第 9 節第 203 條「地面」。
export function lanePaverMaterial(base) {
  const { base: look, size: [wide, long], joint, shade, tone, far } = LANE_PAVER;
  return extendShader(base, "lane-paver", (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <map_fragment>", `
{
  vec2 slabUv = vMapUv * ${glsl(look.meters)} / vec2(${glsl(wide)}, ${glsl(long)});
  float slabColumn = floor(slabUv.x);
  slabUv.y += 0.5 * mod(slabColumn, 2.0) + 0.13 * mod(slabColumn, 5.0);
  vec2 slabSpread = fwidth(slabUv);
  vec2 slabEdge = (0.5 - abs(fract(slabUv) - 0.5));
  vec2 slabJoint = vec2(${glsl(joint / 2)}) / vec2(${glsl(wide)}, ${glsl(long)});
  vec2 slabLine = 1.0 - smoothstep(slabJoint, slabJoint + max(slabSpread, vec2(0.002)), slabEdge);
  vec2 slabNear = 1.0 - smoothstep(vec2(${glsl(far[0])}), vec2(${glsl(far[1])}), slabSpread);
  vec2 slabId = floor(slabUv);
  float slabTone = fract(sin(dot(slabId, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  diffuseColor.rgb *= 1.0 + slabTone * ${glsl(tone * 2)} * min(slabNear.x, slabNear.y);
  diffuseColor.rgb *= mix(1.0, ${glsl(shade)}, max(slabLine.x * slabNear.x, slabLine.y * slabNear.y));
}`);
  });
}

function grateParts([x, z]) {
  const { size: [wide, deep], thick, bars, bar } = LANE_GRATE;
  const slats = Array.from({ length: bars }, (_, index) => box("laneGrateBar", [bar, thick, deep], [x - wide / 2 + (wide * (index + 0.5)) / bars, LANE_LIFT + thick / 2, z]));
  return [box("laneGrate", [wide, thick, deep], [x, LANE_LIFT, z]), ...slats];
}

function coverParts({ kind, at: [x, z] }) {
  const { round, square, thick, sides } = LANE_COVER;
  if (kind === "round") return [post("laneCover", round, thick, [x, LANE_LIFT, z], sides)];
  return [box("laneCover", [square[0], thick, square[1]], [x, LANE_LIFT, z])];
}

const paintParts = (points) => segmentsOf(points).map(([a, b]) => beam("laneRed", [a[0], LANE_LIFT + LANE_PAINT.lift, a[1]], [b[0], LANE_LIFT + LANE_PAINT.lift, b[1]], [LANE_PAINT.width, LANE_PAINT.thick]));

function lampParts({ at: [x, z], yaw }) {
  const { base, radius, height, arm, head, sides } = LANE_LAMP;
  const tube = arm.slice(1).map(([out, y], index) => beam("lanePole", [0, arm[index][1], arm[index][0]], [0, y, out], [radius * 1.7, radius * 1.7]));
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
