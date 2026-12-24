import * as THREE from "three";
import { CAMPUS_LINES } from "../city/campusScanConfig.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { fairMaterials } from "./mosFairFace.js";
import { MOS_TEXTURED } from "./mosSideLooks.js";
import { shopArtMaterial } from "./mosShopArt.js";
import { MOS_GLASS_PANE, MOS_TILES } from "./mosShopLooksConfig.js";

const f = (value) => value.toFixed(4);

function tileMaterial(base, { look, size: [wide, long], joint, stagger, tones, joints, far, band, seed }, key) {
  const ladder = tones.reduce((code, [share, level], index) => `${code}${index ? " : " : ""}${index < tones.length - 1 ? `roll < ${f(tones.slice(0, index + 1).reduce((sum, [part]) => sum + part, 0))} ? ${f(level)}` : f(level)}`, "");
  const mean = tones.reduce((sum, [share, level]) => sum + share * level, 0);
  const banded = band ? `if (mod(id.y, ${f(band.every)}) < ${f(band.wide)}) tone = ${f(band.level)} * (0.9 + 0.2 * roll);` : "";
  return extendShader(base, `mos-tile-${key}`, (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <map_fragment>", `
{
  vec2 tileUv = vMapUv * ${f(look.meters)} / vec2(${f(wide)}, ${f(long)});
  tileUv.x += ${f(stagger)} * mod(floor(tileUv.y), 2.0);
  vec2 spread = fwidth(tileUv);
  vec2 id = floor(tileUv);
  float roll = fract(sin(dot(mod(id, 512.0), vec2(12.9898, 78.233)) + ${f(seed)}) * 43758.5453);
  float tone = ${ladder};
  tone *= 0.93 + 0.14 * fract(roll * 37.0);
  ${banded}
  vec2 edge = 0.5 - abs(fract(tileUv) - 0.5);
  vec2 gap = vec2(${f(joint / 2)}) / vec2(${f(wide)}, ${f(long)});
  vec2 line = (1.0 - smoothstep(gap, gap + max(spread, vec2(0.002)), edge)) * (1.0 - smoothstep(vec2(0.35), vec2(0.8), spread));
  float near = 1.0 - smoothstep(${f(far[0])}, ${f(far[1])}, max(spread.x, spread.y));
  diffuseColor.rgb *= mix(${f(mean)}, tone, near);
  diffuseColor.rgb *= mix(1.0, ${f(joints)}, max(line.x, line.y));
}`);
  });
}

function shopGlass() {
  const { color, roughness, metalness, clear, edge, power } = MOS_GLASS_PANE;
  const base = new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent: true, opacity: 1, depthWrite: false });
  return extendShader(base, "mos-shop-glass", (shader) => {
    shader.fragmentShader = injectAfter(shader.fragmentShader, "#include <color_fragment>", `diffuseColor.a = mix(${f(clear)}, ${f(edge)}, pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), ${f(power)}));`);
  });
}

export const mosShopMaterials = (makeLook) => (CAMPUS_LINES ? [
  ...fairMaterials(makeLook, MOS_TEXTURED),
  ...Object.entries(MOS_TILES).map(([key, spec]) => [key, tileMaterial(makeLook(spec.look), spec, key)]),
  ["mosShopArt", shopArtMaterial()],
  ["mosShopGlass", shopGlass()],
] : []);
