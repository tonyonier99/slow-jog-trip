// 規則見 docs/技術規範.md 第 9 節第 73、84、87 條：順著地面坡度的路邊設施。高度是絕對值（GROUND_FIXED），不再被地面抬一次。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { groundAt } from "./groundHeight.js";
import { withSurfaceGrime, withUpright } from "./hillWeather.js";
import { PROP_SKINS } from "./meilunshanWeather.js";

function resampled(points, step) {
  const out = [];
  points.slice(1).forEach((to, index) => {
    const from = points[index];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [dx, dz] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    const count = Math.max(1, Math.round(length / step));
    for (let slot = index === 0 ? 0 : 1; slot <= count; slot += 1) out.push({ x: from[0] + dx * (length * slot) / count, z: from[1] + dz * (length * slot) / count, dx, dz });
  });
  return out;
}

function edgeLine(run, step, shift) {
  return resampled(run.line, step).map(({ x, z, dx, dz }) => {
    const [nx, nz] = [dz * run.side, -dx * run.side];
    const [px, pz] = [x + nx * (run.offset + shift), z + nz * (run.offset + shift)];
    return { x: px, z: pz, ground: groundAt(px, pz) };
  });
}

function pushQuad(out, corners, color) {
  [0, 1, 2, 0, 2, 3].forEach((k) => {
    out.positions.push(...corners[k]);
    out.colors.push(color.r, color.g, color.b);
  });
}

function boxRun(run, look, config) {
  const out = { positions: [], colors: [] };
  const [inner, outer] = [edgeLine(run, config.step, -look.width / 2), edgeLine(run, config.step, look.width / 2)];
  const [side, top] = [new THREE.Color(look.color), new THREE.Color(look.soil ?? look.color)];
  const level = (point, high) => (high ? point.ground + look.height : point.ground - config.sink);
  inner.slice(1).forEach((b, index) => {
    const [a, c, d] = [inner[index], outer[index], outer[index + 1]];
    const at = (point, high) => [point.x, level(point, high), point.z];
    pushQuad(out, [at(a, false), at(b, false), at(b, true), at(a, true)], side);
    pushQuad(out, [at(c, false), at(d, false), at(d, true), at(c, true)], side);
    pushQuad(out, [at(a, true), at(b, true), at(d, true), at(c, true)], top);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(out.positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(out.colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function coloured(geometry, color) {
  const plain = geometry.index ? geometry.toNonIndexed() : geometry;
  const count = plain.getAttribute("position").count;
  const colors = new Float32Array(count * 3).map((_, index) => [color.r, color.g, color.b][index % 3]);
  plain.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  plain.deleteAttribute("uv");
  return plain;
}

function railRun(run, look, config, upright) {
  const color = new THREE.Color(look.color);
  const every = Math.max(1, Math.round(look.post.spacing / config.step));
  const line = edgeLine(run, config.step, 0);
  const posts = line.filter((_, index) => index % every === 0 || index === line.length - 1);
  const pieces = posts.map(({ x, z, ground }) => new THREE.BoxGeometry(look.post.size, look.post.height + config.sink, look.post.size).translate(x, ground + (look.post.height - config.sink) / 2, z));
  posts.slice(1).forEach((b, index) => look.bars.forEach((height) => {
    const [p, q] = [posts[index], b].map(({ x, z, ground }) => new THREE.Vector3(x, ground + height, z));
    const bar = new THREE.CylinderGeometry(look.radius, look.radius, p.distanceTo(q), look.sides, 1, true);
    bar.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
    pieces.push(bar.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2));
  }));
  const posted = pieces.map((piece) => coloured(piece, color)).map((piece, index) => (upright ? withUpright(piece, index < posts.length) : piece));
  return mergeGeometries(posted);
}

// three.js 的 MeshStandardMaterial 複製時把 defines 重設成只有 STANDARD，所以 GROUND_FIXED 要在複製之後才加（見 docs/技術規範.md 第 9 節第 87 條）。
function fixedMaterial(roughness, skin, textures) {
  const material = withSurfaceGrime(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness, metalness: skin.metalness, vertexColors: true, side: THREE.DoubleSide }), skin, textures.set(skin.grain.texture).map);
  material.defines = { ...material.defines, GROUND_FIXED: "" };
  return material;
}

export function buildRoadside(config, textures) {
  const group = new THREE.Group();
  group.name = "roadside";
  if (!config) return group;
  const meshes = config.runs.map((run) => {
    const look = config.kinds[run.kind];
    const skin = PROP_SKINS[look.skin ?? "concrete"];
    const geometry = look.shape === "rail" ? railRun(run, look, config, skin.grain.upright) : boxRun(run, look, config);
    return Object.assign(new THREE.Mesh(geometry, fixedMaterial(look.roughness, skin, textures)), { receiveShadow: true, castShadow: false });
  });
  if (meshes.length > 0) group.add(...meshes);
  return group;
}
