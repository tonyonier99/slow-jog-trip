import { TRACK } from "./venueConfig.js";

const FULL_TURN = 2 * Math.PI;

function measuredRadius(track, lane) {
  const { first, others } = TRACK.measure;
  return track.radius + (lane === 1 ? first : (lane - 1) * track.laneWidth + others);
}

export const laneCentre = (track, lane) => (lane - 0.5) * track.laneWidth;
export const lanesOf = (track) => Array.from({ length: track.lanes }, (_, index) => index + 1);

export function staggerAlong(track, lane) {
  const stagger = FULL_TURN * (measuredRadius(track, lane) - measuredRadius(track, 1)) * TRACK.crossLine.staggerLaps;
  return track.straight + (track.radius * stagger) / measuredRadius(track, lane);
}

export const sprintStart = (track) => track.straight / 2 - TRACK.crossLine.startBack;

export function numberSpots(track, chute) {
  const { back } = TRACK.numbers;
  const behind = (lane, along) => {
    const offset = laneCentre(track, lane);
    const [x, z] = track.rib(along - (back * track.radius) / (track.radius + offset), offset);
    return { lane, x, z, heading: track.locate(x, z).heading };
  };
  const staggered = lanesOf(track).map((lane) => behind(lane, staggerAlong(track, lane)));
  const finish = lanesOf(track).map((lane) => behind(lane, track.straight));
  if (sprintStart(track) < -track.straight / 2 - chute) return [...staggered, ...finish];
  const sprint = lanesOf(track).map((lane) => {
    const [x, z] = track.world(sprintStart(track) - back, -(track.radius + laneCentre(track, lane)));
    return { lane, x, z, heading: track.turned(1, 0) };
  });
  return [...staggered, ...finish, ...sprint];
}
