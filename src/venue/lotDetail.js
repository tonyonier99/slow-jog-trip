import * as THREE from "three";
import { AREAS, CITY } from "../city/cityConfig.js";
import { assemble, posed } from "../city/landmarkParts.js";
import { insideRing, openRing, ringCenter } from "../city/planMath.js";
import { createFlat } from "./flatMesh.js";
import { kitPieces } from "./venueKit.js";
import { KIT } from "./venueKitConfig.js";
import { BENCH_FACING, LOT, SURROUND_FLAT } from "./surroundConfig.js";
import { boxPoint, orientedBox, yawOf } from "./courtFrame.js";
import { surroundMaterials } from "./courtMaterials.js";
import { lineMesh } from "./thinLines.js";
import { nearOnly } from "./farDetail.js";

const LINE = SURROUND_FLAT.lotLine;

function rowsAcross(width) {
  const [, depth] = LOT.stall;
  if (width < LOT.parallelBelow) return [{ from: -width / 2, depth: LOT.parallel[1], facing: 1, size: LOT.parallel[0] }];
  const module = depth * 2 + LOT.aisle;
  const modules = Math.floor(width / module);
  if (modules === 0) return [{ from: -depth / 2, depth, facing: 1, size: LOT.stall[0] }];
  const start = -(modules * module) / 2;
  return Array.from({ length: modules }, (_, index) => start + index * module).flatMap((at) => [
    { from: at, depth, facing: 1, size: LOT.stall[0] },
    { from: at + module, depth, facing: -1, size: LOT.stall[0] },
  ]);
}

// 見 docs/技術規範.md 第 9 節第 162 條「平行停車格」。
const parallelSpec = (ring) => (CITY.lotParallel ?? []).find(({ at }) => insideRing(at[0], at[1], ring)) ?? null;

function rowsOf(box, ring) {
  const spec = parallelSpec(ring);
  if (!spec) return rowsAcross(box.width);
  const side = Math.sign(box.short[0] * spec.toward[0] + box.short[1] * spec.toward[1]) || 1;
  const [size, depth] = LOT.parallel;
  return [{ from: side * (box.width / 2 - spec.inset), depth, facing: -side, size, along: true }];
}

function stallFits(box, ring, a, row) {
  const inset = LOT.inset;
  const near = row.from + row.facing * inset;
  const far = row.from + row.facing * (row.depth - inset);
  return [[a + inset, near], [a + row.size - inset, near], [a + inset, far], [a + row.size - inset, far]].every((corner) => insideRing(...boxPoint(box, corner), ring));
}

function rowLines(box, ring, row) {
  const count = Math.floor(box.length / row.size);
  const start = -(count * row.size) / 2;
  const fits = Array.from({ length: count }, (_, index) => stallFits(box, ring, start + index * row.size, row));
  const front = row.from + row.facing * row.depth;
  const sides = [...new Set(fits.flatMap((fit, index) => (fit ? [index, index + 1] : [])))];
  return [
    ...sides.map((index) => [[start + index * row.size, row.from], [start + index * row.size, front]]),
    ...fits.flatMap((fit, index) => (fit ? [[[start + index * row.size, front], [start + (index + 1) * row.size, front]]] : [])),
  ];
}

function lotLines(lot) {
  const ring = openRing(lot.ring);
  const box = orientedBox(ring);
  return rowsOf(box, ring).flatMap((row) => rowLines(box, ring, row)).map((line) => line.map((point) => boxPoint(box, point)));
}

function rowStalls(box, ring, row) {
  const count = Math.floor(box.length / row.size);
  const start = -(count * row.size) / 2;
  return Array.from({ length: count }, (_, index) => start + index * row.size)
    .filter((a) => stallFits(box, ring, a, row))
    .map((a) => ({ centre: [a + row.size / 2, row.from + (row.facing * row.depth) / 2], facing: row.facing, ...(row.along ? { along: true } : {}) }));
}

export function stallsOf(plan) {
  return plan.areas.filter((area) => area.kind === "lot").flatMap((lot) => {
    const ring = openRing(lot.ring);
    const box = orientedBox(ring);
    return rowsOf(box, ring).flatMap((row) => rowStalls(box, ring, row)).map((stall) => ({ ...stall, lowCars: lot.lowCars !== false, at: (lx, lz) => boxPoint(box, [stall.centre[0] + lx, stall.centre[1] + stall.facing * lz]) }));
  });
}

function benchYaw(at, plan) {
  const targets = [...plan.courts, ...plan.pools].map(({ ring }) => ringCenter(openRing(ring)));
  const near = targets.map(([x, z]) => ({ dx: x - at[0], dz: z - at[1] })).filter(({ dx, dz }) => Math.hypot(dx, dz) <= BENCH_FACING.reach);
  if (near.length === 0) return 0;
  const { dx, dz } = near.reduce((best, item) => (Math.hypot(item.dx, item.dz) < Math.hypot(best.dx, best.dz) ? item : best));
  return yawOf([dx, dz]);
}

// 見 docs/技術規範.md 第 9 節第 189 條「入口前的長椅」：CITY.benchSkip 列出的圖資長椅不放；沒設照舊。
const benchKept = ({ at: [x, z] }) => !(CITY.benchSkip ?? []).some(({ at, radius }) => Math.hypot(at[0] - x, at[1] - z) < radius);
const benches = (plan) => plan.points.filter((point) => point.kind === "bench" && benchKept(point)).map(({ at }) => ({ at, yaw: benchYaw(at, plan) }));

export function buildLotDetail(plan) {
  const group = new THREE.Group();
  // 規則見 docs/技術規範.md 第 9 節第 129 條。
  const lines = plan.areas.filter((area) => area.kind === "lot" && !area.gravel).flatMap(lotLines);
  if (lines.length > 0) {
    const flat = createFlat();
    lines.forEach((line) => flat.path(line, LINE.width, AREAS.lot.lift + LINE.lift));
    group.add(lineMesh(flat, LINE.color, { roughness: LINE.roughness }));
  }
  const seats = benches(plan).flatMap(({ at, yaw }) => kitPieces({ kind: "bench" }).map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] })));
  if (seats.length > 0) group.add(nearOnly(assemble(seats, surroundMaterials())));
  return group;
}

export function benchBlockers(plan) {
  const half = KIT.bench.length / 3;
  return benches(plan).flatMap(({ at, yaw }) => [-half, half].map((x) => ({ x: at[0] + x * Math.cos(yaw), z: at[1] - x * Math.sin(yaw), radius: KIT.bench.radius })));
}
