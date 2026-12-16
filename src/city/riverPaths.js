import * as THREE from "three";
import { extendShader, injectAfter } from "../shaderInject.js";
import { ROADS } from "./cityConfig.js";
import { tintedCopy } from "./paving.js";
import { segmentsOf } from "./planMath.js";
import { corridorRoad } from "./huilanSite.js";
import { CORRIDOR, PATH_LOOK as P } from "./qijiaochuanLook.js";

const PATH_CLASS = "path";
const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const f = (value) => value.toFixed(4);
const v3 = (list) => `vec3(${list.map(f).join(", ")})`;

const HEAD = `
attribute vec3 aPath;
varying vec3 vPath;
`;

const FRAGMENT_HEAD = `
varying vec3 vPath;
float pathHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float pathNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 blend = smoothstep(0.0, 1.0, fract(p));
  return mix(mix(pathHash(cell), pathHash(cell + vec2(1.0, 0.0)), blend.x), mix(pathHash(cell + vec2(0.0, 1.0)), pathHash(cell + vec2(1.0, 1.0)), blend.x), blend.y);
}
`;

const herringbone = (brick) => `
{
  float along = vPath.x;
  float across = vPath.y * vPath.z;
  vec2 rotated = vec2(along + across, along - across) * 0.70710678 / ${f(brick)};
  vec2 cellAt = floor(rotated);
  vec2 inCell = fract(rotated);
  float r = mod(cellAt.x - cellAt.y, 4.0);
  float flatRow = step(r, 1.5);
  float mortarFlat = max(max(step(inCell.y, 0.08), step(0.92, inCell.y)), max(step(r, 0.5) * step(inCell.x, 0.08), step(0.5, r) * step(r, 1.5) * step(0.92, inCell.x)));
  float mortarUp = max(max(step(inCell.x, 0.08), step(0.92, inCell.x)), max(step(2.5, r) * step(inCell.y, 0.08), step(1.5, r) * step(r, 2.5) * step(0.92, inCell.y)));
  float mortar = mix(mortarUp, mortarFlat, flatRow);
  vec2 brickId = mix(vec2(cellAt.x, cellAt.y - step(1.5, r) * step(r, 2.5)), vec2(cellAt.x - step(0.5, r), cellAt.y), flatRow);
  float near = 1.0 - smoothstep(${f(P.fade[0])}, ${f(P.fade[1])}, length(vViewPosition));
  diffuseColor.rgb *= mix(1.0, mix(0.82, 1.14, pathHash(brickId + 3.0)), near);
  diffuseColor.rgb *= 1.0 - 0.45 * mortar * near;
}
`;

const body = ({ joint, lines, brick }) => (brick ? herringbone(brick) : "") + `
{
  float along = vPath.x;
  float pathHalf = vPath.z;
  float across = vPath.y * pathHalf;
  float edge = pathHalf - abs(across);
  float near = 1.0 - smoothstep(${f(P.fade[0])}, ${f(P.fade[1])}, length(vViewPosition));
  float slab = floor(along / ${f(joint)});
  diffuseColor.rgb *= mix(${f(P.slabTone[0])}, ${f(P.slabTone[1])}, pathHash(vec2(slab, 7.0)));
  float toJoint = abs(fract(along / ${f(joint)} + 0.5) - 0.5) * ${f(joint)};
  diffuseColor.rgb *= 1.0 - ${f(P.jointDepth)} * (1.0 - smoothstep(0.0, ${f(P.jointWidth)}, toJoint)) * near;
  diffuseColor.rgb *= 1.0 - ${f(P.stain.depth)} * smoothstep(0.55, 0.85, pathNoise(vec2(along, across) * ${f(P.stain.scale)} + 4.0));
  diffuseColor.rgb *= 1.0 - ${f(P.edgeDirt.depth)} * (1.0 - smoothstep(0.0, ${f(P.edgeDirt.width)}, edge)) * (0.6 + 0.4 * pathNoise(vec2(along * 1.7, across)));
  float track = 1.0 - smoothstep(0.0, ${f(P.track.width)}, abs(abs(across) - ${f(P.track.offset)}));
  diffuseColor.rgb *= 1.0 - ${f(P.track.depth)} * track;
  float ridge = abs(pathNoise(vec2(along, across) * ${f(P.crack.scale)}) + 0.5 * pathNoise(vec2(along, across) * ${f(P.crack.scale * 2.7)} + 5.0) - 0.75);
  float crack = (1.0 - smoothstep(0.0, ${f(P.crack.width)}, ridge)) * smoothstep(0.55, 0.75, pathNoise(vec2(along, across) * 0.08 + 21.0)) * near;
  diffuseColor.rgb *= 1.0 - ${f(P.crack.depth)} * crack;
  float line = 1.0 - smoothstep(0.0, 0.008, abs(edge - ${f(P.edgeLine.inset + P.edgeLine.width / 2)}) - ${f(P.edgeLine.width / 2)});
  float paint = line * (1.0 - ${f(P.edgeLine.worn)} * smoothstep(0.45, 0.8, pathNoise(vec2(along * 1.3, across * 4.0))));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(P.edgeLine.color)}, paint * ${lines ? "1.0" : "0.0"});
}
`;

const PLAIN = Object.freeze({ tint: P.tint, joint: P.joint, lines: true });

function pathMaterial(concrete, look) {
  const base = tintedCopy(concrete, look.tint);
  return extendShader(base, `river-path-${look.joint}-${look.lines}-${look.brick ?? 0}`, (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", HEAD), "#include <begin_vertex>", "vPath = aPath;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", FRAGMENT_HEAD), "#include <color_fragment>", body(look));
  });
}

function pushSegment(buffers, [a, b], half, start) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length === 0) return start;
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [cx, cz, sx, sz] = [ux * half, uz * half, uz * half, -ux * half];
  const corners = [
    [a[0] - cx + sx, a[1] - cz + sz, start - half, 1],
    [a[0] - cx - sx, a[1] - cz - sz, start - half, -1],
    [b[0] + cx - sx, b[1] + cz - sz, start + length + half, -1],
    [b[0] + cx + sx, b[1] + cz + sz, start + length + half, 1],
  ];
  QUAD.forEach((index) => {
    const [x, z, along, side] = corners[index];
    buffers.position.push(x, ROADS.path.lift, z);
    buffers.uv.push(x / P.tile, z / P.tile);
    buffers.path.push(along, side, half);
  });
  return start + length;
}

function pathMesh(roads, material) {
  const buffers = { position: [], uv: [], path: [] };
  roads.forEach((road) => {
    const half = (road.width ?? ROADS.path.width) / 2;
    segmentsOf(road.line).reduce((start, segment) => pushSegment(buffers, segment, half, start), 0);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(buffers.uv, 2));
  geometry.setAttribute("aPath", new THREE.Float32BufferAttribute(buffers.path, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(buffers.position.map((_, index) => (index % 3 === 1 ? 1 : 0)), 3));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function buildRiverPaths(plan, concrete) {
  const paths = plan.roads.filter((road) => road.class === PATH_CLASS);
  const named = P.named ?? {};
  const corridor = corridorRoad(plan);
  const plain = paths.filter((road) => !named[road.name] && road !== corridor);
  const group = new THREE.Group();
  group.add(pathMesh(plain, pathMaterial(concrete, PLAIN)));
  if (corridor) group.add(pathMesh([corridor], pathMaterial(concrete, CORRIDOR.look)));
  Object.entries(named).forEach(([name, look]) => {
    const roads = paths.filter((road) => road.name === name);
    if (roads.length > 0) group.add(pathMesh(roads, pathMaterial(concrete, look)));
  });
  return group;
}
