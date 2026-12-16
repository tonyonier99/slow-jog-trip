import * as THREE from "three";
import { ARM_POSE } from "../config.js";
import { box } from "../city/landmarkParts.js";
import { GRAB, GRAB_DRAW, GRAB_KINDS, SHELF } from "./grabConfig.js";
import { emptyGrips, handled } from "./grabHands.js";
import { meshFor, rolls } from "./grabMeshes.js";
import { flying, kicked, moved, rebounded, returned } from "./grabPhysics.js";

const SIDES = Object.freeze(Object.keys(ARM_POSE.sides));
const UP = new THREE.Vector3(0, 1, 0);
const GONE = Object.freeze({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, speed: 0, tracked: false });

export function shelfPieces() {
  const { width, depth, height, board, leg, lowBoard } = SHELF;
  const corners = [-1, 1].flatMap((side) => [-1, 1].map((end) => [side * (width / 2 - leg / 2), end * (depth / 2 - leg / 2)]));
  return [
    box("wood", [width, board, depth], [0, height - board, 0]),
    box("wood", [width, board, depth], [0, lowBoard, 0]),
    ...corners.map(([x, z]) => box("steel", [leg, height, leg], [x, 0, z])),
    box("steel", [width, leg, leg], [0, height + leg * 2, -depth / 2 + leg / 2]),
  ];
}

function handsFrom(before, hands, arms, player, dt) {
  if (!hands || !arms || dt <= 0) return { reach: SIDES.map((side) => ({ ...GONE, side })), kept: null };
  const kept = { player: [player.x, player.z], spots: Object.fromEntries(SIDES.map((side) => [side, hands[side].toArray()])) };
  const reach = SIDES.map((side) => {
    const [x, y, z] = kept.spots[side];
    if (!before) return { ...GONE, side, x, y, z };
    const [vx, vy, vz] = kept.spots[side].map((value, axis) => (value - before.spots[side][axis]) / dt);
    const drift = [(player.x - before.player[0]) / dt, 0, (player.z - before.player[1]) / dt];
    return { side, x, y, z, vx, vy, vz, speed: Math.hypot(vx - drift[0], vy, vz - drift[2]), tracked: arms[side].trust >= GRAB.trust };
  });
  return { reach, kept };
}

function drawn(meshes, items, dt, player) {
  items.forEach((item) => {
    const mesh = meshes.get(item.id);
    mesh.visible = !player || Math.hypot(item.x - player.x, item.z - player.z) <= GRAB_DRAW.showWithin;
    mesh.position.set(item.x, item.y, item.z);
    const pace = Math.hypot(item.vx, item.vz);
    if (item.state === "free" && rolls(item) && pace > 0) mesh.rotateOnWorldAxis(new THREE.Vector3(item.vz, 0, -item.vx).normalize(), (pace * dt) / GRAB_KINDS[item.kind].radius);
    if (item.state === "shelved") mesh.rotation.set(0, 0, 0);
  });
}

export function createGrabbables(set) {
  const group = new THREE.Group();
  const meshes = new Map(set.items.map((item, index) => [item.id, meshFor(item, index)]));
  meshes.forEach((mesh) => group.add(mesh));
  let items = set.items;
  let grips = emptyGrips(SIDES);
  let before = null;
  drawn(meshes, items, 0);

  return {
    group,
    update(player, dt, hands, arms) {
      const { reach, kept } = handsFrom(before, hands, arms, player, dt);
      before = kept;
      const held = handled(items, grips, reach, player, dt);
      grips = held.grips;
      items = held.items.map((item) => returned(kicked(moved(item, dt), player), player));
      drawn(meshes, items, dt, player);
      return { thrown: flying(items), bumps: items.filter((item) => item.bumped).length };
    },
    struck(ids) {
      if (ids.length > 0) items = rebounded(items, ids);
    },
    upright: UP,
  };
}
