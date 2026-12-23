import * as THREE from "three";
import { withGroundNoise } from "../city/groundNoise.js";
import { turfEdged } from "../city/campusLawnEdge.js";
import { createFlat } from "./flatMesh.js";
import { pitchLines } from "./pitchLines.js";
import { lanesOf, sprintStart, staggerAlong } from "./trackMarks.js";
import { laneNumbers } from "./venueNumbers.js";
import { lineMeshes } from "./thinLines.js";
import { INFIELD, PITCH, TRACK } from "./venueConfig.js";
import { MARKS } from "./detailConfig.js";
import { GRASS_LOOK, GROUND_LOOK, RUBBER_LOOK } from "./groundLookConfig.js";
import { venueIdOf } from "./groundFrame.js";
import { grassUniforms, withGrassLook } from "./grassLook.js";
import { soilUniforms } from "./grassWear.js";
import { withRubberLook } from "./rubberLook.js";
import { rubberAgingOf, rubberDetailOf, rubberDustOf, rubberShadeOf } from "./rubberTone.js";
import { grassBlades } from "./grassBlades.js";
import { QUALITY } from "../quality.js";

const DEG = Math.PI / 180;
const HALF_TURN = Math.PI;

function surface(textures, { texture, tile, tint }, extra = {}) {
  const material = withGroundNoise(new THREE.MeshStandardMaterial({ ...textures.set(texture), color: tint, ...extra }));
  material.userData.tile = tile;
  return material;
}


function chuteCorners(track, chute, [near, far]) {
  const start = -track.straight / 2;
  return [track.world(start - chute, -(track.radius + near)), track.world(start, -(track.radius + near)), track.world(start, -(track.radius + far)), track.world(start - chute, -(track.radius + far))];
}

function trackSurface(track, chute, material) {
  const stations = track.stations(TRACK.stepMeters);
  const flat = createFlat(TRACK.tile).band(stations.map((along) => track.rib(along, -MARKS.innerStrip)), stations.map((along) => track.rib(along, track.width)), TRACK.lift);
  if (chute > 0) flat.quad(chuteCorners(track, chute, [0, track.width]), TRACK.lift);
  return flat.mesh(material);
}

function laneLines(track, chute, flat) {
  const stations = track.stations(TRACK.stepMeters);
  const half = TRACK.line.width / 2;
  Array.from({ length: track.lanes + 1 }, (_, lane) => lane * track.laneWidth).forEach((offset) => {
    const [inner, outer] = [Math.max(0, offset - half), Math.min(track.width, offset + half)];
    const [from, to] = offset === 0 ? [0, TRACK.line.width] : offset >= track.width ? [track.width - TRACK.line.width, track.width] : [inner, outer];
    flat.band(stations.map((along) => track.rib(along, from)), stations.map((along) => track.rib(along, to)), TRACK.line.lift);
    if (chute > 0) flat.quad(chuteCorners(track, chute, [from, to]), TRACK.line.lift);
  });
}

function crossLines(track, chute, flat) {
  const { width } = TRACK.crossLine;
  const across = (along, from, to) => flat.path([track.rib(along, from), track.rib(along, to)], width, TRACK.line.lift);
  across(track.straight, 0, track.width);
  const start = sprintStart(track);
  if (start >= -track.straight / 2 - chute) flat.path([track.world(start, -track.radius), track.world(start, -(track.radius + track.width))], width, TRACK.line.lift);
  lanesOf(track).forEach((lane) => across(staggerAlong(track, lane), (lane - 1) * track.laneWidth, lane * track.laneWidth));
}

function infieldRing(track) {
  return track.stations(TRACK.stepMeters).map((along) => track.rib(along, 0));
}

function dZone(track, fromU, sign) {
  const reach = Math.abs(fromU) - track.straight / 2;
  const half = reach <= 0 ? track.radius : Math.sqrt(Math.max(0, track.radius ** 2 - reach ** 2));
  const sweep = reach <= 0 ? HALF_TURN / 2 : Math.acos(Math.min(1, reach / track.radius));
  const steps = Math.max(2, Math.ceil((2 * sweep) / (PITCH.arcStepDeg * DEG)));
  const centre = (sign * track.straight) / 2;
  const rim = Array.from({ length: steps + 1 }, (_, index) => {
    const angle = -sweep + (2 * sweep * index) / steps;
    return track.world(centre + sign * track.radius * Math.cos(angle), track.radius * Math.sin(angle));
  });
  const chord = reach <= 0 ? [track.world(fromU, track.radius), track.world(fromU, -track.radius)] : [];
  return { centre: track.world(fromU + (sign * (track.straight / 2 + track.radius - Math.abs(fromU))) / 2, 0), rim: [...rim, ...chord], half };
}

const RELIEF = new THREE.Vector2(TRACK.relief, TRACK.relief);
const shadeOf = (venue, surfaceName) => rubberShadeOf(venueIdOf(venue), surfaceName);

const rubber = (textures, venue, surfaceName, track, lanes = false) =>
  withRubberLook(surface(textures, { texture: RUBBER_LOOK.texture, tile: TRACK.tile, tint: venue.colors[surfaceName] }, { roughness: TRACK.roughness, roughnessMap: null, normalScale: RELIEF }), track, { lanes, shade: shadeOf(venue, surfaceName), dustDepth: rubberDustOf(venueIdOf(venue), surfaceName), detail: rubberDetailOf(venueIdOf(venue), surfaceName), aging: rubberAgingOf(venueIdOf(venue), surfaceName) });
const turfOf = (venue) => ({ ...INFIELD[venue.infield.surface], ...GROUND_LOOK[venueIdOf(venue)].turf });
const grass = (textures, look, venue, track) => withGrassLook(surface(textures, look, { roughness: GRASS_LOOK.roughness, roughnessMap: null }), { ...grassUniforms(venueIdOf(venue), venue, track), ...soilUniforms(textures, venueIdOf(venue)) });

// 見 docs/技術規範.md 第 9 節第 216 條「草地邊緣」：只套跑道外圈那幾段草地，場內草皮不動。
const OUTSIDE = "venueRim(venueLocal(vGround)) > 1.0";
function lawnRings(venue, track) {
  const strips = (venue.apron.segments ?? []).flatMap(({ along, strips: list }) => list.filter(([name]) => name === "lawn").map(([, from, to]) => ({ along, from, to })));
  return strips.map(({ along, from, to }) => {
    const side = (offset) => segmentStations(along).map((at) => track.rib(at, track.width + offset));
    return [...side(from), ...side(to).reverse()];
  });
}

function infieldMeshes(venue, track, textures) {
  const look = turfOf(venue);
  const field = segmentFlat(track, venue.apron.segments ?? [], "lawn", look.tile, INFIELD.apronLift).fan(track.world(0, 0), infieldRing(track), INFIELD.lift);
  const meshes = [field.mesh(turfEdged(grass(textures, look, venue, track), textures, { rings: lawnRings(venue, track), gate: OUTSIDE }))];
  if (venue.colors.dZone === null) return meshes;
  const zones = createFlat(TRACK.tile);
  [1, -1].forEach((sign) => {
    const zone = dZone(track, (sign * venue.infield.length) / 2, sign);
    zones.fan(zone.centre, zone.rim, INFIELD.zoneLift);
  });
  return [...meshes, zones.mesh(rubber(textures, venue, "dZone", track))];
}

// 見 docs/技術規範.md 第 9 節第 198 條「跑道外圈」（apron.segments：沿跑道分段換地面，沒列到的段不鋪；沒設照舊整圈）。
const SEGMENT_SURFACES = Object.freeze(["apron", "band"]);
function segmentStations([from, to]) {
  const count = Math.max(1, Math.ceil((to - from) / TRACK.stepMeters));
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}
function segmentFlat(track, segments, surfaceName, tile, lift) {
  const strips = segments.flatMap(({ along, strips: list }) => list.filter(([name]) => name === surfaceName).map(([, from, to]) => ({ along, from, to })));
  return strips.reduce((flat, { along, from, to }) => {
    const stations = segmentStations(along);
    return flat.band(stations.map((at) => track.rib(at, track.width + from)), stations.map((at) => track.rib(at, track.width + to)), lift);
  }, createFlat(tile));
}
const segmentMeshes = (venue, track, textures) => SEGMENT_SURFACES.map((name) => segmentFlat(track, venue.apron.segments, name, TRACK.tile, INFIELD.apronLift).mesh(rubber(textures, venue, name, track)));

function apronMeshes(venue, track, textures) {
  if (venue.apron.segments) return segmentMeshes(venue, track, textures);
  const stations = track.stations(TRACK.stepMeters);
  const edge = (offset) => stations.map((along) => track.rib(along, offset));
  const { width, band, verge } = venue.apron;
  const rim = track.width + width + band;
  const inner = createFlat(TRACK.tile).band(edge(track.width), edge(track.width + width), INFIELD.apronLift).mesh(rubber(textures, venue, "apron", track));
  const outer = band > 0 ? [createFlat(TRACK.tile).band(edge(track.width + width), edge(rim), INFIELD.apronLift).mesh(rubber(textures, venue, "band", track))] : [];
  const lawn = verge > 0 ? [createFlat(turfOf(venue).tile).band(edge(rim), edge(rim + verge), INFIELD.vergeLift).mesh(grass(textures, turfOf(venue), venue, track))] : [];
  return [inner, ...outer, ...lawn];
}

export function buildVenueGround(venue, track, textures) {
  const group = new THREE.Group();
  const chute = venue.track.chute;
  group.add(...apronMeshes(venue, track, textures), ...infieldMeshes(venue, track, textures), trackSurface(track, chute, rubber(textures, venue, "track", track, true)));
  const lines = createFlat();
  laneLines(track, chute, lines);
  crossLines(track, chute, lines);
  const pitch = venue.infield.pitch ? [{ flat: pitchLines(venue.infield.pitch, track), color: PITCH.line.color }] : [];
  group.add(...lineMeshes([{ flat: lines, color: TRACK.line.color }, ...pitch], { opacity: venue.lineFade ?? 1 }), laneNumbers(track, chute));
  const look = turfOf(venue);
  if (QUALITY.blades) group.add(grassBlades(look, textures.set(look.texture).map, grassUniforms(venueIdOf(venue), venue, track), track));
  return group;
}
