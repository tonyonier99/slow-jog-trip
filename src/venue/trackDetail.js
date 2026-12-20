import * as THREE from "three";
import { beam } from "../city/landmarkParts.js";
import { CITY } from "../city/cityConfig.js";
import { createFlat } from "./flatMesh.js";
import { MARKS } from "./detailConfig.js";
import { edgeGrates } from "./trackEdge.js";
import { breakLine, hurdleMarks, mileLine, relayLines, sprintLines } from "./trackDetailLines.js";
import { KIT } from "./venueKitConfig.js";
import { lineMeshes } from "./thinLines.js";
import { THIN_LINE } from "./venueConfig.js";
import { paintKey } from "./venueMaterials.js";
import { shotLines, shotMarks } from "./shotMarks.js";

const DEG = Math.PI / 180;

function ringAt(track, offset, step) {
  return track.stations(step).map((along) => track.rib(along, offset));
}

export function kerbPieces(track) {
  if (!MARKS.kerb.raised) return [];
  const { width, height, base, step } = MARKS.kerb;
  const ring = ringAt(track, -width / 2, step);
  const level = base + height / 2;
  return ring.map(([x, z], index) => {
    const [nx, nz] = ring[(index + 1) % ring.length];
    return beam(paintKey(MARKS.colors.kerb), [x, level, z], [nx, level, nz], [width, height]);
  });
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
      shotLines({ x, z, yaw }).forEach((points) => flat.path(points, MARKS.line, MARKS.lift.sector));
    });
}

// 規則見 docs/技術規範.md 第 9 節第 122 條：城市設 hurdleMarks: false 就不畫跨欄點；沒設照舊。
const hurdleRaces = () => (CITY.hurdleMarks === false ? [] : MARKS.hurdles);

function eventLines(track, flats) {
  const cut = (color, lines) => lines.forEach((points) => flats[color].path(points, MARKS.line, MARKS.lift.mark));
  cut(MARKS.relay.color, relayLines(track));
  cut(MARKS.sprint.color, sprintLines(track));
  cut(MARKS.breakLine.color, [breakLine(track)]);
  cut(MARKS.mile.color, [mileLine(track)]);
  hurdleRaces().forEach((race) => hurdleMarks(track, race).forEach(({ points, width }) => flats[race.color].path(points, width, MARKS.lift.hurdle)));
}

export function trackDetail(layout) {
  const flats = Object.fromEntries(Object.keys(MARKS.colors).map((color) => [color, createFlat()]));
  edgeGrates(layout.track, flats);
  eventLines(layout.track, flats);
  sectorLines(layout, flats[MARKS.sector.color]);
  const group = new THREE.Group().add(shotMarks(layout.kit));
  const parts = Object.entries(flats)
    .filter(([color, flat]) => color !== "kerb" && flat.geometry().getAttribute("position").count > 0)
    .map(([color, flat]) => ({ flat, color: MARKS.colors[color] }));
  lineMeshes(parts, { roughness: MARKS.roughness, order: THIN_LINE.order.marks }).forEach((mesh) => group.add(mesh));
  return group;
}
