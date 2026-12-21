import { PROP_SPOTS, PROPS } from "./detailConfig.js";
import { VENUES } from "./venueConfig.js";
import { KIT } from "./venueKitConfig.js";

const DEG = Math.PI / 180;

function placed(track, [u, w], faceDeg) {
  const [x, z] = track.world(u, w);
  const [fx, fz] = track.turned(Math.cos(faceDeg * DEG), Math.sin(faceDeg * DEG));
  const yaw = Math.atan2(fx, fz);
  const spot = (lx, lz) => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
  return { x, z, yaw, spot };
}

const row = (length, step, z, radius) => {
  const count = Math.max(1, Math.round(length / step));
  return Array.from({ length: count + 1 }, (_, index) => [-length / 2 + (length * index) / count, z, radius]);
};

export function cageOutline(wing = PROPS.cage.wing) {
  const { radius, step } = PROPS.cage;
  const arcCount = Math.ceil((Math.PI * radius) / step);
  const arc = Array.from({ length: arcCount + 1 }, (_, index) => {
    const angle = Math.PI + (Math.PI * index) / arcCount;
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  });
  const wingCount = Math.ceil(wing / step);
  const reach = (side) => Array.from({ length: wingCount }, (_, index) => [side * radius, (wing * (index + 1)) / wingCount]);
  return [...reach(-1).reverse(), ...arc, ...reach(1)];
}

const FOOTPRINTS = Object.freeze({
  finishPost: () => [[0, 0, PROPS.finishPost.footprint]],
  pitchGoal: () => {
    const { width, depth, radius } = KIT.goal;
    return [[-width / 2, 0, radius], [width / 2, 0, radius], [-width / 2, -depth, radius], [0, -depth, radius], [width / 2, -depth, radius]];
  },
  cage: (item) => cageOutline(item.wing).map(([lx, lz]) => [lx, lz, PROPS.cage.footprint]),
  waterJump: () => row(PROPS.waterJump.size - PROPS.waterJump.leg * 2, 1, 0, PROPS.waterJump.footprint),
  cornerFlag: () => [[0, 0, PROPS.cornerFlag.footprint]],
  judges: () => row(PROPS.judges.length, PROPS.judges.footprintStep, -(PROPS.judges.tiers * PROPS.judges.tread) / 2, (PROPS.judges.tiers * PROPS.judges.tread) / 2),
  hurdleCart: () => row(PROPS.hurdleCart.length - PROPS.hurdleCart.footprint * 2, PROPS.hurdleCart.length, 0, PROPS.hurdleCart.footprint),
  blockRack: () => row(PROPS.blockRack.length - PROPS.blockRack.footprint * 2, PROPS.blockRack.length, 0, PROPS.blockRack.footprint),
  bin: () => [[0, 0, PROPS.bin.footprint]],
  fountain: () => [[0, 0, PROPS.fountain.footprint]],
  sign: () => row(PROPS.sign.width - PROPS.sign.post * 2, PROPS.sign.width, 0, PROPS.sign.footprint),
});

function cornerFlags(venue) {
  const { pitch } = venue.infield;
  if (!pitch) return [];
  return [-1, 1].flatMap((su) => [-1, 1].map((sw) => ({ kind: "cornerFlag", at: [(su * pitch.length) / 2, (sw * pitch.width) / 2], faceDeg: 0 })));
}

export function fieldPropsOf(venueId, track) {
  const spots = [...(PROP_SPOTS[venueId] ?? []), ...cornerFlags(VENUES[venueId])];
  return spots.map((item) => {
    const place = placed(track, item.at, item.faceDeg);
    const circles = FOOTPRINTS[item.kind](item).map(([lx, lz, radius]) => {
      const [x, z] = place.spot(lx, lz);
      return { x, z, radius, kind: item.kind };
    });
    return { ...item, x: place.x, z: place.z, yaw: place.yaw, circles };
  });
}
