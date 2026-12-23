import { LEAF_LIGHT as L } from "./treeConfig.js";

const f = (value) => value.toFixed(3);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

export const LEAF_WORLD = `
#ifdef USE_INSTANCING
vLeafWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
vLeafWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
`;

export const LEAF_LIGHT_HEAD = `
varying vec3 vLeafWorld;
float leafHash(vec3 p) { return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.72))) * 43758.55); }
`;

export const LEAF_TINT = `
diffuseColor.rgb *= mix(${v3(L.tintCool)}, ${v3(L.tintWarm)}, leafHash(vLeafWorld * ${f(L.tintScale)})) * ${f(L.tintShare)} + ${f(1 - L.tintShare)};
`;

export const leafGlow = (share) => `
#if NUM_DIR_LIGHTS > 0
{
  float behind = pow(clamp(dot(directLight.direction, -normalize(vViewPosition)), 0.0, 1.0), ${f(L.backlitPower)});
  reflectedLight.directDiffuse += diffuseColor.rgb * ${v3(L.throughTint)} * directLight.color * (${f(L.through)} + ${f(L.backlit)} * behind) * RECIPROCAL_PI * (${share});
}
#endif
`;

// 規則見 docs/技術規範.md 第 9 節第 208 條「樹冠底面透光」：太陽照進樹冠後在葉子之間散開的光，不看影子，所以站在樹下抬頭看葉子是透亮的黃綠、不是全黑；跟著太陽亮度走；晚上的下限見第 218 條「貼片」。
export const crownScatterFor = (share) => `
#if NUM_DIR_LIGHTS > 0
{
  float under = smoothstep(${f(L.scatterFrom)}, ${f(L.scatterTo)}, normalize(vLeafWorld - cameraPosition).y);
  reflectedLight.indirectDiffuse += diffuseColor.rgb * ${v3(L.throughTint)} * max(directionalLights[0].color, ${v3(L.scatterNight)}) * RECIPROCAL_PI * mix(${f(L.scatter)}, ${f(L.scatterUnder)}, under) * (${share});
}
#endif
`;

export const crownScatter = crownScatterFor("1.0");

export const LEAF_GLOW = leafGlow("1.0");
