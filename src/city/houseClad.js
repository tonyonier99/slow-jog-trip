import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { HOUSE_CLAD as C } from "./houseCladConfig.js";
import { metalPatch } from "./metalScan.js";
import { METAL_SCANNED } from "./metalScanConfig.js";
import { NEAR } from "./nearSurfaceConfig.js";
import { hash } from "./planMath.js";

const f = (value) => Number(value).toFixed(4);
const DEEPEN = CITY.houseClad?.deepen ?? 1;
const deep = (hex) => (DEEPEN === 1 ? hex : [16, 8, 0].reduce((sum, shift) => sum + (Math.round(((hex >> shift) & 255) * DEEPEN) << shift), 0));
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const array = (type, name, items) => `const ${type} ${name}[${items.length}] = ${type}[${items.length}](${items.join(", ")});`;
const TOTAL = C.fronts.reduce((sum, { share }) => sum + share, 0);
const ON = Boolean(CITY.houseClad);

export const CLAD_CODE = 256;
const SIDE = C.fronts.length + 1;
const DRAWN = C.fronts.filter(({ share }) => share > 0).length;

function frontFor(index) {
  const roll = hash(index, C.salts.front) * TOTAL;
  let passed = 0;
  return C.fronts.findIndex(({ share }) => (passed += share) > roll);
}

function namedClad({ clad: id, cladTone, cladSide, cladToward = null }, index) {
  const front = C.fronts.findIndex((item) => item.id === id);
  const tone = cladTone !== undefined ? deep(cladTone) : id === "tin" ? C.tinTones[Math.floor(hash(index, C.salts.tin) * C.tinTones.length)] : deep(C.fronts[front].body);
  return Object.freeze({ wall: C.wall, tone, code: front + 1, side: typeof cladSide === "number" ? deep(cladSide) : null, toward: cladToward });
}

export function cladOf(named, index) {
  if (!ON || (named && !named.clad)) return null;
  if (typeof named?.clad === "string") return namedClad(named, index);
  const front = frontFor(index);
  const tones = C.sides.tones;
  const side = hash(index, C.salts.side) < C.sides.same ? null : deep(tones[Math.floor(hash(index, C.salts.sideTone) * tones.length)]);
  return Object.freeze({ wall: C.wall, tone: deep(C.fronts[front].body), code: front + 1, side });
}

const TOWARD_LEAST = 0.2;
const looksOut = ({ toward }, { normal }) => Boolean(toward) && normal[0] * toward[0] + normal[1] * toward[1] > TOWARD_LEAST;
export const cladCodeOf = (clad, edge) => (!clad ? 0 : (edge.faces || edge.shop || clad.side === null || looksOut(clad, edge) ? clad.code : SIDE) * CLAD_CODE);
export const cladToneOf = (building, edge) => (building.clad && cladCodeOf(building.clad, edge) === SIDE * CLAD_CODE ? building.clad.side : building.tone);

export const CLAD_KEY = ON ? `-clad${NEAR.on ? "-near" : ""}` : "";

export const CLAD_HEAD = `
float cladOn = 0.0;
float facadeOpening = 0.0;
${ON ? `
${array("vec4", "CLAD_CUT", C.fronts.map(({ size, shift, joint }) => `vec4(${f(size[0])}, ${f(size[1])}, ${f(shift)}, ${f(joint)})`))}
${array("vec3", "CLAD_BODY", C.fronts.map(({ body }) => v3(deep(body))))}
${array("vec3", "CLAD_ACCENT", C.fronts.map(({ accent }) => v3(deep(accent))))}
${array("vec2", "CLAD_STYLE", C.fronts.map(({ style, uneven }) => `vec2(${f(style)}, ${f(uneven)})`))}
` : ""}`;

const { bevel, groove, tilt, rough, jointRough, tone, depth } = NEAR.glaze;
const GLAZE = `
      nearGroove(cladOff, cut.xy * 0.5, cut.w, ${f(bevel)}, ${f(groove)}, ${f(tilt)}, cladTile, cladPixel);
      nearGrit = vec2(${f(tone)}, ${f(depth)});
      nearSheen = mix(mix(${f(rough[0])}, ${f(rough[1])}, fhash(cladTile + 2.2)), ${f(jointRough)}, cladLine);
      nearSheenShare = nearSeen(cladPixel, min(cut.x, cut.y));`;

const PLASTERED = `
  nearSheen = ${f(C.plaster.rough)};
  nearSheenShare = ${f(C.plaster.calm)};`;

const TILED = `
    if (cut.x > 0.0) {
      vec2 cladAt = vWall.xy / cut.xy;
      cladAt.x += cut.z * mod(floor(cladAt.y), 2.0);
      vec2 cladTile = floor(cladAt);
      vec2 cladOff = (fract(cladAt) - 0.5) * cut.xy;
      float cladPixel = length(fwidth(vWall.xy));
      vec2 cladGap = cut.xy * 0.5 - abs(cladOff);
      float cladLine = 1.0 - smoothstep(cut.w * 0.6, cut.w * 1.4, min(cladGap.x, cladGap.y));
      float cladNear = 1.0 - smoothstep(0.25, 0.9, cladPixel / cut.y);
      float cladMean = 1.0 - (1.0 - 2.0 * cut.w / cut.x) * (1.0 - 2.0 * cut.w / cut.y);
      cladTone *= 1.0 + (fhash(cladTile + vSeed) - 0.5) * style.y * 2.0 * cladNear;
      cladTone = mix(cladTone, ${v3(C.jointTone)}, ${f(C.jointMix)} * mix(cladMean, cladLine, cladNear));${NEAR.on ? GLAZE : ""}
    }`;

const ACCENT = `
    float cladUnit = rowUnits > 1.5 ? unitWidth : vFacade.x / max(1.0, floor(vFacade.x / ${f(CITY.houseClad?.unit ?? 1)} + 0.5));
    float cladAcross = fract(vWall.x / cladUnit) * cladUnit;
    float cladUp = fract(vWall.y / ${f(CITY.levelHeight)});
    float cladColumn = step(min(cladAcross, cladUnit - cladAcross), ${f(C.column)}) * step(0.5, mod(style.x, 2.0));
    float cladBand = max(step(cladUp, ${f(C.band.low)}), step(${f(C.band.high)}, cladUp)) * step(1.5, style.x);
    cladTone = mix(cladTone, CLAD_ACCENT[cladId], max(cladColumn, cladBand));`;

const TIN = METAL_SCANNED ? `
    if (cut.x < 0.0) {${metalPatch("cladTone", "cladTone", "box", "tin", "vWall", false)}
    }` : `
    if (cut.x < 0.0) {
      float cladWave = vWall.x / -cut.x * 6.2832;
      float cladFine = 1.0 - smoothstep(0.2, 0.6, fwidth(cladWave) / 6.2832);
      cladTone *= 1.0 - cut.z * (0.5 - 0.5 * cos(cladWave) * cladFine);${NEAR.on ? `
      nearSlope.x += sin(cladWave) * ${f(C.tinSheen.slope)} * cladFine;
      nearSheen = ${f(C.tinSheen.rough)};
      nearSheenShare = 1.0;` : ""}
    }`;

const SOILED = `diffuseColor.rgb = cladTone * mix(1.0, clamp(cladSoil, 0.5, 1.4), ${f(C.soil.share)});`;
const SOIL = `float cladSoil = dot(diffuseColor.rgb / max(vColor.rgb * diffuse, vec3(0.001)), vec3(0.3333)) / ${f(C.soil.mean)};`;

export const CLAD_TRIM = ON
  ? `
if (vFacade.x <= 0.0 && vFacade.y > -0.5 && vWindow.z > ${f(CLAD_CODE - 0.5)}) {
  cladOn = 1.0;
  ${SOIL}
  vec3 cladTone = vColor.rgb;${NEAR.on ? PLASTERED : ""}
  int cladId = int(floor(vWindow.z / ${f(CLAD_CODE)} + 0.001)) - 1;
  if (cladId < ${C.fronts.length} && abs(dot(normalize(vNormal), viewMatrix[1].xyz)) < 0.5) {
    vec4 cut = CLAD_CUT[cladId];
    vec2 style = CLAD_STYLE[cladId];${TILED}
  }
  ${SOILED}
}
`
  : "";

export const CLAD_WALL = ON
  ? `
float cladCode = floor(vWindow.z / ${f(CLAD_CODE)} + 0.001);
if (cladCode > 0.5) {
  cladOn = 1.0;
  ${SOIL}
  vec3 cladTone = vColor.rgb;${NEAR.on ? PLASTERED : ""}
  if (cladCode < ${f(SIDE - 0.5)}) {
    int cladId = int(cladCode + 0.5) - 1;
    float renewed = step(1.5, rowUnits) * step(fhash(vec2(unitId * 2.3 + vSeed, 53.0)), ${f(C.renewed)});
    if (renewed > 0.5) {
      cladId = int(fhash(vec2(unitId * 3.1 + vSeed, 57.0)) * ${f(DRAWN - 0.01)});
      cladTone = CLAD_BODY[cladId];
    }
    vec4 cut = CLAD_CUT[cladId];
    vec2 style = CLAD_STYLE[cladId];${ACCENT}${TILED}${TIN}
  }
  ${SOILED}
}
`
  : "";

export const CLAD_KEEP = ON ? `kept = mix(kept, min(wallLuma, ${f(C.keep.cap)}), cladOn * ${f(C.keep.share)});` : "";
export const CLAD_FLAT = ON && !NEAR.on ? `normal = normalize(mix(normal, nonPerturbedNormal, cladOn * ${f(C.flat)}));` : "";
