import * as THREE from "three";

const OPPOSITE = -0.6;
const FACING = 0.75;
const NEAREST = 6;
const THICKEST = 1.6;

const keyOf = (point) => point.toArray().map((value) => Math.round(value * 500)).join(",");
const vectorsOf = (attribute, picked) => picked.map((index) => new THREE.Vector3().fromBufferAttribute(attribute, index));

function weldedPoints(geometry, picked) {
  const points = vectorsOf(geometry.getAttribute("position"), picked);
  const normals = vectorsOf(geometry.getAttribute("normal"), picked);
  const groups = new Map();
  points.forEach((point, index) => {
    const key = keyOf(point);
    const sum = groups.get(key)?.sum ?? new THREE.Vector3();
    groups.set(key, { point, sum: sum.clone().add(normals[index]) });
  });
  return new Map([...groups].map(([key, { point, sum }]) => [key, { point, normal: sum.normalize() }]));
}

function thicknessAt({ point, normal }, spots) {
  const way = new THREE.Vector3();
  return spots.reduce((least, other) => {
    if (normal.dot(other.normal) > OPPOSITE) return least;
    way.subVectors(point, other.point);
    const reach = way.length();
    return reach > 0 && reach < least && way.dot(normal) > reach * FACING ? reach : least;
  }, Infinity);
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

function shrinks(welded, share) {
  const spots = [...welded.values()];
  const measured = spots.map((spot) => ({ point: spot.point, thick: thicknessAt(spot, spots) })).filter(({ thick }) => thick < THICKEST);
  if (measured.length === 0) return new Map();
  return new Map([...welded].map(([key, { point, normal }]) => {
    const close = measured.map(({ point: at, thick }) => ({ far: at.distanceToSquared(point), thick })).sort((a, b) => a.far - b.far).slice(0, NEAREST);
    return [key, normal.clone().multiplyScalar((-median(close.map(({ thick }) => thick)) / 2) * share)];
  }));
}

export function slimWood(geometry, share, isWood = () => true) {
  const position = geometry.getAttribute("position");
  const picked = Array.from({ length: position.count }, (_, index) => index).filter(isWood);
  const moves = shrinks(weldedPoints(geometry, picked), share);
  const next = Float32Array.from({ length: position.count * 3 }, (_, slot) => position.getComponent(Math.floor(slot / 3), slot % 3));
  picked.forEach((index) => {
    const point = new THREE.Vector3().fromBufferAttribute(position, index);
    const move = moves.get(keyOf(point));
    if (move) point.add(move).toArray(next, index * 3);
  });
  const slim = geometry.clone();
  slim.setAttribute("position", new THREE.BufferAttribute(next, 3));
  return slim;
}
