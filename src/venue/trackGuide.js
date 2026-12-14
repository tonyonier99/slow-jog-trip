import { TRACK } from "./venueConfig.js";

const DEG = Math.PI / 180;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

export function bendOf(track) {
  const along = Math.cos(TRACK.guide.withinDeg * DEG);
  return (from, to, yaw) => {
    const [here, there] = [track.locate(from.x, from.z), track.locate(to.x, to.z)];
    if (!here.onTrack || !there.onTrack || Math.abs(Math.cos(yaw - here.yaw)) < along) return 0;
    return wrap(there.yaw - here.yaw);
  };
}

export function nameAt(track) {
  return (x, z) => {
    const place = track.locate(x, z);
    if (place.onTrack) return TRACK.names.lane.replace("{}", place.lane);
    return place.offset < 0 ? TRACK.names.infield : null;
  };
}
