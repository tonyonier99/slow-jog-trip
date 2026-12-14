import * as THREE from "three";
import { FACADE } from "../cityConfig.js";
import { pushBox, tiledInto } from "../detailBuffers.js";
import { PALETTE, pushBrace, pushPlate, pushPost, pushQuad, pushRail, storeyFloor } from "./strasbourg_parts.js";
import { roofTilesOf } from "../roofTiles.js";
import { pushDormer } from "./strasbourg_roof.js";

const GABLE = Object.freeze({
  pitch: 1.55,
  maxRise: 7.5,
  maxDepth: 18,
  overhang: 0.35,
  sill: 0.2,
  member: 0.18,
  proud: 0.07,
  rafter: 0.22,
  collarShare: 0.42,
  brace: 0.14,
  window: Object.freeze({ low: 0.45, high: 1.5, width: 0.7, frame: 0.1, at: Object.freeze([0.27, 0.73]) }),
  loft: Object.freeze({ low: 0.3, high: 0.85, width: 0.4, gap: 0.5, minHalf: 1.1 }),
  side: Object.freeze({ at: 0.32, kind: "shed", width: 0.8, height: 0.6, spacing: 3, margin: 1.2 }),
  underShade: 0.45,
});

const halfAt = ({ from, to, apex, rise }, height) => [from + (apex - from) * (height / rise), to - (to - apex) * (height / rise)];

function pushGableWindow(buffers, frame, [left, right], [low, high], { face, style }) {
  const front = face + GABLE.proud;
  pushPlate(buffers, frame, [left, right], [low, high], face + 0.005, PALETTE.glass);
  pushPlate(buffers, frame, [left - GABLE.window.frame, right + GABLE.window.frame], [high, high + GABLE.window.frame], front, style.timber);
  pushPlate(buffers, frame, [left - GABLE.window.frame, right + GABLE.window.frame], [low - GABLE.window.frame, low], front, style.timber);
  if (!style.shutter) return;
  pushPlate(buffers, frame, [left - GABLE.window.frame - (right - left) / 2, left - GABLE.window.frame], [low, high], front + 0.01, style.shutter);
  pushPlate(buffers, frame, [right + GABLE.window.frame, right + GABLE.window.frame + (right - left) / 2], [low, high], front + 0.01, style.shutter);
}

function pushGableOpenings(buffers, frame, shape, style) {
  const { window: win, loft } = GABLE;
  const { from, to, base, rise, face } = shape;
  const [inLeft, inRight] = halfAt(shape, win.high);
  win.at.forEach((share) => {
    const middle = from + (to - from) * share;
    const span = [middle - win.width / 2, middle + win.width / 2];
    if (span[0] > inLeft && span[1] < inRight) pushGableWindow(buffers, frame, span, [base + win.low, base + win.high], { face, style });
  });
  const collar = rise * GABLE.collarShare;
  const [upLeft, upRight] = halfAt(shape, collar + loft.high);
  if ((upRight - upLeft) / 2 < loft.minHalf) return;
  [-1, 1].forEach((side) => {
    const middle = shape.apex + side * loft.gap;
    pushGableWindow(buffers, frame, [middle - loft.width / 2, middle + loft.width / 2], [base + collar + loft.low, base + collar + loft.high], { face, style });
  });
}

export function pushGableFace(buffers, frame, shape, style) {
  const { from, to, apex, base, rise, face } = shape;
  const top = base + rise;
  const front = face + GABLE.proud;
  pushBox(buffers, frame, [from, to], [base - GABLE.sill, base], [0, front], style.timber);
  pushQuad(buffers, frame, [[from, base, face], [to, base, face], [apex, top, face], [apex, top, face]], [0, 0, 1], style.panel);
  const rafter = { width: GABLE.rafter, t: front };
  pushBrace(buffers, frame, [from, base], [apex, top], rafter, style.timber);
  pushBrace(buffers, frame, [to, base], [apex, top], rafter, style.timber);
  const collar = base + rise * GABLE.collarShare;
  pushRail(buffers, frame, halfAt(shape, rise * GABLE.collarShare), [collar - GABLE.member, collar], [face, front], style.timber);
  pushPost(buffers, frame, [apex - GABLE.member / 2, apex + GABLE.member / 2], [base, top], [face, front], style.timber);
  const brace = { width: GABLE.brace, t: front - 0.01 };
  pushBrace(buffers, frame, [from + GABLE.member * 2, base], [apex - GABLE.member, collar - GABLE.member], brace, style.timber);
  pushBrace(buffers, frame, [to - GABLE.member * 2, base], [apex + GABLE.member, collar - GABLE.member], brace, style.timber);
  pushGableOpenings(buffers, frame, shape, style);
}

function depthOf(building, edge) {
  const inward = building.ring.map(([x, z]) => -((x - edge.a[0]) * edge.normal[0] + (z - edge.a[1]) * edge.normal[1]));
  return Math.min(GABLE.maxDepth, Math.max(...inward));
}

function pushSlopes(buffers, frame, { width, base, rise, front, depth }, tint, tiles) {
  const o = GABLE.overhang;
  const [eave, top, middle] = [base - (o * rise) / (width / 2), base + rise, width / 2];
  const left = [[-o, eave, front], [middle, top, front], [middle, top, -depth], [-o, eave, -depth]];
  const right = [[width + o, eave, front], [middle, top, front], [middle, top, -depth], [width + o, eave, -depth]];
  const tiled = tiledInto(buffers, tiles.texture);
  pushQuad(tiled, frame, left, [-1, 1, 0], tiles.tint);
  pushQuad(tiled, frame, right, [1, 1, 0], tiles.tint);
  const under = tint.clone().multiplyScalar(GABLE.underShade);
  pushQuad(buffers, frame, [[-o, eave, front], [0, base, front], [0, base, -depth], [-o, eave, -depth]], [0, -1, 0], under);
  pushQuad(buffers, frame, [[width + o, eave, front], [width, base, front], [width, base, -depth], [width + o, eave, -depth]], [0, -1, 0], under);
  pushQuad(buffers, frame, [[0, base, -depth], [width, base, -depth], [middle, top, -depth], [middle, top, -depth]], [0, 0, -1], tint);
}

function sideFrame(frame, edge, side) {
  const origin = side < 0 ? edge.a : edge.b;
  return { origin, along: [-frame.out[0], -frame.out[1]], out: [frame.along[0] * side, frame.along[1] * side] };
}

function pushSideDormers(buffers, frame, edge, { base, rise, depth }, style) {
  const row = GABLE.side;
  const slope = { base, run: edge.length / 2, rise, hip: 0, tiles: style.tiles };
  for (let at = row.margin; at <= depth - row.margin; at += row.spacing) {
    [-1, 1].forEach((direction) => style.budget.fits(style.dormerCost) && pushDormer(buffers, sideFrame(frame, edge, direction), at, row, { slope, cheek: style.cheek }));
  }
}

export function pushOwnGable(buffers, building, { edge, frame }, style) {
  const base = storeyFloor(building.levels);
  const rim = building.levels >= FACADE.parapetFromLevels ? FACADE.parapet : FACADE.eave;
  const rise = Math.min(GABLE.maxRise, (edge.length / 2) * GABLE.pitch) + rim;
  const roof = new THREE.Color(building.district.roofColor);
  const face = style.topFace + style.jetty;
  pushGableFace(buffers, frame, { from: 0, to: edge.length, apex: edge.length / 2, base, rise, face }, style);
  const shape = { width: edge.length, base, rise, front: face + GABLE.proud + GABLE.overhang, depth: depthOf(building, edge) };
  const tiles = roofTilesOf(building);
  pushSlopes(buffers, frame, shape, roof, tiles);
  pushSideDormers(buffers, frame, edge, shape, { ...style, tiles });
}
