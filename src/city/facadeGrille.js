// 規則見 docs/技術規範.md 第 9 節第 33 條。
import * as THREE from "three";
import { FACADE } from "./cityConfig.js";

const { grille: G } = FACADE;
const f = (value) => value.toFixed(3);
const vec3Of = (hex) => `vec3(${new THREE.Color(hex).toArray().map(f).join(", ")})`;
const AVERAGE = f(G.bar / G.every + G.bar / G.rail);

export const GRILLE = `
{
  float barX = step(fract(vWall.x / ${f(G.every)}), ${f(G.bar / G.every)});
  float barY = step(fract(vWall.y / ${f(G.rail)}), ${f(G.bar / G.rail)});
  float far = smoothstep(${f(G.near)}, ${f(G.far)}, length(vRoomRay));
  float bars = mix(max(barX, barY), ${AVERAGE}, far);
  vec3 grilleTone = mix(${vec3Of(G.light)}, ${vec3Of(G.rust)}, step(${f(1 - G.rustShare)}, fhash(vec2(vSeed, 21.0))));
  fill = mix(fill, grilleTone, upper * step(${f(1 - G.share)}, pick) * step(mod(vWindow.z, 4.0), 1.5) * bars);
}
`;
