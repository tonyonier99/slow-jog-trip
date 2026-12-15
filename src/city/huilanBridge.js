// 規則見 docs/技術規範.md 第 9 節第 46 條（洄瀾橋：吊橋、白色門架、紅色主纜與吊索、白欄杆紅底、船身側板）。
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createDetailBuffers, detailMesh, pushPanel, pushSolidBox } from "./detailBuffers.js";
import { SIDES, huilanFrame, portalSpots } from "./huilanPlan.js";
import { plaqueMap } from "./landmarkText.js";
import { HUILAN as H, HUILAN_NIGHT } from "./qijiaochuanLook.js";

const TONE = Object.freeze(Object.fromEntries(Object.entries(H.colors).map(([key, hex]) => [key, new THREE.Color(hex)])));
const ROUGHNESS = 0.55;

const at = (frame, s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const length = Math.hypot(...v);
  return v.map((value) => value / length);
};
const shift = (p, u, a, v, b) => [p[0] + u[0] * a + v[0] * b, p[1] + u[1] * a + v[1] * b, p[2] + u[2] * a + v[2] * b];

export function pushRod(buffers, p0, p1, thick, color) {
  const d = unit(sub(p1, p0));
  const side = Math.abs(d[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0];
  const u = unit(cross(d, side));
  const v = unit(cross(u, d));
  const h = thick / 2;
  [[u, v], [v, u.map((value) => -value)], [u.map((value) => -value), v.map((value) => -value)], [v.map((value) => -value), u]].forEach(([n, w]) => {
    const corners = [shift(p0, n, h, w, -h), shift(p0, n, h, w, h), shift(p1, n, h, w, h), shift(p1, n, h, w, -h)];
    pushPanel(buffers, corners, n, color);
  });
}

function postsAlong(from, to, step) {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function pushRailSide(buffers, frame, side) {
  const { rail } = H;
  const t = side * rail.across;
  const posts = postsAlong(H.railFrom, frame.length - H.railFrom, rail.postStep);
  const half = rail.post / 2;
  posts.forEach((s) => {
    pushSolidBox(buffers, frame, [s - half, s + half], [0, rail.height], [t - half, t + half], TONE.white);
    const knob = rail.knob.size / 2;
    pushSolidBox(buffers, frame, [s - knob, s + knob], [rail.height, rail.height + rail.knob.height], [t - knob, t + knob], TONE.white);
  });
  rail.bars.forEach((y) => pushSolidBox(buffers, frame, [posts[0], posts.at(-1)], [y - rail.bar / 2, y + rail.bar / 2], [t - rail.bar / 2, t + rail.bar / 2], TONE.white));
  posts.slice(1).forEach((s, index) => pushPanelBay(buffers, frame, [posts[index] + half, s - half], t));
}

function pushPanelBay(buffers, frame, [from, to], t) {
  const { panel, lattice } = H.rail;
  const [s0, s1] = [from + panel.inset, to - panel.inset];
  pushSolidBox(buffers, frame, [s0, s1], [panel.from, panel.to], [t - panel.thick / 2, t + panel.thick / 2], TONE.red);
  const face = panel.thick / 2 + lattice / 2;
  SIDES.forEach((front) => {
    const tt = t + front * face;
    pushRod(buffers, at(frame, s0, panel.from, tt), at(frame, s1, panel.to, tt), lattice, TONE.white);
    pushRod(buffers, at(frame, s0, panel.to, tt), at(frame, s1, panel.from, tt), lattice, TONE.white);
  });
}

function pushLeg(buffers, frame, sAt, outward, t) {
  const { height, base, top, thick, bow, pieces } = H.portal;
  for (let index = 0; index < pieces; index += 1) {
    const [y0, y1] = [(height * index) / pieces, (height * (index + 1)) / pieces];
    const mid = (index + 0.5) / pieces;
    const width = base + (top - base) * mid;
    const centre = sAt + outward * bow * Math.sin(Math.PI * mid);
    pushSolidBox(buffers, frame, [centre - width / 2, centre + width / 2], [y0, y1], [t - thick / 2, t + thick / 2], TONE.white);
  }
}

function pushPortal(buffers, frame, sAt, outward) {
  const { across, thick, beam } = H.portal;
  SIDES.forEach((side) => pushLeg(buffers, frame, sAt, outward, side * across));
  const reach = across + thick / 2;
  pushSolidBox(buffers, frame, [sAt - beam.thick / 2, sAt + beam.thick / 2], [beam.from, beam.to], [-reach, reach], TONE.white);
}

function cableHeight(s, [s0, s1]) {
  const { top, low } = H.cable;
  const ratio = (s - (s0 + s1) / 2) / ((s1 - s0) / 2);
  return low + (top - low) * ratio * ratio;
}

function pushCableSide(buffers, frame, ends, side) {
  const { cable, hanger, hull } = H;
  const t = side * cable.across;
  const [s0, s1] = ends;
  const point = (s) => at(frame, s, cableHeight(s, ends), t);
  const marks = Array.from({ length: cable.pieces + 1 }, (_, index) => s0 + ((s1 - s0) * index) / cable.pieces);
  marks.slice(1).forEach((s, index) => pushRod(buffers, point(marks[index]), point(s), cable.rod, TONE.cable));
  pushRod(buffers, point(s0), at(frame, s0 - cable.stay, cable.anchor, t), cable.rod, TONE.cable);
  pushRod(buffers, point(s1), at(frame, s1 + cable.stay, cable.anchor, t), cable.rod, TONE.cable);
  const hangers = postsAlong(s0, s1, hanger.step).slice(1, -1);
  hangers.forEach((s, index) => {
    pushRod(buffers, point(s), at(frame, s, hull.top, t), hanger.rod, TONE.cable);
    const next = hangers[index + 1];
    if (next !== undefined) pushRod(buffers, point(s), at(frame, next, hull.top + hanger.foot, t), hanger.rod, TONE.cable);
  });
}

function pushHullSide(buffers, frame, [s0, s1], side) {
  const { across, top, red, bottom, pitch, tooth, proud } = H.hull;
  const normal = [frame.out[0] * side, 0, frame.out[1] * side];
  const face = (s, y, extra = 0) => at(frame, s, y, side * (across + extra));
  const split = top - red;
  pushPanel(buffers, [face(s0, split), face(s1, split), face(s1, top), face(s0, top)], normal, TONE.red);
  pushPanel(buffers, [face(s0, -bottom), face(s1, -bottom), face(s1, split), face(s0, split)], normal, TONE.white);
  for (let s = s0 + pitch / 2; s < s1 - pitch / 2; s += pitch) {
    const tip = face(s, split - tooth, proud);
    pushPanel(buffers, [face(s - pitch / 2, split, proud), tip, tip, face(s + pitch / 2, split, proud)], normal, TONE.red);
  }
}

function pushUnderside(buffers, frame, [s0, s1]) {
  const { across, bottom } = H.hull;
  pushPanel(buffers, [at(frame, s0, -bottom, -across), at(frame, s1, -bottom, -across), at(frame, s1, -bottom, across), at(frame, s0, -bottom, across)], [0, -1, 0], TONE.red);
}

function plaqueMesh(frame) {
  const { plaque, portal, colors } = H;
  const map = plaqueMap({ text: plaque.text, ground: null, ink: colors.plaqueInk, upright: false, aspect: plaque.aspect, frame: false, font: plaque.font });
  const material = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: ROUGHNESS });
  const y = (portal.beam.from + portal.beam.to) / 2;
  const turn = Math.atan2(frame.along[0], frame.along[1]);
  const pieces = portalSpots(frame).map((sAt, index) => {
    const outward = index === 0 ? -1 : 1;
    const [x, , z] = at(frame, sAt + outward * (portal.beam.thick / 2 + plaque.gap), y, 0);
    const geometry = new THREE.PlaneGeometry(plaque.width, plaque.height);
    geometry.rotateY(turn + (outward < 0 ? Math.PI : 0));
    return geometry.translate(x, y, z);
  });
  const mesh = new THREE.Mesh(mergeGeometries(pieces), material);
  mesh.receiveShadow = true;
  return mesh;
}

export function buildHuilanBridge(plan, night) {
  const group = new THREE.Group();
  const frame = huilanFrame(plan);
  if (!frame) return group;
  const buffers = createDetailBuffers();
  const ends = portalSpots(frame);
  SIDES.forEach((side) => {
    pushRailSide(buffers, frame, side);
    pushCableSide(buffers, frame, ends, side);
    pushHullSide(buffers, frame, ends, side);
  });
  pushUnderside(buffers, frame, ends);
  ends.forEach((sAt, index) => pushPortal(buffers, frame, sAt, index === 0 ? -1 : 1));
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ROUGHNESS, side: THREE.DoubleSide, emissive: new THREE.Color(HUILAN_NIGHT.glow), emissiveIntensity: 0 });
  night.add(material, HUILAN_NIGHT.strength);
  const mesh = detailMesh(buffers, material);
  mesh.castShadow = true;
  group.add(mesh, plaqueMesh(frame));
  return group;
}
