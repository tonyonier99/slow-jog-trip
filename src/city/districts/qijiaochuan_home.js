import * as THREE from "three";
import { frameOf, pushBox, pushSolidBox } from "../detailBuffers.js";
import { HOUSE_DRESS as D, HOUSE_YARD as Y, TIN_CAP as T } from "../qijiaochuanLook.js";
import { CITY } from "../cityConfig.js";
import { insideRing } from "../planMath.js";
import { hash } from "../planMath.js";
import { pushSlope } from "./dadaocheng_shapes.js";
import { PALETTE, frontEdges, pick, roomAt } from "./chishang_parts.js";
import { pushCrates } from "./chishang_props.js";
import { pushPrism } from "./dadaocheng_shapes.js";

const AWNING = Object.freeze({ share: 0.7, top: 3.25, drop: 0.3, reach: 1.3, inset: 0.25, minFront: 4, arm: 0.05, armStep: 2.6, salts: Object.freeze({ show: 901, color: 902 }) });

function pushArms(buffers, frame, [from, to], { top, drop, reach, arm, armStep }) {
  const count = Math.max(2, Math.round((to - from) / armStep) + 1);
  for (let index = 0; index < count; index += 1) {
    const s = from + ((to - from - arm) * index) / (count - 1);
    pushBox(buffers, frame, [s, s + arm], [top - drop - arm, top - drop], [0, reach], PALETTE.steel);
  }
}

export function pushFrontAwning(buffers, building) {
  if (building.levels < 2 || hash(building.index, AWNING.salts.show) > AWNING.share) return;
  const [front] = frontEdges(building);
  if (front.length < AWNING.minFront) return;
  const frame = frameOf(front);
  const span = [AWNING.inset, front.length - AWNING.inset];
  const { top, drop, reach } = AWNING;
  pushSlope(buffers, frame, span, [0.02, top], [reach, top - drop], pick(PALETTE.tinRoofs, building.index, AWNING.salts.color));
  pushArms(buffers, frame, span, AWNING);
}

const tone = (list, index, salt) => new THREE.Color(list[Math.floor(hash(index, salt) * list.length)]);
const PLATE = new THREE.Color(D.plate.color);

function pushPots(buffers, frame, index, length) {
  const { pots, salts } = D;
  if (hash(index, salts.pots) > pots.share) return;
  const count = 1 + Math.floor(hash(index, salts.potCount) * pots.most);
  for (let pot = 0; pot < count; pot += 1) {
    const s = pots.from + pot * pots.gap;
    if (s + pots.size > length) return;
    const t = [pots.back, pots.back + pots.size];
    const crown = pots.crown[0] + hash(index * 5 + pot, salts.leaf) * (pots.crown[1] - pots.crown[0]);
    pushSolidBox(buffers, frame, [s, s + pots.size], [0, pots.size], t, tone(pots.pot, index * 3 + pot, salts.potColor));
    pushSolidBox(buffers, frame, [s - 0.04, s + pots.size + 0.04], [pots.size, pots.size + crown], [t[0] - 0.04, t[1] + 0.04], tone(pots.leaf, index * 7 + pot, salts.leaf));
  }
}

// pots、mailColors：見 docs/技術規範.md 第 9 節第 161 條；沒設照舊。
export function pushHouseDress(buffers, building, { pots = true, mailColors = D.mailbox.colors } = {}) {
  const [front] = frontEdges(building);
  if (!front || front.length < D.mailbox.at + 1) return;
  const frame = frameOf(front);
  const { plate, mailbox, salts } = D;
  pushBox(buffers, frame, [plate.at, plate.at + plate.size[0]], [plate.lift, plate.lift + plate.size[1]], [0, plate.proud], PLATE);
  if (hash(building.index, salts.mail) < mailbox.share) {
    const [wide, tall, deep] = mailbox.size;
    pushSolidBox(buffers, frame, [mailbox.at, mailbox.at + wide], [mailbox.lift, mailbox.lift + tall], [0, deep], tone(mailColors, building.index, salts.mailColor));
  }
  if (pots) pushPots(buffers, frame, building.index, front.length);
}

const spotAt = (frame, s, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

function pushCylinders(buffers, frame, s, roll, kind) {
  const spec = Y[kind];
  const color = tone(spec.colors, Math.floor(roll * 97), Y.salts.color);
  for (let index = 0; index < spec.count; index += 1) {
    const at = spotAt(frame, s + index * spec.pitch, Y.wallGap + spec.radius);
    pushPrism(buffers, at, spec.radius, [0, spec.height], kind === "gas" ? color : tone(spec.colors, Math.floor(roll * 97) + index, Y.salts.color), spec.sides);
    if (kind === "gas") pushPrism(buffers, at, spec.radius * 0.7, [spec.height, spec.height + spec.collar], PALETTE.steel, spec.sides);
  }
  return spec.count * spec.pitch;
}

function pushStack(buffers, frame, s, kind) {
  const spec = Y[kind];
  const [long, deep, tall] = spec.size;
  const t = [Y.wallGap, Y.wallGap + deep];
  const layers = spec.layers ?? 1;
  for (let layer = 0; layer < layers; layer += 1) {
    const y = (tall / layers) * layer;
    pushSolidBox(buffers, frame, [s, s + long], [y, y + (tall / layers) * 0.9], t, new THREE.Color(spec.color).multiplyScalar(1 - layer * 0.06));
  }
  return long;
}

function pushYardItem(buffers, frame, s, kind, roll) {
  if (kind === "gas" || kind === "buckets") return pushCylinders(buffers, frame, s, roll, kind);
  if (kind === "crates") {
    pushCrates(buffers, frame, [s, Y.wallGap], roll);
    return 0.55;
  }
  return pushStack(buffers, frame, s, kind);
}

function sideEdge(building) {
  const [front] = frontEdges(building);
  return building.edges.filter((edge) => edge !== front && edge.length >= Y.minSide).sort((a, b) => b.length - a.length)[0] ?? null;
}

export function pushHouseYard(buffers, building) {
  if (hash(building.index, Y.salts.show) > Y.share) return;
  const edge = sideEdge(building);
  if (!edge) return;
  const frame = frameOf(edge);
  const count = 1 + Math.floor(hash(building.index, Y.salts.count) * Y.most);
  let s = Y.start;
  for (let item = 0; item < count; item += 1) {
    const roll = hash(building.index * 7 + item, Y.salts.kind);
    const kind = Y.kinds[Math.floor(roll * Y.kinds.length)];
    const radius = Y[kind].footprint;
    const reach = Y[kind].size?.[0] ?? (Y[kind].count ? Y[kind].count * Y[kind].pitch : radius * 2);
    const centres = Array.from({ length: Math.max(1, Math.ceil(reach / (radius * 2))) }, (_, k) => Math.min(s + radius * (2 * k + 1), s + reach - radius));
    const t = Y.wallGap + radius / 2;
    if (s + reach > edge.length - Y.start || !centres.every((c) => roomAt(buffers, frame, c, t, radius))) return;
    const used = pushYardItem(buffers, frame, s, kind, roll);
    centres.forEach((c) => buffers.block?.({ frame, s: c, t, radius }));
    s += used + Y.gap;
  }
}

function capBox(building, edge) {
  const frame = frameOf(edge);
  const [dx, dz] = [building.center[0] - edge.a[0], building.center[1] - edge.a[1]];
  const behind = -2 * (dx * edge.normal[0] + dz * edge.normal[1]);
  const t = [-behind * T.depthShare, -T.inset];
  const s = [T.inset, edge.length - T.inset];
  if (behind < T.minDepth || s[1] - s[0] < T.minFront) return null;
  const corners = [[s[0], t[0]], [s[1], t[0]], [s[0], t[1]], [s[1], t[1]]].map(([along, across]) => [frame.origin[0] + frame.along[0] * along + frame.out[0] * across, frame.origin[1] + frame.along[1] * along + frame.out[1] * across]);
  return corners.every(([x, z]) => insideRing(x, z, building.ring)) ? { frame, s, t } : null;
}

export function pushTinCap(buffers, building) {
  if (building.levels < T.minLevels || hash(building.index, T.salts.show) > T.share) return;
  const [front] = frontEdges(building);
  const box = front ? capBox(building, front) : null;
  if (!box) return;
  const roof = building.levels * CITY.levelHeight;
  const { frame, s, t } = box;
  pushBox(buffers, frame, s, [roof, roof + T.wall], t, tone(T.walls, building.index, T.salts.wall));
  pushSlope(buffers, frame, [s[0] - T.overhang, s[1] + T.overhang], [t[0] - T.overhang, roof + T.wall + T.fall], [t[1] + T.overhang, roof + T.wall], tone(T.roofs, building.index, T.salts.roof));
}
