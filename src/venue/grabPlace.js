import { GRAB_KINDS, GRAB_SETS, SHELF } from "./grabConfig.js";

const DEG = Math.PI / 180;
const STILL = Object.freeze({ vx: 0, vy: 0, vz: 0, by: null, idle: 0, cool: 0, bumped: false });

function placed(track, [u, w], faceDeg) {
  const [x, z] = track.world(u, w);
  const [fx, fz] = track.turned(Math.cos(faceDeg * DEG), Math.sin(faceDeg * DEG));
  const yaw = Math.atan2(fx, fz);
  const spot = (lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
  return { x, z, yaw, spot };
}

const thing = (id, kind, [x, y, z], state) => Object.freeze({ id, kind, x, y, z, state, home: Object.freeze({ x, y, z, state }), ...STILL });

function shelfOf(track, spec, index) {
  const place = placed(track, spec.at, spec.faceDeg);
  const count = Math.floor(SHELF.width / SHELF.footprintStep);
  const circles = Array.from({ length: count + 1 }, (_, step) => {
    const [x, z] = place.spot(-SHELF.width / 2 + (SHELF.width * step) / count, 0);
    return { x, z, radius: SHELF.footprint, kind: "shelf" };
  });
  const items = spec.items.map((kind, slot) => {
    const [x, z] = place.spot(-SHELF.width / 2 + (SHELF.width * (slot + 0.5)) / spec.items.length, SHELF.depth / 2 - SHELF.front);
    return thing(`shelf${index}-${slot}`, kind, [x, SHELF.height + GRAB_KINDS[kind].radius, z], "shelved");
  });
  return { x: place.x, z: place.z, yaw: place.yaw, circles, items };
}

export function grabSetOf(venueId, track) {
  const set = GRAB_SETS[venueId] ?? { shelves: [], loose: [] };
  const shelves = set.shelves.map((spec, index) => shelfOf(track, spec, index));
  const loose = set.loose.map(({ kind, at }, index) => {
    const [x, z] = track.world(...at);
    return thing(`loose${index}`, kind, [x, GRAB_KINDS[kind].radius, z], "free");
  });
  return { shelves, items: [...shelves.flatMap((one) => one.items), ...loose] };
}
