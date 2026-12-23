import { hash } from "../city/planMath.js";
import { grid } from "../city/landmarkParts.js";

const LOOKS = Object.freeze(["rowLeaf", "rowLeafDark", "rowLeafPale"]);

function frond([x, y, z], { reach, high }, salt) {
  const turn = hash(salt, 3) * Math.PI * 2;
  const far = reach * (0.45 + hash(salt, 5) * 0.55);
  const tall = high * (0.45 + hash(salt, 7) * 0.55);
  const [dx, dz] = [Math.cos(turn), Math.sin(turn)];
  const half = 0.012 + hash(salt, 9) * 0.02;
  const row = (along, up, wide) => [[x + dx * far * along - dz * wide, y + up, z + dz * far * along + dx * wide], [x + dx * far * along + dz * wide, y + up, z + dz * far * along - dx * wide]];
  const rows = [row(0.05, 0, half * 0.5), row(0.55, tall, half), row(1, tall * 0.62, 0.006)];
  return grid(LOOKS[Math.floor(hash(salt, 11) * LOOKS.length)], rows, rows.map((_, index) => [[0, index / 2], [1, index / 2]]), [dx * 0.3, 1, dz * 0.3]);
}

export const tuftPieces = (at, size, salt) => Array.from({ length: size.blades }, (_, index) => frond(at, size, salt * 97 + index));

export function wildLine({ from, to, lift, every, spread, size }, order) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [ux, uz] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  return Array.from({ length: Math.floor(long / every) }, (_, index) => index).flatMap((index) => {
    const salt = order * 503 + index;
    const along = (index + hash(salt, 21)) * every;
    const aside = (hash(salt, 23) - 0.5) * spread * 2;
    const grow = 0.55 + hash(salt, 25) * 0.9;
    return tuftPieces([from[0] + ux * along - uz * aside, lift, from[1] + uz * along + ux * aside], { ...size, reach: size.reach * grow, high: size.high * grow }, salt);
  });
}
