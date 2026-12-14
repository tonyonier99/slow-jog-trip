import * as THREE from "three";
import { pushBox, tiledInto } from "../detailBuffers.js";
import { roofTilesOf } from "../roofTiles.js";
import { PALETTE, pushPlate, pushQuad, storeyFloor } from "./strasbourg_parts.js";

const ROOF = Object.freeze({
  dormerCost: 18,
  ridgeAligned: 0.8,
  minRun: 0.8,
  minEdge: 3.4,
  endGap: 0.35,
  glassInset: 0.14,
  overhang: 0.12,
  peakShare: 0.55,
  embed: 0.12,
  shedLift: 0.25,
  topClearance: 0.9,
  underShade: 0.5,
  cheekShade: 0.7,
});

export const DORMER_ROWS = Object.freeze({
  colombage: Object.freeze([
    Object.freeze({ at: 0.16, kind: "gable", width: 1.15, height: 1.45, spacing: 2.7 }),
    Object.freeze({ at: 0.46, kind: "shed", width: 0.95, height: 0.85, spacing: 2.2 }),
    Object.freeze({ at: 0.7, kind: "shed", width: 0.6, height: 0.55, spacing: 2.4 }),
  ]),
  steep: Object.freeze([
    Object.freeze({ at: 0.18, kind: "gable", width: 1.1, height: 1.4, spacing: 3 }),
    Object.freeze({ at: 0.52, kind: "shed", width: 0.8, height: 0.7, spacing: 3 }),
  ]),
  grand: Object.freeze([
    Object.freeze({ at: 0.16, kind: "gable", width: 1.4, height: 1.8, spacing: 2.8 }),
    Object.freeze({ at: 0.55, kind: "gable", width: 0.9, height: 1.0, spacing: 2.8 }),
  ]),
  mansard: Object.freeze([Object.freeze({ at: 0.22, kind: "gable", width: 1.4, height: 1.9, spacing: 2.6 })]),
});

export function ridgeAxisOf(building) {
  const facing = building.edges.filter((edge) => edge.faces);
  const longest = (facing.length > 0 ? facing : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
  return [(longest.b[0] - longest.a[0]) / longest.length, (longest.b[1] - longest.a[1]) / longest.length];
}

const alongRidge = (building, edge) => {
  const axis = ridgeAxisOf(building);
  return Math.abs(((edge.b[0] - edge.a[0]) * axis[0] + (edge.b[1] - edge.a[1]) * axis[1]) / edge.length) > ROOF.ridgeAligned;
};

export function slopeOf(building, edge) {
  const roof = building.district.pitchedRoof;
  if (!roof || (roof.gable && !alongRidge(building, edge))) return null;
  const [cx, cz] = building.center;
  const inward = -((cx - edge.a[0]) * edge.normal[0] + (cz - edge.a[1]) * edge.normal[1]);
  const run = roof.inset * inward;
  if (run < ROOF.minRun) return null;
  return { base: storeyFloor(building.levels), run, rise: roof.rise, hip: roof.gable ? 0 : roof.inset, tiles: roofTilesOf(building) };
}

const roofDepthAt = (slope, height) => ((height - slope.base) / slope.rise) * slope.run;

function pushGableTop(buffers, frame, [s0, s1], { ytop, front, slope }) {
  const { overhang, peakShare } = ROOF;
  const middle = (s0 + s1) / 2;
  const peak = ytop + (s1 - s0) * peakShare;
  const back = -roofDepthAt(slope, peak) - ROOF.embed;
  const [l, r, f] = [s0 - overhang, s1 + overhang, front + overhang];
  const tiles = tiledInto(buffers, slope.tiles.texture);
  pushQuad(tiles, frame, [[l, ytop, f], [middle, peak, f], [middle, peak, back], [l, ytop, back]], [-1, 1, 0], slope.tiles.tint);
  pushQuad(tiles, frame, [[r, ytop, f], [middle, peak, f], [middle, peak, back], [r, ytop, back]], [1, 1, 0], slope.tiles.tint);
  pushQuad(buffers, frame, [[s0, ytop, front], [s1, ytop, front], [middle, peak, front], [middle, peak, front]], [0, 0, 1], PALETTE.roofEdge);
}

function pushShedTop(buffers, frame, [s0, s1], { ytop, front, slope }) {
  const { overhang, shedLift } = ROOF;
  const high = ytop + shedLift;
  const back = -roofDepthAt(slope, high) - ROOF.embed;
  pushQuad(tiledInto(buffers, slope.tiles.texture), frame, [[s0 - overhang, ytop, front + overhang], [s1 + overhang, ytop, front + overhang], [s1 + overhang, high, back], [s0 - overhang, high, back]], [0, 1, 0.3], slope.tiles.tint);
}

export function pushDormer(buffers, frame, s, row, { slope, cheek }) {
  const front = -row.at * slope.run;
  const y0 = slope.base + row.at * slope.rise;
  const ytop = y0 + row.height;
  const span = [s - row.width / 2, s + row.width / 2];
  const back = -roofDepthAt(slope, ytop) - ROOF.embed;
  pushBox(buffers, frame, span, [y0, ytop], [back, front], cheek);
  pushPlate(buffers, frame, [span[0] + ROOF.glassInset, span[1] - ROOF.glassInset], [y0 + ROOF.glassInset, ytop - ROOF.glassInset], front + 0.01, PALETTE.glass);
  (row.kind === "gable" ? pushGableTop : pushShedTop)(buffers, frame, span, { ytop, front, slope });
}

function dormerSpots(length, row, slope) {
  const hip = row.at * slope.hip * (length / 2) + row.width / 2 + ROOF.endGap;
  const room = length - hip * 2;
  if (room < 0) return [];
  const count = Math.floor(room / row.spacing) + 1;
  const first = length / 2 - ((count - 1) * row.spacing) / 2;
  return Array.from({ length: count }, (_, index) => first + index * row.spacing);
}

export const DORMER_COST = ROOF.dormerCost;

export function pushDormers(buffers, building, { edge, frame }, { rows, cheek, budget }) {
  if (edge.length < ROOF.minEdge) return;
  const slope = slopeOf(building, edge);
  if (!slope) return;
  rows
    .filter((row) => slope.base + row.at * slope.rise + row.height + ROOF.topClearance < slope.base + slope.rise)
    .forEach((row) => dormerSpots(edge.length, row, slope).forEach((s) => budget.fits(ROOF.dormerCost) && pushDormer(buffers, frame, s, row, { slope, cheek })));
}

export function pushEave(buffers, building, { edge, frame }, { reach, drop, lift }) {
  const tiles = roofTilesOf(building);
  const top = storeyFloor(building.levels) + lift;
  const corners = [[-reach, top, 0], [edge.length + reach, top, 0], [edge.length + reach, top - drop, reach], [-reach, top - drop, reach]];
  pushQuad(tiledInto(buffers, tiles.texture), frame, corners, [0, 1, 0.4], tiles.tint);
  pushQuad(buffers, frame, corners, [0, -1, 0], new THREE.Color(building.district.roofColor).multiplyScalar(ROOF.underShade));
}

export const cheekOf = (building) => new THREE.Color(building.district.roofColor).multiplyScalar(ROOF.cheekShade);
