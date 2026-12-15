import { extendShader, injectAfter } from "../shaderInject.js";
import { BANK_WEAR as W } from "./qijiaochuanLook.js";

const f = (value) => value.toFixed(4);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

const HEAD = `
varying float vBankY;
varying float vBankUp;
float bankHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bankNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(bankHash(cell), bankHash(cell + vec2(1.0, 0.0)), blend.x), mix(bankHash(cell + vec2(0.0, 1.0)), bankHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
float bankWet = 0.0;
vec3 bankStones(vec2 p) {
  vec2 cell = floor(p);
  vec2 inner = fract(p);
  float nearest = 8.0;
  float second = 8.0;
  float pick = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 r = g + vec2(bankHash(cell + g), bankHash(cell + g + 7.3)) * 0.8 + 0.1 - inner;
      float d = dot(r, r);
      if (d < nearest) { second = nearest; nearest = d; pick = bankHash(cell + g + 3.1); }
      else if (d < second) { second = d; }
    }
  }
  return vec3(sqrt(second) - sqrt(nearest), pick, sqrt(nearest));
}
`;

const tideLines = (waterline) => W.tideLines.map((rise) => `bankTide += 1.0 - smoothstep(0.0, ${f(W.tideWidth)}, abs(y - ${f(waterline + rise)} - bankRag * 0.4));`).join("\n");

const body = (tile, waterline, top) => `
{
  vec2 m = vMapUv * ${f(tile)};
  float y = vBankY;
  float near = 1.0 - smoothstep(${f(W.fade[0])}, ${f(W.fade[1])}, length(vViewPosition));
  float stoneZone = (1.0 - smoothstep(${f(waterline + W.stone.band)} - 0.06, ${f(waterline + W.stone.band)} + 0.06, y + (bankNoise(vec2(m.x * 0.8, 2.0)) - 0.5) * 0.3)) * smoothstep(0.2, 0.4, vBankUp);
  vec3 laid = bankStones(vec2(m.x, y) / vec2(${f(W.stone.size[0])}, ${f(W.stone.size[1])}));
  float mortar = 1.0 - smoothstep(0.0, ${f(W.stone.mortar)}, laid.x);
  vec3 stoneTone = mix(${f(W.stone.tone[0])}, ${f(W.stone.tone[1])}, laid.y) * mix(vec3(1.0), ${v3(W.stone.warm)}, bankHash(vec2(laid.y, 9.0))) * (1.0 - ${f(W.stone.bulge)} * smoothstep(0.2, 0.6, laid.z));
  float toJoint = abs(fract(m.x / ${f(W.panel)} + 0.5) - 0.5) * ${f(W.panel)} + stoneZone * ${f(W.panel)};
  float joint = 1.0 - smoothstep(0.0, ${f(W.joint)}, toJoint);
  diffuseColor.rgb *= 1.0 - ${f(W.jointDepth)} * joint * near;
  diffuseColor.rgb *= mix(${f(W.panelTone[0])}, ${f(W.panelTone[1])}, bankHash(vec2(floor(m.x / ${f(W.panel)}), 3.0)));
  diffuseColor.rgb *= mix(${f(W.blotch.tone[0])}, ${f(W.blotch.tone[1])}, bankNoise(vec2(m.x, y) * ${f(W.blotch.scale)}));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * stoneTone * (1.0 - ${f(W.stone.mortarDepth)} * mortar * mix(0.5, 1.0, near)), stoneZone);
  float bankRag = (bankNoise(vec2(m.x * 0.6, 1.0)) - 0.5) * ${f(W.wetRag)};
  float wetTop = ${f(waterline + W.wetBand)} + bankRag;
  bankWet = 1.0 - smoothstep(wetTop - 0.06, wetTop + 0.06, y);
  diffuseColor.rgb *= mix(vec3(1.0), ${v3(W.wetTone)}, bankWet);
  float bankTide = 0.0;
  ${tideLines(waterline)}
  diffuseColor.rgb *= 1.0 - ${f(W.tideDepth)} * min(bankTide, 1.0) * (1.0 - bankWet);
  float mossField = bankNoise(vec2(m.x, y) * ${f(W.moss.scale)}) * 0.65 + bankNoise(vec2(m.x, y) * ${f(W.moss.scale * 3.1)}) * 0.35;
  float mossZone = max(1.0 - smoothstep(${f(waterline)}, ${f(waterline + W.moss.reach)}, y), ${f(W.moss.joint)} * (1.0 - smoothstep(0.0, ${f(W.joint * 6)}, toJoint)));
  float moss = smoothstep(${f(W.moss.from)}, ${f(W.moss.to)}, mossField) * mossZone;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(W.moss.color)} * (0.7 + 0.6 * bankNoise(m * 2.3)), moss * ${f(W.moss.strength)});
  float streak = smoothstep(${f(W.streak.from)}, ${f(W.streak.to)}, bankNoise(vec2(m.x * ${f(W.streak.along)}, y * ${f(W.streak.down)})));
  float fromTop = smoothstep(${f(top - W.streak.reach)}, ${f(top)}, y);
  diffuseColor.rgb *= 1.0 - ${f(W.streak.depth)} * streak * fromTop;
}
`;

export function withBankWear(material, { tile, waterline, top }) {
  return extendShader(material, "bank-wear", (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying float vBankY;\nvarying float vBankUp;"), "#include <begin_vertex>", "vBankY = (modelMatrix * vec4(transformed, 1.0)).y;\nvBankUp = abs(normalize(mat3(modelMatrix) * objectNormal).y);");
    const head = injectAfter(shader.fragmentShader, "#include <common>", HEAD);
    const coloured = injectAfter(head, "#include <color_fragment>", body(tile, waterline, top));
    shader.fragmentShader = injectAfter(coloured, "#include <roughnessmap_fragment>", `roughnessFactor *= mix(1.0, ${f(W.wetRough)}, bankWet);`);
  });
}
