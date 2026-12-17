// 規則見 docs/技術規範.md 第 9 節第 53 條。
import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { tintedCopy } from "./paving.js";
import { PROMENADE as P } from "./qijiaochuanBanks.js";

const f = (value) => value.toFixed(4);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;
const WHITE = 0xffffff;

const WALK_HEAD = `
attribute vec2 aWalk;
attribute float aWalkEnd;
varying vec2 vWalk;
varying float vWalkEnd;
`;

const WALK_FRAGMENT_HEAD = `
varying vec2 vWalk;
varying float vWalkEnd;
float walkHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float walkNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(walkHash(cell), walkHash(cell + vec2(1.0, 0.0)), blend.x), mix(walkHash(cell + vec2(0.0, 1.0)), walkHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
`;

const chevronPart = (motif, look) =>
  motif?.kind === "chevron"
    ? `
  vec2 brickMid = (id + 0.5) * vec2(${f(look.brick[0])}, ${f(look.brick[1])});
  float across = brickMid.y - ${f(P.walk.from)};
  float width = vWalkEnd - ${f(P.walk.from)};
  float fromEdge = min(across, width - across);
  float stair = floor(abs(across - width * 0.5) / ${f(look.brick[1])}) * ${f(motif.slant)};
  float band = abs(mod(brickMid.x + stair, ${f(motif.period)}) - ${f(motif.period / 2)});
  float light = max(step(fromEdge, ${f(motif.edge)}), step(band, ${f(motif.band / 2)}));
  tone = mix(tone, ${v3(motif.light)} * mix(0.94, 1.05, walkHash(id + 5.0)), light);`
    : "";

const panelPart = (motif) =>
  motif?.kind === "panels"
    ? `
  float acrossAt = vWalk.y - ${f(P.walk.from)};
  float widthAt = vWalkEnd - ${f(P.walk.from)};
  float edgeBand = step(min(acrossAt, widthAt - acrossAt), ${f(motif.edge)});
  vec2 fromCentre = vec2(mod(vWalk.x, ${f(motif.every)}) - ${f(motif.every / 2)}, vWalk.y - (${f(P.walk.from)} + vWalkEnd) * 0.5);
  float square = step(max(abs(fromCentre.x), abs(fromCentre.y)), ${f(motif.panel / 2)});
  float frame = square * (1.0 - step(max(abs(fromCentre.x), abs(fromCentre.y)), ${f(motif.panel / 2 - motif.border)}));
  float diamond = step(abs(fromCentre.x) + abs(fromCentre.y), ${f(motif.panel * 0.42)});
  tone = mix(tone, ${v3(motif.field)} * mix(0.9, 1.08, walkHash(floor(fromCentre * 6.0))), square);
  tone = mix(tone, ${v3(motif.diamond)} * mix(0.9, 1.08, walkHash(floor(fromCentre * 5.0) + 3.0)), diamond * square);
  tone = mix(tone, ${v3(motif.frameTone)}, frame);
  vec2 stripeAt = vec2(mod(vWalk.x + ${f(motif.every / 2)}, ${f(motif.every)}) - ${f(motif.every / 2)}, fromCentre.y);
  float stripes = step(abs(stripeAt.x), ${f(motif.stripes.span / 2)}) * step(abs(stripeAt.y), ${f(motif.stripes.length / 2)}) * step(fract(stripeAt.x / ${f(motif.stripes.pitch)}), ${f(motif.stripes.share)});
  tone = mix(tone, ${v3(motif.stripes.tone)}, stripes * (1.0 - square));
  tone = mix(tone, ${v3(motif.edgeTone)} * mix(0.88, 1.08, walkHash(floor(vWalk * 9.0))), edgeBand * (1.0 - square));`
    : "";

const mottlePart = (look) =>
  look.mottle
    ? `
  float mottle = walkNoise(vWalk * ${f(look.mottle.scale)}) * 0.6 + walkNoise(vWalk * ${f(look.mottle.scale * 3.1)} + 7.0) * 0.4;
  tone = mix(tone, ${v3(look.mottle.tone)}, smoothstep(0.45, 0.85, mottle) * ${f(look.mottle.share)});`
    : "";

const walkBody = (look) => `
{
  vec2 cellAt = vec2(vWalk.x / ${f(look.brick[0])}, vWalk.y / ${f(look.brick[1])});
  cellAt.x += 0.5 * mod(floor(cellAt.y), 2.0);
  vec2 inCell = fract(cellAt);
  vec2 id = floor(cellAt);
  float near = 1.0 - smoothstep(${f(P.pavingLook.fade[0])}, ${f(P.pavingLook.fade[1])}, length(vViewPosition));
  vec3 tone = mix(${v3(look.tones[0])}, ${v3(look.tones[1])}, step(${f(look.dark)}, walkHash(id)));
  tone *= mix(0.92, 1.06, walkHash(id + 11.0));
  ${chevronPart(look.motif, look)}
  ${panelPart(look.motif)}
  ${mottlePart(look)}
  float mortar = max(max(step(inCell.x, ${f(look.mortar)}), step(1.0 - ${f(look.mortar)}, inCell.x)), max(step(inCell.y, ${f(look.mortar)}), step(1.0 - ${f(look.mortar)}, inCell.y)));
  vec3 far = mix(${v3(look.tones[0])}, ${v3(look.tones[1])}, 0.5);
  diffuseColor.rgb *= mix(mix(far, tone, 0.5), tone, near) * ${f(P.pavingLook.gain)};
  vec2 toEdge = min(inCell, 1.0 - inCell) * vec2(${f(look.brick[0])}, ${f(look.brick[1])});
  float rim = 1.0 - smoothstep(0.0, ${f(P.pavingLook.bevel.width)}, min(toEdge.x, toEdge.y));
  diffuseColor.rgb *= 1.0 - ${f(P.pavingLook.bevel.depth)} * rim * near;
  float grime = smoothstep(0.35, 0.8, walkNoise(vWalk * ${f(P.pavingLook.grime.scale)}));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * ${v3(P.pavingLook.grime.tone)} * 1.6, mortar * near * mix(0.4, 1.0, grime) * ${f(P.pavingLook.grime.share)});
  float acrossMid = abs(vWalk.y - (${f(P.walk.from)} + vWalkEnd) * 0.5) / max(vWalkEnd - ${f(P.walk.from)}, 0.01);
  diffuseColor.rgb *= 1.0 - ${f(P.pavingLook.scuff.depth)} * (1.0 - smoothstep(0.0, ${f(P.pavingLook.scuff.reach)}, acrossMid)) * walkNoise(vWalk * ${f(P.pavingLook.scuff.scale)} + 17.0);
  diffuseColor.rgb *= 1.0 - ${f(P.pavingLook.mortarDepth)} * mortar * near;
  diffuseColor.rgb *= 1.0 - ${f(P.pavingLook.stain.depth)} * smoothstep(0.6, 0.95, walkHash(floor(vWalk * ${f(P.pavingLook.stain.scale)})));
}
`;

function pavingMaterial(concrete, id) {
  const look = P.paving[id];
  const base = tintedCopy(concrete, WHITE);
  return extendShader(base, `promenade-walk-${id}`, (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", WALK_HEAD), "#include <begin_vertex>", "vWalk = aWalk;\nvWalkEnd = aWalkEnd;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", WALK_FRAGMENT_HEAD), "#include <color_fragment>", walkBody(look));
  });
}

function barMaterial(id) {
  const look = P.bars[id];
  const base = new THREE.MeshStandardMaterial({ color: look.color, roughness: look.roughness, metalness: look.metalness, side: THREE.DoubleSide });
  return extendShader(base, `promenade-bars-${id}`, (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", WALK_HEAD), "#include <begin_vertex>", "vWalk = aWalk;\nvWalkEnd = aWalkEnd;");
    shader.fragmentShader = injectAfter(
      injectAfter(shader.fragmentShader, "#include <common>", WALK_FRAGMENT_HEAD),
      "#include <clipping_planes_fragment>",
      `float barFade = smoothstep(${f(P.pavingLook.fade[0])}, ${f(P.pavingLook.fade[1] * 2)}, length(vViewPosition));
if (fract(vWalk.x / ${f(look.spacing)}) > mix(${f(look.share)}, 0.6, barFade)) discard;`,
    );
  });
}

export function createPromenadeMaterials(concrete) {
  const paving = Object.fromEntries(Object.keys(P.paving).map((id) => [id, pavingMaterial(concrete, id)]));
  const bars = Object.fromEntries(Object.keys(P.bars).map((id) => [id, barMaterial(id)]));
  return { paving, bars, list: [...Object.values(paving), ...Object.values(bars)] };
}
