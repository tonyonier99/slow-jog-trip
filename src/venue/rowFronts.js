import { hash } from "../city/planMath.js";
import { beam, grid, post } from "../city/landmarkParts.js";
import { FINE, onWall, solid } from "./cornerKit.js";
import { ROW_CARTS as C, ROW_FRONTS } from "./rowFrontConfig.js";
import { bladePieces, boardPieces, eavePieces, fine, frontPieces } from "./rowFrontKit.js";
import { orangePieces } from "./rowOrange.js";
import { wallWear } from "./partedKit.js";

function streetFront(front, index) {
  const items = [
    ...frontPieces(front, index + 1),
    ...front.eaves.flatMap(eavePieces),
    ...front.boards.flatMap(boardPieces),
    ...front.blades.flatMap(bladePieces),
    ...wallWear(front.wide, front.top, front.first, index + 301),
  ];
  return onWall(items, front.from, front.to);
}

function domePieces() {
  const { at, wide, deep, base, high, steps, look } = C.dome;
  const rows = Array.from({ length: steps + 1 }, (_, index) => (index / steps) * Math.PI).map((turn) => [-deep / 2, deep / 2].map((x) => [at[0] + x, base + Math.sin(turn) ** 0.6 * (high - base), at[1] - Math.cos(turn) * (wide / 2)]));
  const uv = rows.map((row) => row.map(([x, y]) => [x, y]));
  const posts = [-1, 1].flatMap((x) => [-1, 1].map((z) => solid("cornerSteel", [at[0] + (x * deep) / 2 - 0.02, at[0] + (x * deep) / 2 + 0.02], [0, base + 0.1], [at[1] + (z * wide) / 2 - 0.02, at[1] + (z * wide) / 2 + 0.02])));
  const under = rows.map((row) => row.map(([x, y, z]) => [x, y - 0.02, z]));
  return [grid(look, rows, uv, [0, 1, 0]), grid(look, under, uv, [0, -1, 0]), ...posts, solid("cornerSteel", [at[0] - deep / 2, at[0] + deep / 2], [base - 0.05, base], [at[1] - wide / 2, at[1] + wide / 2]), solid("cornerNavy", [at[0] - 0.4, at[0] + 0.4], [0.08, base - 0.05], [at[1] - 0.8, at[1] + 0.8])];
}

function tarpPieces({ at: [x, z], size: [w, h, d], look }) {
  const ring = Array.from({ length: 16 }, (_, index) => (index / 16) * Math.PI * 2);
  const level = (share, reach, salt) => [...ring, 0].map((turn, index) => {
    const square = 1 / Math.max(Math.abs(Math.cos(turn)), Math.abs(Math.sin(turn)));
    const far = Math.min(square, 1.25) * reach * (1 + (hash(index % 16, salt) - 0.5) * 0.08);
    return [x + (Math.cos(turn) * far * w) / 2, h * share + (hash(index % 16, salt + 1) - 0.5) * 0.06, z + (Math.sin(turn) * far * d) / 2];
  });
  const rows = [level(0.04, 1.08, 1), level(0.55, 1.0, 3), level(0.95, 0.92, 5), level(1.02, 0.4, 7), level(1.05, 0.01, 9)];
  return rows.slice(1).flatMap((row, step) => row.slice(1).map((_, index) => {
    const middle = (index + 0.5) / 16 * Math.PI * 2;
    return grid(look, [[rows[step][index], rows[step][index + 1]], [row[index], row[index + 1]]], [[[0, 0], [1, 0]], [[0, 1], [1, 1]]], step < 2 ? [Math.cos(middle), 0.2, Math.sin(middle)] : [0, 1, 0]);
  }));
}

function umbrellaPieces({ at: [x, z], radius, high, look }) {
  const ribs = Array.from({ length: 8 }, (_, index) => (index / 8) * Math.PI * 2);
  return [
    post("cornerSteel", 0.022, high, [x, 0, z], 6),
    post("cornerGrey", 0.24, 0.12, [x, 0, z], 10),
    post(look, radius, 0.42, [x, high - 0.32, z], 8, 0.04),
    post(look, radius, 0.12, [x, high - 0.44, z], 8, radius),
    ...fine(() => ribs.map((turn) => beam("cornerIron", [x, high - 0.6, z], [x + Math.cos(turn) * radius * 0.7, high - 0.26, z + Math.sin(turn) * radius * 0.7], [0.015, 0.015]))),
  ];
}

const cartPieces = () => [...domePieces(), ...tarpPieces(C.tarp), ...(FINE ? C.crates.flatMap(tarpPieces) : []), ...C.umbrellas.flatMap(umbrellaPieces)];

export const rowFrontPieces = () => [...ROW_FRONTS.flatMap(streetFront), ...orangePieces(), ...cartPieces()];
