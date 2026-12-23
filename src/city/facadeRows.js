// 規則見 docs/技術規範.md 第 9 節第 43 條。
import * as THREE from "three";
import { FACADE } from "./cityConfig.js";
import { ROOF_PATTERN as P } from "./roofKindConfig.js";
import { metalPatch } from "./metalScan.js";
import { METAL_SCANNED } from "./metalScanConfig.js";
import { CLAD_CODE } from "./houseClad.js";
import { ROW, ROW_CODE, UNIT_SALT, VARIANT_SALT } from "./rowLayout.js";

const f = (value) => value.toFixed(3);
const vec3Of = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const vec3List = (name, items) => `const vec3 ${name}[${items.length}] = vec3[${items.length}](${items.join(", ")});`;
const floatList = (name, items) => `const float ${name}[${items.length}] = float[${items.length}](${items.map(f).join(", ")});`;

export const ROW_KEY = ROW ? "rows" : "plain";

function rowHead() {
  if (!ROW) return "";
  return `
${vec3List("ROW_TINTS", ROW.tints.map((tint) => `vec3(${tint.map(f).join(", ")})`))}
${vec3List("ROW_SHUTTERS", ROW.shutterTones.map(vec3Of))}
${vec3List("ROW_SIGNS", ROW.sign.colors.map(vec3Of))}
${floatList("ROW_WIDE", ROW.wide)}
${floatList("ROW_TALL", ROW.tall)}
`;
}

export const ROW_HEAD = `
#define ROW_RHYTHM ${ROW ? 1 : 0}
vec3 facadeSign = vec3(0.0);
${rowHead()}
`;

const R = ROW ?? { pilaster: {}, garage: {}, sign: { colors: [] }, tints: [], shutterTones: [] };

export const ROW_UNIT = `
#if ROW_RHYTHM == 1
float rowCode = mod(floor(vWindow.z + 0.5), ${f(CLAD_CODE)});
float rowUnits = floor(rowCode / ${f(ROW_CODE.units)});
float rowVariant = floor(mod(rowCode, ${f(ROW_CODE.units)}) / ${f(ROW_CODE.flags)});
float rowOn = step(0.5, rowUnits);
float unitWidth = vFacade.x / max(rowUnits, 1.0);
float unitId = floor(vWall.x / unitWidth);
float unitX = fract(vWall.x / unitWidth);
float unitPick = mod(unitId * ${f(UNIT_SALT)} + rowVariant * ${f(VARIANT_SALT)}, ${f(ROW?.wide.length ?? 1)});
float unitRoll = fhash(vec2(unitId * 1.7 + vSeed, 41.0));
if (rowUnits > 1.5) bays = rowUnits * max(1.0, floor(unitWidth / ${f(FACADE.bay)}));
#endif
`;

export const ROW_WALL = `
#if ROW_RHYTHM == 1
if (rowUnits > 1.5) {
  if (cladOn < 0.5) diffuseColor.rgb *= ROW_TINTS[int(mod(unitId * 3.0 + rowVariant * 5.0 + floor(vSeed), ${f(R.tints.length)}))];
  float pilaster = ${f(R.pilaster.width ?? 0)} / unitWidth;
  if (cladOn < 0.5) diffuseColor.rgb *= mix(1.0, ${f(R.pilaster.shade ?? 1)}, max(step(unitX, pilaster), step(1.0 - pilaster, unitX)));
}
#endif
`;

export const ROW_WINDOW = `
#if ROW_RHYTHM == 1
if (rowUnits > 1.5) {
  int unitSize = int(unitPick + 0.5);
  wide = min(${f(R.maxWide ?? 1)}, wide * ROW_WIDE[unitSize]);
  tall = min(${f(R.maxTall ?? 1)}, tall * ROW_TALL[unitSize]);
}
#endif
`;

export const ROW_GROUND = `
#if ROW_RHYTHM == 1
float rowFront = step(${f((R.frontFlag ?? 0) * 0.8)}, vFacade.y) * (1.0 - step(0.5, vFacade.y));
float rowGarage = ground * rowFront * rowOn * step(unitRoll, ${f(R.garage.share ?? 0)});
left = mix(left, ${f(R.garage.left ?? 0)}, rowGarage);
right = mix(right, ${f(R.garage.right ?? 0)}, rowGarage);
low = mix(low, 0.0, rowGarage);
high = mix(high, ${f(R.garage.high ?? 0)}, rowGarage);
door *= 1.0 - rowGarage;
#endif
`;

export const ROW_SHUTTER = `
#if ROW_RHYTHM == 1
shutter = max(mix(shutter, shop * step(unitRoll, ${f(R.shopShutter ?? 0)}), rowOn), rowGarage);
#endif
`;

export const ROW_SHUTTER_TONE = `
#if ROW_RHYTHM == 1
shutterColor = mix(shutterColor, ROW_SHUTTERS[int(mod(unitId * 2.0 + rowVariant + floor(vSeed * 0.37), ${f(R.shutterTones.length)}))] * (0.8 + 0.2 * step(0.5, fract(ly * 24.0))), rowOn);
#endif
`;

export const ROW_HOME = `
#if ROW_RHYTHM == 1
homeWindow *= 1.0 - rowGarage;
#endif
`;

export const ROW_SIGN = `
#if ROW_RHYTHM == 1
{
  float signWidth = rowUnits > 1.5 ? unitWidth : vFacade.x / max(1.0, floor(vFacade.x / ${f(R.unitTarget ?? 1)} + 0.5));
  float signId = floor(vWall.x / signWidth);
  float signX = fract(vWall.x / signWidth);
  float signOn = rowOn * step(0.5, vFacade.y) * step(0.5, storeyId) * step(storeyId, 1.5) * step(fhash(vec2(signId + vSeed * 3.0, 43.0)), ${f(R.sign.share ?? 0)});
  float band = inside(ly, ${f(R.sign.low ?? 0)}, ${f(R.sign.high ?? 0)}) * inside(signX, ${f(R.sign.inset ?? 0)}, ${f(1 - (R.sign.inset ?? 0))});
  float rim = 1.0 - inside(ly, ${f((R.sign.low ?? 0) + (R.sign.rim ?? 0) / 4)}, ${f((R.sign.high ?? 0) - (R.sign.rim ?? 0) / 4)});
  vec3 signTone = mix(ROW_SIGNS[int(mod(signId * 5.0 + floor(vSeed * 0.61), ${f(R.sign.colors.length)}))], vec3(0.92), rim * 0.7);
  diffuseColor.rgb = mix(diffuseColor.rgb, signTone, signOn * band);
  facadeSign = signTone * signOn * band * (1.0 - rim);
}
#endif
`;

export const ROW_GLOW = `
#if ROW_RHYTHM == 1
totalEmissiveRadiance += uNight * facadeSign * ${f(R.sign.glow ?? 0)};
#endif
`;

const SCANNED_ROOF = `
#if ROW_RHYTHM == 1
if (vFacade.x <= 0.0 && vFacade.y < -0.5) {
  if (-vFacade.y < ${f(P.tile.code + 0.5)}) {${metalPatch("diffuseColor.rgb", "vColor.rgb", "tile", "tile", "vWall")}
  } else {${metalPatch("diffuseColor.rgb", "vColor.rgb", "box", "tin", "vWall")}
  }
}
#endif
`;

export const ROOF_LOOK = METAL_SCANNED ? SCANNED_ROOF : `
#if ROW_RHYTHM == 1
if (vFacade.x <= 0.0 && vFacade.y < -0.5) {
  vec3 roofBase = vColor.rgb;
  float roofShade = 1.0;
  if (-vFacade.y < ${f(P.tile.code + 0.5)}) {
    float row = vWall.y / ${f(P.tile.row)};
    float rowId = floor(row);
    float column = vWall.x / ${f(P.tile.column)} + 0.5 * mod(rowId, 2.0);
    float far = clamp(fwidth(row) * 2.0, 0.0, 1.0);
    float near = 1.0 - ${f(P.tile.lip)} * smoothstep(0.72, 1.0, fract(row)) - ${f(P.tile.seam)} * step(fract(column), 0.06);
    near *= 1.0 - ${f(P.tile.spread / 2)} + ${f(P.tile.spread)} * fhash(vec2(floor(column), rowId) + vSeed);
    roofShade = mix(near, ${f(1 - P.tile.lip * 0.14 - P.tile.seam * 0.06)}, far);
  } else {
    float rib = vWall.x / ${f(P.metal.rib)};
    float far = clamp(fwidth(rib) * 1.5, 0.0, 1.0);
    roofShade = mix(${f(1 - P.metal.depth)} + ${f(P.metal.depth)} * sin(rib * 6.2832), ${f(1 - P.metal.depth)}, far);
    float rusty = step(fhash(vec2(vSeed, 31.0)), ${f(P.metal.rust.share)}) * smoothstep(0.5, 0.9, vnoise(vec2(vWall.x * 0.6, vWall.y * 2.5) + vSeed));
    roofBase = mix(roofBase, ${vec3Of(P.metal.rust.color)}, rusty * ${f(P.metal.rust.amount)});
  }
  diffuseColor.rgb = roofBase * roofShade;
}
#endif
`;
