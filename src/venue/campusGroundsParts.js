import * as THREE from "three";
import { CAMPUS_LINES } from "../city/campusScanConfig.js";
import { CAMPUS_MAP } from "./campusMapConfig.js";
import { beam, box, metricGrid, piece, plate, posed, post } from "../city/landmarkParts.js";
import { pointsAlong, segmentsOf } from "../city/planMath.js";
import { metricPlane } from "./chainLink.js";
import { metricShape } from "./courtSurface.js";
import { BOARD, ENTRANCE, FLOOD_LAMP, NAME_WALL, PLANTER, POND, PORCH, ROUTE, SCREEN, SIGN_LETTERS, SLAB_GRID, STONE_POST } from "./campusGroundsConfig.js";
import { entranceSpan, screenFrame } from "./campusGroundsPlan.js";
import { NOTICE_BOARD } from "./noticeBoardConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 37、43 條。
const spread = (count, half) => Array.from({ length: count }, (_, index) => (count > 1 ? -half + (2 * half * index) / (count - 1) : 0));

export function letterPlate(key, face, tilt = 0) {
  const { size, lift, across, gap } = SIGN_LETTERS[key];
  return plate(key, size, [across, lift, face + gap * Math.cos(tilt)], 0, tilt);
}

export function metricUv(geometry) {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const uv = Array.from({ length: position.count }, (_, index) => {
    const [nx, ny, nz] = [Math.abs(normal.getX(index)), Math.abs(normal.getY(index)), Math.abs(normal.getZ(index))];
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    return ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y];
  }).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

function rampWall(material, [xa, xb], [ha, hb], thick, z) {
  const shape = new THREE.Shape([new THREE.Vector2(xa, 0), new THREE.Vector2(xb, 0), new THREE.Vector2(xb, hb), new THREE.Vector2(xa, ha)]);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geometry.setIndex(Array.from({ length: geometry.getAttribute("position").count }, (_, index) => index));
  return piece(material, metricUv(geometry.translate(0, 0, z - thick / 2)));
}

export function slopedWall(material, [x0, x1], [high, low], thick, z) {
  return rampWall(material, [x0, x1], [low, high], thick, z);
}

function entranceStairs() {
  const { podium, steps, wing } = ENTRANCE;
  const rise = podium.height / (steps.count + 1);
  const width = podium.width - steps.lip * 2;
  const stairs = Array.from({ length: steps.count }, (_, index) => {
    const reach = (steps.count - index) * steps.tread;
    return box("granite", [width, rise * (index + 1), reach], [0, 0, podium.depth + reach / 2]);
  });
  const { front } = entranceSpan();
  const wingX = -ENTRANCE.rampSide * (podium.width / 2 + wing.thick / 2);
  return [box("granite", [podium.width, podium.height, podium.depth], [0, 0, podium.depth / 2]), ...stairs, box("granite", [wing.thick, podium.height + wing.height, front], [wingX, 0, front / 2])];
}

function entranceCanopy() {
  const { width, depth, lift, thick, lip, lights, light } = ENTRANCE.canopy;
  const top = lift + thick;
  return [
    box("terrazzo", [width, thick, depth], [0, lift, depth / 2]),
    box("terrazzo", [width, lip[0], lip[1]], [0, top - lip[0] + lip[1], depth - lip[1] / 2]),
    ...[-1, 1].map((side) => box("terrazzo", [lip[1], lip[0], depth], [side * (width / 2 - lip[1] / 2), top - lip[0] + lip[1], depth / 2])),
    ...spread(lights, width / 3).map((x) => box("lamp", light, [x, lift - light[1], depth * 0.5])),
  ];
}

function entranceDoor() {
  const { podium } = ENTRANCE;
  const { width, height, out, mullions, mullion, transom } = ENTRANCE.door;
  const face = out + mullion[1] / 2;
  return [
    box("litGlass", [width, height, out], [0, podium.height, out / 2]),
    ...spread(mullions, width / 2).map((x) => box("steel", [mullion[0], height, mullion[1]], [x, podium.height, face])),
    box("steel", [width, mullion[0], mullion[1]], [0, podium.height + transom, face]),
  ];
}

function rampRail(x0, x1, low, high, z) {
  const { bars, radius, every, tube, sides } = ENTRANCE.rail;
  const height = Math.max(...bars);
  const count = Math.max(2, Math.round(Math.abs(x1 - x0) / every) + 1);
  const yAt = (x) => low + ((high - low) * (x - x0)) / (x1 - x0);
  const posts = Array.from({ length: count }, (_, index) => x0 + ((x1 - x0) * index) / (count - 1)).map((x) => post("steel", radius, height, [x, yAt(x), z], sides));
  const rail = (lift) => beam("steel", [x0, yAt(x0) + lift, z], [x1, yAt(x1) + lift, z], [tube, tube]);
  return [...posts, ...bars.map(rail)];
}

function entranceRamp() {
  const { podium, ramp, rampSide } = ENTRANCE;
  const [x1, x0] = [rampSide * (podium.width / 2), rampSide * (podium.width / 2 + ramp.length)];
  const z = ramp.inset + ramp.width / 2;
  const [xa, xb] = [Math.min(x0, x1), Math.max(x0, x1)];
  const heights = rampSide > 0 ? [podium.height, ramp.low] : [ramp.low, podium.height];
  return [rampWall("granite", [xa, xb], heights, ramp.width, z), ...rampRail(x0, x1, ramp.low, podium.height, ramp.inset + ramp.width)];
}

export const entrancePieces = () => [...entranceStairs(), ...entranceCanopy(), ...entranceDoor(), ...entranceRamp(), letterPlate("hallName", 0)];

function porchFrame() {
  const { width, depth, eave, ridge, post: size, frame, bays } = PORCH;
  const half = width / 2;
  const rafters = Array.from({ length: bays + 1 }, (_, index) => (depth * index) / bays).flatMap((z) => [-1, 1].map((side) => beam("steel", [side * half, eave, z], [0, ridge, z], frame)));
  return [
    ...[-1, 1].map((side) => box("steel", [size, eave, size], [side * (half - size / 2), 0, depth - size / 2])),
    ...[-1, 1].map((side) => beam("steel", [side * half, eave, 0], [side * half, eave, depth], frame)),
    beam("steel", [0, ridge, 0], [0, ridge, depth], frame),
    ...rafters,
  ];
}

function porchGlass() {
  const { width, depth, eave, ridge, lights } = PORCH;
  const half = width / 2;
  const slope = (side) => metricGrid("roofGlass", [[[side * half, eave, 0], [side * half, eave, depth]], [[0, ridge, 0], [0, ridge, depth]]], [side, 1, 0]);
  const gable = metricGrid("roofGlass", [[[-half, eave, depth], [half, eave, depth]], [[0, ridge, depth], [0, ridge, depth]]], [0, 0, 1]);
  return [slope(-1), slope(1), gable, ...spread(lights, half / 2).map((x) => box("lamp", [0.36, 0.05, 0.36], [x, eave - 0.05, depth / 2]))];
}

export const porchPieces = () => [...porchFrame(), ...porchGlass()];

export function nameWallPieces() {
  const { stone, plinth, rear } = NAME_WALL;
  const back = -plinth[2] / 2 + stone[2] / 2 + 0.1;
  const cladding = box(rear.look, [stone[0] + rear.thick * 2, stone[1] + rear.thick, rear.thick], [0, plinth[1], back - stone[2] / 2 - rear.thick / 2]);
  return [box("redTile", plinth, [0, 0, 0]), box("darkStone", stone, [0, plinth[1], back]), cladding, letterPlate("wallName", back + stone[2] / 2)];
}

// 見 docs/技術規範.md 第 9 節第 148 條「布告欄背面」：有公告的那面，背面也是絨布板。
function boardFace(notice) {
  const { width, height, bottom, depth } = BOARD;
  // 見 docs/技術規範.md 第 9 節第 216 條「校區配置圖」。
  if (!notice && CAMPUS_LINES) return [plate(CAMPUS_MAP.material, [width, height], [0, bottom + height / 2, depth / 2 + 0.012])];
  if (!notice) return [box("boardFace", [width, height, 0.01], [0, bottom, depth / 2 + 0.005])];
  return [plate(NOTICE_BOARD.material, [width, height], [0, bottom + height / 2, depth / 2 + 0.012]), box("noticeBack", [width, height, 0.01], [0, bottom, -depth / 2 - 0.005])];
}

export function boardPieces(notice = false) {
  const { width, height, bottom, frame, depth, header, post: stand, bed } = BOARD;
  const tall = bottom + height + frame + header;
  return [
    box("concrete", bed, [0, 0, 0]),
    ...[-1, 1].map((side) => post("white", stand.radius, tall, [side * (width / 2 - stand.inset), 0, -depth], stand.sides)),
    box("white", [width + frame * 2, height + frame * 2, depth], [0, bottom - frame, 0]),
    ...boardFace(notice),
    box("white", [width + frame * 2 + 0.1, header, depth + 0.06], [0, bottom + height + frame, 0]),
  ];
}

export function screenPieces(screen) {
  const { length, at, yaw } = screenFrame(screen);
  const { height, thick, base, cap, pier, every } = SCREEN;
  const body = height - base - cap;
  const piers = Math.max(1, Math.round(length / every));
  const pieces = [
    box("concrete", [length + pier, base, thick + 0.1], [0, 0, 0]),
    box("blocks", [length, body, thick], [0, base, 0]),
    box("concrete", [length + pier, cap, thick + 0.12], [0, height - cap, 0]),
    ...Array.from({ length: piers + 1 }, (_, index) => -length / 2 + (length * index) / piers).map((x) => box("concrete", [pier, height - cap, pier], [x, 0, 0])),
    ...[0, Math.PI].map((turn) => piece("blockGrid", metricPlane(length, body).rotateY(turn).translate(0, base + body / 2, Math.cos(turn) * (thick / 2 + 0.004)))),
  ];
  return pieces.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export function stonePieces([x, z]) {
  const { size, height, cap } = STONE_POST;
  return [box("sandstone", [size, height, size], [x, 0, z]), box("concrete", [size + 0.04, cap, size + 0.04], [x, height, z])];
}

export function planterPieces({ ring, look = "sandstone", capped = false }) {
  const { wall, height, cap } = PLANTER;
  const edges = ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);
  const walls = edges.map(([a, b]) => beam(look, [a[0], height / 2, a[1]], [b[0], height / 2, b[1]], [wall, height]));
  if (!capped) return walls;
  const top = height + cap.height / 2;
  return [...walls, ...edges.map(([a, b]) => beam(cap.look, [a[0], top, a[1]], [b[0], top, b[1]], [wall + cap.over * 2, cap.height]))];
}

const normalOf = ([ax, az], [bx, bz]) => {
  const length = Math.hypot(bx - ax, bz - az);
  return [-(bz - az) / length, (bx - ax) / length];
};

const shifted = ([x, z], [nx, nz], by) => [x + nx * by, z + nz * by];

function routeStrip([a, b], width) {
  const n = normalOf(a, b);
  return piece("paving", metricShape([shifted(a, n, width / 2), shifted(b, n, width / 2), shifted(b, n, -width / 2), shifted(a, n, -width / 2)], ROUTE.lift, 1));
}

function routeCurb([a, b], width, side) {
  const n = normalOf(a, b);
  const [thick, high] = ROUTE.curb;
  const by = side * (width / 2 + thick / 2);
  const [p, q] = [shifted(a, n, by), shifted(b, n, by)];
  return beam("granite", [p[0], high / 2, p[1]], [q[0], high / 2, q[1]], [thick, high]);
}

function grateAt([x, z], yaw) {
  const { size, thick } = ROUTE.grate;
  return [posed(box("grate", [size[0], thick, size[1]], [0, ROUTE.lift, 0]), { yaw, at: [x, 0, z] })];
}

function routeGrates({ line, width, curbs, grates }) {
  const side = curbs[0] ?? 1;
  return segmentsOf(line).flatMap(([a, b]) => {
    const n = normalOf(a, b);
    const yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    return pointsAlong([a, b], grates).map((point) => shifted(point, n, side * (width / 2 - ROUTE.grate.from))).flatMap((point) => grateAt(point, yaw));
  });
}

export function routePieces(route) {
  const segments = segmentsOf(route.line);
  return [...segments.map((segment) => routeStrip(segment, route.width)), ...route.curbs.flatMap((side) => segments.map((segment) => routeCurb(segment, route.width, side))), ...routeGrates(route)];
}

export const pavingPieces = ({ ring, look = "paving" }) => [piece(look, metricShape(ring, ROUTE.lift, 1))];

const rectRing = ([x0, z0], [x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function slabGridPieces({ from, to }) {
  const { cell, band, raise, look, joint } = SLAB_GRID;
  const [columns, rows] = [Math.round((to[0] - from[0]) / cell), Math.round((to[1] - from[1]) / cell)];
  const [stepX, stepZ] = [(to[0] - from[0]) / columns, (to[1] - from[1]) / rows];
  const cells = Array.from({ length: columns * rows }, (_, index) => [from[0] + (index % columns) * stepX, from[1] + Math.floor(index / columns) * stepZ]);
  const slab = (x, z) => metricShape(rectRing([x + band / 2, z + band / 2], [x + stepX - band / 2, z + stepZ - band / 2]), ROUTE.lift + raise, 1);
  return [piece(joint, metricShape(rectRing(from, to), ROUTE.lift, 1)), ...cells.map(([x, z]) => piece(look, slab(x, z)))];
}

const signedArea = (ring) => ring.reduce((sum, [x, z], index) => {
  const [nx, nz] = ring[(index + 1) % ring.length];
  return sum + x * nz - nx * z;
}, 0);

export function pondPieces({ ring }) {
  const [wide, high] = POND.rim;
  const edges = ring.map((point, index) => [point, ring[(index + 1) % ring.length]]);
  const surface = signedArea(ring) < 0 ? ring : [...ring].reverse();
  return [
    piece("pondWater", metricShape(surface, POND.water, 1)),
    ...edges.map(([a, b]) => beam("granite", [a[0], high / 2, a[1]], [b[0], high / 2, b[1]], [wide, high])),
  ];
}

export function floodPieces({ at, yaw, y }) {
  const [w, h, d] = FLOOD_LAMP.size;
  const head = [box("metal", [w, h, d], [0, -h / 2, 0]), box("lamp", [w - 0.06, h - 0.06, 0.02], [0, -h / 2 + 0.03, d / 2 + 0.01])];
  const arm = box("metal", [0.05, 0.05, FLOOD_LAMP.arm], [0, -0.025, -d / 2 - FLOOD_LAMP.arm / 2]);
  return [...head.map((item) => posed(item, { tip: 0.45 })), arm].map((item) => posed(item, { yaw, at: [at[0], y, at[1]] }));
}
