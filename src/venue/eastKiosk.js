import * as THREE from "three";
import { beam, box, piece, post, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EAST_KIOSK } from "./eastRingConfig.js";

const LOW = QUALITY.id === "low";
const FULL_TURN = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const { sides } = EAST_KIOSK;
const STEP = FULL_TURN / sides;
const HALF_SIDE = STEP / 2;
const cornerAngle = (index) => index * STEP + HALF_SIDE;
const cornerAt = (index, radius) => [Math.sin(cornerAngle(index)) * radius, Math.cos(cornerAngle(index)) * radius];
const everySide = (build) => Array.from({ length: sides }, (_, index) => build(index)).flat();
const drum = (look, radius, height, y, top = radius) => posed(post(look, radius, height, [0, y, 0], sides, top), { yaw: HALF_SIDE });
const onSide = (index, pieces) => pieces.map((item) => posed(item, { yaw: index * STEP }));

function tube(look, from, to, radius, facets) {
  const [start, end] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const along = end.clone().sub(start);
  const geometry = new THREE.CylinderGeometry(radius, radius, along.length(), facets);
  const turn = new THREE.Quaternion().setFromUnitVectors(UP, along.clone().normalize());
  return piece(look, geometry.applyQuaternion(turn).translate(...start.add(end).multiplyScalar(0.5).toArray()));
}

function windowSide(index, low) {
  const { body, glass, sill, mullion, front } = EAST_KIOSK;
  const apothem = body * Math.cos(HALF_SIDE);
  const half = body * Math.sin(HALF_SIDE);
  const rail = (y, deep) => box("eastKioskFrame", [half * 2, sill, deep], [0, y, apothem]);
  const marks = index === front ? [] : mullion.shares.map((share) => share * half);
  return onSide(index, [
    rail(low, sill * 2.2),
    rail(low + glass - sill, sill * 1.4),
    ...marks.map((x) => box("eastKioskFrame", [mullion.middle, glass, mullion.middle], [x, low, apothem])),
  ]);
}

function wallPieces(floor) {
  const { body, base, glass, band, sill, mullion, inset, desk, trim } = EAST_KIOSK;
  const low = floor + base;
  const top = low + glass;
  const corners = everySide((index) => {
    const [x, z] = cornerAt(index, body);
    return [post("eastKioskFrame", mullion.corner / 2, glass, [x, low, z], 8), post("eastKioskFrame", trim.radius, base + trim.over, [x, floor, z], 8)];
  });
  return [
    drum("eastKioskBase", body, base, floor),
    drum("eastKioskGlass", body - inset, glass, low),
    drum("eastPanel", body - inset + desk.proud, desk.height, low),
    ...everySide((index) => windowSide(index, low)),
    ...corners,
    drum("eastKioskWall", body, band, top),
    drum("eastKioskFrame", body + sill, sill, top + band - sill),
  ];
}

function rollPieces(index, foot) {
  const { roof } = EAST_KIOSK;
  const { radius, rise, roll } = roof;
  const apothem = radius * Math.cos(HALF_SIDE);
  const half = radius * Math.sin(HALF_SIDE);
  const count = Math.floor(half / roll.every);
  const heightAt = (away) => foot + rise * (1 - away / apothem);
  const offsets = Array.from({ length: count * 2 + 1 }, (_, order) => (order - count) * roll.every);
  return onSide(index, offsets.map((x) => {
    const inner = Math.max(Math.abs(x) / Math.tan(HALF_SIDE), roll.stop);
    return tube("eastKioskTile", [x, heightAt(apothem) + roll.lift, apothem + roll.over], [x, heightAt(inner) + roll.lift, inner], roll.radius, 6);
  }));
}

function roofPieces(eaves) {
  const { roof, hip, finial } = EAST_KIOSK;
  const foot = eaves + roof.fascia;
  const peak = foot + roof.rise;
  const hips = everySide((index) => {
    const [x, z] = cornerAt(index, roof.radius + hip / 2);
    return LOW ? [beam("eastKioskHip", [x, foot + hip / 2, z], [0, peak, 0], [hip, hip])] : [tube("eastKioskHip", [x, foot + hip / 2, z], [0, peak + hip / 2, 0], hip / 2, 8)];
  });
  return [
    drum("eastKerb", roof.radius * roof.soffit, roof.fascia, eaves, roof.radius * 0.985),
    drum("eastKioskTile", roof.radius, roof.rise, foot, hip / 2),
    ...(LOW ? [] : everySide((index) => rollPieces(index, foot))),
    ...hips,
    post("eastKioskHip", finial.neck, finial.height * 0.5, [0, peak - hip, 0], 10),
    piece("eastKioskHip", new THREE.SphereGeometry(finial.radius, 12, 8).translate(0, peak + finial.height * 0.5, 0)),
  ];
}

function smallPieces(floor, eaves) {
  const { body, front, base, plaques, chest, horn } = EAST_KIOSK;
  const apothem = body * Math.cos(HALF_SIDE);
  return onSide(front, [
    ...plaques.at.map((x) => box("eastPanel", plaques.size, [x, eaves - plaques.down, apothem])),
    box("eastKioskFrame", chest.size, [chest.at, floor + base * chest.up, apothem + chest.size[2] / 2]),
    box("eastKerb", horn.size, [horn.at[0], eaves - horn.size[1], horn.at[1]]),
  ]);
}

export function kioskPieces() {
  const { at: [x, z], plinth, base, glass, band } = EAST_KIOSK;
  const floor = plinth.height;
  const eaves = floor + base + glass + band;
  const pieces = [
    drum("eastKerb", plinth.radius + plinth.tread, plinth.height / 2, 0),
    drum("eastKerb", plinth.radius, plinth.height, 0),
    ...wallPieces(floor),
    ...roofPieces(eaves),
    ...(LOW ? [] : smallPieces(floor, eaves)),
  ];
  return pieces.map((item) => posed(item, { at: [x, 0, z] }));
}

export function kioskSolids() {
  const { at: [x, z], plinth } = EAST_KIOSK;
  return [everySide((index) => [cornerAt(index, plinth.radius)]).map(([dx, dz]) => [x + dx, z + dz])];
}
