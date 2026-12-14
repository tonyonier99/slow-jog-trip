import { MARKS } from "./detailConfig.js";

function grateAt(track, flats, start) {
  const { length, width, rim, slots } = MARKS.grate;
  const centre = -MARKS.innerStrip / 2;
  const [near, far] = [centre - width / 2, centre + width / 2];
  const lift = MARKS.lift.drain;
  const across = (along, from, to, thick, color) => flats[color].path([track.rib(along, from), track.rib(along, to)], thick, lift);
  const lengthwise = (offset) => flats.drainRim.path([track.rib(start, offset), track.rib(start + length, offset)], rim, lift);
  lengthwise(near + rim / 2);
  lengthwise(far - rim / 2);
  const inside = length - 2 * rim;
  const cell = inside / (2 * slots + 1);
  across(start + rim / 2, near + rim, far - rim, rim, "drainRim");
  across(start + length - rim / 2, near + rim, far - rim, rim, "drainRim");
  Array.from({ length: 2 * slots + 1 }, (_, index) => index).forEach((index) => {
    across(start + rim + cell * (index + 0.5), near + rim, far - rim, cell, index % 2 === 1 ? "drain" : "drainRim");
  });
}

export function edgeGrates(track, flats) {
  const lap = track.lapOf(0);
  const count = Math.floor(lap / MARKS.grate.every);
  Array.from({ length: count }, (_, index) => (lap * index) / count + MARKS.grate.phase).forEach((start) => grateAt(track, flats, start));
}
