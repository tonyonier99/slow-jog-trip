import { box, frustum, metricGrid } from "../city/landmarkParts.js";
import { FINE } from "./gymHallConfig.js";
import { CLIMB_TOWER as T } from "./climbTowerConfig.js";
import { lerp, range } from "./gymSkin.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「攀岩塔」。
const paint = (color) => `paint:${color.toString(16)}`;
const FACES = Object.freeze({ south: [[1, 0], [0, 1]], east: [[0, -1], [1, 0]], north: [[-1, 0], [0, -1]], west: [[0, 1], [-1, 0]] });
const PREVIOUS = Object.freeze({ south: "west", east: "south", north: "east", west: "north" });
const NEXT = Object.freeze({ south: "east", east: "north", north: "west", west: "south" });

function seeded(index, salt) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function wallPoint(face, s, t, proud = 0) {
  const [[ax, az], [ox, oz]] = FACES[face];
  const { half, height, lean, at } = T;
  const along = lerp(-half - lean[PREVIOUS[face]] * t, half + lean[NEXT[face]] * t, s);
  const out = half + lean[face] * t + proud;
  return [at[0] + ax * along + ox * out, height * t, at[1] + az * along + oz * out];
}

function wallPiece(face) {
  const { cols, rows, depth, salt } = T.relief;
  const [across, up] = FINE ? [cols, rows] : [3, 4];
  const bump = (col, row) => (col === 0 || row === 0 || col === across || row === up ? 0 : (seeded(row * 31 + col, salt + face.length) - 0.4) * depth);
  const points = range(up + 1).map((row) => range(across + 1).map((col) => wallPoint(face, col / across, row / up, bump(col, row))));
  return metricGrid(paint(T.colors[face]), points, [FACES[face][1][0], 0, FACES[face][1][1]]);
}

function holdPieces(face) {
  const { count, size, proud, tones, from, salt } = T.holds;
  return range(FINE ? count[face] : 0).map((index) => {
    const key = index + face.charCodeAt(0) * 57;
    const [x, y, z] = wallPoint(face, lerp(0.06, 0.94, seeded(key, salt)), lerp(from / T.height, 0.96, seeded(key, salt + 1)), proud / 2);
    const wide = lerp(...size, seeded(key, salt + 2));
    return box(paint(tones[index % tones.length]), [wide, wide * 0.6, wide], [x, y, z]);
  });
}

function shelterPieces() {
  const { at: [cx, cz], half, height, lean, deck, posts, roof } = T;
  const [x0, x1, z0, z1] = [cx - half - lean.west, cx + half + lean.east, cz - half - lean.north, cz + half + lean.south];
  const [mx, mz, wide, deep] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  const floor = height + deck.thick;
  const top = floor + posts.height;
  const spread = (low, high) => range(posts.across).map((index) => lerp(low + posts.inset, high - posts.inset, index / (posts.across - 1)));
  const spots = spread(x0, x1).flatMap((x) => spread(z0, z1).map((z) => [x, z])).filter((_, index) => index !== 4);
  const eaves = [wide + roof.out * 2, deep + roof.out * 2];
  return [
    box(deck.look, [wide + deck.out * 2, deck.thick, deep + deck.out * 2], [mx, height, mz]),
    ...spots.map(([x, z]) => box(posts.look, [posts.size, posts.height, posts.size], [x, floor, z])),
    box(roof.under, [eaves[0] - 0.1, roof.eave, eaves[1] - 0.1], [mx, top - 0.06, mz]),
    frustum(roof.look, eaves, [roof.cap * 2, roof.cap], roof.rise, [mx, top + roof.eave - 0.06, mz]),
    box(roof.look, [roof.cap * 2 + roof.lid[0], roof.lid[1], roof.cap + roof.lid[0]], [mx, top + roof.eave + roof.rise - 0.1, mz]),
  ];
}

export function towerPieces() {
  const { at, half, plinth } = T;
  const faces = Object.keys(FACES);
  const wide = (half + plinth.out) * 2;
  return [box(plinth.look, [wide, plinth.height, wide], [at[0], 0, at[1]]), ...faces.map(wallPiece), ...faces.flatMap(holdPieces), ...shelterPieces()];
}
