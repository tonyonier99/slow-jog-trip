// 規則見 docs/技術規範.md 第 9 節第 53 條。
import * as THREE from "three";
import { createDetailBuffers, detailMesh, pushSolidBox } from "./detailBuffers.js";
import { part, placeInstances } from "./instances.js";
import { promenadeSpot as spot } from "./promenadePlan.js";
import { PROMENADE as P } from "./qijiaochuanBanks.js";
import { buildPoles } from "./utilityPoles.js";
import { POLES } from "./cityConfig.js";
import { createStrip } from "./ribbon.js";
import { areaTile } from "./areaMaterial.js";
import { QUALITY } from "../quality.js";

const ROUND_POSTS = QUALITY.id === "high";

const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const UP = Object.freeze([0, 1, 0]);
const color = (hex) => new THREE.Color(hex);

function quadMesh(rows, material) {
  const buffers = { position: [], uv: [], walk: [], end: [], normal: [] };
  rows.forEach((corners) =>
    QUAD.forEach((index) => {
      const [x, y, z, along, across, end = 0] = corners[index];
      buffers.position.push(x, y, z);
      buffers.uv.push(x / P.walk.tile, z / P.walk.tile);
      buffers.walk.push(along, across);
      buffers.end.push(end);
      buffers.normal.push(...(corners.normal ?? UP));
    }),
  );
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(buffers.position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(buffers.uv, 2));
  geometry.setAttribute("aWalk", new THREE.Float32BufferAttribute(buffers.walk, 2));
  geometry.setAttribute("aWalkEnd", new THREE.Float32BufferAttribute(buffers.end, 1));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(buffers.normal, 3));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

const VERGE_KIND = "verge";

function walkQuad(piece) {
  const [t0, t1] = [P.walk.from, piece.walkTo];
  const y = P.walk.lift;
  const corner = (s, t) => {
    const [x, z] = spot(piece.frame, s, t);
    return [x, y, z, piece.start + s, t, piece.walkTo];
  };
  return [corner(0, t0), corner(piece.length, t0), corner(piece.length, t1), corner(0, t1)];
}

function barQuad(piece) {
  const t = P.rail.back;
  const [low, high] = [piece.style.rail.barFoot ?? P.rail.panelFoot, P.rail.height - piece.style.rail.top[1]];
  const corner = (s, y) => {
    const [x, z] = spot(piece.frame, s, t);
    return [x, y, z, piece.start + s, y];
  };
  const quad = [corner(0, low), corner(piece.length, low), corner(piece.length, high), corner(0, high)];
  quad.normal = [piece.frame.out[0], 0, piece.frame.out[1]];
  return quad;
}

function groupedMeshes(pieces, keyOf, quadOf, materials) {
  const groups = new Map();
  pieces.forEach((piece) => {
    const key = keyOf(piece);
    groups.set(key, [...(groups.get(key) ?? []), quadOf(piece)]);
  });
  return [...groups.entries()].map(([key, rows]) => quadMesh(rows, materials[key]));
}

const pavingOf = (piece) => (piece.side === "left" && piece.style.leftPaving) || piece.style.paving;

function pushRail(buffers, piece) {
  const rail = piece.style.rail;
  const look = rail[piece.side];
  const { back, height } = P.rail;
  const frame = piece.frame;
  const [topWide, topTall] = rail.top;
  pushSolidBox(buffers, frame, [0, piece.length], [height - topTall, height], [back - topWide / 2, back + topWide / 2], color(look.top));
  [rail.mid].flat().filter(Boolean).forEach((mid) => pushSolidBox(buffers, frame, [0, piece.length], [height * mid - topTall / 2, height * mid + topTall / 2], [back - topWide / 2, back + topWide / 2], color(look.top)));
  if (rail.round && ROUND_POSTS) return;
  const first = Math.ceil(piece.start / rail.step) * rail.step - piece.start;
  for (let s = first; s < piece.length; s += rail.step) {
    pushSolidBox(buffers, frame, [s - rail.post / 2, s + rail.post / 2], [0, height + (rail.wood ? 0.06 : 0)], [back - rail.post / 2, back + rail.post / 2], color(look.post));
  }
}

function pushCurb(buffers, piece) {
  const t = piece.walkTo;
  if (piece.verge) {
    pushSolidBox(buffers, piece.frame, [0, piece.length], [0, P.walk.lift + P.curb.height / 3], [t - P.verge.edge, t], color(P.curb.color));
    const road = piece.verge.to;
    pushSolidBox(buffers, piece.frame, [0, piece.length], [0, P.roadCurb.height], [road, road + P.roadCurb.width], color(P.roadCurb.color));
    return;
  }
  pushSolidBox(buffers, piece.frame, [0, piece.length], [0, P.curb.height], [t, t + P.curb.width], color(P.curb.color));
}

function pushCoping(buffers, piece) {
  const { from, to, lift } = P.coping;
  pushSolidBox(buffers, piece.frame, [0, piece.length], [-lift, lift], [from, to], color(P.coping.color));
}

function pushPostLights(buffers, piece) {
  if (!piece.style.postLights || !piece.railed) return;
  const { step, at, size } = P.postLight;
  const first = Math.ceil(piece.start / step) * step - piece.start + step / 2;
  for (let s = first; s < piece.length; s += step) pushSolidBox(buffers, piece.frame, [s - size[0] / 2, s + size[0] / 2], [0, size[1]], [at - size[0] / 2, at + size[0] / 2], color(P.postLight.color));
}

function vergeMesh(pieces, look) {
  const strip = createStrip(areaTile(VERGE_KIND));
  pieces.filter((piece) => piece.verge).forEach((piece) => {
    const { from, to } = piece.verge;
    const t = (from + to) / 2;
    strip.quad(spot(piece.frame, 0, t), spot(piece.frame, piece.length, t), to - from, P.verge.lift);
  });
  return strip.mesh(look.strip(VERGE_KIND));
}

function pushBollards(buffers, bollards) {
  const [long, tall, wide] = P.bollard.size;
  bollards.forEach(({ s, t, piece }) => pushSolidBox(buffers, piece.frame, [s, s + long], [0, tall], [t - wide / 2, t + wide / 2], color(P.bollard.color)));
}

function stripeParts() {
  const { radius } = POLES;
  const { stripes, stripe, yellow, black } = P.pole;
  return Array.from({ length: stripes }, (_, index) =>
    part(new THREE.CylinderGeometry(radius * 1.02, radius * 1.02, stripe, 10), new THREE.MeshStandardMaterial({ color: index % 2 === 0 ? yellow : black, roughness: 0.8 }), [0, stripe * (index + 0.5), 0]),
  );
}

function armParts() {
  const { height, reach, head, color: grey } = P.armLamp;
  const metal = new THREE.MeshStandardMaterial({ color: grey, roughness: 0.5, metalness: 0.4 });
  return [part(new THREE.BoxGeometry(0.06, 0.06, reach), metal, [0, height, -reach / 2]), part(new THREE.BoxGeometry(head[2], head[1], head[0]), metal, [0, height - head[1] / 2, -reach])];
}

function classicParts() {
  const { height, post, lantern, color: dark, glass, base, finial } = P.classicLamp;
  const iron = new THREE.MeshStandardMaterial({ color: dark, roughness: 0.5, metalness: 0.5 });
  const lit = new THREE.MeshStandardMaterial({ color: glass, roughness: 0.3, emissive: glass, emissiveIntensity: 0.15 });
  return [
    part(new THREE.CylinderGeometry(base[0] * 0.7, base[0], base[1], 8), iron, [0, base[1] / 2, 0]),
    part(new THREE.CylinderGeometry(post, post * 1.6, height, 8), iron, [0, height / 2, 0]),
    part(new THREE.CylinderGeometry(lantern[0] * 0.45, post * 1.4, lantern[1] * 0.25, 4), iron, [0, height - lantern[1] * 0.1, 0]),
    part(new THREE.CylinderGeometry(lantern[0] * 0.75, lantern[0] * 0.45, lantern[1], 4), lit, [0, height + lantern[1] / 2, 0]),
    part(new THREE.ConeGeometry(lantern[0], lantern[1] * 0.45, 4), iron, [0, height + lantern[1] * 1.2, 0]),
    part(new THREE.SphereGeometry(finial, 6, 4), iron, [0, height + lantern[1] * 1.45 + finial, 0]),
  ];
}

const yawOf = (out) => Math.atan2(out[0], out[1]);

function roundPosts(pieces, textures) {
  const posts = pieces.filter((piece) => ROUND_POSTS && piece.style.rail.round).flatMap((piece) => {
    const { step } = piece.style.rail;
    const first = Math.ceil(piece.start / step) * step - piece.start;
    return Array.from({ length: Math.max(0, Math.ceil((piece.length - first) / step)) }, (_, index) => first + index * step)
      .filter((s) => s < piece.length)
      .map((s) => {
        const [x, z] = spot(piece.frame, s, P.rail.back);
        return { x, z, yaw: ((piece.start + s) * P.roundPost.twist) % (Math.PI * 2), tint: piece.style.rail[piece.side].post };
      });
  });
  if (posts.length === 0) return new THREE.Group();
  const { radius, sides, cap } = P.roundPost;
  const bark = textures.set(P.roundPost.texture);
  const material = new THREE.MeshStandardMaterial({ map: bark.map, normalMap: bark.normalMap, roughness: P.roundPost.roughness });
  const height = P.rail.height + cap;
  return placeInstances([{ ...part(new THREE.CylinderGeometry(radius, radius * P.roundPost.flare, height, sides), material, [0, height / 2, 0]), tinted: true, loaded: true }], posts, { castShadow: true });
}

function instanced(plan) {
  const poles = plan.poles.map((pole) => ({ x: pole.at[0], z: pole.at[1], yaw: yawOf(pole.out), piece: pole.piece, at: pole.at }));
  const wires = poles.slice(1).map((pole, index) => [poles[index], pole]).filter(([a, b]) => a.piece.side === b.piece.side && Math.hypot(a.x - b.x, a.z - b.z) < P.pole.step * 1.6);
  const group = new THREE.Group();
  group.add(buildPoles(poles, wires), placeInstances(stripeParts(), poles));
  group.add(placeInstances(armParts(), plan.arm.map(({ at, out }) => ({ x: at[0], z: at[1], yaw: yawOf(out) })), { castShadow: true }));
  group.add(placeInstances(classicParts(), plan.classic.map(({ at }) => ({ x: at[0], z: at[1] })), { castShadow: true }));
  return group;
}

export function buildPromenade(plan, kit) {
  const group = new THREE.Group();
  if (!plan) return group;
  const walks = plan.pieces.filter((piece) => piece.walk);
  const railed = plan.pieces.filter((piece) => piece.railed);
  groupedMeshes(walks, pavingOf, walkQuad, kit.promenade.paving).forEach((mesh) => group.add(mesh));
  groupedMeshes(railed, (piece) => piece.style.rail[piece.side].bar, barQuad, kit.promenade.bars).forEach((mesh) => group.add(mesh));
  const buffers = createDetailBuffers();
  railed.forEach((piece) => pushRail(buffers, piece));
  railed.forEach((piece) => pushPostLights(buffers, piece));
  plan.pieces.forEach((piece) => pushCoping(buffers, piece));
  walks.forEach((piece) => pushCurb(buffers, piece));
  pushBollards(buffers, plan.bollards);
  const details = detailMesh(buffers, kit.detailMaterial);
  details.castShadow = true;
  group.add(details, instanced(plan), roundPosts(railed, kit.textures), vergeMesh(walks, kit.look));
  return group;
}
