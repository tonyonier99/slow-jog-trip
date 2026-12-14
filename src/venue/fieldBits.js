import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FIELD_BITS } from "./groundLookConfig.js";

const { sprinkler, valve, lift } = FIELD_BITS;

const span = (half, step) => Array.from({ length: Math.floor((half * 2) / step) + 1 }, (_, index) => -Math.floor((half * 2) / step) * step / 2 + index * step);

function sprinklerSpots(venue, track) {
  const halfU = venue.colors.dZone === null ? track.straight / 2 + track.radius : venue.infield.length / 2;
  const spots = span(halfU, sprinkler.every[0]).flatMap((u) => span(track.radius, sprinkler.every[1]).map((w) => [u, w]));
  return spots.filter(([u, w]) => {
    const [x, z] = track.world(u, w);
    return track.locate(x, z).offset < -sprinkler.clear && Math.abs(u) < halfU - sprinkler.clear;
  });
}

function valveSpots(venue, track) {
  const halfU = venue.colors.dZone === null ? Infinity : venue.infield.length / 2;
  const lap = track.lapOf(0);
  const count = Math.floor(lap / valve.every);
  return Array.from({ length: count }, (_, index) => track.rib((index + 0.5) * valve.every, valve.rim)).filter(([x, z]) => Math.abs(track.local(x, z)[0]) < halfU);
}

function meshOf(geometries, color) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), new THREE.MeshStandardMaterial({ color, roughness: FIELD_BITS.roughness }));
  mesh.receiveShadow = true;
  return mesh;
}

export function buildFieldBits(layout) {
  const { venue, track } = layout;
  const heads = sprinklerSpots(venue, track).map(([u, w]) => {
    const [x, z] = track.world(u, w);
    return new THREE.CylinderGeometry(sprinkler.radius, sprinkler.radius, sprinkler.height, sprinkler.sides).translate(x, lift + sprinkler.height / 2, z);
  });
  const boxes = valveSpots(venue, track).map(([x, z]) => new THREE.BoxGeometry(...valve.size).translate(0, lift + valve.size[1] / 2, 0).rotateY(track.locate(x, z).yaw).translate(x, 0, z));
  return [heads.length > 0 ? meshOf(heads, sprinkler.color) : null, boxes.length > 0 ? meshOf(boxes, valve.color) : null].filter(Boolean);
}
