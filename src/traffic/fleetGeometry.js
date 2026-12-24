import * as THREE from "three";
import { VEHICLES } from "../city/vehicleConfig.js";
import { BODIES, MOTION, RIDERS } from "./lookConfig.js";

const { accessories: TAGS, parts: STEER_PARTS } = VEHICLES.pose.steer;
const BOX = 1;
const SPOT = 2000;
const WHEEL_SLACK = 0.012;
const FLAT = 0.014;
const NARROW = 0.5;
const CRANK_REACH = 0.215;
export const LOOKS = Object.freeze({ atlas: 0, baked: 1, rider: 2, bike: 3 });

function islands(geometry) {
  const spots = geometry.getAttribute("position");
  const seen = new Map();
  const weld = Uint32Array.from({ length: spots.count }, (_, at) => {
    const key = `${Math.round(spots.getX(at) * SPOT)},${Math.round(spots.getY(at) * SPOT)},${Math.round(spots.getZ(at) * SPOT)}`;
    if (!seen.has(key)) seen.set(key, seen.size);
    return seen.get(key);
  });
  const parent = Uint32Array.from({ length: seen.size }, (_, at) => at);
  const root = (at) => {
    let top = at;
    while (parent[top] !== top) top = parent[top];
    parent[at] = top;
    return top;
  };
  const corners = geometry.index.array;
  for (let at = 0; at < corners.length; at += 3) {
    const [a, b, c] = [root(weld[corners[at]]), root(weld[corners[at + 1]]), root(weld[corners[at + 2]])];
    parent[b] = a;
    parent[root(c)] = a;
  }
  return Uint32Array.from(weld, root);
}

function boundsOf(geometry, groups) {
  const spots = geometry.getAttribute("position");
  const found = new Map();
  groups.forEach((group, at) => {
    if (!found.has(group)) found.set(group, []);
    found.get(group).push(at);
  });
  return new Map([...found].map(([group, members]) => {
    const reach = (centre, high) => Math.max(...members.map((at) => Math.hypot(spots.getX(at) - centre, spots.getY(at) - high)));
    const sides = members.map((at) => spots.getZ(at));
    return [group, { reach, middle: (Math.max(...sides) + Math.min(...sides)) / 2 }];
  }));
}

function axleOf({ reach, middle }, { wheels, crank, wide }) {
  const central = wide > NARROW || Math.abs(middle) < FLAT;
  const wheel = central ? wheels.find(({ x, r }) => reach(x, r) < r + WHEEL_SLACK) : null;
  if (wheel) return [wheel.x, wheel.r, 1 / wheel.r, middle];
  if (crank && reach(crank.x, crank.y) < CRANK_REACH) return [crank.x, crank.y, -1, 0];
  return [0, 0, 0, 0];
}

function axles(geometry, body) {
  const groups = islands(geometry);
  const turning = new Map([...boundsOf(geometry, groups)].map(([group, bounds]) => [group, axleOf(bounds, body)]));
  return Float32Array.from([...groups].flatMap((group) => turning.get(group)));
}

const tagOf = (value) => Math.round(value) % TAGS;
const steerOf = (value) => Math.floor(value / TAGS + 0.01) / STEER_PARTS;

function keptIndex(geometry, boxed) {
  const tags = geometry.getAttribute("accessory");
  const corners = geometry.index.array;
  const keep = (at) => tagOf(tags.getX(at)) === 0 || (boxed && tagOf(tags.getX(at)) === BOX);
  const kept = [];
  for (let at = 0; at < corners.length; at += 3) if (keep(corners[at])) kept.push(corners[at], corners[at + 1], corners[at + 2]);
  return new THREE.BufferAttribute(Uint32Array.from(kept), 1);
}

const rgb = (geometry) => {
  const color = geometry.getAttribute("color");
  return Float32Array.from({ length: color.count * 3 }, (_, at) => color.getComponent(Math.floor(at / 3), at % 3));
};

function made(geometry, index, looks, axle) {
  return new THREE.BufferGeometry().setIndex(index)
    .setAttribute("position", geometry.getAttribute("position")).setAttribute("normal", geometry.getAttribute("normal")).setAttribute("uv", geometry.getAttribute("uv"))
    .setAttribute("color", new THREE.BufferAttribute(rgb(geometry), 3))
    .setAttribute("look", new THREE.BufferAttribute(looks, 4)).setAttribute("axle", new THREE.BufferAttribute(axle, 4));
}

function looksOf(geometry, each) {
  const [uv, tags] = [geometry.getAttribute("uv"), geometry.getAttribute("accessory")];
  return Float32Array.from(Array.from({ length: uv.count }, (_, at) => each(uv.getX(at), uv.getY(at), tags.getX(at))).flat());
}

function windowed(looks, geometry, { belt, side }) {
  const spots = geometry.getAttribute("position");
  const extra = (at) => [spots.getY(at) - belt, Math.abs(spots.getZ(at)) - side];
  return looks.map((value, index) => (index % 4 < 2 ? value : extra(Math.floor(index / 4))[index % 4 - 2]));
}

export function vehiclePiece(geometry, model, { boxed = false, clear = false } = {}) {
  const body = BODIES[model];
  const axle = axles(geometry, body);
  const front = (at) => axle[at * 4 + 2] > 0 && axle[at * 4] > 0;
  const isScooter = model.startsWith("scooter");
  const looks = looksOf(geometry, (u, _v, tag) => [u > VEHICLES.bake.from ? LOOKS.baked : LOOKS.atlas, steerOf(tag), 0, 0]);
  const steered = isScooter ? looks : looks.map((value, at) => (at % 4 === 1 && front((at - 1) / 4) ? MOTION.carSteer : value));
  return made(geometry, keptIndex(geometry, boxed), clear && body.glass ? windowed(steered, geometry, body.glass) : steered, axle);
}

export function bikePiece(geometry, model) {
  const looks = looksOf(geometry, (u, v, tag) => [LOOKS.bike + (tag > 0.5 ? 0.25 : 0), 0, u, v]);
  return made(geometry, new THREE.BufferAttribute(Uint32Array.from(geometry.index.array), 1), looks, axles(geometry, BODIES[model]));
}

export function riderPiece(geometry) {
  const { hat } = RIDERS;
  const onHat = (u, v) => u > hat.from[0] && u < hat.to[0] && v > hat.from[1] && v < hat.to[1];
  const looks = looksOf(geometry, (u, v) => [LOOKS.rider, 0, onHat(u, v) ? hat.rough : hat.cloth, 0]);
  return made(geometry, new THREE.BufferAttribute(Uint32Array.from(geometry.index.array), 1), looks, new Float32Array(geometry.getAttribute("position").count * 4));
}
