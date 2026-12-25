import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { groundAt } from "./groundHeight.js";
import { hash } from "./planMath.js";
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

function sideLayers(look, sink) {
  const base = { from: -sink, to: look.height, color: new THREE.Color(look.color) };
  if (!look.trim) return [base];
  const { cap, band } = look.trim;
  const capFrom = look.height - cap.height;
  const bandFrom = capFrom - band.height;
  return [{ ...base, to: bandFrom }, { from: bandFrom, to: capFrom, color: new THREE.Color(band.color) }, { from: capFrom, to: look.height, color: new THREE.Color(cap.color) }];
}

const between = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, z: p.z + (q.z - p.z) * t, ground: p.ground + (q.ground - p.ground) * t });

function topFace(out, look, [a, b, c, d], at) {
  const soil = new THREE.Color(look.soil ?? look.color);
  if (!look.trim) return pushQuad(out, [at(a, look.height), at(b, look.height), at(d, look.height), at(c, look.height)], soil);
  const lip = look.trim.cap.lip / look.width;
  const red = new THREE.Color(look.trim.cap.color);
  const [ai, bi, ci, di] = [between(a, c, lip), between(b, d, lip), between(a, c, 1 - lip), between(b, d, 1 - lip)];
  pushQuad(out, [at(a, look.height), at(b, look.height), at(bi, look.height), at(ai, look.height)], red);
  pushQuad(out, [at(ai, look.height), at(bi, look.height), at(di, look.height), at(ci, look.height)], soil);
  pushQuad(out, [at(ci, look.height), at(di, look.height), at(d, look.height), at(c, look.height)], red);
}

const segmentOn = (look, index) => !look.segment || index % (look.segment.on + look.segment.off) < look.segment.on;
const segmentEdge = (look, index, total) => look.segment && (index === total - 1 || !segmentOn(look, index + 1));
const segmentStart = (look, index) => look.segment && (index === 0 || !segmentOn(look, index - 1));

function boxPiece(out, look, layers, corners) {
  const [a, b, c, d] = corners;
  const at = (point, y) => [point.x, point.ground + y, point.z];
  layers.forEach(({ from, to, color }) => {
    pushQuad(out, [at(a, from), at(b, from), at(b, to), at(a, to)], color);
    pushQuad(out, [at(c, from), at(d, from), at(d, to), at(c, to)], color);
  });
  topFace(out, look, corners, at);
}

function boxEnd(out, layers, [p, q]) {
  const at = (point, y) => [point.x, point.ground + y, point.z];
  layers.forEach(({ from, to, color }) => pushQuad(out, [at(p, from), at(q, from), at(q, to), at(p, to)], color));
}

const ragged = (line, spec, side) => (spec ? line.map((point, index) => ({ ...point, ground: point.ground + (hash(index, spec.salt + side) - 0.5) * 2 * spec.up })) : line);

function boxRun(run, look, config) {
  const out = { positions: [], colors: [] };
  const step = look.ragged?.step ?? look.segment?.step ?? config.step;
  const [inner, outer] = [-0.5, 0.5].map((side) => ragged(edgeLine(run, step, look.width * side), look.ragged, side));
  const layers = sideLayers(look, config.sink);
  const total = inner.length - 1;
  inner.slice(1).forEach((b, index) => {
    if (!segmentOn(look, index)) return;
    const corners = [inner[index], b, outer[index], outer[index + 1]];
    boxPiece(out, look, layers, corners);
    if (segmentStart(look, index)) boxEnd(out, layers, [inner[index], outer[index]]);
    if (segmentEdge(look, index, total)) boxEnd(out, layers, [b, outer[index + 1]]);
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

function fixedMaterial(roughness, skin, textures) {
  const material = withSurfaceGrime(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness, metalness: skin.metalness, vertexColors: true, side: THREE.DoubleSide }), skin, textures.set(skin.grain.texture).map);
  material.defines = { ...material.defines, GROUND_FIXED: "" };
  return material;
}

function runPiece(run, config) {
  const look = config.kinds[run.kind];
  const skinName = look.skin ?? "concrete";
  const skin = PROP_SKINS[skinName];
  const geometry = look.shape === "rail" ? railRun(run, look, config, skin.grain.upright) : boxRun(run, look, config);
  return { key: `${skinName}|${look.roughness}`, skin, roughness: look.roughness, geometry };
}

function batched(pieces) {
  const keys = [...new Set(pieces.map((piece) => piece.key))];
  return keys.map((key) => {
    const mine = pieces.filter((piece) => piece.key === key);
    return { ...mine[0], geometry: mine.length > 1 ? mergeGeometries(mine.map((piece) => piece.geometry)) : mine[0].geometry };
  });
}

export function buildRoadside(config, textures) {
  const group = new THREE.Group();
  group.name = "roadside";
  if (!config) return group;
  const pieces = config.runs.map((run) => runPiece(run, config));
  const meshes = (config.batch ? batched(pieces) : pieces).map(({ geometry, skin, roughness }) => Object.assign(new THREE.Mesh(geometry, fixedMaterial(roughness, skin, textures)), { receiveShadow: true, castShadow: false }));
  if (meshes.length > 0) group.add(...meshes);
  return group;
}
