import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash, insideRing } from "../planMath.js";
import { at, pushGableEnd, pushSlope } from "./dadaocheng_shapes.js";
import { PALETTE, PARTS, depthToCenter, frontEdges, meter, pick, pushGableTrim, pushPostedRoof, pushRibs, pushRollerDoor, pushTank, pushYard, ridgeAxis, roomAt, wallTopOf } from "./chishang_parts.js";
import { hasShopBoard, pushShopBoard } from "./chishang_signs.js";
import { pushBalcony, pushWindows } from "./chishang_facade.js";
import { pushFrontLife, pushSideYard } from "./chishang_yard.js";
import { hinted } from "../houseKitParts.js";
import { HOUSE_KIT } from "../houseKitConfig.js";

const FARM = Object.freeze({
  shed: Object.freeze({ inset: 0.6, maxDepth: 9, depthShare: 0.8, minDepth: 3.5, minLength: 4, wall: 2.4, rise: 0.9, over: 0.35, share: 0.75 }),
  tank: Object.freeze({ radius: 0.62, height: 1.3, legs: 0.35, roofLegs: 1.05, sides: 8, ridgeLegs: 0.5, endGap: 1.6, sink: 0.2 }),
  arcade: Object.freeze({ depth: 1.7, column: 0.38, inset: 0.2, tile: 0xece6da }),
  ribs: 0.45,
  reserve: 300,
  frontReserve: 100,
  porch: Object.freeze({ reach: 2.4, low: 2.55, post: 0.12, spacing: 3.2, inset: 0.3, beam: 0.14, tuck: 0.1 }),
  door: Object.freeze({ share: 0.45, from: 0.4 }),
  salts: Object.freeze({ shed: 301, shedWall: 302, shedRoof: 303, door: 304, doorSide: 305, porch: 306 }),
});

function shedBox(building, edge) {
  const { inset, maxDepth, depthShare, minDepth, minLength } = FARM.shed;
  const depth = Math.min(maxDepth, depthToCenter(edge, building.center) * 2 * depthShare);
  if (depth < minDepth || edge.length - inset * 2 < minLength) return null;
  const box = { s: [inset, edge.length - inset], t: [-depth - inset, -inset], frame: frameOf(edge) };
  const corners = [[box.s[0], box.t[0]], [box.s[1], box.t[0]], [box.s[0], box.t[1]], [box.s[1], box.t[1]]];
  return corners.every(([s, t]) => {
    const [x, , z] = at(box.frame, s, 0, t);
    return insideRing(x, z, building.ring);
  }) ? box : null;
}

function pushTinShed(buffers, building, shed, roof) {
  const { wall, rise, over } = FARM.shed;
  const { frame, s, t } = shed;
  const ridge = (t[0] + t[1]) / 2;
  const eave = roof + wall;
  const roofColor = pick(PALETTE.tinRoofs, building.index, FARM.salts.shedRoof);
  const wallColor = pick(PALETTE.tinWalls, building.index, FARM.salts.shedWall);
  pushBox(buffers, frame, s, [roof, eave], t, wallColor);
  pushRibs(buffers, frame, s, [roof, eave], t[1], wallColor, FARM.ribs);
  pushSlope(buffers, frame, [s[0] - over, s[1] + over], [ridge, eave + rise], [t[1] + over, eave - over * (rise / (t[1] - ridge))], roofColor);
  pushSlope(buffers, frame, [s[0] - over, s[1] + over], [ridge, eave + rise], [t[0] - over, eave - over * (rise / (t[1] - ridge))], roofColor);
  [s[0], s[1]].forEach((end) => [t[0], t[1]].forEach((side) => pushGableEnd(buffers, frame, end, [side, ridge], [eave, eave + rise], wallColor)));
  return { top: eave + rise, spot: at(frame, s[0] + FARM.tank.endGap, 0, ridge) };
}

const ARCADE_TILE = new THREE.Color(FARM.arcade.tile);

function pushParapets(buffers, building, roof) {
  const { height, thick, nudge } = PARTS.parapet;
  building.edges.forEach((edge) => hinted(buffers, HOUSE_KIT.roof.copingTile, () => pushBox(buffers, frameOf(edge), [0, edge.length], [roof, roof + height], [-thick, nudge], PALETTE.parapet)));
}

export function doorSpan(building, edge) {
  if (edge.length < PARTS.roller.minFront) return null;
  const width = Math.min(PARTS.roller.width, edge.length * FARM.door.share);
  const fromEnd = hash(building.index, FARM.salts.doorSide) < 0.5;
  const s0 = fromEnd ? edge.length - FARM.door.from - width : FARM.door.from;
  return [s0, s0 + width];
}

function restOf(edge, door) {
  if (!door) return [0, edge.length];
  return door[0] > edge.length / 2 ? [0, door[0]] : [door[1], edge.length];
}

function pushArcade(buffers, building, edge) {
  const { depth, column } = FARM.arcade;
  pushBalcony(buffers, building, edge, 1, depth);
  const frame = frameOf(edge);
  const middle = depth - column / 2;
  const spots = [FARM.arcade.inset, edge.length - FARM.arcade.inset - column];
  if (!spots.every((s) => roomAt(buffers, frame, s + column / 2, middle, column))) return;
  spots.forEach((s) => {
    pushBox(buffers, frame, [s, s + column], [0, CITY.levelHeight], [depth - column, depth], ARCADE_TILE);
    buffers.block?.({ frame, s: s + column / 2, t: middle, radius: column });
  });
}

function pushOtherWindows(buffers, building, front, left) {
  building.edges.filter((edge) => edge !== front).sort((p, q) => q.length - p.length).forEach((edge) => {
    pushWindows(buffers, building, edge, { caged: false, left, reserve: FARM.reserve });
  });
}

function sideOf(building, front) {
  const index = building.edges.indexOf(front);
  return building.edges[(index + 1) % building.edges.length];
}

// yard、life、sideYard：門前水泥地、門前機車椅子盆栽、側邊農具箱子，沒設照舊都放；見 docs/技術規範.md 第 9 節第 161 條。
export function pushTownhouse(buffers, building, { arcade = true, board = true, windows = true, yard = true, life = true, sideYard = true } = {}) {
  const left = meter(buffers);
  const roof = wallTopOf(building);
  const [front] = frontEdges(building);
  pushParapets(buffers, building, roof);
  const shed = hash(building.index, FARM.salts.shed) < FARM.shed.share ? shedBox(building, front) : null;
  const tankAt = shed ? hinted(buffers, HOUSE_KIT.shed.wallTile, () => pushTinShed(buffers, building, shed, roof)) : { top: roof, spot: [building.center[0], 0, building.center[1]] };
  const { radius, height, roofLegs, sides } = FARM.tank;
  pushTank(buffers, [tankAt.spot[0], tankAt.spot[2]], tankAt.top, { radius, height, legs: shed ? 0 : roofLegs, sides });
  const door = doorSpan(building, front);
  if (door) pushRollerDoor(buffers, front, [door[0], door[1] - door[0]], hash(building.index, FARM.salts.door));
  if (arcade && building.levels >= 2) {
    pushArcade(buffers, building, front);
    if (board && door && hasShopBoard(building)) pushShopBoard(buffers, building, front, FARM.arcade.depth);
  }
  for (let storey = 2; storey < building.levels; storey += 1) pushBalcony(buffers, building, front, storey);
  if (yard) pushYard(buffers, front);
  if (life) pushFrontLife(buffers, building, front, restOf(front, door));
  if (sideYard) pushSideYard(buffers, building, sideOf(building, front));
  if (!windows) return;
  pushWindows(buffers, building, front, { skip: door ? [door] : [], left, reserve: FARM.frontReserve });
  pushOtherWindows(buffers, building, front, left);
}

function pushPorch(buffers, building, edge) {
  const { reach, low, post, spacing, inset, beam } = FARM.porch;
  const frame = frameOf(edge);
  const top = wallTopOf(building) - FARM.porch.tuck;
  const span = [inset, edge.length - inset];
  const roof = pick(PALETTE.tinRoofs, building.index, FARM.salts.porch);
  return pushPostedRoof(buffers, frame, span, { top, reach, low, post, spacing, beam }, { roof, beam: PALETTE.steel });
}

function ridgeTankSpot(building) {
  const axis = ridgeAxis(building);
  const [cx, cz] = building.center;
  const reach = Math.max(...building.ring.map(([x, z]) => (x - cx) * axis[0] + (z - cz) * axis[1]));
  const along = Math.max(0, reach - FARM.tank.endGap);
  return [cx + axis[0] * along, cz + axis[1] * along];
}

export function pushFarmhouse(buffers, building, look, { windows = true } = {}) {
  const left = meter(buffers);
  pushGableTrim(buffers, building, look);
  const { radius, height, ridgeLegs, sides } = FARM.tank;
  pushTank(buffers, ridgeTankSpot(building), wallTopOf(building) + look.rise - FARM.tank.sink, { radius, height, legs: ridgeLegs, sides });
  const [front] = frontEdges(building);
  const door = doorSpan(building, front);
  if (door) pushRollerDoor(buffers, front, [door[0], door[1] - door[0]], hash(building.index, FARM.salts.door));
  if (building.levels === 1) pushPorch(buffers, building, front);
  else pushBalcony(buffers, building, front, 1);
  pushYard(buffers, front);
  pushFrontLife(buffers, building, front, restOf(front, door));
  pushSideYard(buffers, building, sideOf(building, front));
  if (!windows) return;
  pushWindows(buffers, building, front, { skip: door ? [door] : [], left, reserve: FARM.frontReserve });
  pushOtherWindows(buffers, building, front, left);
}
