import { CITY, DETAIL } from "./cityConfig.js";
import { labelWriter } from "./labels.js";

const QUIET = () => {};
const meanOf = (value) => (Array.isArray(value) ? (value[0] + value[1]) / 2 : value);

function spotsAlong(s, radius) {
  if (!Array.isArray(s)) return [s];
  const count = Math.max(1, Math.ceil((s[1] - s[0]) / (radius * DETAIL.blockStep)));
  return Array.from({ length: count + 1 }, (_, index) => s[0] + ((s[1] - s[0]) * index) / count);
}

const pointOn = (frame, s, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];

export function createDetailOut(sheet, labels, obstacles, probe) {
  const solidAt = (frame, s, t = 0) => probe.solidCount(...pointOn(frame, s, t)) > (t < 0 ? 1 : 0);
  const block = ({ frame, s, t, radius }) => {
    spotsAlong(s, radius).forEach((along) => {
      const [x, z] = pointOn(frame, along, t);
      if (probe.centreGap(x, z) >= radius + CITY.bodyRadius) obstacles.push({ x, z, radius });
    });
  };
  const clearAt = (frame, s, t = 0) => probe.centreGap(...pointOn(frame, s, t));
  const laneAt = (frame, s, t = 0) => probe.laneGap(...pointOn(frame, s, t));
  const write = labels ? labelWriter(sheet, labels) : QUIET;
  const label = (spec) => {
    const out = Array.isArray(spec.t) ? meanOf(spec.t) : (spec.t ?? 0) + DETAIL.labelStandoff;
    if (!solidAt(spec.frame, meanOf(spec.s), out)) write(spec);
  };
  return { label, block, clearAt, laneAt, solidAt };
}
