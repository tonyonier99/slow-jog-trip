import { box } from "../city/landmarkParts.js";
import { RENYAN } from "./campusLookConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 58、77 條（人言大樓南面與北面不同；塔頂比下面的中央柱寬）。
const SIDES = Object.freeze([-1, 1]);
const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);
const S = RENYAN.south;

export const crownWidth = (zones) => Math.max(zones.centre, (zones.centre + 2 * (zones.e + zones.r + zones.g)) * RENYAN.centre.crownShare);

function stripWall(half, face, [bottom, top]) {
  const span = 2 * half;
  const pitch = span / S.strips;
  const tall = top - bottom;
  return [
    box(SKIN.curtain, [span, tall, S.band], [0, bottom, face - S.band / 2]),
    ...range(0, S.strips + 1).map((index) => box(SKIN.cream, [S.mullion, tall, S.mullionProud * 2], [-half + index * pitch, bottom, face - S.band])),
    ...range(Math.round(bottom / RENYAN.floor), Math.round(top / RENYAN.floor) + 1).map((storey) =>
      box(SKIN.cream, [span, S.band, S.mullionProud * 2], [0, Math.min(storey * RENYAN.floor, top - S.band), face - S.band])),
  ];
}

function gridWall(half, face, [bottom, top], paneBox) {
  const { columns, width, height, sill } = S.grid;
  const pitch = (2 * half) / columns;
  const storeys = range(Math.round(bottom / RENYAN.floor), Math.round(top / RENYAN.floor));
  return storeys.flatMap((storey) => range(0, columns).map((index) =>
    paneBox([width, height, S.band * 2], [-half + (index + 0.5) * pitch, storey * RENYAN.floor + sill, face])));
}

function entrance(half, wall) {
  const { share, from, to, out, frame } = S.entrance;
  const wide = 2 * half * share;
  const deep = S.out + out;
  const [bottom, top] = [from * RENYAN.floor, to * RENYAN.floor];
  const z = wall - deep / 2;
  return [
    box(SKIN.cream, [wide, frame, deep], [0, top - frame, z]),
    box(SKIN.cream, [wide, frame / 2, deep], [0, bottom, z]),
    ...SIDES.map((side) => box(SKIN.cream, [frame, top - bottom, deep], [side * (wide - frame) / 2, bottom, z])),
    box(SKIN.curtain, [wide - 2 * frame, top - bottom - frame, S.band], [0, bottom + frame / 2, wall - deep + S.band]),
  ];
}

function towerPanes(depth, zones, height, paneBox) {
  const { columns, width, height: tall, sill } = S.towerPanes;
  const c = RENYAN.centre;
  const face = -(depth / 2 + RENYAN.proud + RENYAN.trim.centreOut);
  const crown = crownWidth(zones);
  const pitch = crown / columns;
  const rows = Math.floor((c.rise - c.loggia.height) / RENYAN.floor);
  return range(0, rows).flatMap((row) => range(0, columns).map((index) =>
    paneBox([width, tall, S.band], [-crown / 2 + (index + 0.5) * pitch, height + row * RENYAN.floor + sill, face])));
}

export const endHeight = (height) => height - (RENYAN.endDrop ?? 0) * RENYAN.floor;

function endStrips(depth, zones, height) {
  const { count, width, from, inset, material = SKIN.curtain } = S.endStrips;
  const face = -(depth / 2 + RENYAN.proud + RENYAN.trim.endOut);
  const top = endHeight(height);
  return SIDES.flatMap((side) => range(0, count).map((index) => {
    const x = side * (zones.red[1] + inset + ((index + 0.5) / count) * (zones.e - 2 * inset));
    return box(material, [width, top - from * RENYAN.floor - RENYAN.floor, S.band], [x, from * RENYAN.floor, face - S.band / 2]);
  }));
}

// 見 docs/技術規範.md 第 9 節第 175 條「人言南面中段」（沒設 cornice 不畫）。
function bayCornice(half, face, top) {
  const c = S.cornice;
  if (!c) return [];
  return c.lines.map((below) => box(SKIN.cream, [2 * half + 2 * c.out, c.height, c.out * 2], [0, top - below * RENYAN.floor - c.height, face]));
}

export function renyanSouth(fit, zones, paneBox) {
  const { floor, floors, base } = RENYAN;
  const height = floors * floor;
  const half = zones.glass[1];
  const wall = -(fit.depth / 2);
  const face = wall - S.out;
  const stripTop = S.stripTop * floor;
  const bayTop = (S.bayTop ?? floors) * floor;
  return [
    box(SKIN.cream, [2 * half, bayTop - base * floor, S.out], [0, base * floor, wall - S.out / 2]),
    ...stripWall(half, face, [base * floor, stripTop]),
    ...gridWall(half, face, [stripTop, bayTop], paneBox),
    ...bayCornice(half, face, bayTop),
    ...entrance(half, wall),
    ...towerPanes(fit.depth, zones, height, paneBox),
    ...endStrips(fit.depth, zones, height),
  ];
}
