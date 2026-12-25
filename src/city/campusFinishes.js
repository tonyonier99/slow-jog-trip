import * as THREE from "three";
import { extendShader, injectAfter, injectBefore } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";
import { FACADE_LOOK } from "./facadeLookConfig.js";
import { ROOM_PANE } from "./roomPhoto.js";
import { LINE_GLSL, facing, glazed, nearFinished, nearHeaded, nearUniform } from "./nearSurface.js";
import { CAMPUS_LINES, CAMPUS_SCAN, CAMPUS_SCANNED } from "./campusScanConfig.js";
import { NEAR } from "./nearSurfaceConfig.js";

const f = (value) => Number(value).toFixed(5);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

const VERTEX_HEAD = "varying vec3 vFinPos;\nvarying vec3 vFinNormal;";
const VERTEX_BODY = "vFinPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvFinNormal = normalize(mat3(modelMatrix) * objectNormal);";

const PLACE = "varying vec3 vFinPos;\nvarying vec3 vFinNormal;";
const JOINTS = CAMPUS_LINES ? `  vec2 px = nearFoot(uv);
  float line = nearLines(min(l, size - l), size, joint, px);
  float fade = nearWhole(px, size);
` : `  float d = min(min(l.x, size.x - l.x), min(l.y, size.y - l.y));
  float aa = max(length(fwidth(uv)) * 0.6, 0.0004);
  float line = 1.0 - smoothstep(joint - aa, joint + aa, d);
  line = mix(line, 2.0 * joint / size.y, smoothstep(0.35, 1.0, aa / joint));
  float fade = 1.0 - smoothstep(0.25, 0.7, aa / size.y);
`;
export const FINISH_HEAD = `${LINE_GLSL}
float finHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float finNoise(vec2 p) {
  vec2 c = floor(p);
  vec2 b = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(finHash(c), finHash(c + vec2(1.0, 0.0)), b.x), mix(finHash(c + vec2(0.0, 1.0)), finHash(c + vec2(1.0, 1.0)), b.x), b.y);
}
vec3 finTiles(vec3 col, vec2 uv, vec2 size, float joint, float grout, float tone, float offset) {
  float row = floor(uv.y / size.y);
  float x = uv.x / size.x + offset * mod(row, 2.0);
  vec2 l = vec2(fract(x) * size.x, fract(uv.y / size.y) * size.y);
${JOINTS}  col *= mix(1.0, mix(1.0 - tone, 1.0 + tone, finHash(vec2(floor(x), row))), fade);
  return mix(col, col * grout, line);
}
`;

const { openPane: OPEN } = CAMPUS_SCAN;
const { rooms: ROOMS, photo: { campus: PANE, homes: HOMES } } = FACADE_LOOK;
const PANE_HEAD = `
${ROOM_PANE}
void finPane(vec2 at, inout vec3 tone) {
  RoomPane pane = roomPane(at, vFinNormal);
  facadePane = pane.seed;
  facadeGlass = 1.0 - 0.6 * pane.blind;
  facadeMirror = roomMirror(pane.blind);
  facadeRoom = pane.seen;
  facadeAwake = pane.awake;
  tone = roomBlind(tone, pane.blind, at.y);
}
vec3 openRoom(vec2 at) {
  vec2 size = vec2(${f(PANE.wide)}, ${f(CITY.levelHeight)});
  vec2 id = floor(at / size);
  float seed = roomHash(id + floor(vFinNormal.xz * 3.0 + 0.5) * 17.0);
  vec3 from = vec3(at - id * size, 0.0);
  vec3 room = vec3(size, ${f(PANE.depth)});
  vec3 hit = roomExit(from, vRoomRay, vec3(0.0), room);
  vec2 lamp = abs(fract(hit.xz / vec2(${OPEN.lamp.slice(0, 2).map(f).join(", ")})) - 0.5) * vec2(${OPEN.lamp.slice(0, 2).map(f).join(", ")});
  float lit = step(size.y - 0.01, hit.y) * (1.0 - smoothstep(${f(OPEN.lamp[2])}, ${f(OPEN.lamp[2] + 0.03)}, lamp.x)) * (1.0 - smoothstep(${f(OPEN.lamp[3])}, ${f(OPEN.lamp[3] + 0.03)}, lamp.y));
  return ${f(OPEN.lamp[4])} * lit + roomPhoto(from, vec3(0.0), room, floor(roomHash(vec2(seed, 7.0)) * ${f(HOMES.count)}), seed < 0.5 ? -1.0 : 1.0);
}`;
const { darkPane: DARK } = CAMPUS_SCAN;
const DARK_CASE = CAMPUS_SCANNED ? `
    if (${DARK.tones.map((hex) => `distance(vColor.rgb, ${v3(hex)}) < 0.002`).join(" || ")}) {
      vec2 darkSize = vec2(${DARK.panel.map(f).join(", ")});
      vec2 darkAt = finUv / darkSize;
      float darkBar = nearLines((0.5 - abs(fract(darkAt) - 0.5)) * darkSize, darkSize, ${f(DARK.bar)}, nearFoot(finUv));
      facadeRoom *= ${f(DARK.see)} * (1.0 - darkBar);
      facadeGlass = 1.0 - darkBar;
      facadeMirror = ${f(DARK.mirror)} * (1.0 - darkBar);
      diffuseColor.rgb = mix(diffuse * vColor.rgb * ${f(PANE.level)} * mix(${DARK.tone.map(f).join(", ")}, finHash(floor(darkAt) + 5.3)), ${v3(DARK.barColor)}, darkBar);
    }` : "";
const OPEN_CASE = CAMPUS_SCANNED ? `
    if (${OPEN.tones.map((hex) => `distance(vColor.rgb, ${v3(hex)}) < 0.002`).join(" || ")}) {
      diffuseColor.rgb = diffuse * vColor.rgb * ${f(PANE.level)};
      facadeRoom = openRoom(vec2(-finUv.x, finUv.y)) * ${f(OPEN.see)};
      facadeGlass = 1.0;
      facadeMirror = ${f(OPEN.mirror)};
    }` : "";
const PANE_CASE = ROOMS ? `if (vFacade.x < -0.5) {
    diffuseColor.rgb = diffuse * vColor.rgb * ${f(PANE.level)};
    finPlain = true;
    finPane(vec2(-finUv.x, finUv.y), diffuseColor.rgb);${DARK_CASE}${OPEN_CASE}
  } else ` : "";

const matchOf = (finish) => finish.colors.map((hex) => `distance(vColor.rgb, ${v3(hex)}) < 0.002`).join(" || ");

const BOND = 0.5;
function tileCase(finish) {
  const { size: [w, h], joint, grout, tone, streak, offset = BOND, flat = NEAR.on, face } = finish;
  return `if (finUpright && (${matchOf(finish)})) {
    diffuseColor.rgb = finTiles(diffuseColor.rgb, finUv, vec2(${f(w)}, ${f(h)}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(offset)});
    ${CAMPUS_SCANNED ? "diffuseColor.rgb = nearAge(diffuseColor.rgb, finUv, 1.0);" : `diffuseColor.rgb *= 1.0 - ${f(streak)} * smoothstep(0.55, 0.9, finNoise(vec2(finUv.x * 2.3, finUv.y * 0.35)));`}
    ${glazed([w, h], joint, offset, "finUv", face)}${flat ? "\n    finPlain = true;" : ""}
  }`;
}

function stoneCase(finish) {
  const { size: [w, h], joint, grout, tone, rise, nosing, dirt } = finish;
  return `if (${matchOf(finish)}) {
    vec2 stoneUv = finUpright ? finUv : finAt.xz;
    diffuseColor.rgb = finTiles(diffuseColor.rgb, stoneUv, vec2(${f(w)}, ${f(h)}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(BOND)});
    diffuseColor.rgb *= 0.94 + 0.12 * finNoise(stoneUv * 3.1);
    ${glazed([w, h], joint, BOND, "stoneUv")}
    if (finUpright) {
      float inRise = fract(finAt.y / ${f(rise)}) * ${f(rise)};
      diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(nosing.color)}, step(${f(rise - nosing.height)}, inRise));
      diffuseColor.rgb *= mix(${f(1 - dirt)}, 1.0, smoothstep(0.0, ${f(rise * 0.4)}, inRise));
    }
  }`;
}

const plainCase = (finish) => `if (${matchOf(finish)}) {
    diffuseColor.rgb = diffuse * vColor.rgb * ${f(finish.level)};
    finPlain = true;${NEAR.on ? "\n    nearShare = 0.0;" : ""}
  }`;
const PLAIN_NORMAL = "normal = finPlain ? nonPerturbedNormal : normalize(mix(normal, nonPerturbedNormal, finCalm));";

const CASES = Object.freeze({ stone: stoneCase, plain: plainCase });
const caseOf = (finish) => (CASES[finish.kind] ?? tileCase)(finish);

export function finishBody(finishes, { gate, at, way, before = "", rest = "" }) {
  return `
bool finPlain = false;
float finCalm = 0.0;
{
  vec3 finAt = ${at};
  vec3 finWay = ${way};
  bool finUpright = abs(finWay.y) < 0.5;
  vec2 finUv = vec2(dot(finAt.xz, normalize(vec2(-finWay.z, finWay.x) + vec2(0.00001))), finAt.y);
  ${NEAR.on ? "nearUv = finUpright ? finUv : nearPlane(finAt, finWay);" : ""}
  if (${gate}) {
    ${before}${finishes.map(caseOf).join(" else ")}${rest}
  }
}
`;
}

const { plain: CALM, stucco: STUCCO } = NEAR.rest;
const REST = NEAR.on ? ` else {
    diffuseColor.rgb = nearAge(mix(diffuseColor.rgb, diffuse * vColor.rgb * ${f(STUCCO)}, ${f(CALM)}), finUv, finUpright ? 1.0 : 0.0);
    finCalm = ${f(CALM)};
    ${facing("paint")}
  }` : "";
const DRESSED = Object.freeze({ gate: "vFacade.x <= 0.0", at: "vFinPos", way: "vFinNormal", before: PANE_CASE, rest: REST });
const GLASS_SHARE = "nearShare *= 1.0 - facadeGlass;";

function withFinishes(material, finishes, near) {
  return extendShader(material, "campus-finishes", (shader) => {
    if (near) shader.uniforms.uNearGrain = near;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const colored = injectAfter(injectAfter(shader.fragmentShader, "#include <clipping_planes_pars_fragment>", `${PLACE}${FINISH_HEAD}${ROOMS ? PANE_HEAD : ""}`), "#include <color_fragment>", finishBody(finishes, DRESSED));
    const finished = near ? nearFinished(injectBefore(nearHeaded(colored), "#include <roughnessmap_fragment>", GLASS_SHARE)) : colored;
    shader.fragmentShader = injectAfter(finished, "#include <normal_fragment_maps>", PLAIN_NORMAL);
  });
}

export function withDressFinishes(facade, textures) {
  const finishes = CITY.campusFinishes;
  const dress = facade.materials[DRESS.wall];
  if (!finishes || !dress) return facade;
  return { ...facade, materials: { ...facade.materials, [DRESS.wall]: withFinishes(dress, finishes, NEAR.on ? nearUniform(textures) : null) } };
}
