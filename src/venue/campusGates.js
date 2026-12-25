import * as THREE from "three";
import { assemble, beam, box, frustum, piece, posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { BOLLARD, BOOTH_STYLES, GATE_APRON, GATE_SHADELESS, GATE_VIEW, GUARD_BOOTH, GUARD_DRUM, PYLON, SLIDING_GATE } from "./campusGateConfig.js";
import { boundPieces } from "./campusBounds.js";
import { mosGatePieces } from "./mosGate.js";
import { outerWallPieces } from "./outerWall.js";
import { WALL_SHADELESS } from "./outerWallConfig.js";
import { westGatePieces } from "./westGate.js";
import { WEST_SHADELESS } from "./westGateConfig.js";
import { CORNER_SHADELESS } from "./cornerShopConfig.js";
import { recHallGroup } from "./recHall.js";
import { gongHallGroup } from "./gongHall.js";
import { eastGatePieces, eastGatePoints } from "./eastGate.js";
import { EAST_SHADELESS } from "./eastGateConfig.js";
import { northSidePieces, northSidePoints } from "./northSide.js";
import { NORTH_SHADELESS } from "./northSideConfig.js";
import { XIAN_SHADELESS } from "./xianRowConfig.js";
import { framePieces, kioskPieces, mirrorPieces } from "./gateBits.js";
import { bollardSpots, canopyColumns, sitesOf } from "./campusGatePlan.js";
import { metricPlane } from "./chainLink.js";
import { apronMaterial, createGateMaterials } from "./campusGateLooks.js";
import { wenhuaPines } from "./wenhuaPines.js";
import { GROUND_LOW_SKIP, GROUND_SHADELESS, GROUND_VIEW, SIGN_LETTERS } from "./campusGroundsConfig.js";
import { siteHedgeMeshes } from "./campusGroundsHedges.js";
import { boxJunctionPieces } from "./boxJunction.js";
import { pavilionPieces } from "./campusPavilion.js";
import { lakeDressPieces } from "./lakeDress.js";
import { parkingPieces } from "./gymParking.js";
import { lawnDressPieces } from "./lawnDress.js";
import { boardPieces, entrancePieces, floodPieces, letterPlate, nameWallPieces, pavingPieces, planterPieces, slabGridPieces, pondPieces, porchPieces, routePieces, screenPieces, slopedWall, stonePieces } from "./campusGroundsParts.js";
import { metricShape } from "./courtSurface.js";
import { dressOf, withoutMarks } from "../city/houseParts/partMarks.js";
import { buildSchoolFront } from "./schoolFront.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { plazaPieces, plazaPoints } from "./campusPlaza.js";
import { plazaModelGroup } from "./plazaModels.js";
import { daisPieces } from "./plazaDais.js";
import { yardPieces } from "./renyanYard.js";
import { lanePieces } from "./renyanLane.js";
import { gardenGroup, gardenPoints } from "./lakeGarden.js";
import { southLanePieces, southLanePoints } from "./southLane.js";
import { SOUTH_SHADELESS } from "./southLaneConfig.js";
import { drainPieces, edgingPieces, edgingPoints, jointPieces, pitPieces } from "./campusEdgings.js";

const set = (pieces, { at, yaw }) => pieces.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
const SHADELESS = Object.freeze([...GATE_SHADELESS, ...GROUND_SHADELESS, ...WALL_SHADELESS, ...WEST_SHADELESS, ...CORNER_SHADELESS, ...EAST_SHADELESS, ...NORTH_SHADELESS, ...XIAN_SHADELESS, ...SOUTH_SHADELESS]);

const pylonShift = () => (((PYLON.base[0] - PYLON.top[0]) / 2) * (PYLON.lean ?? 0));

function leaned(item, from, height, shift) {
  if (!shift) return item;
  const geometry = item.geometry.clone();
  const position = geometry.getAttribute("position");
  for (let index = 0; index < position.count; index += 1) position.setX(index, position.getX(index) + (shift * Math.max(0, position.getY(index) - from)) / height);
  geometry.computeVertexNormals();
  return piece(item.material, geometry);
}

function pylonName() {
  const { base, top, height, plinth } = PYLON;
  const lean = (base[1] - top[1]) / 2;
  const up = (SIGN_LETTERS.pylonName.lift - plinth.height) / height;
  const plate = letterPlate("pylonName", base[1] / 2 - lean * up, -Math.atan2(lean, height));
  return posed(plate, { at: [pylonShift() * up, 0, 0] });
}

export function pylonPieces() {
  const { base, top, height, plinth, wing, tip } = PYLON;
  const near = -base[0] / 2;
  const shift = pylonShift();
  const point = tip ? [posed(frustum("ashlar", top, [tip.point, tip.point], tip.height, [0, plinth.height + height, 0]), { at: [shift, 0, 0] })] : [];
  return [
    box("concrete", [base[0] + plinth.grow * 2, plinth.height, base[1] + plinth.grow * 2], [0, 0, 0]),
    leaned(frustum("ashlar", base, top, height, [0, plinth.height, 0]), plinth.height, height, shift),
    ...point,
    slopedWall("ashlar", [near - wing.length, near + (shift * (wing.high - plinth.height)) / height], [wing.high, wing.low], wing.thick, -wing.back),
    pylonName(),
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
    ...[-1, 1].map((side) => box("lamp", GUARD_DRUM.canopy.light, [x, lift - GUARD_DRUM.canopy.light[1], z + (side * size[2]) / 4])),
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
    ring("litGlass", radius - window.inset, window.height, base),
    ...mullions(),
    ring("metal", radius - window.inset + window.transom[1], window.transom[0], base + window.transom[2]),
    ring("sandstone", radius, upper, top),
    ring("concrete", radius + cap.out, cap.thick, top + upper),
    ...canopy(),
  ];
}

function boothFrames(width, depth, style) {
  const { base, glass, frame, pane, transom } = style;
  const look = style.frameLook ?? "metal";
  const run = (length) => {
    const count = Math.max(1, Math.round(length / pane));
    return Array.from({ length: count + 1 }, (_, index) => -length / 2 + frame / 2 + ((length - frame) * index) / count);
  };
  const upright = (x, z) => box(look, [frame, glass, frame], [x, base, z]);
  const posts = [-1, 1].flatMap((side) => [...run(width).map((x) => upright(x, side * (depth / 2 - frame / 2))), ...run(depth).map((z) => upright(side * (width / 2 - frame / 2), z))]);
  const sill = (y) => [-1, 1].flatMap((side) => [box(look, [width, frame, frame], [0, y, side * (depth / 2 - frame / 2)]), box(look, [frame, frame, depth], [side * (width / 2 - frame / 2), y, 0])]);
  return [...posts, ...(transom === null ? [] : sill(base + transom))];
}

function boothCanopy(width, depth, style) {
  if (!style.canopy) return [];
  const { base, glass, band, roof } = style;
  const { width: span, reach, rise, thick, rib, ribs, strut } = style.canopy;
  const top = base + glass + band + roof.thick;
  const [from, to] = [[0, top, depth / 2 + roof.out], [0, top + rise, depth / 2 + roof.out + reach]];
  const xs = Array.from({ length: ribs }, (_, index) => -span / 2 + (span * index) / (ribs - 1));
  return [
    beam("white", from, to, [span, thick]),
    ...xs.map((x) => beam("white", [x, from[1] - thick, from[2]], [x, to[1] - thick, to[2]], [rib, rib * 2])),
    ...[-1, 1].map((side) => beam("metal", [(side * width) / 3, base + glass, depth / 2], [(side * width) / 3, to[1] - thick * 2, to[2] - 0.2], [strut, strut])),
  ];
}

export function boothPieces(style = GUARD_BOOTH) {
  const [width, depth] = style.size;
  const { base, glass, band, frame, roof } = style;
  const wall = style.wall ?? "concrete";
  return [
    box(wall, [width, base, depth], [0, 0, 0]),
    box("litGlass", [width - frame, glass, depth - frame], [0, base, 0]),
    ...boothFrames(width, depth, style),
    box(wall, [width, band, depth], [0, base + glass, 0]),
    box(roof.look ?? "concrete", [width + roof.out * 2, roof.thick, depth + roof.out * 2], [0, base + glass + band, 0]),
    ...boothCanopy(width, depth, style),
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
    ...site.booths.flatMap((spot) => set(boothPieces(BOOTH_STYLES[spot.style ?? "north"]), spot)),
    ...site.slides.flatMap(slidePieces),
    ...site.bollards.flatMap(bollardRow),
    ...site.boxJunctions.flatMap((spot) => set(boxJunctionPieces(spot), spot)),
    ...groundPieces(site),
  ];
}

function groundPieces(site) {
  return [
    ...site.entrances.flatMap((spot) => set(entrancePieces(), spot)),
    ...site.porches.flatMap((spot) => set(porchPieces(), spot)),
    ...site.nameWalls.flatMap((spot) => set(nameWallPieces(), spot)),
    ...site.boards.flatMap((spot) => set(boardPieces(Boolean(spot.notice)), spot)),
    ...site.screens.flatMap(screenPieces),
    ...site.stones.flatMap(stonePieces),
    ...site.planters.flatMap(planterPieces),
    ...site.routes.flatMap(routePieces),
    ...site.pavings.flatMap(pavingPieces),
    ...site.slabGrids.flatMap(slabGridPieces),
    ...site.ponds.flatMap(pondPieces),
    ...site.pavilions.flatMap((spot) => set(pavilionPieces(), spot)),
    ...site.lakeDress.flatMap(lakeDressPieces),
    ...site.parkings.flatMap((spot) => set(parkingPieces(), spot)),
    ...site.lawnDress.flatMap(lawnDressPieces),
    ...site.floods.flatMap(floodPieces),
    ...site.plates.flatMap(({ key, at, yaw }) => set([letterPlate(key, 0)], { at, yaw })),
    ...site.cubes.flatMap(({ at, yaw, parts }) => set(parts.map(({ material, size, from }) => box(material, size, from)), { at, yaw })),
    ...site.bounds.flatMap(boundPieces),
    ...site.mosGates.flatMap(mosGatePieces),
    ...site.kiosks.flatMap((spot) => set(kioskPieces(), spot)),
    ...site.walls.flatMap(outerWallPieces),
    ...site.westGates.flatMap(westGatePieces),
    ...site.eastGates.flatMap(eastGatePieces),
    ...site.frames.flatMap((spot) => set(framePieces(), spot)),
    ...site.mirrors.flatMap((spot) => set(mirrorPieces(), spot)),
    ...plazaPieces(site),
    ...site.daises.flatMap(daisPieces),
    ...site.edgings.flatMap(edgingPieces),
    ...site.drains.flatMap(drainPieces),
    ...site.joints.flatMap(jointPieces),
    ...site.pits.flatMap(pitPieces),
    ...site.renyanYards.flatMap(yardPieces),
    ...site.renyanLanes.flatMap(lanePieces),
    ...site.lawnParks.flatMap(({ pieces }) => pieces()),
    ...site.northSides.flatMap(northSidePieces),
    ...site.southLanes.flatMap(southLanePieces),
  ].filter((item) => QUALITY.id !== "low" || !GROUND_LOW_SKIP.includes(item.material));
}

function apronMesh(rings, textures) {
  const mesh = new THREE.Mesh(mergeGeometries(rings.map((ring) => metricShape(ring, GATE_APRON.lift, GATE_APRON.tile))), apronMaterial(textures));
  mesh.receiveShadow = true;
  return mesh;
}

function siteGroup(site, pieces, materials, textures, plants) {
  const group = assemble(withoutMarks(pieces), materials, { shadeless: SHADELESS });
  if (site.aprons.length > 0) group.add(apronMesh(site.aprons, textures));
  group.add(plazaModelGroup(site));
  siteHedgeMeshes(site, plants).forEach((mesh) => group.add(mesh));
  site.recHalls.forEach((spot) => group.add(recHallGroup(spot, textures)));
  site.gardens.forEach((spec) => group.add(gardenGroup(spec, textures)));
  site.gongHalls.forEach(() => group.add(gongHallGroup(textures)));
  return group;
}

function siteCentre(site) {
  const spots = [...site.pylons, ...site.drums, ...site.booths, ...site.entrances, ...site.porches, ...site.nameWalls, ...site.plates, ...site.pavilions, ...site.parkings, ...site.mosGates, ...site.kiosks, ...site.frames, ...site.mirrors, ...site.westGates, ...site.recHalls, ...site.gongHalls, ...site.cubes].map(({ at }) => at);
  const lines = [...site.slides, ...site.screens].flatMap(({ from, to }) => [from, to]);
  const points = [...spots, ...lines, ...site.hedges.flatMap(({ line }) => line), ...site.routes.flatMap(({ line }) => line), ...site.bounds.flatMap(({ line }) => line), ...site.walls.flatMap(({ line }) => line), ...site.pavings.flatMap(({ ring }) => ring), ...site.slabGrids.flatMap(({ from, to }) => [from, to]), ...site.ponds.flatMap(({ ring }) => ring), ...site.lawnDress.flatMap(({ circles, paths, rocks = [] }) => [...circles.map(({ at }) => at), ...paths.flatMap(({ line }) => line), ...rocks.map(({ at }) => at)]), ...site.lakeDress.flatMap(({ corridor, deck, spot }) => (corridor ? [corridor.from, corridor.to, ...deck.ring] : [spot])), ...plazaPoints(site), ...edgingPoints(site), ...site.eastGates.flatMap(eastGatePoints), ...site.gardens.flatMap(gardenPoints), ...site.northSides.flatMap(northSidePoints), ...site.southLanes.flatMap(southLanePoints)];
  const sum = points.reduce(([x, z], [px, pz]) => [x + px, z + pz], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

function viewOf(site) {
  if (site.view === null) return GATE_VIEW.hideBeyond;
  return QUALITY.id === "low" ? Math.min(site.view, site.lowView ?? GROUND_VIEW.low) : site.view;
}

function distant(site, materials, textures, plants) {
  const [x, z] = siteCentre(site);
  const pieces = sitePieces(site);
  const near = siteGroup(site, pieces, materials, textures, plants);
  near.position.set(-x, site.rise, -z);
  const holder = new THREE.Group().add(near);
  const lod = new THREE.LOD();
  lod.position.set(x, 0, z);
  lod.addLevel(holder, 0);
  lod.addLevel(new THREE.Object3D(), viewOf(site));
  lod.userData.dress = dressOf(pieces, site.rise);
  return lod;
}

export function buildCampusGates(venueId, textures, plants) {
  const group = new THREE.Group().add(buildSchoolFront(venueId, textures, plants));
  const sites = sitesOf(venueId);
  if (sites.length === 0) return group;
  const notices = sites.some((site) => site.boards.some((spot) => spot.notice));
  const materials = createGateMaterials(textures, notices, sites.some((site) => site.westGates.length > 0));
  const placed = sites.map((site) => distant(site, materials, textures, plants));
  group.add(...placed, ...wenhuaPines(venueId, plants));
  group.userData.dress = placed.flatMap((lod) => lod.userData.dress);
  return group;
}
