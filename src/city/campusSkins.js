// 規則見 docs/技術規範.md 第 9 節第 85 條（各棟大樓牆面依頂點色換成自己的牆色、分割、樓層線、窗框、女兒牆、落水管；不多一次繪製）。
import * as THREE from "three";
import { extendShader, injectAfter, injectInstead } from "../shaderInject.js";
import { CITY, FACADE } from "./cityConfig.js";
import { WALL_STREAK } from "./facadeMaterial.js";
import { HALL_WEAR } from "./campusSkinConfig.js";

const f = (value) => Number(value).toFixed(5);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const LEVEL = f(CITY.levelHeight);
const FRAME_LINE = "vec3 frame = mix(vec3(0.16), vec3(0.78), mod(vWindow.z, 2.0));";

// 見 docs/技術規範.md 第 9 節第 95 條「一樓貼圖不拉伸」：牆的貼圖、磁磚分割與表面顆粒用換算後的實際高度（頂點 y），樓層線、窗仍用 vWall；沒換算的牆 y 與 uv 相同，結果不變。
const VERTEX_HEAD = "varying float vSkinY;";
const VERTEX_BODY = `vSkinY = transformed.y;
if (aFacade.x > 0.0) {
  float skinRise = (transformed.y - uv.y) * uTile;
  vMapUv.y += skinRise * mapTransform[1][1];
  vNormalMapUv.y += skinRise * normalMapTransform[1][1];
  vRoughnessMapUv.y += skinRise * roughnessMapTransform[1][1];
}`;

const HEAD = `
varying float vSkinY;
float skinLift = 1.0;
float skinHit = 0.0;
vec3 skinFrame = vec3(-1.0);
vec3 skinSun = vec3(1.0);
float skinHash(vec2 p) { return fract(sin(dot(p, vec2(269.5, 183.3))) * 43758.5453); }
vec3 skinTiles(vec3 col, vec2 uv, vec2 size, float joint, float grout, float tone, float offset) {
  float row = floor(uv.y / size.y);
  float x = uv.x / size.x + offset * mod(row, 2.0);
  vec2 l = vec2(fract(x) * size.x, fract(uv.y / size.y) * size.y);
  float d = min(min(l.x, size.x - l.x), min(l.y, size.y - l.y));
  float aa = max(length(fwidth(uv)) * 0.6, 0.0004);
  float line = 1.0 - smoothstep(joint - aa, joint + aa, d);
  line = mix(line, 2.0 * joint / min(size.x, size.y), smoothstep(0.35, 1.0, aa / joint));
  float fade = 1.0 - smoothstep(0.25, 0.7, aa / size.y);
  col *= mix(1.0, mix(1.0 - tone, 1.0 + tone, skinHash(vec2(floor(x), row))), fade);
  return mix(col, col * grout, line);
}
float skinGrain(vec2 uv) {
  float aa = length(fwidth(uv));
  return mix(skinHash(floor(uv * 40.0)) - 0.5, 0.0, smoothstep(0.01, 0.05, aa));
}
float skinPipe(float x, float bayWidth, float every, float width) {
  float span = bayWidth * every;
  float u = fract(x / span) * span;
  float d = min(u, span - u);
  float aa = max(fwidth(x), 0.002);
  return 1.0 - smoothstep(width * 0.5 - aa, width * 0.5 + aa, d);
}
`;

const matchOf = (skin) => skin.tones.map((hex) => `distance(vColor.rgb, ${v3(hex)}) < 0.002`).join(" || ");

const tilePart = ({ tile }) =>
  tile ? `c = skinTiles(c, vec2(vWall.x, vSkinY), vec2(${f(tile.size[0])}, ${f(tile.size[1])}), ${f(tile.joint)}, ${f(tile.grout)}, ${f(tile.tone)}, ${f(tile.offset)});` : "";

const bandPart = ({ band }) =>
  band ? `c = mix(c, ${v3(band.color)} * mix(${f(band.shade)}, 1.0, step(${f(band.height * 0.25)}, sy)), step(sy, ${f(band.height)}) * step(${LEVEL} * 0.5, vWall.y) * step(vWall.y, top));` : "";

function parapetPart({ parapet }) {
  if (!parapet) return "";
  const { color, coping, copingHeight, stain, reach } = parapet;
  return `if (vFacade.z > 0.5) {
    float above = vWall.y - top;
    c = mix(c, ${v3(color)}, step(0.0, above));
    c = mix(c, ${v3(coping)}, step(${f(FACADE.parapet - copingHeight)}, above));
    c *= 1.0 - ${f(stain)} * step(above, 0.0) * exp(above / ${f(reach)}) * (0.5 + 0.5 * skinHash(vec2(floor(vWall.x * 1.3), 7.0)));
  }`;
}

function pipePart({ pipes }) {
  if (!pipes) return "";
  return `{
    float bayWidth = vFacade.x / max(floor(vFacade.x / ${f(FACADE.bay)}), 1.0);
    float pipe = skinPipe(vWall.x, bayWidth, ${f(pipes.every)}, ${f(pipes.width)}) * step(vWall.y, top + ${f(FACADE.parapet)});
    float shade = skinPipe(vWall.x - ${f(pipes.width)}, bayWidth, ${f(pipes.every)}, ${f(pipes.width)}) * (1.0 - pipe);
    c = mix(c, ${v3(pipes.color)}, pipe);
    c *= 1.0 - ${f(1 - pipes.shadow)} * shade;
  }`;
}

function plinthPart({ plinth, lift }) {
  if (!plinth) return "";
  const { height, color, lip, lipShade, grain } = plinth;
  return `{
    float foot = step(vWall.y, ${f(height)});
    vec3 stone = ${v3(color)} / ${f(lift)} * (1.0 + ${f(grain)} * (skinHash(floor(vec2(vWall.x, vSkinY) * 30.0)) - 0.5));
    c = mix(c, stone, foot);
    c *= 1.0 - ${f(1 - lipShade)} * step(${f(height - lip)}, vWall.y) * foot;
  }`;
}

// 見 docs/技術規範.md 第 9 節第 118 條「立面色相」：CITY.hallSun（rgb 倍數）只乘在對到的那幾棟牆面的直射日光上，沒設照舊。
const sunPart = () => (CITY.hallSun ? `skinSun = vec3(${CITY.hallSun.map(f).join(", ")});` : "");
const SUN = "reflectedLight.directDiffuse *= mix(skinSun, vec3(1.0), facadeGlass);";

function caseOf(skin) {
  return `if (${matchOf(skin)}) {
    float texL = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) / max(dot(diffuse * vColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0001);
    vec3 c = ${v3(skin.base)} * mix(1.0, texL, ${f(skin.keep)});
    c *= 1.0 + ${f(skin.grain)} * skinGrain(vec2(vWall.x, vSkinY));
    ${tilePart(skin)}
    ${bandPart(skin)}
    ${parapetPart(skin)}
    ${pipePart(skin)}
    ${plinthPart(skin)}
    diffuseColor.rgb = c;
    skinFrame = ${v3(skin.frame)};
    skinLift = ${f(skin.lift)};
    skinHit = 1.0;
    ${sunPart()}
  }`;
}

// 見 docs/技術規範.md 第 9 節第 145 條「圖書館北面」：CITY.hallModelLifts 給沒有牆面座標的零件（柱、上框）認色提亮；沒設不產生。
const modelCase = ({ tones, lift }) => `if (${matchOf({ tones })}) skinLift = ${f(lift)};`;
const modelPart = (lifts) => (lifts?.length ? `else {\n  ${lifts.map(modelCase).join(" else ")}\n}` : "");

const body = (skins) => `
if (vFacade.x > 0.0) {
  float top = vFacade.z * ${LEVEL};
  float sy = mod(vWall.y, ${LEVEL});
  ${skins.map(caseOf).join(" else ")}
} ${modelPart(CITY.hallModelLifts)}
`;

const LIFT = "diffuseColor.rgb *= mix(skinLift, 1.0, facadeGlass);";

// 見 docs/技術規範.md 第 9 節第 145 條「白牆直條紋」。
const softStreak = (fragment) => injectInstead(fragment, WALL_STREAK, `mix(1.0, ${f(HALL_WEAR.streakShare)}, skinHit) * ${WALL_STREAK}`);

function withSkins(material, skins) {
  return extendShader(material, "campus-skins", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    let fragment = injectAfter(shader.fragmentShader, "#include <common>", HEAD);
    fragment = injectAfter(fragment, "#include <color_fragment>", body(skins));
    fragment = injectInstead(fragment, FRAME_LINE, `${FRAME_LINE}\nif (skinFrame.x >= 0.0) frame = skinFrame;`);
    fragment = softStreak(injectAfter(fragment, "#include <alphahash_fragment>", LIFT));
    shader.fragmentShader = CITY.hallSun ? injectAfter(fragment, "#include <lights_fragment_end>", SUN) : fragment;
  });
}

export function withHallSkins(facade) {
  const skins = CITY.hallSkins;
  if (!skins) return facade;
  const materials = Object.fromEntries(Object.entries(facade.materials).map(([name, material]) => [name, withSkins(material, skins)]));
  return { ...facade, materials };
}
