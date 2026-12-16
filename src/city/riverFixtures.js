// 規則見 docs/技術規範.md 第 9 節第 55 條。
import * as THREE from "three";
import { insideConvex } from "./convexClip.js";
import { createDetailBuffers, detailMesh, pushSolidBox } from "./detailBuffers.js";
import { promenadeSpot as spot } from "./promenadePlan.js";
import { FIXTURES as F, PROMENADE as P } from "./qijiaochuanBanks.js";

function alongOf(frame, [x, z]) {
  const [dx, dz] = [x - frame.origin[0], z - frame.origin[1]];
  return [dx * frame.along[0] + dz * frame.along[1], dx * frame.out[0] + dz * frame.out[1]];
}

function nearest(items, at, frameOfItem, lengthOf) {
  const scored = items.map((item) => {
    const frame = frameOfItem(item);
    const [s, t] = alongOf(frame, at);
    const inside = s >= 0 && s <= lengthOf(item);
    return { item, frame, s, gap: inside ? Math.abs(t) : Infinity };
  });
  const best = scored.reduce((found, entry) => (entry.gap < found.gap ? entry : found), { gap: Infinity });
  return best.gap <= F.snap ? best : null;
}

const bankFrame = (bank) => {
  const length = Math.hypot(bank.b[0] - bank.a[0], bank.b[1] - bank.a[1]);
  return { origin: bank.a, along: [(bank.b[0] - bank.a[0]) / length, (bank.b[1] - bank.a[1]) / length], out: bank.out };
};
const bankLength = (bank) => Math.hypot(bank.b[0] - bank.a[0], bank.b[1] - bank.a[1]);

const ownedBy = (plan) => (at) => Boolean(plan.frame?.own) && insideConvex(plan.frame.own, at);

function benchesOf(plan, promenade) {
  if (!promenade) return [];
  return F.benches.filter(ownedBy(plan)).map((at) => nearest(promenade.pieces.filter((piece) => piece.walk), at, (piece) => piece.frame, (piece) => piece.length)).filter(Boolean);
}

function stairsOf(plan, waterside) {
  return F.stairs.filter(ownedBy(plan)).map((at) => nearest(waterside.banks.filter((bank) => bank.upright), at, bankFrame, bankLength)).filter(Boolean);
}

function pushBench(buffers, { frame, s }, tone) {
  const { size, back } = F.bench;
  const t = P.walk.from + back;
  pushSolidBox(buffers, frame, [s - size[0] / 2, s + size[0] / 2], [0, size[2]], [t, t + size[1]], tone);
}

function pushStair(buffers, { frame, s }, drop, tone) {
  const { width, run, steps, tread, stringer, rail } = F.stair;
  const inner = [-width - F.stair.gap, -F.stair.gap];
  for (let index = 0; index < steps; index += 1) {
    const share = (index + 0.5) / steps;
    const [along, y] = [s + share * run, -share * drop];
    pushSolidBox(buffers, frame, [along - tread / 2, along + tread / 2], [y - stringer / 2, y], inner, tone);
  }
  [inner[0], inner[1]].forEach((t) => {
    for (let index = 0; index <= rail.posts; index += 1) {
      const share = index / rail.posts;
      pushSolidBox(buffers, frame, [s + share * run - stringer / 2, s + share * run + stringer / 2], [-share * drop, -share * drop + rail.height], [t - stringer / 2, t + stringer / 2], tone);
    }
  });
}

export function buildFixtures(plan, waterside, promenade, material) {
  const group = new THREE.Group();
  const benches = benchesOf(plan, promenade);
  const stairs = stairsOf(plan, waterside);
  if (benches.length + stairs.length === 0) return group;
  const buffers = createDetailBuffers();
  benches.forEach((bench) => pushBench(buffers, bench, new THREE.Color(F.bench.color)));
  stairs.forEach((stair) => pushStair(buffers, stair, stair.item.drop, new THREE.Color(F.stair.color)));
  const mesh = detailMesh(buffers, material);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

export function fixtureStops(plan, promenade) {
  const { size, back } = F.bench;
  return benchesOf(plan, promenade).flatMap(({ frame, s }) =>
    [-1, 0, 1].map((share) => {
      const [x, z] = spot(frame, s + (share * size[0]) / 3, P.walk.from + back + size[1] / 2);
      return { x, z, radius: size[1] };
    }),
  );
}
