import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { windowRect, baysOf } from "../facadeLayout.js";
import { hash, insideRing } from "../planMath.js";
import { PALETTE } from "./dadaocheng_palette.js";
import { at, pushPrism, pushSlope } from "./dadaocheng_shapes.js";

const ROOF = Object.freeze({
  parapet: Object.freeze({ height: 0.95, thick: 0.18, nudge: 0.02 }),
  shed: Object.freeze({ share: 0.6, depth: 5.5, depthShare: 0.45, inset: 0.5, wall: 2.3, fall: 0.45, overhang: 0.3, minDepth: 7, window: Object.freeze([0.9, 1.9]), windowInset: 0.4, windowProud: 0.03, minFrontShare: 0.5 }),
  tank: Object.freeze({ radius: 0.6, height: 1.25, stand: 0.7, sides: 8, blueShare: 0.25, extraShare: 0.5, spread: 1.5, standShare: 0.8, onShed: Object.freeze([1.2, 0.9]), towardCorner: 0.35 }),
  canopy: Object.freeze({ share: 0.45, reach: 0.55, rise: 0.22, lift: 0.08, widen: 0.14, fascia: 0.05 }),
  band: Object.freeze({ height: 0.3, out: 0.05 }),
  salts: Object.freeze({ shed: 170, shedWall: 171, shedRoof: 172, tank: 173, blue: 174, extra: 175, canopy: 176, band: 177, canopyColor: 178 }),
});

const pick = (list, index, salt) => list[Math.floor(hash(index, salt) * list.length)];

export function pushParapets(buffers, building, roof) {
  const { height, thick, nudge } = ROOF.parapet;
  building.edges.forEach((edge) => pushBox(buffers, frameOf(edge), [0, edge.length], [roof, roof + height], [-thick, nudge], PALETTE.modernTrim));
}

function depthBehind(edge, center) {
  const [dx, dz] = [center[0] - edge.a[0], center[1] - edge.a[1]];
  const centerDepth = -(dx * edge.normal[0] + dz * edge.normal[1]);
  return centerDepth + centerDepth;
}

export function mainEdge(building) {
  const fronts = building.edges.filter((edge) => edge.faces);
  return (fronts.length ? fronts : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
}

function shedBox(building, edge) {
  const { depth, depthShare, inset, minDepth, minFrontShare } = ROOF.shed;
  const behind = depthBehind(edge, building.center);
  if (behind < minDepth || edge.length < minDepth * minFrontShare) return null;
  const box = { s: [inset, edge.length - inset], t: [-Math.min(depth, behind * depthShare), -inset] };
  const frame = frameOf(edge);
  const corners = [[box.s[0], box.t[0]], [box.s[1], box.t[0]], [box.s[0], box.t[1]], [box.s[1], box.t[1]]].map(([s, t]) => at(frame, s, 0, t));
  return corners.every(([x, , z]) => insideRing(x, z, building.ring)) ? { ...box, frame } : null;
}

function pushShed(buffers, building, shed, roof) {
  const { wall, fall, overhang, window, windowInset, windowProud } = ROOF.shed;
  const { frame, s, t } = shed;
  pushBox(buffers, frame, s, [roof, roof + wall], t, pick(PALETTE.tinWalls, building.index, ROOF.salts.shedWall));
  pushBox(buffers, frame, [s[0] + windowInset, s[1] - windowInset], [roof + window[0], roof + window[1]], [t[1], t[1] + windowProud], PALETTE.aluminium);
  pushSlope(buffers, frame, [s[0] - overhang, s[1] + overhang], [t[0] - overhang, roof + wall + fall], [t[1] + overhang, roof + wall], pick(PALETTE.tinRoofs, building.index, ROOF.salts.shedRoof));
}

function pushTank(buffers, building, [x, z], base, salt) {
  const { radius, height, stand, sides, blueShare, standShare } = ROOF.tank;
  const color = hash(building.index, ROOF.salts.blue + salt) < blueShare ? PALETTE.tankBlue : PALETTE.tank;
  const frame = { origin: [x, z], along: [1, 0], out: [0, 1] };
  pushBox(buffers, frame, [-radius * standShare, radius * standShare], [base, base + stand], [-radius * standShare, radius * standShare], PALETTE.steel);
  pushPrism(buffers, [x, z], radius, [base + stand, base + stand + height], color, sides);
}

function tankSpots(building, shed, roof) {
  const { wall, fall } = ROOF.shed;
  const { spread, extraShare, onShed, towardCorner } = ROOF.tank;
  if (shed) {
    const point = at(shed.frame, shed.s[0] + onShed[0], 0, shed.t[0] + onShed[1]);
    return [{ spot: [point[0], point[2]], base: roof + wall + fall }];
  }
  const [cx, cz] = building.center;
  const [rx, rz] = building.ring[0];
  const spots = [{ spot: [cx + (rx - cx) * towardCorner, cz + (rz - cz) * towardCorner], base: roof }];
  if (hash(building.index, ROOF.salts.extra) < extraShare) spots.push({ spot: [spots[0].spot[0] + spread, spots[0].spot[1]], base: roof });
  return spots.filter(({ spot }) => insideRing(spot[0], spot[1], building.ring));
}

export function pushRooftop(buffers, building) {
  const roof = building.levels * CITY.levelHeight;
  const edge = mainEdge(building);
  const shed = hash(building.index, ROOF.salts.shed) < ROOF.shed.share ? shedBox(building, edge) : null;
  if (shed) pushShed(buffers, building, shed, roof);
  tankSpots(building, shed, roof).forEach(({ spot, base }, index) => pushTank(buffers, building, spot, base, index));
}

function pushCanopy(buffers, frame, rect, color) {
  const { reach, rise, lift, widen, fascia } = ROOF.canopy;
  const span = [rect.left - widen, rect.right + widen];
  pushSlope(buffers, frame, span, [0.02, rect.high + lift + rise], [reach, rect.high + lift], color);
  pushBox(buffers, frame, span, [rect.high + lift - fascia * 2, rect.high + lift], [reach - fascia, reach], color);
}

export function pushCanopies(buffers, building, edge, edgeIndex) {
  const bays = baysOf(edge.length);
  const frame = frameOf(edge);
  const color = pick(PALETTE.canopies, building.index, ROOF.salts.canopyColor);
  for (let storey = 1; storey < building.levels; storey += 1) {
    for (let bay = 0; bay < bays.count; bay += 1) {
      if (hash(building.index * bays.count + bay + edgeIndex * building.levels, ROOF.salts.canopy + storey) < ROOF.canopy.share) pushCanopy(buffers, frame, windowRect(bay, storey, bays, building.opening), color);
    }
  }
}

export function pushFloorBands(buffers, building, edge) {
  const { height, out } = ROOF.band;
  const frame = frameOf(edge);
  const color = pick(PALETTE.bands, building.index, ROOF.salts.band);
  for (let storey = 1; storey < building.levels; storey += 1) {
    const y = storey * CITY.levelHeight;
    pushBox(buffers, frame, [0, edge.length], [y - height / 2, y + height / 2], [0, out], color);
  }
}
