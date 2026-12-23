import { glsl, glslVec3 } from "./groundFrame.js";

// 規則見 docs/技術規範.md 第 9 節第 197 條「跑道舊化」：大片深淺、積水乾掉的暗斑與淺邊、沿跑道方向的拖痕；場地沒設 aging 就不加，著色器鍵也不變。
export function agingGlsl(aging) {
  if (!aging) return "";
  const { tone, pool, drag, rim } = aging;
  return `
  {
    float agedField = texNoise(vGround / ${glsl(tone.meters)} + 53.0) * 0.6 + texNoise(vGround / ${glsl(tone.fineMeters)} + 31.0) * 0.4;
    diffuseColor.rgb *= mix(${glslVec3(tone.deep)}, ${glslVec3(tone.pale)}, smoothstep(${glsl(tone.from)}, ${glsl(tone.to)}, agedField));
    float agedPool = texNoise(vGround / ${glsl(pool.meters)} + 91.0) * 0.7 + texNoise(vGround / ${glsl(pool.fineMeters)} + 17.0) * 0.3;
    float agedWet = smoothstep(${glsl(pool.level)}, ${glsl(pool.level + pool.soft)}, agedPool);
    float agedEdge = smoothstep(${glsl(pool.level - pool.soft)}, ${glsl(pool.level)}, agedPool) * (1.0 - agedWet);
    diffuseColor.rgb *= 1.0 - ${glsl(pool.depth)} * agedWet;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${glslVec3(pool.silt)}, agedEdge);
    float agedDrag = texNoise(vec2(rubberAlong(rubberUW) / ${glsl(drag.length)}, rubberOff / ${glsl(drag.width)}) + 7.0);
    diffuseColor.rgb *= 1.0 + ${glsl(drag.depth)} * (smoothstep(${glsl(drag.from)}, ${glsl(drag.to)}, agedDrag) - 0.5) * 2.0;
    diffuseColor.rgb *= 1.0 - ${glsl(rim.depth)} * (1.0 - smoothstep(0.0, ${glsl(rim.width)}, abs(rubberOff) + (texNoise(vGround / 0.8) - 0.5) * ${glsl(rim.ragged)}));
  }`;
}

export const agingKey = (aging) => (aging ? "-aged" : "");
