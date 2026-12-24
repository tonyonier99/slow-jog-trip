import * as THREE from "three";
import { injectAfter } from "../shaderInject.js";
import { createDetailBuffers, detailMesh, pushSolidBox } from "./detailBuffers.js";
import { pushRod } from "./huilanBridge.js";
import { corridorFrame, corridorLamps, corridorRange, corridorSpot, museumOf, plazaRailPosts } from "./huilanSite.js";
import { plaqueMap } from "./landmarkText.js";
import { CORRIDOR, MUSEUM, PLAZA } from "./qijiaochuanLook.js";

const tone = (hex) => new THREE.Color(hex);
const f = (value) => value.toFixed(4);
const frameBetween = (a, b) => {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return { frame: { origin: a, along, out: [-along[1], along[0]] }, length };
};
const at3 = ({ origin, along, out }, s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];

const PLAZA_FRAGMENT = `
{
  vec2 hexSize = vec2(1.0, 1.7320508);
  vec2 uv = vPlaza / ${f(PLAZA.hex)};
  vec2 a = mod(uv, hexSize) - hexSize * 0.5;
  vec2 b = mod(uv - hexSize * 0.5, hexSize) - hexSize * 0.5;
  vec2 cell = dot(a, a) < dot(b, b) ? a : b;
  vec2 id = floor((uv - cell) * 2.0 + 0.5);
  vec2 q = abs(cell);
  float rim = max(dot(q, normalize(hexSize)), q.x);
  float near = 1.0 - smoothstep(${f(PLAZA.fade[0])}, ${f(PLAZA.fade[1])}, length(vViewPosition));
  float joint = smoothstep(0.5 - ${f(PLAZA.joint)}, 0.5 - ${f(PLAZA.joint * 0.4)}, rim);
  float pick = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453);
  diffuseColor.rgb *= mix(${f(PLAZA.tone[0])}, ${f(PLAZA.tone[1])}, pick);
  diffuseColor.rgb *= 1.0 - ${f(PLAZA.jointDepth)} * joint * near;
}
`;

function plazaDisc() {
  const geometry = new THREE.CircleGeometry(PLAZA.radius + PLAZA.rim, PLAZA.pieces);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(PLAZA.centre[0], PLAZA.lift, PLAZA.centre[1]);
  const material = new THREE.MeshStandardMaterial({ color: PLAZA.tint, roughness: PLAZA.roughness, polygonOffset: true, polygonOffsetFactor: PLAZA.offset, polygonOffsetUnits: PLAZA.offset });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vPlaza;"), "#include <begin_vertex>", "vPlaza = position.xz;");
    shader.fragmentShader = injectAfter(injectAfter(shader.fragmentShader, "#include <common>", "varying vec2 vPlaza;"), "#include <color_fragment>", PLAZA_FRAGMENT);
  };
  material.customProgramCacheKey = () => "huilan-plaza";
  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

function pushLatticeBay(buffers, frame, [s0, s1], [low, high], color) {
  const { lattice } = PLAZA.rail;
  const mid = (s0 + s1) / 2;
  [[s0, low, mid, high], [mid, high, s1, low], [s0, high, mid, low], [mid, low, s1, high]].forEach(([sa, ya, sb, yb]) => pushRod(buffers, at3(frame, sa, ya, 0), at3(frame, sb, yb, 0), lattice, color));
}

function pushPlazaBay(buffers, a, b) {
  const { rail } = PLAZA;
  const { frame, length } = frameBetween(a, b);
  const [wood, dark, curb] = [tone(rail.color), tone(rail.dark), tone(rail.curb.color)];
  const base = rail.curb.height;
  const half = rail.post / 2;
  pushSolidBox(buffers, frame, [0, length], [0, base], [-rail.curb.width / 2, rail.curb.width / 2], curb);
  rail.bars.forEach((y) => pushSolidBox(buffers, frame, [half, length - half], [base + y - rail.bar / 2, base + y + rail.bar / 2], [-rail.bar / 2, rail.bar / 2], wood));
  pushLatticeBay(buffers, frame, [half, length - half], [base + rail.bars[0], base + rail.bars[1]], dark);
  return { frame, length };
}

function pushPlazaPost(buffers, [x, z]) {
  const { rail } = PLAZA;
  const frame = { origin: [x, z], along: [1, 0], out: [0, 1] };
  const base = rail.curb.height;
  const [post, cap, knob] = [rail.post / 2, rail.cap.size / 2, rail.knob.size / 2];
  const top = base + rail.height;
  pushSolidBox(buffers, frame, [-post, post], [base, top], [-post, post], tone(rail.color));
  pushSolidBox(buffers, frame, [-cap, cap], [top, top + rail.cap.height], [-cap, cap], tone(rail.color));
  pushSolidBox(buffers, frame, [-knob, knob], [top + rail.cap.height, top + rail.cap.height + rail.knob.height], [-knob, knob], tone(rail.dark));
}

function pushPlazaRails(buffers) {
  plazaRailPosts().forEach((posts) => {
    posts.slice(1).forEach((b, index) => pushPlazaBay(buffers, posts[index], b));
    posts.forEach((spot) => pushPlazaPost(buffers, spot));
  });
}

function pushCorridorRail(buffers, frame) {
  const { rail } = CORRIDOR;
  const [from, to] = corridorRange(frame);
  const [post, bar] = [tone(rail.postColor), tone(rail.barColor)];
  const t = frame.offset;
  const count = Math.max(1, Math.round((to - from) / rail.postStep));
  for (let index = 0; index <= count; index += 1) {
    const s = from + ((to - from) * index) / count;
    pushSolidBox(buffers, frame, [s - rail.post / 2, s + rail.post / 2], [0, rail.height + rail.bar], [t - rail.post / 2, t + rail.post / 2], post);
  }
  rail.bars.forEach((y) => pushSolidBox(buffers, frame, [from, to], [y - rail.bar / 2, y + rail.bar / 2], [t - rail.bar / 2, t + rail.bar / 2], bar));
}

function pushLamps(buffers, glass, frame) {
  const { lamp } = CORRIDOR;
  const t = frame.offset - lamp.inset;
  const head = lamp.head.size / 2;
  corridorLamps(frame).forEach((s) => {
    pushSolidBox(buffers, frame, [s - lamp.pole / 2, s + lamp.pole / 2], [0, lamp.height], [t - lamp.pole / 2, t + lamp.pole / 2], tone(lamp.color));
    pushSolidBox(buffers, frame, [s - lamp.base / 2, s + lamp.base / 2], [0, lamp.baseHeight], [t - lamp.base / 2, t + lamp.base / 2], tone(lamp.color));
    pushSolidBox(glass, frame, [s - head, s + head], [lamp.height, lamp.height + lamp.head.height], [t - head, t + head], tone(lamp.glass));
    pushSolidBox(buffers, frame, [s - head * lamp.capWiden, s + head * lamp.capWiden], [lamp.height + lamp.head.height, lamp.height + lamp.head.height + lamp.cap], [t - head * lamp.capWiden, t + head * lamp.capWiden], tone(lamp.color));
  });
}

function pushFlood(buffers, glass, frame, s) {
  const { height, size: [wide, tall, deep], rim, color, glass: lit, reach, plate, arm } = MUSEUM.flood;
  const mid = height + tall / 2;
  pushSolidBox(buffers, frame, [s - plate[0] / 2, s + plate[0] / 2], [mid - plate[1] / 2, mid + plate[1] / 2], [0, plate[2]], tone(color));
  pushSolidBox(buffers, frame, [s - arm / 2, s + arm / 2], [mid - arm / 2, mid + arm / 2], [0, reach], tone(color));
  pushSolidBox(buffers, frame, [s - wide / 2, s + wide / 2], [height, height + tall], [reach, reach + deep], tone(color));
  pushSolidBox(glass, frame, [s - wide / 2 + rim, s + wide / 2 - rim], [height + rim, height + tall - rim], [reach + deep, reach + deep + rim], tone(lit));
}

function pushBanner(buffers, glass, { frame, length }) {
  const { banner } = MUSEUM;
  const s0 = (length - banner.width) / 2;
  const [s1, t] = [s0 + banner.width, banner.out];
  banner.posts.forEach((share) => {
    const s = s0 + banner.width * share;
    pushSolidBox(buffers, frame, [s - banner.post / 2, s + banner.post / 2], [0, banner.top + banner.postRise], [t - banner.post / 2, t + banner.post / 2], tone(banner.postColor));
  });
  pushSolidBox(buffers, frame, [s0, s1], [banner.band, banner.top], [t + banner.post / 2, t + banner.post / 2 + banner.thick], tone(banner.red));
  pushSolidBox(buffers, frame, [s0, s1], [banner.panel[1], banner.band], [t + banner.post / 2, t + banner.post / 2 + banner.thick], tone(banner.white));
  pushSolidBox(buffers, frame, [s0 + banner.post, s1 - banner.post], [banner.panel[0], banner.panel[1]], [t + banner.post / 2, t + banner.post / 2 + banner.thick], tone(banner.panelColor));
  MUSEUM.flood.at.forEach((share) => pushFlood(buffers, glass, frame, length * share));
}

function bannerText({ frame, length }) {
  const { banner } = MUSEUM;
  const map = plaqueMap({ text: banner.text, ground: null, ink: banner.ink, upright: false, aspect: banner.width / (banner.band - banner.panel[1]), frame: false, font: banner.font });
  const material = new THREE.MeshStandardMaterial({ map, alphaTest: banner.alphaTest, roughness: banner.roughness });
  const geometry = new THREE.PlaneGeometry(banner.width * banner.textShare, (banner.band - banner.panel[1]) * banner.textShare);
  const [x, , z] = at3(frame, length / 2, 0, banner.out + banner.post / 2 + banner.thick + banner.gap);
  geometry.rotateY(Math.atan2(frame.out[0], frame.out[1]));
  geometry.translate(x, (banner.band + banner.panel[1]) / 2, z);
  return new THREE.Mesh(geometry, material);
}

export function buildHuilanPlaza(plan, night) {
  const group = new THREE.Group();
  if (!plan) return group;
  const [buffers, glass] = [createDetailBuffers(), createDetailBuffers()];
  pushPlazaRails(buffers);
  const corridor = corridorFrame(plan);
  if (corridor) {
    pushCorridorRail(buffers, corridor);
    pushLamps(buffers, glass, corridor);
  }
  const face = museumOf(plan);
  if (face) pushBanner(buffers, glass, face);
  const solid = detailMesh(buffers, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: CORRIDOR.roughness }));
  solid.castShadow = true;
  const glassMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: CORRIDOR.roughness, emissive: tone(CORRIDOR.lamp.glow), emissiveIntensity: 0 });
  night.add(glassMaterial, CORRIDOR.lamp.strength);
  group.add(plazaDisc(), solid, detailMesh(glass, glassMaterial));
  if (face) group.add(bannerText(face));
  return group;
}
