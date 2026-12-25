const f = (value) => value.toFixed(4);

export const STONE_CELL_PARS = `
vec4 hwStoneCell(vec2 p) {
  vec2 i = floor(p); vec2 u = fract(p); float near = 9.0; float next = 9.0; vec2 id = i; float rise = 0.0;
  for (int y = -1; y <= 1; y ++) for (int x = -1; x <= 1; x ++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = o + 0.12 + 0.76 * vec2(hwHash(i + o), hwHash(i + o + 17.0)) - u;
    float d = dot(c, c);
    if (d < near) { next = near; near = d; id = i + o; rise = -c.y; } else if (d < next) next = d;
  }
  return vec4(sqrt(next) - sqrt(near), hwHash(id + 31.0), hwHash(id + 53.0), rise);
}`;

const rgb = (colour) => `vec3(${colour.map(f).join(", ")})`;

export function stoneCellsGlsl(S, { spot, target, relief }) {
  return `
{
  vec2 stoneSpot = ${spot} / vec2(${f(S.size[0])}, ${f(S.size[1])});
  stoneSpot += ${f(S.warp)} * (vec2(hwNoise(stoneSpot * 0.45), hwNoise(stoneSpot * 0.45 + 9.0)) - 0.5);
  vec4 stoneCell = hwStoneCell(stoneSpot);
  float stoneNear = 1.0 - smoothstep(0.35, 1.0, length(fwidth(${spot} / vec2(${f(S.size[0])}, ${f(S.size[1])}))));
  float stoneBody = smoothstep(${f(S.seam[0])}, ${f(S.seam[1])}, stoneCell.x + (stoneCell.y - 0.5) * ${f(S.bury)});
  vec3 stoneTone = mix(${rgb(S.dark)}, ${rgb(S.light)}, pow(stoneCell.y, ${f(S.skew)})) * mix(vec3(1.0), ${rgb(S.warm)}, stoneCell.z) * (1.0 + ${f(S.round)} * stoneCell.w);
  vec3 stoneMix = mix(${rgb(S.mortar)}, stoneTone, stoneBody);
  ${target} *= mix(${rgb(S.mean)}, stoneMix, stoneNear);
  ${relief} += stoneBody * ${f(S.relief)} * stoneNear;
}`;
}
