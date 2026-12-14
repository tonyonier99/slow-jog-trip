import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CANOPY } from "./cityConfig.js";
import { flatShape } from "./cityGeometry.js";
import { createDetailBuffers, detailMesh, pushBox } from "./detailBuffers.js";
import { createLabelSheet, labelWriter } from "./labels.js";
import { cleanRing, insideRing, ringArea, segmentsOf } from "./planMath.js";
import { profileOf } from "./roadProfile.js";

const BEAM = new THREE.Color(CANOPY.beamColor);
const BOARD = new THREE.Color(CANOPY.banner.boardColor);

function samplesAlong(road, step) {
  return segmentsOf(road.line).flatMap(([a, b]) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length === 0) return [];
    const count = Math.max(1, Math.round(length / step));
    const dir = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    return Array.from({ length: count }, (_, index) => ({ point: [a[0] + ((b[0] - a[0]) * (index + 0.5)) / count, a[1] + ((b[1] - a[1]) * (index + 0.5)) / count], dir }));
  });
}

function boxOf(ring) {
  const xs = ring.map(([x]) => x);
  const zs = ring.map(([, z]) => z);
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
}

const within = ([x, z], [minX, maxX, minZ, maxZ]) => x >= minX && x <= maxX && z >= minZ && z <= maxZ;

function coversStreet(building, samples) {
  const ring = cleanRing(building.ring);
  const box = boxOf(ring);
  const run = samples.filter(({ point }) => within(point, box) && insideRing(point[0], point[1], ring)).length * CANOPY.sampleStep;
  return run >= CANOPY.minRun && ringArea(ring) / run <= CANOPY.maxWidth;
}

export function splitCanopies(buildings, roads) {
  const samples = roads.filter((road) => road.covered && profileOf(road)?.walkable).flatMap((road) => samplesAlong(road, CANOPY.sampleStep));
  const isCanopy = (building) => building.use === CANOPY.use || coversStreet(building, samples);
  const canopies = buildings.filter(isCanopy);
  return { kept: buildings.filter((building) => !canopies.includes(building)), canopies };
}

const heightOf = (ring) => (ringArea(ring) > CANOPY.shelterArea ? CANOPY.height : CANOPY.shelterHeight);

function pushFrame(buffers, ring) {
  const height = heightOf(ring);
  const { beam, post } = CANOPY;
  segmentsOf([...ring, ring[0]]).forEach(([a, b]) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length === 0) return;
    const along = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const frame = { origin: a, along, out: [-along[1], along[0]] };
    pushBox(buffers, frame, [0, length], [height - beam[1], height], [-beam[0] / 2, beam[0] / 2], BEAM);
    if (height === CANOPY.shelterHeight) pushBox(buffers, frame, [-post / 2, post / 2], [0, height], [-post / 2, post / 2], BEAM);
  });
}

function spanAcross(point, across, ring) {
  const reach = [-CANOPY.maxWidth, CANOPY.maxWidth];
  segmentsOf([...ring, ring[0]]).forEach(([a, b]) => {
    const edge = [b[0] - a[0], b[1] - a[1]];
    const facing = across[0] * edge[1] - across[1] * edge[0];
    if (Math.abs(facing) < CANOPY.parallel) return;
    const offset = [a[0] - point[0], a[1] - point[1]];
    const along = (offset[0] * edge[1] - offset[1] * edge[0]) / facing;
    const share = (offset[0] * across[1] - offset[1] * across[0]) / facing;
    if (share < 0 || share > 1) return;
    if (along < 0) reach[0] = Math.max(reach[0], along);
    else reach[1] = Math.min(reach[1], along);
  });
  return reach;
}

function pushRib(buffers, { point, dir }, { ring }) {
  const { tall, thick, ridge, step } = CANOPY.rib;
  const across = [-dir[1], dir[0]];
  const top = CANOPY.height;
  pushBox(buffers, { origin: point, along: across, out: dir }, spanAcross(point, across, ring), [top - tall, top], [-thick / 2, thick / 2], BEAM);
  pushBox(buffers, { origin: point, along: dir, out: across }, [-step / 2, step / 2], [top - ridge, top], [-ridge / 2, ridge / 2], BEAM);
}

function pushBanner(buffers, write, { point, dir }, index) {
  const { width, low, tall, thick, palettes } = CANOPY.banner;
  const palette = palettes[index % palettes.length];
  [1, -1].forEach((side) => {
    const out = [dir[0] * side, dir[1] * side];
    const frame = { origin: point, along: [-out[1], out[0]], out };
    if (side === 1) pushBox(buffers, frame, [-width / 2, width / 2], [low, low + tall], [-thick / 2, thick / 2], BOARD);
    write({ frame, s: [-width / 2, width / 2], y: [low, low + tall], t: thick / 2 + CANOPY.banner.proud, palette, seed: index * 2 + (side === 1 ? 0 : 1) });
  });
}

export function buildCanopies(canopies, roads, labels) {
  const group = new THREE.Group();
  const rings = canopies.map((canopy) => cleanRing(canopy.ring)).filter((ring) => ring.length >= CANOPY.minRing);
  if (rings.length === 0) return group;
  const slab = new THREE.Mesh(
    mergeGeometries(rings.map((ring) => flatShape(ring, heightOf(ring)))),
    new THREE.MeshStandardMaterial({ color: CANOPY.color, roughness: 0.4, transparent: true, opacity: CANOPY.opacity, side: THREE.DoubleSide, depthWrite: false, emissive: CANOPY.color, emissiveIntensity: CANOPY.glow }),
  );
  const buffers = createDetailBuffers();
  rings.forEach((ring) => pushFrame(buffers, ring));
  const arcades = rings.filter((ring) => ringArea(ring) > CANOPY.shelterArea).map((ring) => ({ ring, box: boxOf(ring) }));
  const sheet = createLabelSheet();
  const write = labelWriter(sheet, labels);
  const walked = roads.filter((road) => profileOf(road)?.walkable);
  const under = ({ point }) => arcades.find(({ ring, box }) => within(point, box) && insideRing(point[0], point[1], ring));
  walked.flatMap((road) => samplesAlong(road, CANOPY.banner.step)).filter(under).forEach((sample, index) => pushBanner(buffers, write, sample, index));
  walked.flatMap((road) => samplesAlong(road, CANOPY.rib.step)).forEach((sample) => {
    const arcade = under(sample);
    if (arcade) pushRib(buffers, sample, arcade);
  });
  group.add(slab, detailMesh(buffers, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 })));
  if (!sheet.isEmpty()) group.add(sheet.mesh(labels.material));
  return group;
}
