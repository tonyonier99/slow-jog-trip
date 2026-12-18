import * as THREE from "three";
import { cloneWithHooks, extendShader } from "../shaderInject.js";
import { CITY } from "./cityConfig.js";
import { withGroundNoise } from "./groundNoise.js";

const glsl = (value) => value.toFixed(3);

const ratioOf = (from, to) => {
  const [base, tone] = [new THREE.Color(from), new THREE.Color(to)];
  return [tone.r / base.r, tone.g / base.g, tone.b / base.b].map(glsl).join(", ");
};

// 規則見 docs/技術規範.md 第 9 節第 77 條：只有 rect 範圍內換校園色與分區帶，範圍外跟原本的顏色一樣。
function withCampus(material, tint, { rect, tint: campusTint, bands }) {
  const [west, north, east, south] = rect.map(glsl);
  const { every, width, color, share } = bands;
  const shade = `#include <color_fragment>
  {
    vec2 campusIn = step(vec2(${west}, ${north}), vGround) * step(vGround, vec2(${east}, ${south}));
    float campusOn = campusIn.x * campusIn.y;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(${ratioOf(tint, campusTint)}), campusOn);
    vec2 bandCell = abs(fract(vGround / ${glsl(every)} + 0.5) - 0.5) * ${glsl(every)};
    float bandLine = 1.0 - smoothstep(${glsl(width / 2)}, ${glsl(width / 2 + 0.02)}, min(bandCell.x, bandCell.y));
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(${ratioOf(campusTint, color)}), bandLine * ${glsl(share)} * campusOn);
  }`;
  return extendShader(material, "paving-campus", (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <color_fragment>", shade);
  });
}

export function createPaving(textures) {
  const { texture, tile, tint, campus } = CITY.paving;
  const noisy = withGroundNoise(new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint }));
  const material = campus ? withCampus(noisy, tint, campus) : noisy;
  material.userData.tile = tile;
  return material;
}

export function tintedCopy(material, tint) {
  const copy = cloneWithHooks(material);
  copy.color.setHex(tint);
  return copy;
}
