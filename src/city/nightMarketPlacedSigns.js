import * as THREE from "three";
import { QUALITY } from "../quality.js";
import { ACTIVE_CITY } from "./cityConfig.js";
import { pushBox, pushFin, pushPanel, pushSlab } from "./detailBuffers.js";
import { cropped } from "./signs/signPanels.js";
import { PLACE_LOOK as L, SIGN_PLACES } from "./signs/signPlaces.js";

// 規則見 docs/技術規範.md 第 9 節第 201 條「指定位置」：街景照片拍得到的店面，照片上的位置、形式、底色照做。
const FULL = QUALITY.id === "high";
const METAL = new THREE.Color(0xa9adaf);
const IRON = new THREE.Color(0x3a3c3f);
const PLACES = SIGN_PLACES[ACTIVE_CITY] ?? [];

export const placeOf = (edge) => PLACES.find(({ at }) => Math.hypot(at[0] - edge.mid[0], at[1] - edge.mid[1]) < L.match) ?? null;
export const isCleared = (place, [from, to]) => Boolean(place?.clears.some(([s0, s1]) => s0 < to && s1 > from));

const paintOf = (parts, item, salt) => {
  const paint = parts.signs.named(item.title, salt);
  return { ...paint, lit: item.lit ?? Math.max(L.leastLit, paint.lit), cell: item.crop ? cropped(paint.cell, item.crop) : paint.cell };
};

function pushFace(parts, frame, item, back, salt) {
  const t = item.t + back;
  if (FULL && item.t > L.casing * 10) pushBox(parts.body, frame, item.s, item.y, [Math.max(0, t - 0.22), t - 0.01], METAL);
  parts.write({ frame, s: item.s, y: item.y, t, lean: item.lean ?? 0, ...paintOf(parts, item, salt) });
}

function pushTrussTo(parts, frame, item, [near, far]) {
  const share = Math.min(1, ((far - near) * 4) / (item.y[1] - item.y[0]));
  parts.write({ frame, s: item.s, y: item.y, t: [near, far], thick: item.thick * 0.8, cell: cropped(parts.signs.truss, [0, 0, share, 1]) });
}

function pushSide(parts, frame, item, back, salt) {
  const t = item.t.map((value) => value + back);
  const half = item.thick / 2;
  if (FULL) pushSlab(parts.body, frame, [item.s - half, item.s + half], item.y, t, METAL);
  if (FULL && t[0] > L.truss) pushTrussTo(parts, frame, item, [0, t[0]]);
  if (FULL) item.y.forEach((y) => pushFin(parts.body, frame, [item.s - 0.03, item.s + 0.03], [y - 0.03, y + 0.03], [0, t[1]], IRON));
  parts.write({ frame, ...item, t, ...paintOf(parts, item, salt) });
}

function pushShutters(parts, frame, item, back, salt) {
  const wide = (item.s[1] - item.s[0]) / item.count;
  Array.from({ length: item.count }, (_, index) => item.s[0] + wide * index).forEach((from, index) => {
    parts.write({ frame, s: [from + L.shutterGap / 2, from + wide - L.shutterGap / 2], y: item.y, t: item.t, ...paintOf(parts, item, salt + index), lit: 0 });
  });
}

function pushFlags(parts, frame, item, back, salt) {
  const wide = (item.s[1] - item.s[0]) / item.count;
  const paint = paintOf(parts, item, salt);
  const t = item.t + back;
  if (FULL) pushFin(parts.body, frame, item.s, [item.y[1], item.y[1] + L.rail], [t - L.rail, t], IRON);
  const turned = frame.along[0] * frame.out[1] - frame.along[1] * frame.out[0] < 0;
  Array.from({ length: item.count }, (_, index) => index).forEach((index) => {
    const from = item.s[0] + wide * index;
    const order = turned ? item.count - 1 - index : index;
    const cell = cropped(paint.cell, [0.05 + (0.9 * order) / item.count, 0.06, 0.05 + (0.9 * (order + 1)) / item.count, 0.94]);
    parts.write({ frame, s: [from + L.flagGap / 2, from + wide - L.flagGap / 2], y: item.y, t: t + (index % 2) * 0.03, ...paint, cell });
  });
}

function pushStripe(parts, frame, [s0, s1], item, t, color) {
  const { origin, along, out } = frame;
  const at = (s, y, d) => [origin[0] + along[0] * s + out[0] * d, y, origin[1] + along[1] * s + out[1] * d];
  const { skirt, scallop, inner, under } = L.awning;
  const low = item.y - item.fall;
  const slope = [out[0] * 0.35, 0.93, out[1] * 0.35];
  const front = [out[0], 0, out[1]];
  const inset = (s1 - s0) * inner;
  const tip = t + item.reach;
  const top = [at(s0, item.y, t), at(s1, item.y, t), at(s1, low, tip), at(s0, low, tip)];
  pushPanel(parts.body, top, slope, color);
  pushPanel(parts.body, [...top].reverse(), slope.map((value) => -value), color.clone().multiplyScalar(under));
  pushPanel(parts.body, [at(s0, low - skirt, tip), at(s1, low - skirt, tip), at(s1, low, tip), at(s0, low, tip)], front, color);
  if (FULL) pushPanel(parts.body, [at(s0 + inset, low - skirt - scallop, tip), at(s1 - inset, low - skirt - scallop, tip), at(s1, low - skirt, tip), at(s0, low - skirt, tip)], front, color);
}

function pushPlacedAwning(parts, frame, item, back) {
  const colors = item.colors.map((hex) => new THREE.Color(hex));
  const count = FULL ? Math.round((item.s[1] - item.s[0]) / L.awning.stripe) : 2;
  const wide = (item.s[1] - item.s[0]) / count;
  Array.from({ length: count }, (_, index) => item.s[0] + wide * index).forEach((from, index) => pushStripe(parts, frame, [from, from + wide], item, item.t + back, colors[index % colors.length]));
}

const PUSH = Object.freeze({ face: pushFace, side: pushSide, shutters: pushShutters, flags: pushFlags, awning: pushPlacedAwning });

export function pushPlaced(parts, frame, place, balcony, salt) {
  place.items.forEach((item, index) => {
    const top = Array.isArray(item.y) ? item.y[1] : item.y;
    PUSH[item.kind](parts, frame, item, top > L.reachUp ? balcony : 0, salt + index * 11);
  });
}
