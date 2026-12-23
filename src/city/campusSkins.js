// 規則見 docs/技術規範.md 第 9 節第 85 條（各棟大樓牆面依頂點色換成自己的牆色、分割、樓層線、窗框、女兒牆、落水管；不多一次繪製）。
import * as THREE from "three";
import { extendShader, injectAfter, injectBefore, injectInstead } from "../shaderInject.js";
import { CITY, FACADE } from "./cityConfig.js";
import { WALL_STREAK } from "./facadeMaterial.js";
import { TRIM_STREAK } from "./facadeWeather.js";
import { HALL_WEAR } from "./campusSkinConfig.js";
import { LINE_GLSL, NEAR_TINT, facing, glazed, nearFinished, nearHeaded, nearUniform } from "./nearSurface.js";
import { NEAR } from "./nearSurfaceConfig.js";
import { CAMPUS_LINES, CAMPUS_SCANNED } from "./campusScanConfig.js";

const f = (value) => Number(value).toFixed(5);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const LEVEL = f(CITY.levelHeight);
const FRAME_LINE = "vec3 frame = mix(vec3(0.16), vec3(0.78), mod(vWindow.z, 2.0));";

// 見 docs/技術規範.md 第 9 節第 95 條「一樓貼圖不拉伸」：牆的貼圖、磁磚分割與表面顆粒用換算後的實際高度（頂點 y），樓層線、窗仍用 vWall；沒換算的牆 y 與 uv 相同，結果不變。
const VERTEX_HEAD = "varying float vSkinY;";
// 見 docs/技術規範.md 第 9 節第 184 條「第二輪：零件磚縫」：零件沒有牆面座標，磚縫的橫向座標取面朝向的那一軸。
const VERTEX_SIDE_HEAD = "varying float vSkinU;";
const VERTEX_SIDE_BODY = "vSkinU = abs(normal.x) > abs(normal.z) ? transformed.z : transformed.x;";
const VERTEX_BODY = `vSkinY = transformed.y;
if (aFacade.x > 0.0) {
  float skinRise = (transformed.y - uv.y) * uTile;
  vMapUv.y += skinRise * mapTransform[1][1];
  vNormalMapUv.y += skinRise * normalMapTransform[1][1];
  vRoughnessMapUv.y += skinRise * roughnessMapTransform[1][1];
}`;

const JOINTS = CAMPUS_LINES ? `  vec2 px = nearFoot(uv);
  float line = nearLines(min(l, size - l), size, joint, px);
  float fade = nearWhole(px, size);
` : `  float d = min(min(l.x, size.x - l.x), min(l.y, size.y - l.y));
  float aa = max(length(fwidth(uv)) * 0.6, 0.0004);
  float line = 1.0 - smoothstep(joint - aa, joint + aa, d);
  line = mix(line, 2.0 * joint / min(size.x, size.y), smoothstep(0.35, 1.0, aa / joint));
  float fade = 1.0 - smoothstep(0.25, 0.7, aa / size.y);
`;
const HEAD = `${LINE_GLSL}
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
${JOINTS}  col *= mix(1.0, mix(1.0 - tone, 1.0 + tone, skinHash(vec2(floor(x), row))), fade);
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

// 見 docs/技術規範.md 第 9 節第 184 條「第二輪：零件磚縫」：方磚（tile.bold）遠看磚縫至少留 wide 個取樣寬，格子縮到 fade 以內才淡掉。
const BLOCKS = `
vec3 skinBlocks(vec3 col, vec2 uv, vec2 size, float joint, float grout, float tone, vec3 bold) {
  vec2 l = fract(uv / size) * size;
  float aa = max(length(fwidth(uv)) * 0.5, 0.0004);
  vec2 d = min(l, size - l);
  float wide = max(joint, aa * bold.x);
  float line = 1.0 - smoothstep(wide - aa, wide + aa * 0.5, min(d.x, d.y));
  float seen = 1.0 - smoothstep(bold.y, bold.z, aa / size.y);
  line = mix(4.0 * joint / size.y, line, seen);
  col *= mix(1.0, mix(1.0 - tone, 1.0 + tone, skinHash(floor(uv / size))), seen);
  return mix(col, col * grout, min(line, 1.0));
}`;
const tiled = (from, u, { size, joint, grout, tone, offset, bold }) => (bold
  ? `skinBlocks(${from}, vec2(${u}, vSkinY), vec2(${f(size[0])}, ${f(size[1])}), ${f(joint)}, ${f(grout)}, ${f(tone)}, vec3(${bold.map(f).join(", ")}))`
  : `skinTiles(${from}, vec2(${u}, vSkinY), vec2(${f(size[0])}, ${f(size[1])}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(offset)})`);

const matchOf = (skin) => skin.tones.map((hex) => `distance(vColor.rgb, ${v3(hex)}) < 0.002`).join(" || ");

const tilePart = ({ tile }) =>
  tile ? `c = ${tiled("c", "vWall.x", tile)};\n    ${glazed(tile.size, tile.joint, tile.offset ?? 0, "vec2(vWall.x, vSkinY)", tile.face)}` : facing("paint");

// 見 docs/技術規範.md 第 9 節第 216 條「雨痕」。
const wornPart = (tone, u) => (CAMPUS_SCANNED ? `${tone} = nearAge(${tone}, vec2(${u}, vSkinY), step(abs(nearFacing(vNormal).y), 0.5));` : "");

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
    ${wornPart("c", "vWall.x")}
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
const partTile = ({ base, tile }) => `
    diffuseColor.rgb = ${tiled(v3(base), "vSkinU", tile)};
    ${glazed(tile.size, tile.joint, tile.offset ?? 0, "vec2(vSkinU, vSkinY)", tile.face)}
    ${wornPart("diffuseColor.rgb", "vSkinU")}
    skinHit = 1.0;
    ${sunPart()}`;
const modelCase = (part) => `if (${matchOf(part)}) {
    skinLift = ${f(part.lift)};${part.tile ? partTile(part) : ""}
  }`;
const PART_TILES = Boolean(CITY.hallModelLifts?.some(({ tile }) => tile));
const modelPart = (lifts) => (lifts?.length ? `else {\n  ${lifts.map(modelCase).join(" else ")}\n}` : "");

// 有窗格的牆沒自己的牆面、但顏色在零件磁磚清單裡：只補磁磚縫，底色不動，粗粉刷貼圖收掉。見 docs/技術規範.md 第 9 節第 210 條。
const sameTile = (part) => `if (${matchOf(part)}) {
    diffuseColor.rgb = ${tiled(`mix(diffuseColor.rgb, diffuse * vColor.rgb * ${f(NEAR.rest.stucco)}, ${f(NEAR.rest.plain)})`, "vWall.x", part.tile)};
    ${glazed(part.tile.size, part.tile.joint, part.tile.offset ?? 0, "vec2(vWall.x, vSkinY)", part.tile.face)}
    ${wornPart("diffuseColor.rgb", "vWall.x")}
  }`;
const wallTiles = NEAR.on ? (CITY.hallModelLifts ?? []).filter(({ tile }) => tile && !tile.bold) : [];

const body = (skins) => `
if (vFacade.x > 0.0) {
  float top = vFacade.z * ${LEVEL};
  float sy = mod(vWall.y, ${LEVEL});
  ${[...skins.map(caseOf), ...wallTiles.map(sameTile)].join(" else ")}
} ${modelPart(CITY.hallModelLifts)}
`;

const LIFT = "diffuseColor.rgb *= mix(skinLift, 1.0, facadeGlass);";

// 見 docs/技術規範.md 第 9 節第 145 條「白牆直條紋」。
const softened = (fragment, streak) => injectInstead(fragment, streak, `${CAMPUS_SCANNED ? "(1.0 - max(nearAged, skinHit))" : `mix(1.0, ${f(HALL_WEAR.streakShare)}, skinHit)`} * ${streak}`);
const softStreak = (fragment) => (PART_TILES || CAMPUS_SCANNED ? softened(softened(fragment, WALL_STREAK), TRIM_STREAK) : softened(fragment, WALL_STREAK));

// 牆面座標換成公尺：有窗格的牆用牆上的位置，認色套磁磚的零件用面朝向的那一軸，其他用世界座標。
const NEAR_BASE = "nearUv = nearPlane(nearWorld(), nearFacing(vNormal));\nnearShare = 1.0 - facadeGlass;";
const NEAR_WALL = `if (vFacade.x > 0.0) nearUv = vec2(vWall.x, vSkinY);${PART_TILES ? "\nelse if (skinHit > 0.5) nearUv = vec2(vSkinU, vSkinY);" : ""}`;
const nearPlaced = (fragment) => (fragment.includes(NEAR_TINT) ? injectBefore(fragment, NEAR_TINT, NEAR_WALL) : injectBefore(fragment, "#include <roughnessmap_fragment>", `${NEAR_BASE}\n${NEAR_WALL}`));

function withSkins(material, skins, near) {
  return extendShader(material, "campus-skins", (shader) => {
    if (near) shader.uniforms.uNearGrain = near;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", PART_TILES ? `${VERTEX_HEAD}\n${VERTEX_SIDE_HEAD}` : VERTEX_HEAD), "#include <begin_vertex>", PART_TILES ? `${VERTEX_BODY}\n${VERTEX_SIDE_BODY}` : VERTEX_BODY);
    let fragment = injectAfter(shader.fragmentShader, "#include <common>", PART_TILES ? `${VERTEX_SIDE_HEAD}${HEAD}${BLOCKS}` : HEAD);
    fragment = injectAfter(fragment, "#include <color_fragment>", body(skins));
    fragment = injectInstead(fragment, FRAME_LINE, `${FRAME_LINE}\nif (skinFrame.x >= 0.0) frame = skinFrame;`);
    fragment = softStreak(injectAfter(fragment, "#include <alphahash_fragment>", LIFT));
    if (near) fragment = nearFinished(nearHeaded(nearPlaced(fragment)));
    shader.fragmentShader = CITY.hallSun ? injectAfter(fragment, "#include <lights_fragment_end>", SUN) : fragment;
  });
}

export function withHallSkins(facade, textures) {
  const skins = CITY.hallSkins;
  if (!skins) return facade;
  const near = NEAR.on ? nearUniform(textures) : null;
  const materials = Object.fromEntries(Object.entries(facade.materials).map(([name, material]) => [name, withSkins(material, skins, near)]));
  return { ...facade, materials };
}
