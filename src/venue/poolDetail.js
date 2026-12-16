import * as THREE from "three";
import { assemble, beam, box, posed, post } from "../city/landmarkParts.js";
import { openRing, ringArea, ringCenter } from "../city/planMath.js";
import { createFlat } from "./flatMesh.js";
import { SURROUNDS } from "./venueKitConfig.js";
import { POOL, SURROUND_FLAT } from "./surroundConfig.js";
import { boxPoint, edgesOf, offsetRing, orientedBox, yawOf } from "./courtFrame.js";
import { surroundMaterials } from "./courtMaterials.js";
import { nearOnly } from "./farDetail.js";

const SIDES = Object.freeze([-1, 1]);
const lift = (point, y) => [point[0], y, point[1]];
const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

function convexHull(ring) {
  const sorted = [...openRing(ring)].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const chain = (points) => points.reduce((kept, point) => {
    const next = [...kept];
    while (next.length >= 2 && turn(next[next.length - 2], next[next.length - 1], point) <= 0) next.pop();
    return [...next, point];
  }, []);
  const lower = chain(sorted);
  const upper = chain([...sorted].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

const deckMaterial = ({ color, roughness }) => new THREE.MeshStandardMaterial({ color, roughness });

function shapeOf(pool) {
  const box = orientedBox(pool.ring);
  const lanes = Math.floor(box.width / POOL.lane);
  const racing = ringArea(openRing(pool.ring)) / (box.length * box.width) >= POOL.rectShare && lanes > 1;
  return { ring: pool.ring, box, racing, lanes };
}

function ladderUnit() {
  const { gap, height, reach, inWater, tube } = POOL.ladder;
  return SIDES.flatMap((side) => {
    const x = (side * gap) / 2;
    return [
      post("steel", tube / 2, height, [x, 0, -inWater], 8),
      beam("steel", [x, height, -inWater], [x, height, reach], [tube, tube]),
      post("steel", tube / 2, height, [x, 0, reach], 8),
    ];
  });
}

function ladderSpots({ ring, box, racing }) {
  if (!racing) {
    const longest = [...edgesOf(ring)].sort((a, b) => b.length - a.length).slice(0, 2);
    return longest.map(({ from, to, normal }) => ({ at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], normal }));
  }
  const ends = SIDES.map((end) => end * (box.length / 2 - POOL.ladder.fromEnd));
  return ends.flatMap((a) => SIDES.map((side) => ({ at: boxPoint(box, [a, (side * box.width) / 2]), normal: [side * box.short[0], side * box.short[1]] })));
}

const laneEdge = (shape, index) => -(shape.lanes * POOL.lane) / 2 + index * POOL.lane;

function ropeColor(primary, distance, bead) {
  const { endZone, end, spacer } = POOL.rope;
  if (distance < endZone) return end;
  return bead % 2 === 0 ? primary : spacer;
}

function rope(shape, index) {
  const { rope: look } = POOL;
  const primary = look.colors[(index - 1) % look.colors.length];
  const count = Math.floor(shape.box.length / look.bead);
  const b = laneEdge(shape, index);
  return Array.from({ length: count }, (_, bead) => {
    const a = -shape.box.length / 2 + bead * look.bead;
    const distance = Math.min(a + shape.box.length / 2, shape.box.length / 2 - a - look.bead);
    const [from, to] = [boxPoint(shape.box, [a, b]), boxPoint(shape.box, [a + look.bead, b])];
    return beam(ropeColor(primary, distance, bead), lift(from, SURROUNDS.pool.lift), lift(to, SURROUNDS.pool.lift), [look.thick, look.thick]);
  });
}

function blocks(shape) {
  const { body, top, tilt, fromEdge } = POOL.block;
  const unit = [box("block", body, [0, 0, 0]), posed(box("blockTop", top, [0, 0, 0]), { tip: tilt, at: [0, body[1], 0] })];
  const yaw = yawOf(shape.box.long);
  return Array.from({ length: shape.lanes }, (_, index) => boxPoint(shape.box, [-shape.box.length / 2 - fromEdge, laneEdge(shape, index) + POOL.lane / 2]))
    .flatMap(([x, z]) => unit.map((item) => posed(item, { yaw, at: [x, 0, z] })));
}

function poolPieces(shape) {
  const ladders = ladderSpots(shape).flatMap(({ at, normal }) => ladderUnit().map((item) => posed(item, { yaw: yawOf(normal), at: [at[0], 0, at[1]] })));
  if (!shape.racing) return ladders;
  const ropes = Array.from({ length: shape.lanes - 1 }, (_, index) => rope(shape, index + 1)).flat();
  return [...ladders, ...ropes, ...blocks(shape)];
}

export function buildPoolDetail(plan) {
  const group = new THREE.Group();
  if (plan.pools.length === 0) return group;
  const shapes = plan.pools.map(shapeOf);
  const deck = createFlat();
  shapes.forEach(({ ring }) => {
    const rim = offsetRing(convexHull(ring), POOL.edgeGap + POOL.deck);
    deck.fan(ringCenter(rim), rim, SURROUND_FLAT.deck.lift);
  });
  group.add(deck.mesh(deckMaterial(SURROUND_FLAT.deck)));
  group.add(nearOnly(assemble(shapes.flatMap(poolPieces), surroundMaterials())));
  return group;
}

export function poolBlockers(plan) {
  const { fromEdge, blocker } = POOL.block;
  return plan.pools.map(shapeOf).filter(({ racing }) => racing)
    .flatMap((shape) => Array.from({ length: shape.lanes }, (_, index) => boxPoint(shape.box, [-shape.box.length / 2 - fromEdge, laneEdge(shape, index) + POOL.lane / 2])))
    .map(([x, z]) => ({ x, z, radius: blocker }));
}
