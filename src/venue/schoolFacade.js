import * as THREE from "three";
import { beam, box, piece, plate, post } from "../city/landmarkParts.js";
import { plaqueMap } from "../city/landmarkText.js";
import { SCHOOL_FACADES } from "./schoolFacadeConfig.js";
import { frameOf, spot } from "./schoolFrame.js";
import { QUALITY } from "../quality.js";

// 規則見 docs/技術規範.md 第 9 節第 103 條：SCHOOL_FACADES 沒列這個場地就什麼都不畫。
export const LETTER_FONT ='"Kaiti TC", "STKaiti", "BiauKai", "DFKai-SB", "Songti TC", "Noto Serif CJK TC", serif';

export { frameOf, spot };

function floorPieces(frame, y, c, topFloor) {
  const slab = beam("white", spot(frame, 0, c.depth / 2, y), spot(frame, frame.length, c.depth / 2, y), [c.depth, c.slab]);
  const wallMid = y + c.slab / 2 + c.parapet / 2;
  const wall = beam(c.parapetFace ?? (topFloor ? "white" : "concrete"), spot(frame, 0, c.depth - c.wall / 2, wallMid), spot(frame, frame.length, c.depth - c.wall / 2, wallMid), [c.wall, c.parapet]);
  const railY = y + c.slab / 2 + c.rail;
  const rail = beam("metal", spot(frame, 0, c.depth - c.wall / 2, railY), spot(frame, frame.length, c.depth - c.wall / 2, railY), c.bar);
  const barsY = y + c.slab / 2 + c.parapet + (c.rail - c.parapet) / 2;
  const bars = beam("bars", spot(frame, 0, c.depth - c.wall / 2, barsY), spot(frame, frame.length, c.depth - c.wall / 2, barsY), [0.01, c.rail - c.parapet]);
  return [slab, wall, rail, bars];
}

// 規則見 docs/技術規範.md 第 9 節第 141 條（走廊設了 parapet 就換成那個矮牆高，上面是欄杆；沒設照舊）。
function corridorPieces(spec, facades) {
  const c = spec.parapet === undefined ? facades.corridor : { ...facades.corridor, parapet: spec.parapet };
  const frame = frameOf(spec);
  const top = spec.levels * facades.storey;
  const floors = Array.from({ length: spec.levels }, (_, k) => floorPieces(frame, (k + 1) * facades.storey, c, k + 1 === spec.levels)).flat();
  const count = Math.max(2, Math.round(frame.length / c.every) + 1);
  const columns = Array.from({ length: count }, (_, k) => {
    const [x, , z] = spot(frame, (frame.length * k) / (count - 1), c.depth - c.column / 2, 0);
    return box("white", [c.column, top, c.column], [x, 0, z]);
  });
  const plinth = beam("stone", spot(frame, 0, 0.06, c.plinth / 2), spot(frame, frame.length, 0.06, c.plinth / 2), [0.12, c.plinth]);
  return [...floors, ...columns, plinth];
}

export const columnStations = (frame, c) => {
  const count = Math.max(2, Math.round(frame.length / c.every) + 1);
  return Array.from({ length: count }, (_, k) => (frame.length * k) / (count - 1));
};

// 規則見 docs/技術規範.md 第 9 節第 119 條（走廊柱旁的落水管）。
function pipePieces(spec, facades) {
  const { corridor: c, pipes, storey } = facades;
  const frame = frameOf(spec);
  const top = spec.levels * storey + c.slab / 2 + c.parapet;
  return columnStations(frame, c).filter((_, k) => k % pipes.every === pipes.offset).map((s) => {
    const [x, , z] = spot(frame, s, c.depth + pipes.radius + pipes.gap, 0);
    return post("drainPipe", pipes.radius, top - pipes.low, [x, pipes.low, z], pipes.sides);
  });
}

// 見 docs/技術規範.md 第 9 節第 152 條（open：貼著較高鄰棟牆面的那幾邊不立欄杆；沒設定照舊整圈）。
function roofRailPieces({ ring, levels, height, every, post: thick, open = [] }, storey) {
  const y = levels * storey;
  return ring.flatMap((a, k) => {
    if (open.includes(k)) return [];
    const b = ring[(k + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(2, Math.round(length / every) + 1);
    const posts = Array.from({ length: count }, (_, i) => post("steel", thick, height, [a[0] + ((b[0] - a[0]) * i) / (count - 1), y, a[1] + ((b[1] - a[1]) * i) / (count - 1)], 6));
    return [...posts, beam("steel", [a[0], y + height, a[1]], [b[0], y + height, b[1]], [thick * 1.5, thick * 1.5]), beam("steel", [a[0], y + height / 2, a[1]], [b[0], y + height / 2, b[1]], [thick, thick])];
  });
}

function tankPieces({ at, levels }, { tank }, storey) {
  const y = levels * storey;
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dz]) => box("metal", [tank.legs, tank.stand, tank.legs], [at[0] + dx * tank.radius * 0.6, y, at[1] + dz * tank.radius * 0.6]));
  return [...legs, post("steel", tank.radius, tank.height, [at[0], y + tank.stand, at[1]], tank.sides)];
}

function stairHousePieces({ at, size, yaw, levels }, storey) {
  const item = box("wallGrey", size, [0, 0, 0]);
  const geometry = item.geometry.clone().rotateY(yaw).translate(at[0], levels * storey, at[1]);
  return [piece("wallGrey", geometry)];
}

// 規則見 docs/技術規範.md 第 9 節第 146 條（綜合大樓頂樓退縮：屋頂上再一層往內退的量體、兩長面一排小方窗、頂上深色壓簷）。
function penthousePieces({ at, size, yaw, levels, paint, coping, windows }, storey) {
  const [wide, tall, deep] = size;
  const columns = Math.max(1, Math.floor(wide / windows.every));
  const us = Array.from({ length: columns }, (_, k) => -wide / 2 + (wide * (k + 0.5)) / columns);
  const panes = [-1, 1].flatMap((side) => us.map((u) => box(windows.material, [windows.size, windows.size, windows.proud * 2], [u, windows.lift, side * deep / 2])));
  const local = [box(paint, size, [0, 0, 0]), box(coping.material, [wide + coping.out * 2, coping.thick, deep + coping.out * 2], [0, tall, 0]), ...panes];
  return local.map((item) => piece(item.material, item.geometry.clone().rotateY(yaw).translate(at[0], levels * storey, at[1])));
}

function porchPieces({ corridor, share, width, reach, low, thick, column, inset, sides, paint, columnPaint }, facades) {
  const frame = frameOf(facades.corridors[corridor]);
  const middle = frame.length * share;
  const near = facades.corridor.depth;
  const canopy = beam(paint, spot(frame, middle - width / 2, near + reach / 2, low + thick / 2), spot(frame, middle + width / 2, near + reach / 2, low + thick / 2), [reach, thick]);
  const columns = [-1, 1].map((side) => post(columnPaint, column, low, spot(frame, middle + side * (width / 2 - inset), near + reach - inset, 0), sides));
  return [canopy, ...columns];
}

export function facadePieces(venueId) {
  const facades = SCHOOL_FACADES[venueId];
  if (!facades) return [];
  return [
    ...facades.porches.filter((spec) => !spec.bulge).flatMap((spec) => porchPieces(spec, facades)),
    ...facades.corridors.flatMap((spec) => corridorPieces(spec, facades)),
    ...(facades.pipes ? facades.corridors.flatMap((spec) => pipePieces(spec, facades)) : []),
    ...facades.roofRails.flatMap((spec) => roofRailPieces(spec, facades.storey)),
    ...facades.tanks.flatMap((spec) => tankPieces(spec, facades, facades.storey)),
    ...facades.stairHouses.flatMap((spec) => stairHousePieces(spec, facades.storey)),
    ...(facades.penthouses ?? []).flatMap((spec) => penthousePieces(spec, facades.storey)),
  ];
}

function nameSpot(spec, porchIndex, facades) {
  const c = facades.corridor;
  const porch = porchIndex === undefined ? null : facades.porches[porchIndex];
  if (porch) return [porch.low + porch.thick / 2, c.depth + porch.reach + facades.letters.gap];
  return [spec.levels * facades.storey + c.slab / 2 + c.parapet / 2 + facades.letters.lift, c.depth + facades.letters.gap];
}

function nameMesh({ text, corridor, share, size, porch }, facades) {
  const spec = facades.corridors[corridor];
  const frame = frameOf(spec);
  const [y, offset] = nameSpot(spec, porch, facades);
  const at = spot(frame, frame.length * share, offset, y);
  const map = plaqueMap({ text, ground: null, ink: facades.letters.ink, upright: false, aspect: size[0] / size[1], frame: false, font: LETTER_FONT });
  const material = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: facades.letters.roughness, metalness: facades.letters.metalness });
  const item = plate("letters", size, at, Math.atan2(frame.out[0], frame.out[1]));
  return new THREE.Mesh(item.geometry, material);
}

export function facadeNames(venueId) {
  const facades = SCHOOL_FACADES[venueId];
  return facades && QUALITY.id !== "low" ? facades.names.filter((spec) => !spec.arc).map((spec) => nameMesh(spec, facades)) : [];
}
