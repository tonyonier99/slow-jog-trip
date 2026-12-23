import { beam, box, metricGrid, post } from "../city/landmarkParts.js";
import { FINE, GYM_LOOKS, GYM_STAIRS as S } from "./gymHallConfig.js";
import { bar, lerp, range, slab } from "./gymSkin.js";

const at = (from, to, share) => from.map((value, axis) => lerp(value, to[axis], share));

function railPieces(from, to, facing) {
  const { height, cap, post: size, every, bars } = S.rail;
  const up = ([x, y, z], by) => [x, y + by, z];
  const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[2] - from[2]) / every));
  return [
    metricGrid(GYM_LOOKS.net, [[up(from, 0.12), up(to, 0.12)], [up(from, height), up(to, height)]], facing),
    ...(FINE ? bars : [1, 0.55]).map((share) => bar("steel", up(from, height * share), up(to, height * share), share === 1 ? [cap, cap] : [cap * 0.6, cap * 0.6])),
    ...range(count + 1).map((index) => at(from, to, index / count)).map(([x, y, z]) => box(GYM_LOOKS.steel, [size, height, size], [x, y, z])),
  ];
}

function flightPieces({ from, to, across }) {
  const rise = to[1] - from[1];
  const count = Math.round(rise / (FINE ? S.riser : S.riser * 2));
  const run = [to[0] - from[0], to[2] - from[2]];
  const long = Math.hypot(...run);
  const size = run[0] ? [long / count, rise / count, S.width] : [S.width, rise / count, long / count];
  const side = (by) => [from, to].map(([x, y, z]) => [x + across[0] * by, y, z + across[1] * by]);
  return [
    ...range(count).map((index) => { const [x, , z] = at(from, to, (index + 0.5) / count); return box(GYM_LOOKS.pale, size, [x, from[1] + (rise * index) / count, z]); }),
    beam(GYM_LOOKS.pale, [from[0], from[1] - S.waist * 0.4, from[2]], [to[0], to[1] - S.waist * 0.4, to[2]], [S.width, S.waist]),
    ...[-S.width / 2, S.width / 2].flatMap((by) => railPieces(...side(by), [across[0], 0, across[1]])),
  ];
}

function landingPieces({ x, z, y }) {
  const [west, east] = x;
  return [slab("pale", x, [y - S.waist, y], z), ...railPieces([west, y, z[0]], [west, y, z[1]], [1, 0, 0]), ...(z[0] < -99 ? railPieces([west, y, z[0]], [east, y, z[0]], [0, 0, 1]) : [])];
}

export const stairPieces = () => [
  ...S.flights.flatMap(flightPieces),
  ...S.landings.flatMap(landingPieces),
  ...S.posts.map(([x, z, high, radius]) => post(GYM_LOOKS.pale, radius, high, [x, 0, z], FINE ? 14 : 8)),
];
