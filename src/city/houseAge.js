// 規則見 docs/技術規範.md 第 9 節第 69 條（髒污與歲月：每棟程度不同，只在有房子零件組的地圖）。
import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { WEAR as W } from "./houseFrontConfig.js";

const ON = Boolean(CITY.houseKit);
const f = (value) => value.toFixed(4);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const LEVEL = f(CITY.levelHeight);
const AGE = `mix(${f(W.age[0])}, ${f(W.age[1])}, fhash(vec2(vSeed, 71.0)))`;

export const AGE_SILL = ON
  ? `
{
  float belowOwn = step(ly, low - 0.035);
  float drop = mix(1.0 + low - ly, low - ly, belowOwn) * ${LEVEL};
  float hasSill = mix(step(storeyId + 1.5, vFacade.z), 1.0 - ground, belowOwn);
  float column = inside(lx, left + 0.03, right - 0.03) * (1.0 - inside(ly, low - 0.035, high));
  float runs = smoothstep(0.35, 0.8, vnoise(vec2(vWall.x * ${f(W.sill.columns)}, storeyId * 5.3 + vSeed * 2.0)));
  diffuseColor.rgb *= 1.0 - ${f(W.sill.depth)} * ${AGE} * column * hasSill * runs * exp(-drop / ${f(W.sill.reach)});
}
`
  : "";

const BASE = `
{
  float age = ${AGE};
  float rag = (vnoise(vec2(vWall.x * 1.7, vSeed * 3.0)) - 0.5) * ${f(W.base.rag)};
  float base = 1.0 - smoothstep(0.0, ${f(W.base.height)}, vWall.y + rag);
  diffuseColor.rgb *= 1.0 - ${f(W.base.depth)} * age * base;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${v3(W.base.moss)}, base * age * 0.6 * step(0.55, fhash(vec2(vSeed, 73.0))));
}
`;

const REPAINT = `
{
  vec2 block = floor(vWall.xy * 2.0) * 0.5;
  float patchArea = step(${f(W.repaint.share)}, vnoise(block * 0.35 + vSeed * 3.0));
  diffuseColor.rgb *= mix(vec3(1.0), vec3(${W.repaint.tint.map(f).join(", ")}), patchArea);
}
`;

// 見 docs/技術規範.md 第 9 節第 145 條「白牆像素斑」：城市設 houseAge.tilesGone 為 false 就不畫掉磚；沒設照舊。
const TILES_GONE = CITY.houseAge?.tilesGone ?? true;
const [COLUMNS, ROWS] = W.tiles.grid;
const MISSING = `
{
  float row = floor(vWall.y * ${f(ROWS)});
  vec2 cell = vec2(floor(vWall.x * ${f(COLUMNS)} + mod(row, 2.0) * 0.5), row);
  float cluster = step(${f(W.tiles.cluster)}, vnoise(vWall.xy * 0.9 + vSeed * 5.0));
  float gone = cluster * step(${f(W.tiles.gap)}, fhash(cell + vSeed));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(W.tiles.mortar)} * (0.8 + 0.3 * vnoise(vWall.xy * 9.0)), gone);
}
`;

function wallOnly(body) {
  return `
if (vFacade.x > 0.0 && vFacade.y >= 0.0 && facadeGlass < 0.5) {
${body}
}
`;
}

export function houseAgeOf(name) {
  if (!ON) return { glsl: "", key: "" };
  const tiles = TILES_GONE && W.tiles.walls.includes(name);
  const parts = [BASE, `if (cladOn < 0.5) {${W.repaint.walls.includes(name) ? REPAINT : ""}${tiles ? MISSING : ""}}`];
  return { glsl: wallOnly(parts.join("\n")), key: `-age${W.repaint.walls.includes(name) ? "r" : ""}${tiles ? "t" : ""}` };
}
