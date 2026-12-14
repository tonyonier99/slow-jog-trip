import { createFlat } from "./flatMesh.js";
import { PITCH } from "./venueConfig.js";

const DEG = Math.PI / 180;

function arc([u, w], radius, fromDeg, toDeg) {
  const steps = Math.max(2, Math.ceil(Math.abs(toDeg - fromDeg) / PITCH.arcStepDeg));
  return Array.from({ length: steps + 1 }, (_, index) => {
    const angle = (fromDeg + ((toDeg - fromDeg) * index) / steps) * DEG;
    return [u + radius * Math.cos(angle), w + radius * Math.sin(angle)];
  });
}

const box = (fromU, toU, halfW) => [[fromU, -halfW], [toU, -halfW], [toU, halfW], [fromU, halfW], [fromU, -halfW]];

function endMarks(sign, halfLength, halfWidth) {
  const { penalty, goalArea, cornerArc } = PITCH;
  const line = sign * halfLength;
  const inward = (depth) => line - sign * depth;
  const spot = inward(penalty.spot);
  const reach = Math.acos((penalty.depth - penalty.spot) / penalty.arc) / DEG;
  const facing = sign > 0 ? 180 : 0;
  return [
    box(line, inward(penalty.depth), penalty.width / 2).slice(0, 4),
    box(line, inward(goalArea.depth), goalArea.width / 2).slice(0, 4),
    arc([spot, 0], penalty.arc, facing - reach, facing + reach),
    arc([line, -halfWidth], cornerArc, sign > 0 ? 90 : 0, sign > 0 ? 180 : 90),
    arc([line, halfWidth], cornerArc, sign > 0 ? 180 : 270, sign > 0 ? 270 : 360),
  ];
}

export function pitchMarks({ length, width }) {
  const [halfLength, halfWidth] = [length / 2, width / 2];
  return [
    box(-halfLength, halfLength, halfWidth),
    [[0, -halfWidth], [0, halfWidth]],
    arc([0, 0], PITCH.centreCircle, 0, 360),
    ...endMarks(1, halfLength, halfWidth),
    ...endMarks(-1, halfLength, halfWidth),
  ];
}

export function pitchLines(pitch, track) {
  const flat = createFlat();
  pitchMarks(pitch).forEach((marks) => flat.path(marks.map(([u, w]) => track.world(u, w)), PITCH.line.width, PITCH.line.lift));
  return flat;
}
