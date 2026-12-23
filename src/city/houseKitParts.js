// 規則見 docs/技術規範.md 第 9 節第 67 條。
import * as THREE from "three";
import { HOUSE_KIT } from "./houseKitConfig.js";
import { isGlassAt } from "./glassTones.js";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const DIRECT = Object.freeze([0, 0, 0, 0]);
const BOX_FACES = Object.freeze([
  Object.freeze({ corners: [4, 5, 6, 7], normal: [0, 0, 1], plane: "front" }),
  Object.freeze({ corners: [3, 2, 6, 7], normal: [0, 1, 0], plane: "flat" }),
  Object.freeze({ corners: [0, 1, 5, 4], normal: [0, -1, 0], plane: "flat" }),
  Object.freeze({ corners: [0, 3, 7, 4], normal: [-1, 0, 0], plane: "side" }),
  Object.freeze({ corners: [1, 2, 6, 5], normal: [1, 0, 0], plane: "side" }),
]);
const SOLID_FACES = Object.freeze([...BOX_FACES, Object.freeze({ corners: [0, 1, 2, 3], normal: [0, 0, -1], plane: "front" })]);

export function createKitBuffers(house) {
  return { position: [], normal: [], color: [], uv: [], tile: [], tiles: house.tiles, models: house.models, signs: house.signs ?? null };
}

export const tileOf = (kit, name) => kit.tiles[name] ?? kit.tiles[HOUSE_KIT.legacyTile];

function pushVertex(kit, point, normal, color, uv, rect) {
  kit.position.push(point[0], point[1], point[2]);
  kit.normal.push(normal[0], normal[1], normal[2]);
  kit.color.push(color.r, color.g, color.b);
  kit.uv.push(uv[0], uv[1]);
  kit.tile.push(rect[0], rect[1], rect[2], rect[3]);
}

function windingMatches(points, normal) {
  const [p, q, r] = points;
  const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
  return (u[1] * v[2] - u[2] * v[1]) * normal[0] + (u[2] * v[0] - u[0] * v[2]) * normal[1] + (u[0] * v[1] - u[1] * v[0]) * normal[2] >= 0;
}

export function pushTiledPanel(kit, points, normal, color, tile, uvs) {
  const order = windingMatches(points, normal) ? [0, 1, 2, 3] : [0, 3, 2, 1];
  QUAD.forEach((corner) => pushVertex(kit, points[order[corner]], normal, color, uvs[order[corner]].map((value) => value / tile.meters), tile.rect));
}

const LOW = HOUSE_KIT.stretchEdge;
const HIGH = 1 - HOUSE_KIT.stretchEdge;
const STRETCH = Object.freeze([[LOW, LOW], [HIGH, LOW], [HIGH, HIGH], [LOW, HIGH]]);

export const litRect = (rect, lit) => (lit ? [rect[0], rect[1], rect[2], -rect[3]] : rect);
export const signRect = (cell, lit) => [cell.u0, cell.v0, -(cell.u1 - cell.u0), (lit ? -1 : 1) * (cell.v1 - cell.v0)];

export function pushStretched(kit, points, normal, color, rect) {
  const order = windingMatches(points, normal) ? [0, 1, 2, 3] : [0, 3, 2, 1];
  QUAD.forEach((corner) => pushVertex(kit, points[order[corner]], normal, color, STRETCH[order[corner]], rect));
}

// 格子編號加 ROOM_CODE 代表「這片是看得進去的玻璃」：[格子, 房間寬（負＝左右翻）, 房間高, 有沒有開燈]。見 docs/技術規範.md 第 9 節第 207 條。
export const ROOM_CODE = 10;
export const PANE_CODE = 50;
const GLASS_TILE = Object.freeze({ rect: Object.freeze([PANE_CODE, 0, 1, 1]), meters: 1 });
export const roomRect = ({ cell, turned, width, height, lit }) => [ROOM_CODE + cell, turned ? -width : width, height, lit ? -1 : 1];
export const pushRoomPane = (kit, points, normal, color, uvs, rect) => pushTiledPanel(kit, points, normal, color, { rect, meters: 1 }, uvs);

export function pushTwoSided(kit, points, normal, color, tile, uvs) {
  pushTiledPanel(kit, points, normal, color, tile, uvs);
  pushTiledPanel(kit, points, normal.map((value) => -value), color, tile, uvs);
}

const atFrame = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];

function faceUv(plane, [s, y, t]) {
  if (plane === "front") return [s, y];
  if (plane === "side") return [t, y];
  return [s, t];
}

function pushFaces(kit, frame, [s0, s1], [y0, y1], [t0, t1], color, tile, faces) {
  const at = atFrame(frame);
  const local = [[s0, y0, t0], [s1, y0, t0], [s1, y1, t0], [s0, y1, t0], [s0, y0, t1], [s1, y0, t1], [s1, y1, t1], [s0, y1, t1]];
  faces.forEach(({ corners, normal: [side, up, front], plane }) => {
    const normal = [frame.along[0] * side + frame.out[0] * front, up, frame.along[1] * side + frame.out[1] * front];
    pushTiledPanel(kit, corners.map((corner) => at(...local[corner])), normal, color, tile, corners.map((corner) => faceUv(plane, local[corner])));
  });
}

export const pushTiledBox = (kit, frame, s, y, t, color, tile) => pushFaces(kit, frame, s, y, t, color, tile, BOX_FACES);
export const pushTiledSolid = (kit, frame, s, y, t, color, tile) => pushFaces(kit, frame, s, y, t, color, tile, SOLID_FACES);

export function pushModel(kit, name, frame, [s, y, t], color) {
  const model = kit.models[name];
  const { along, out } = frame;
  const at = atFrame(frame);
  for (let index = 0; index < model.position.length; index += 3) {
    const [mx, my, mz] = [model.position[index], model.position[index + 1], model.position[index + 2]];
    const [nx, ny, nz] = [model.normal[index], model.normal[index + 1], model.normal[index + 2]];
    const normal = [along[0] * nx + out[0] * nz, ny, along[1] * nx + out[1] * nz];
    pushVertex(kit, at(s + mx, y + my, t + mz), normal, color, [model.uv[(index / 3) * 2], model.uv[(index / 3) * 2 + 1]], DIRECT);
  }
}

export function hinted(buffers, name, draw) {
  if (!buffers.kit) return draw();
  const before = buffers.hint ?? HOUSE_KIT.legacyTile;
  buffers.hints.push({ at: buffers.position.length / 3, tile: name });
  buffers.hint = name;
  const result = draw();
  buffers.hints.push({ at: buffers.position.length / 3, tile: before });
  buffers.hint = before;
  return result;
}

function metricUv(position, normal, index) {
  const [x, y, z] = [position[index * 3], position[index * 3 + 1], position[index * 3 + 2]];
  const [nx, ny, nz] = [normal[index * 3], normal[index * 3 + 1], normal[index * 3 + 2]];
  return Math.abs(ny) >= 0.5 ? [x, z] : [x * -nz + z * nx, y];
}

function legacyAttributes(buffers, kit, total) {
  const count = buffers.position.length / 3;
  const uv = new Float32Array(total * 2);
  const tiles = new Float32Array(total * 4);
  let next = 0;
  let tile = tileOf(kit, HOUSE_KIT.legacyTile);
  for (let index = 0; index < count; index += 1) {
    while (next < buffers.hints.length && buffers.hints[next].at <= index) {
      tile = tileOf(kit, buffers.hints[next].tile);
      next += 1;
    }
    const { rect, meters } = isGlassAt(buffers, index) ? GLASS_TILE : tile;
    const [u, v] = metricUv(buffers.position, buffers.normal, index);
    uv.set([u / meters, v / meters], index * 2);
    tiles.set(rect, index * 4);
  }
  return { uv, tiles, count };
}

function joined(first, second, size, total) {
  const out = new Float32Array(total * size);
  out.set(first);
  out.set(second, first.length);
  return out;
}

export function houseMesh(buffers, material) {
  const { kit } = buffers;
  const total = (buffers.position.length + kit.position.length) / 3;
  const legacy = legacyAttributes(buffers, kit, total);
  legacy.uv.set(kit.uv, legacy.count * 2);
  legacy.tiles.set(kit.tile, legacy.count * 4);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(joined(buffers.position, kit.position, 3, total), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(joined(buffers.normal, kit.normal, 3, total), 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(joined(buffers.color, kit.color, 3, total), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(legacy.uv, 2));
  geometry.setAttribute("kitTile", new THREE.BufferAttribute(legacy.tiles, 4));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}
