import { lanesOf } from "./trackMarks.js";
import { MARKS } from "./detailConfig.js";
import { TRACK } from "./venueConfig.js";

const HALF_TURN = Math.PI;

export function measureOffset(track, lane) {
  const { first, others } = TRACK.measure;
  return lane === 1 ? first : (lane - 1) * track.laneWidth + others;
}

function sectionsOf(track, offset) {
  const { straight } = track;
  const bend = HALF_TURN * (track.radius + offset);
  return [0, straight, straight + bend, 2 * straight + bend, 2 * straight + 2 * bend];
}

export function innerAlong(track, offset, distance) {
  const path = sectionsOf(track, offset);
  const inner = sectionsOf(track, 0);
  const lap = path[path.length - 1];
  const at = ((distance % lap) + lap) % lap;
  const index = path.findIndex((mark, step) => step < path.length - 1 && at < path[step + 1]);
  const share = (at - path[index]) / (path[index + 1] - path[index]);
  return inner[index] + share * (inner[index + 1] - inner[index]);
}

const finishDistance = (track) => track.straight;

function laneCut(track, lane, distance) {
  const along = innerAlong(track, measureOffset(track, lane), distance);
  const half = MARKS.line / 2;
  return [track.rib(along, (lane - 1) * track.laneWidth + half), track.rib(along, lane * track.laneWidth - half)];
}

export const startDistance = (track, lane, race) => finishDistance(track) - race + track.lapOf(measureOffset(track, lane)) * Math.ceil(race / MARKS.finish);

export function relayLines(track) {
  const { legs, leg, before, after } = MARKS.relay;
  return lanesOf(track).flatMap((lane) => {
    const start = startDistance(track, lane, legs * leg);
    return Array.from({ length: legs - 1 }, (_, index) => start + leg * (index + 1)).flatMap((scratch) => [laneCut(track, lane, scratch - before), laneCut(track, lane, scratch + after)]);
  });
}

export const sprintLines = (track) => lanesOf(track).map((lane) => laneCut(track, lane, startDistance(track, lane, MARKS.sprint.distance)));

export function hurdleMarks(track, { distance, first, gap, count }) {
  const [along, across] = MARKS.hurdleMark;
  const start = track.straight / 2 - distance;
  const lines = Array.from({ length: track.lanes + 1 }, (_, line) => Math.min(track.width - across / 2, Math.max(across / 2, line * track.laneWidth)));
  return Array.from({ length: count }, (_, index) => start + first + gap * index).flatMap((u) =>
    lines.map((offset) => ({ points: [track.world(u - along / 2, -(track.radius + offset)), track.world(u + along / 2, -(track.radius + offset))], width: across })),
  );
}

const acrossTrack = (track) => {
  const count = Math.ceil(track.width / MARKS.acrossStep);
  return Array.from({ length: count + 1 }, (_, index) => (track.width * index) / count);
};

export function breakLine(track) {
  const measured = track.radius + measureOffset(track, 1);
  const { straight } = track;
  return acrossTrack(track).map((offset) => {
    const aside = Math.max(0, track.radius + offset - measured);
    return track.world(-straight / 2 + Math.sqrt(straight ** 2 - aside ** 2), track.radius + offset);
  });
}

function toBackStraightEnd(track, measured, [u, w], angle, reach) {
  const away = Math.sqrt(Math.max(0, reach ** 2 - measured ** 2));
  const wrap = Math.acos(Math.min(1, measured / reach));
  if (angle + wrap <= HALF_TURN) return away + (HALF_TURN - angle - wrap) * measured + track.straight;
  return Math.hypot(u + track.straight / 2, w - measured);
}

function bendPoint(track, angle, reach) {
  return [track.straight / 2 + reach * Math.sin(angle), -reach * Math.cos(angle)];
}

export function mileLine(track) {
  const measured = track.radius + measureOffset(track, 1);
  const lead = startDistance(track, 1, MARKS.mile.distance) - track.straight;
  const target = (HALF_TURN - lead / measured) * measured + track.straight;
  return acrossTrack(track).map((offset) => {
    const reach = Math.max(measured, track.radius + offset);
    const distanceAt = (angle) => toBackStraightEnd(track, measured, bendPoint(track, angle, reach), angle, reach);
    const [low, high] = Array.from({ length: MARKS.mile.searchSteps }).reduce(([from, to]) => {
      const middle = (from + to) / 2;
      return distanceAt(middle) > target ? [middle, to] : [from, middle];
    }, [0, HALF_TURN]);
    return track.world(...bendPoint(track, (low + high) / 2, track.radius + offset));
  });
}
