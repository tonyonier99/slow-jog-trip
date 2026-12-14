import * as THREE from "three";
import { beam } from "../city/landmarkParts.js";
import { createFlat } from "./flatMesh.js";
import { MARKS } from "./detailConfig.js";
import { breakLine, hurdleMarks, mileLine, relayLines, sprintLines } from "./trackDetailLines.js";
import { KIT } from "./venueKitConfig.js";
import { lineMesh } from "./thinLines.js";
import { THIN_LINE } from "./venueConfig.js";
import { paintKey } from "./venueMaterials.js";

const DEG = Math.PI / 180;

function ringAt(track, offset, step) {
  return track.stations(step).map((along) => track.rib(along, offset));
}

export function kerbPieces(track) {
  const { width, height, base, step } = MARKS.kerb;
  const ring = ringAt(track, -width / 2, step);
  const level = base + height / 2;
  return ring.map(([x, z], index) => {
    const [nx, nz] = ring[(index + 1) % ring.length];
    return beam(paintKey(MARKS.colors.kerb), [x, level, z], [nx, level, nz], [width, height]);
  });
}

function drain(track, flats) {
  const { width, rim, step } = MARKS.drain;
  const edge = -MARKS.kerb.width;
  const band = (color, from, to) => flats[color].band(ringAt(track, from, step), ringAt(track, to, step), MARKS.lift.drain);
  band("drainRim", edge - rim, edge);
  band("drain", edge - width + rim, edge - rim);
  band("drainRim", edge - width, edge - width + rim);
}

function sectorLines(layout, flat) {
  const { angleDeg, length } = MARKS.sector;
  const from = KIT.shotCircle.radius + KIT.shotCircle.rim;
  layout.kit
    .filter((item) => item.kind === "shotCircle")
    .forEach(({ x, z, yaw }) => {
      [-1, 1].forEach((side) => {
        const heading = yaw + (side * angleDeg * DEG) / 2;
        const [dx, dz] = [Math.sin(heading), Math.cos(heading)];
        flat.path([[x + dx * from, z + dz * from], [x + dx * length, z + dz * length]], MARKS.line, MARKS.lift.sector);
      });
    });
}

function eventLines(track, flats) {
  const cut = (color, lines) => lines.forEach((points) => flats[color].path(points, MARKS.line, MARKS.lift.mark));
  cut(MARKS.relay.color, relayLines(track));
  cut(MARKS.sprint.color, sprintLines(track));
  cut(MARKS.breakLine.color, [breakLine(track)]);
  cut(MARKS.mile.color, [mileLine(track)]);
  MARKS.hurdles.forEach((race) => hurdleMarks(track, race).forEach(({ points, width }) => flats[race.color].path(points, width, MARKS.lift.hurdle)));
}

export function trackDetail(layout) {
  const flats = Object.fromEntries(Object.keys(MARKS.colors).map((color) => [color, createFlat()]));
  drain(layout.track, flats);
  eventLines(layout.track, flats);
  sectorLines(layout, flats[MARKS.sector.color]);
  const group = new THREE.Group();
  Object.entries(flats)
    .filter(([color]) => color !== "kerb")
    .forEach(([color, flat]) => {
      if (flat.geometry().getAttribute("position").count > 0) group.add(lineMesh(flat, MARKS.colors[color], { roughness: MARKS.roughness, order: THIN_LINE.order.marks }));
    });
  return group;
}
