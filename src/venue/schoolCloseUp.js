import * as THREE from "three";
import { beam, box } from "../city/landmarkParts.js";
import { SCHOOL_FACADES } from "./schoolFacadeConfig.js";
import { columnStations, frameOf, spot } from "./schoolFacade.js";
import { paintMesh } from "./schoolPaint.js";

// 規則見 docs/技術規範.md 第 9 節第 119 條：校舍走廊近看材質（洗石子柱腳與地坪、台階、油漆牆裙、樓板水痕），每條走廊一組、近處才畫。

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

function wallPieces(frame, spec, c, { dado, floor }, storey) {
  return Array.from({ length: spec.levels }, (_, level) => {
    const base = level === 0 ? floor.top : level * storey + c.slab / 2;
    const paint = along(frame, dado.proud, base + (dado.kick + dado.high) / 2, [dado.thick, dado.high - dado.kick], "dado");
    const kick = along(frame, dado.proud + dado.thick, base + dado.kick / 2, [dado.thick, dado.kick], "pebble");
    return [paint, kick];
  }).flat();
}

function fasciaPieces(frame, spec, c, { fascia }, storey) {
  return Array.from({ length: spec.levels }, (_, level) => along(frame, c.depth + fascia.proud, (level + 1) * storey - fascia.lip / 2, [fascia.thick, c.slab + fascia.lip], "stain"));
}

function corridorGroup(spec, facades, textures) {
  const { corridor: c, closeUp, storey } = facades;
  const frame = frameOf(spec);
  const pieces = [...floorPieces(frame, c, closeUp), ...skirtPieces(frame, c, closeUp), ...wallPieces(frame, spec, c, closeUp, storey), ...fasciaPieces(frame, spec, c, closeUp, storey)];
  const meshes = Object.entries(closeUp.skins).map(([key, skin]) => paintMesh(pieces.filter((item) => item.material === key), textures, { palette: closeUp.colors, ...skin }));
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
