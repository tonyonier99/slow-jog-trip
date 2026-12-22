import { beam, disc } from "../city/landmarkParts.js";
import { RENYAN } from "./renyanTowerConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { RENYAN_FRONT } from "./renyanFrontConfig.js";
import { SIDES, pane, range, slab, spots } from "./renyanKit.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：北面」。
const N = RENYAN_FRONT.north;

function glassBay([from, to]) {
  const { storeys: [low, high], pilasters, width, proud, frame } = RENYAN.bays;
  const [y0, y1] = [low * RENYAN.floor, high * RENYAN.floor];
  const span = to - from;
  const mid = (from + to) / 2;
  return [
    pane([span, y1 - y0], [mid, y0], 0.05, SKIN.curtain),
    ...range(0, pilasters + 1).map((index) => slab(SKIN.cream, [width, y1 - y0, proud], [from + width / 2 + ((span - width) * index) / pilasters, y0])),
    ...[y0, y1 - frame].map((y) => slab(SKIN.cream, [span, frame, proud], [mid, y])),
  ];
}

function shaft(half) {
  const { out, top, slots, slot, from, to, arches: a, cap } = RENYAN.shaft;
  const bottom = RENYAN.base * RENYAN.floor;
  const pitch = (2 * half) / slots;
  const back = RENYAN.crown.north.front;
  return [
    slab(SKIN.cream, [2 * half, top - bottom, out - 0.3], [0, bottom]),
    slab(SKIN.cream, [2 * half, from - bottom, 0.3], [0, bottom], out - 0.3),
    slab(SKIN.cream, [2 * half, top - to, 0.3], [0, to], out - 0.3),
    ...range(0, slots + 1).map((index) => slab(SKIN.cream, [index % slots === 0 ? (pitch - slot) / 2 : pitch - slot, to - from, 0.3], [-half + index * pitch + (index === 0 ? 1 : index === slots ? -1 : 0) * (pitch - slot) / 4, from], out - 0.3)),
    ...spots(slots, 2 * half).map((x) => pane([slot, to - from], [x, from], out - 0.27, SKIN.lobby)),
    ...spots(a.count, 2 * half - 1).flatMap((x) => [slab("archDark", [a.width, a.height, 0.04], [x, a.from], out), disc("archDark", a.width / 2, 0.08, [x, a.from + a.height, out], 16)]),
    beam(SKIN.cream, [0, top, out], [0, top + cap, back], [2 * half, 0.2]),
  ];
}

function bayCentres(reach) {
  const count = Math.max(1, Math.round((2 * reach) / N.bay));
  return { pitch: (2 * reach) / count, centres: spots(count, 2 * reach) };
}

function canopy(reach) {
  const { y, reach: far, tube, slats, slat, material, bracket } = N.canopy;
  const wide = 2 * reach;
  const steps = range(0, slats).map((index) => N.proud + 0.12 + (index * (far - 0.3)) / slats);
  return [
    ...steps.map((out) => slab(material, [wide, slat[1], slat[0]], [0, y], out)),
    ...[N.proud, N.proud + far].map((out) => slab(material, [wide, tube, tube], [0, y - tube / 2], out)),
    ...bayCentres(reach).centres.flatMap((x) => SIDES.map((side) => slab(material, [bracket, bracket * 1.6, far], [x + side * (N.glass / 2 - 0.1), y - bracket * 1.6], N.proud))),
  ];
}

function windowBay(x) {
  const { glass, sill, head, proud, trim } = N;
  return [
    pane([glass, head - sill], [x, sill], N.glassBack, SKIN.tall),
    slab(trim, [glass + 0.1, 0.1, proud + 0.08], [x, sill - 0.05]),
  ];
}

function grille(x) {
  const { width, height, from, frame, recess, bars, bar: thin } = N.grilles;
  const out = N.proud + 0.01;
  const bar = (w, h, dx, y) => slab(N.trim, [w, h, 0.04], [x + dx, y], out);
  return [
    slab(recess, [width, height, 0.01], [x, from], out - 0.005),
    ...range(1, bars + 1).map((index) => bar(width, thin, 0, from + (index * height) / (bars + 1))),
    ...[from, from + height - frame].map((y) => bar(width, frame, 0, y)),
    ...[-1, 0, 1].map((side) => bar(frame, height, (side * (width - frame)) / 2, from)),
  ];
}

function granite(reach) {
  const top = RENYAN.base * RENYAN.floor;
  const { pitch, centres } = bayCentres(reach);
  const pier = pitch - N.glass;
  const last = centres.length;
  return [
    slab(N.granite, [2 * reach, N.sill, N.proud], [0, 0]),
    slab(N.granite, [2 * reach, top - N.head, N.proud], [0, N.head]),
    ...range(0, last + 1).map((index) => {
      const edge = index === 0 ? 1 : index === last ? -1 : 0;
      return slab(N.granite, [edge ? pier / 2 : pier, N.head - N.sill, N.proud], [-reach + index * pitch + (edge * pier) / 4, N.sill]);
    }),
    ...centres.flatMap(windowBay),
    ...centres.flatMap((x) => SIDES.map((side) => x + side * N.grilles.apart)).flatMap(grille),
  ];
}

export function renyanNorth(width, reach) {
  const [inner, outer] = [RENYAN.shaftHalf * width, RENYAN.glassHalf * width];
  return [...SIDES.flatMap((side) => glassBay(side > 0 ? [inner, outer] : [-outer, -inner])), ...shaft(inner), ...granite(reach), ...canopy(reach)];
}
