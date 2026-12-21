// 規則見 docs/技術規範.md 第 9 節第 82 條（校舍窗下牆、壁柱的磁磚與洗石子面）。
import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { DRESS } from "./dressConfig.js";

const f = (value) => Number(value).toFixed(5);
const v3 = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;

const VERTEX_HEAD = "varying vec3 vFinPos;\nvarying vec3 vFinNormal;";
const VERTEX_BODY = "vFinPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvFinNormal = normalize(mat3(modelMatrix) * objectNormal);";

const HEAD = `
varying vec3 vFinPos;
varying vec3 vFinNormal;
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
  float d = min(min(l.x, size.x - l.x), min(l.y, size.y - l.y));
  float aa = max(length(fwidth(uv)) * 0.6, 0.0004);
  float line = 1.0 - smoothstep(joint - aa, joint + aa, d);
  line = mix(line, 2.0 * joint / size.y, smoothstep(0.35, 1.0, aa / joint));
  float fade = 1.0 - smoothstep(0.25, 0.7, aa / size.y);
  col *= mix(1.0, mix(1.0 - tone, 1.0 + tone, finHash(vec2(floor(x), row))), fade);
  return mix(col, col * grout, line);
}
`;

const matchOf = (finish) => finish.colors.map((hex) => `distance(vColor.rgb, ${v3(hex)}) < 0.002`).join(" || ");

// 見 docs/技術規範.md 第 9 節第 149 條「圖書館北面實牆」：offset 是上下排錯開的比例（磚 0.5、清水模板 0 對縫）；沒設 0.5。
const BOND = 0.5;
function tileCase(finish) {
  const { size: [w, h], joint, grout, tone, streak, offset = BOND, flat = false } = finish;
  return `if (finUpright && (${matchOf(finish)})) {
    diffuseColor.rgb = finTiles(diffuseColor.rgb, finUv, vec2(${f(w)}, ${f(h)}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(offset)});
    diffuseColor.rgb *= 1.0 - ${f(streak)} * smoothstep(0.55, 0.9, finNoise(vec2(finUv.x * 2.3, finUv.y * 0.35)));${flat ? "\n    finPlain = true;" : ""}
  }`;
}

function stoneCase(finish) {
  const { size: [w, h], joint, grout, tone, rise, nosing, dirt } = finish;
  return `if (${matchOf(finish)}) {
    vec2 stoneUv = finUpright ? finUv : vFinPos.xz;
    diffuseColor.rgb = finTiles(diffuseColor.rgb, stoneUv, vec2(${f(w)}, ${f(h)}), ${f(joint)}, ${f(grout)}, ${f(tone)}, ${f(BOND)});
    diffuseColor.rgb *= 0.94 + 0.12 * finNoise(stoneUv * 3.1);
    if (finUpright) {
      float inRise = fract(vFinPos.y / ${f(rise)}) * ${f(rise)};
      diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(nosing.color)}, step(${f(rise - nosing.height)}, inRise));
      diffuseColor.rgb *= mix(${f(1 - dirt)}, 1.0, smoothstep(0.0, ${f(rise * 0.4)}, inRise));
    }
  }`;
}

// 見 docs/技術規範.md 第 9 節第 149 條「玻璃近看像粉刷」：plain 把牆面貼圖的顆粒拿掉，只留頂點色乘固定亮度。
const plainCase = (finish) => `if (${matchOf(finish)}) {
    diffuseColor.rgb = diffuse * vColor.rgb * ${f(finish.level)};
    finPlain = true;
  }`;
const PLAIN_NORMAL = "if (finPlain) normal = nonPerturbedNormal;";

const CASES = Object.freeze({ stone: stoneCase, plain: plainCase });
const caseOf = (finish) => (CASES[finish.kind] ?? tileCase)(finish);

function body(finishes) {
  return `
bool finPlain = false;
if (vFacade.x <= 0.0) {
  bool finUpright = abs(vFinNormal.y) < 0.5;
  vec2 finUv = vec2(dot(vFinPos.xz, normalize(vec2(-vFinNormal.z, vFinNormal.x) + vec2(0.00001))), vFinPos.y);
  ${finishes.map(caseOf).join(" else ")}
}
`;
}

function withFinishes(material, finishes) {
  return extendShader(material, "campus-finishes", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", VERTEX_HEAD), "#include <begin_vertex>", VERTEX_BODY);
    const colored = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", HEAD), "#include <color_fragment>", body(finishes));
    shader.fragmentShader = injectAfter(colored, "#include <normal_fragment_maps>", PLAIN_NORMAL);
  });
}

export function withDressFinishes(facade) {
  const finishes = CITY.campusFinishes;
  const dress = facade.materials[DRESS.wall];
  if (!finishes || !dress) return facade;
  return { ...facade, materials: { ...facade.materials, [DRESS.wall]: withFinishes(dress, finishes) } };
}
