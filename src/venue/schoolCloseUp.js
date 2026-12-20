import * as THREE from "three";
import { beam, box } from "../city/landmarkParts.js";
import { SCHOOL_FACADES } from "./schoolFacadeConfig.js";
import { columnStations, frameOf, spot } from "./schoolFacade.js";
import { paintMesh } from "./schoolPaint.js";

// 規則見 docs/技術規範.md 第 9 節第 119、122 條：校舍走廊近看材質（洗石子柱腳與地坪、台階、油漆牆裙、樓板水痕），每條走廊一組、近處才畫。

const along = (frame, o, y, size, material) => beam(material, spot(frame, 0, o, y), spot(frame, frame.length, o, y), size);

function floorPieces(frame, c, { floor }) {
  const deck = along(frame, c.depth / 2, floor.top / 2, [c.depth, floor.top], "pebble");
  const step = along(frame, c.depth + floor.tread / 2, floor.rise / 2, [floor.tread, floor.rise], "pebble");
  return [deck, step];
}

function skirtPieces(frame, c, { skirt, floor }) {
  const size = c.column + skirt.grow * 2;
  return columnStations(frame, c).map((s) => {
    const [x, , z] = spot(frame, s, c.depth - c.column / 2, 0);
    return box("pebble", [size, skirt.height + floor.top, size], [x, 0, z]);
  });
}

const levelBase = (level, c, floor, storey) => (level === 0 ? floor.top : level * storey + c.slab / 2);

function wallPieces(frame, spec, c, { dado, floor }, storey) {
  return Array.from({ length: spec.levels }, (_, level) => {
    const base = levelBase(level, c, floor, storey);
    const paint = along(frame, dado.proud, base + (dado.kick + dado.high) / 2, [dado.thick, dado.high - dado.kick], "dado");
    const kick = along(frame, dado.proud + dado.thick, base + dado.kick / 2, [dado.thick, dado.kick], "pebble");
    const trim = along(frame, dado.proud + dado.thick, base + dado.high - dado.trim / 2, [dado.thick, dado.trim], "trim");
    return [paint, kick, trim];
  }).flat();
}

function peelPieces(frame, spec, c, { dado, peel, floor }, storey) {
  const stations = columnStations(frame, c).filter((_, k) => k % peel.every === peel.offset && k > 0);
  const o = dado.proud + dado.thick + peel.lift;
  return Array.from({ length: spec.levels }, (_, level) => {
    const y = levelBase(level, c, floor, storey) + dado.kick + peel.high / 2;
    return stations.map((s) => beam("peel", spot(frame, s - c.column / 2 - peel.width, o, y), spot(frame, s - c.column / 2, o, y), [peel.thick, peel.high]));
  }).flat(2);
}

function fasciaPieces(frame, spec, c, { fascia }, storey) {
  return Array.from({ length: spec.levels }, (_, level) => along(frame, c.depth + fascia.proud, (level + 1) * storey - fascia.lip / 2, [fascia.thick, c.slab + fascia.lip], "stain"));
}

// 規則見 docs/技術規範.md 第 9 節第 127、129 條（樓梯間）。
const hasStairs = (frame, c, stair) => Boolean(stair) && frame.length >= c.every * 2;
const stairEnd = (frame, mirror) => (u) => (mirror ? frame.length - u : u);

function stairHousePieces(frame, spec, c, stair, storey, mirror) {
  const s = stairEnd(frame, mirror);
  const o = c.depth + stair.out + stair.wall / 2;
  const high = spec.levels * storey + c.parapet;
  const face = beam("stain", spot(frame, s(0), o, high / 2), spot(frame, s(c.every), o, high / 2), [stair.wall, high]);
  const side = beam("stain", spot(frame, s(0), 0, high / 2), spot(frame, s(0), o, high / 2), [stair.wall, high]);
  const [width, tall] = stair.window;
  const paneO = o + stair.wall / 2 + stair.proud;
  const panes = Array.from({ length: spec.levels }, (_, level) => {
    const y = level * storey + stair.windowLift;
    return beam("pane", spot(frame, s(c.every / 2 - width / 2), paneO, y), spot(frame, s(c.every / 2 + width / 2), paneO, y), [stair.proud, tall]);
  });
  return [face, side, ...panes];
}

function stairPieces(frame, spec, c, { stair }, storey) {
  if (!hasStairs(frame, c, stair)) return [];
  return [false, true].flatMap((mirror) => stairHousePieces(frame, spec, c, stair, storey, mirror));
}

export function stairHouseStops(venueId) {
  const facades = SCHOOL_FACADES[venueId];
  const stair = facades?.closeUp?.stair;
  if (!stair) return [];
  const { corridor: c } = facades;
  return facades.corridors.map(frameOf).filter((frame) => hasStairs(frame, c, stair)).flatMap((frame) => [false, true].flatMap((mirror) => {
    const s = stairEnd(frame, mirror);
    const o = c.depth + stair.out + stair.wall / 2;
    const count = Math.ceil(c.every / stair.stopEvery);
    const face = Array.from({ length: count + 1 }, (_, k) => spot(frame, s((c.every * k) / count), o, 0));
    const sideCount = Math.ceil(o / stair.stopEvery);
    const side = Array.from({ length: sideCount }, (_, k) => spot(frame, s(0), (o * k) / sideCount, 0));
    return [...face, ...side].map(([x, , z]) => ({ x, z, radius: stair.stopRadius }));
  }));
}

function corridorGroup(spec, facades, textures) {
  const { corridor: c, closeUp, storey } = facades;
  const frame = frameOf(spec);
  const pieces = [...floorPieces(frame, c, closeUp), ...skirtPieces(frame, c, closeUp), ...wallPieces(frame, spec, c, closeUp, storey), ...peelPieces(frame, spec, c, closeUp, storey), ...fasciaPieces(frame, spec, c, closeUp, storey), ...stairPieces(frame, spec, c, closeUp, storey)];
  const meshes = Object.entries(closeUp.skins).map(([key, skin]) => paintMesh(pieces.filter((item) => (skin.parts ?? [key]).includes(item.material)), textures, { palette: closeUp.colors, ...skin }));
  const [x, , z] = spot(frame, frame.length / 2, c.depth / 2, 0);
  const near = new THREE.Group().add(...meshes);
  near.position.set(-x, 0, -z);
  const lod = new THREE.LOD();
  lod.position.set(x, 0, z);
  lod.addLevel(new THREE.Group().add(near), 0);
  lod.addLevel(new THREE.Object3D(), closeUp.view);
  return lod;
}

export function corridorCloseUps(venueId, textures) {
  const facades = SCHOOL_FACADES[venueId];
  if (!facades?.closeUp) return [];
  return facades.corridors.map((spec) => corridorGroup(spec, facades, textures));
}
