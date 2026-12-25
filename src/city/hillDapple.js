const f = (value) => value.toFixed(4);
const at = ([x, z]) => `vec2(${f(x)}, ${f(z)})`;

export const DAPPLE_HEAD = `
float dappleReach(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)); }
`;

export function dappleGlsl(D) {
  if (!D) return "";
  const reach = D.line.slice(1).map((to, index) => `lane = min(lane, dappleReach(hp, ${at(D.line[index])}, ${at(to)}));`).join("\n    ");
  const [cx, cz] = D.lean;
  return `
  {
    float lane = 1000.0;
    ${reach}
    float under = 1.0 - smoothstep(${f(D.reach - D.blend)}, ${f(D.reach)}, lane);
    vec2 drift = vec2(dot(hp, vec2(${f(cx)}, ${f(cz)})) / ${f(D.stretch)}, dot(hp, vec2(${f(-cz)}, ${f(cx)})));
    drift += (vec2(wearNoise(hp * 0.8), wearNoise(hp * 0.8 + 19.0)) - 0.5) * 0.45;
    float leafy = 0.46 * wearNoise(drift * ${f(D.scales[0])} + 5.0) + 0.32 * wearNoise(drift * ${f(D.scales[1])} + 31.0) + 0.22 * wearNoise(drift * ${f(D.scales[2])} + 47.0);
    float gap = ${f(D.gap)} + (wearNoise(hp * ${f(D.patch)} + 83.0) - 0.5) * ${f(D.swing)};
    float lit = smoothstep(gap - ${f(D.soft)}, gap + ${f(D.soft)}, leafy);
    diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(${D.shade.map(f).join(", ")}), vec3(1.0), lit), under);
  }`;
}
