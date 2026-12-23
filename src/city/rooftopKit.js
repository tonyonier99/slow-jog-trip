import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { ROOFTOP as R } from "./houseFrontConfig.js";
import { frameOf } from "./detailBuffers.js";
import { generalHouse } from "./groundLayout.js";
import { hash, insideRing } from "./planMath.js";
import { pushStretched, pushTiledBox, pushTiledPanel, pushTiledSolid, tileOf } from "./houseKitParts.js";
import { kitTank } from "./houseKitDress.js";
import { pushRoofLife } from "./rooftopLife.js";

const WHITE = new THREE.Color(0xffffff);
const tone = (hex) => new THREE.Color(hex);
const lerp = ([low, high], share) => low + (high - low) * share;
const pickTone = (list, seed, salt) => tone(list[Math.floor(hash(seed, salt) * list.length)]);
const pointOf = ({ origin, along, out }) => (s, y, t) => [origin[0] + along[0] * s + out[0] * t, y, origin[1] + along[1] * s + out[1] * t];
const outOf = (frame, sign = 1) => [frame.out[0] * sign, 0, frame.out[1] * sign];
const sideOf = (frame, sign) => [frame.along[0] * sign, 0, frame.along[1] * sign];

function frontOf(building) {
  const fronts = building.edges.filter((edge) => edge.faces);
  return (fronts.length ? fronts : building.edges).reduce((best, edge) => (edge.length > best.length ? edge : best));
}

function fits(building, frame, [s0, s1], [t0, t1]) {
  const at = pointOf(frame);
  return [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].every(([s, t]) => {
    const [x, , z] = at(s, 0, t);
    return insideRing(x, z, building.ring);
  });
}

function tinTile(seed, salt) {
  const roll = hash(seed, salt);
  return roll < R.addition.rust[0] ? "heavyRust" : roll < R.addition.rust[1] ? "tinRust" : "tin";
}

function pushMonoRoof(kit, frame, [s0, s1], [t0, t1], [eave, rise], look) {
  const at = pointOf(frame);
  const o = R.addition.overhang;
  const slope = Math.hypot(rise, t1 - t0 + 2 * o);
  const up = [(frame.out[0] * rise) / slope, (t1 - t0 + 2 * o) / slope, (frame.out[1] * rise) / slope];
  const points = [at(s0 - o, eave + rise, t0 - o), at(s1 + o, eave + rise, t0 - o), at(s1 + o, eave, t1 + o), at(s0 - o, eave, t1 + o)];
  const uvs = [[s0, 0], [s1, 0], [s1, slope], [s0, slope]];
  pushTiledPanel(kit, points, up, look.roof, tileOf(kit, look.roofTile), uvs);
  pushTiledPanel(kit, points, up.map((value) => -value), look.roof.clone().multiplyScalar(R.addition.underShade), tileOf(kit, look.roofTile), uvs);
  pushTiledPanel(kit, [at(s0, eave, t0), at(s1, eave, t0), at(s1, eave + rise, t0), at(s0, eave + rise, t0)], outOf(frame, -1), look.wall, tileOf(kit, look.wallTile), [[s0, eave], [s1, eave], [s1, eave + rise], [s0, eave + rise]]);
  [[s0, -1], [s1, 1]].forEach(([s, sign]) => pushTiledPanel(kit, [at(s, eave, t1), at(s, eave, t0), at(s, eave + rise, t0), at(s, eave + rise, t0)], sideOf(frame, sign), look.wall, tileOf(kit, look.wallTile), [[t1, eave], [t0, eave], [t0, eave + rise], [t0, eave + rise]]));
}

function pushAddition(kit, frame, s, t, roof, seed, tints = R.addition.tints) {
  const { wall, rise, window, frame: rim, frameDeep, windowLift: lift, windowRoom, proud, tankInset } = R.addition;
  const look = { wall: pickTone(tints, seed, R.salts.tint), roof: pickTone(tints, seed + 1, R.salts.tint), wallTile: tinTile(seed, R.salts.rust), roofTile: tinTile(seed + 2, R.salts.rust) };
  pushTiledSolid(kit, frame, s, [roof, roof + wall], t, look.wall, tileOf(kit, look.wallTile));
  pushMonoRoof(kit, frame, s, t, [roof + wall, rise], look);
  const at = pointOf(frame);
  const middle = (s[0] + s[1]) / 2;
  const [w, h] = window;
  const face = t[1] + proud;
  if (s[1] - s[0] > w + windowRoom) pushStretched(kit, [at(middle - w / 2, roof + lift, face), at(middle + w / 2, roof + lift, face), at(middle + w / 2, roof + lift + h, face), at(middle - w / 2, roof + lift + h, face)], outOf(frame), WHITE, tileOf(kit, "homeWindow").rect);
  pushTiledBox(kit, frame, [middle - w / 2 - rim, middle + w / 2 + rim], [roof + lift - rim, roof + lift], [t[1], t[1] + frameDeep], WHITE, tileOf(kit, "aluminum"));
  return [roof + wall + rise, at(s[0] + tankInset, 0, t[0] + tankInset)];
}

function additionBox(building, frame, length, seed) {
  const { along, deep, setback, minLength } = R.addition;
  const width = length * lerp(along, hash(seed, R.salts.along));
  const start = (length - width) * hash(seed, R.salts.start);
  const s = [start + R.addition.inset, start + width - R.addition.inset];
  const back = lerp(setback, hash(seed, R.salts.setback));
  const depths = R.addition.fallback.map((share) => lerp(deep, hash(seed, R.salts.deep)) * share);
  const depth = depths.find((value) => fits(building, frame, s, [-back - value, -back]));
  return depth && s[1] - s[0] > minLength ? { s, t: [-back - depth, -back] } : null;
}

function pushHut(kit, building, frame, roof, tank) {
  const [w, d, h] = R.hut.size;
  const at = pointOf(frame);
  const centre = (frontOf(building).length) / 2;
  const back = -d - R.hut.back;
  if (!fits(building, frame, [centre - w / 2, centre + w / 2], [back - d, back])) return;
  pushTiledSolid(kit, frame, [centre - w / 2, centre + w / 2], [roof, roof + h], [back - d, back], tone(building.tone), tileOf(kit, "paint"));
  pushTiledBox(kit, frame, [centre - w / 2 - R.hut.overhang, centre + w / 2 + R.hut.overhang], [roof + h, roof + h + R.hut.slab], [back - d - R.hut.overhang, back + R.hut.overhang], WHITE, tileOf(kit, "concrete"));
  const [dw, dh] = R.hut.door;
  const face = back + R.hut.doorProud;
  pushStretched(kit, [at(centre - dw / 2, roof, face), at(centre + dw / 2, roof, face), at(centre + dw / 2, roof + dh, face), at(centre - dw / 2, roof + dh, face)], outOf(frame), pickTone(R.hut.doorTints, building.index, R.salts.door), tileOf(kit, "steelDoor").rect);
  if (tank) {
    const [x, , z] = at(centre, 0, back - d / 2);
    kitTank(kit, [x, z], roof + h + R.hut.slab);
  }
}

function pushUnitVariation(kit, building, edge, frame, roof, seed, own) {
  const units = edge.rowUnits;
  const width = edge.length / units;
  const { tin, raise, storey, raiseHeight, storeyHeight, storeySetback, gap, parapet } = R.unit;
  for (let unit = 0; unit < units; unit += 1) {
    const key = seed * 7 + unit;
    const roll = hash(key, R.salts.unit);
    const s = [unit * width + gap, (unit + 1) * width - gap];
    const back = lerp(storeySetback, hash(key, R.salts.setback));
    const deep = lerp(R.addition.deep, hash(key, R.salts.deep));
    if (roll < (own?.share ?? tin) && fits(building, frame, s, [-back - deep, -back])) pushAddition(kit, frame, s, [-back - deep, -back], roof, key, own?.tints);
    else if (roll < tin + raise) pushTiledBox(kit, frame, s, [roof, roof + lerp(raiseHeight, hash(key, R.salts.raise))], parapet, tone(building.tone), tileOf(kit, "paint"));
    else if (roll < tin + raise + storey && fits(building, frame, s, [-back - deep, -back])) pushTiledSolid(kit, frame, s, [roof, roof + storeyHeight], [-back - deep, -back], tone(building.tone), tileOf(kit, "paint"));
  }
}

export function pushRooftop(kit, building, share) {
  if (building.district || !R.uses.includes(building.use) || !generalHouse(building)) return false;
  if (building.levels < R.levels[0] || building.levels > R.levels[1]) return false;
  const roof = building.levels * CITY.levelHeight;
  const edge = frontOf(building);
  const frame = frameOf(edge);
  const seed = building.index;
  const own = building.named?.rooftop;
  if (edge.rowUnits > 1) pushUnitVariation(kit, building, edge, frame, roof, seed, own);
  else {
    const box = hash(seed, R.salts.pick) < (own?.share ?? R.addition.share) ? additionBox(building, frame, edge.length, seed) : null;
    if (box) {
      const [top, spot] = pushAddition(kit, frame, box.s, box.t, roof, seed, own?.tints);
      if (share.tank) kitTank(kit, [spot[0], spot[2]], top);
    } else pushHut(kit, building, frame, roof, share.tank);
  }
  pushRoofLife(kit, building, edge, frame, roof);
  return true;
}
