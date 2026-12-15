import * as THREE from "three";
import { assemble, beam, box, frustum, piece, posed, post } from "../city/landmarkParts.js";
import { BOLLARD, GATE_APRON, GATE_SHADELESS, GATE_VIEW, GUARD_BOOTH, GUARD_DRUM, PYLON, SLIDING_GATE } from "./campusGateConfig.js";
import { bollardSpots, canopyColumns, sitesOf } from "./campusGatePlan.js";
import { metricPlane } from "./chainLink.js";
import { apronMaterial, createGateMaterials } from "./campusGateLooks.js";
import { metricShape } from "./courtSurface.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// 規則見 docs/技術規範.md 第 9 節第 35 條。
const set = (pieces, { at, yaw }) => pieces.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));

function metricUv(geometry) {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const uv = Array.from({ length: position.count }, (_, index) => {
    const [nx, ny, nz] = [Math.abs(normal.getX(index)), Math.abs(normal.getY(index)), Math.abs(normal.getZ(index))];
    const [x, y, z] = [position.getX(index), position.getY(index), position.getZ(index)];
    return ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y];
  }).flat();
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

function slopedWall(material, [x0, x1], [high, low], thick, z) {
  const shape = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(x1, high), new THREE.Vector2(x0, low)]);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
  geometry.setIndex(Array.from({ length: geometry.getAttribute("position").count }, (_, index) => index));
  return piece(material, metricUv(geometry.translate(0, 0, z - thick / 2)));
}

export function pylonPieces() {
  const { base, top, height, plinth, wing } = PYLON;
  const near = -base[0] / 2;
  return [
    box("concrete", [base[0] + plinth.grow * 2, plinth.height, base[1] + plinth.grow * 2], [0, 0, 0]),
    frustum("sandstone", base, top, height, [0, plinth.height, 0]),
    slopedWall("sandstone", [near - wing.length, near], [wing.high, wing.low], wing.thick, -wing.back),
  ];
}

function ring(material, radius, height, y) {
  return post(material, radius, height, [0, y, 0], GUARD_DRUM.sides);
}

function mullions() {
  const { radius, base, window } = GUARD_DRUM;
  return Array.from({ length: window.mullions }, (_, index) => (index / window.mullions) * 2 * Math.PI).map((angle) => {
    const reach = radius - window.inset;
    return posed(box("metal", [window.mullion, window.height, window.mullion], [0, base, reach]), { yaw: angle });
  });
}

function canopy() {
  const { size, shift, lift, column, fascia } = GUARD_DRUM.canopy;
  const [x, z] = shift;
  const columns = canopyColumnsLocal().map(([cx, cz]) => post("plaster", column, lift, [cx, 0, cz], GUARD_DRUM.canopy.columnSides));
  return [
    box("plaster", size, [x, lift, z]),
    box("concrete", [size[0] + fascia * 2, fascia, size[2] + fascia * 2], [x, lift + size[1], z]),
    ...columns,
  ];
}

function canopyColumnsLocal() {
  return canopyColumns({ at: [0, 0], yaw: 0 });
}

export function drumPieces() {
  const { radius, base, window, upper, cap } = GUARD_DRUM;
  const top = base + window.height;
  return [
    ring("sandstone", radius, base, 0),
    ring("glass", radius - window.inset, window.height, base),
    ...mullions(),
    ring("sandstone", radius, upper, top),
    ring("concrete", radius + cap.out, cap.thick, top + upper),
    ...canopy(),
  ];
}

export function boothPieces() {
  const [width, depth] = GUARD_BOOTH.size;
  const { base, glass, frame, roof } = GUARD_BOOTH;
  const corners = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx * (width / 2 - frame / 2), sz * (depth / 2 - frame / 2)]));
  return [
    box("concrete", [width, base, depth], [0, 0, 0]),
    box("glass", [width - frame, glass, depth - frame], [0, base, 0]),
    ...corners.map(([x, z]) => box("metal", [frame, glass, frame], [x, base, z])),
    box("concrete", [width + roof.out * 2, roof.thick, depth + roof.out * 2], [0, base + glass, 0]),
  ];
}

function slidePieces({ from, to }) {
  const { height, tube, clearance, wheel, stile, post: stand } = SLIDING_GATE;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const yaw = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const rail = (y) => beam("white", [from[0], y, from[1]], [to[0], y, to[1]], [tube, tube]);
  const wheels = Math.max(2, Math.round(length / wheel.every));
  const panel = piece("bars", metricPlane(length, height - clearance - tube).rotateY(yaw).translate(mid[0], clearance + (height - clearance) / 2, mid[1]));
  return [
    panel,
    rail(clearance),
    rail(height - tube),
    ...[from, to].map((point) => box("white", [stile, height, stile], [point[0], 0, point[1]])),
    box("concrete", stand, [to[0], 0, to[1]]),
    ...Array.from({ length: wheels }, (_, index) => index / (wheels - 1)).map((share) => post("metal", wheel.radius, tube, [from[0] + (to[0] - from[0]) * share, 0, from[1] + (to[1] - from[1]) * share], wheel.sides)),
  ];
}

function chainBetween([ax, az], [bx, bz]) {
  const { thick, sag, links, from } = BOLLARD.chain;
  const top = BOLLARD.height * from;
  const points = Array.from({ length: links + 1 }, (_, index) => {
    const share = index / links;
    return [ax + (bx - ax) * share, top - sag * 4 * share * (1 - share), az + (bz - az) * share];
  });
  return points.slice(1).map((point, index) => beam("metal", points[index], point, [thick, thick]));
}

function bollardRow(row) {
  const spots = bollardSpots(row);
  const { radius, height, cap, sides, band } = BOLLARD;
  return [
    ...spots.flatMap(([x, z]) => [post("yellow", radius, height, [x, 0, z], sides), post("metal", radius * band.grow, cap, [x, height - band.drop, z], sides)]),
    ...spots.slice(1).flatMap((spot, index) => chainBetween(spots[index], spot)),
  ];
}

export function sitePieces(site) {
  return [
    ...site.pylons.flatMap((spot) => set(pylonPieces(), spot)),
    ...site.drums.flatMap((spot) => set(drumPieces(), spot)),
    ...site.booths.flatMap((spot) => set(boothPieces(), spot)),
    ...site.slides.flatMap(slidePieces),
    ...site.bollards.flatMap(bollardRow),
  ];
}

function apronMesh(rings, textures) {
  const mesh = new THREE.Mesh(mergeGeometries(rings.map((ring) => metricShape(ring, GATE_APRON.lift, GATE_APRON.tile))), apronMaterial(textures));
  mesh.receiveShadow = true;
  return mesh;
}

function siteGroup(site, materials, textures) {
  const group = assemble(sitePieces(site), materials);
  group.children.filter((mesh) => GATE_SHADELESS.some((key) => materials[key] === mesh.material)).forEach((mesh) => {
    mesh.castShadow = false;
  });
  if (site.aprons.length > 0) group.add(apronMesh(site.aprons, textures));
  return group;
}

function siteCentre(site) {
  const points = [...site.pylons, ...site.drums, ...site.booths].map(({ at }) => at).concat(site.slides.flatMap(({ from, to }) => [from, to]));
  const sum = points.reduce(([x, z], [px, pz]) => [x + px, z + pz], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

function distant(site, materials, textures) {
  const [x, z] = siteCentre(site);
  const near = siteGroup(site, materials, textures);
  near.position.set(-x, 0, -z);
  const holder = new THREE.Group().add(near);
  const lod = new THREE.LOD();
  lod.position.set(x, 0, z);
  lod.addLevel(holder, 0);
  lod.addLevel(new THREE.Object3D(), GATE_VIEW.hideBeyond);
  return lod;
}

export function buildCampusGates(venueId, textures) {
  const group = new THREE.Group();
  const sites = sitesOf(venueId);
  if (sites.length === 0) return group;
  const materials = createGateMaterials(textures);
  group.add(...sites.map((site) => distant(site, materials, textures)));
  return group;
}
