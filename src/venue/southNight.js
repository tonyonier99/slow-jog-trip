import * as THREE from "three";
import { beam, box, piece, posed, post } from "../city/landmarkParts.js";
import { FACADE_NIGHT } from "../city/facadeNight.js";
import { hash } from "../city/planMath.js";
import { QUALITY } from "../quality.js";
import { extendShader, injectAfter } from "../shaderInject.js";
import { metricShape } from "./courtSurface.js";
import { glsl, glslVec3 } from "./groundFrame.js";
import { NIGHT_BRICK, NIGHT_CART, NIGHT_GLOW, NIGHT_GROUND, NIGHT_LEDGE, NIGHT_POLES, NIGHT_RACK, NIGHT_TABLE, NIGHT_WALL_X } from "./southNightConfig.js";

const range = (count) => Array.from({ length: count }, (_, index) => index);

function wallX(z) {
  const [[x0, z0], [x1, z1]] = NIGHT_WALL_X.line;
  return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0) - NIGHT_WALL_X.half;
}

export function nightLit(base, strength) {
  const { at, reach, fade, color } = NIGHT_GLOW;
  return extendShader(base, `night-lit-${strength}`, (shader) => {
    shader.uniforms.uNight = FACADE_NIGHT;
    shader.vertexShader = injectAfter(injectAfter(shader.vertexShader, "#include <common>", "varying vec2 vNightAt;"), "#include <begin_vertex>", "vNightAt = position.xz;");
    const headed = injectAfter(shader.fragmentShader, "#include <common>", "uniform float uNight;\nvarying vec2 vNightAt;");
    shader.fragmentShader = injectAfter(headed, "#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * ${glslVec3(color)} * uNight * ${glsl(strength)} * (1.0 - smoothstep(${glsl(reach)}, ${glsl(fade)}, distance(vNightAt, vec2(${glsl(at[0])}, ${glsl(at[1])}))));`);
  });
}

const fieldLine = ([z, y, wide, high, color]) => `{
  vec2 far = (brickAt - vec2(${glsl(z)}, ${glsl(y)})) / vec2(${glsl(wide)}, ${glsl(high)});
  float paint = 1.0 - smoothstep(0.55, 0.95, length(far) + (brickBite - 0.5) * ${glsl(NIGHT_BRICK.bite.depth)});
  brickPaint = mix(brickPaint, ${glslVec3(color)}, paint * 0.85);
}`;

export function nightBrickMaterial(base) {
  const { look, fields, bite, flake, grime } = NIGHT_BRICK;
  return extendShader(base, "night-brick", (shader) => {
    const headed = injectAfter(shader.fragmentShader, "#include <common>", `
float brickHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float brickNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(brickHash(i), brickHash(i + vec2(1.0, 0.0)), f.x), mix(brickHash(i + vec2(0.0, 1.0)), brickHash(i + vec2(1.0, 1.0)), f.x), f.y);
}`);
    shader.fragmentShader = injectAfter(headed, "#include <map_fragment>", `
{
  vec2 brickAt = vMapUv * ${glsl(look.meters)};
  float brickBite = brickNoise(brickAt / ${glsl(bite.meters)}) * 0.6 + brickNoise(brickAt / ${glsl(bite.meters * 0.3)}) * 0.4;
  vec3 brickPaint = vec3(1.0);
  ${fields.map(fieldLine).join("\n  ")}
  float brickFlake = smoothstep(${glsl(flake.from)}, ${glsl(flake.to)}, brickNoise(brickAt / ${glsl(flake.meters)}) * 0.5 + brickBite * 0.5);
  diffuseColor.rgb *= mix(brickPaint, vec3(0.86, 0.78, 0.68), brickFlake);
  diffuseColor.rgb *= 1.0 - ${glsl(grime.depth)} * (1.0 - smoothstep(0.0, ${glsl(grime.high)}, brickAt.y + (brickBite - 0.5) * 0.4));
}`);
  });
}

function strip([z0, z1], [low, high], out, key) {
  const span = 2;
  const count = Math.ceil((z1 - z0) / span);
  return range(count).map((index) => {
    const [a, b] = [z0 + ((z1 - z0) * index) / count, z0 + ((z1 - z0) * (index + 1)) / count];
    const mid = (low + high) / 2;
    return beam(key, [wallX(a) - out / 2, mid, a], [wallX(b) - out / 2, mid, b], [out, high - low]);
  });
}

function ledgeParts() {
  const { z, high, out, cap, planter } = NIGHT_LEDGE;
  return [
    ...strip(z, [0, high], out, "nightBrick"), ...strip(z, [high, high + cap], out + 0.03, "nightBrick"),
    ...strip(planter.z, [0, planter.high], planter.out, "nightBrick"),
  ];
}

function hung(from, to) {
  const { wire, sag, steps } = NIGHT_POLES;
  const at = (share) => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share - sag * 4 * share * (1 - share), from[2] + (to[2] - from[2]) * share];
  return range(steps).map((index) => beam("nightWire", at(index / steps), at((index + 1) / steps), [wire, wire]));
}

function poleParts() {
  const { wood, slim, concrete, wires } = NIGHT_POLES;
  const [wx, wz] = wood.at;
  const [sx, sz] = slim.at;
  const [cx, cz] = concrete.at;
  const bands = range(Math.round((concrete.bands.to - concrete.bands.from) / concrete.bands.every)).map((index) => post(index % 2 ? "nightBlack" : "nightYellow", concrete.radius[0] + 0.006, concrete.bands.every, [cx, concrete.bands.from + index * concrete.bands.every, cz], concrete.sides));
  return [
    post("nightWood", wood.radius[0], wood.high, [wx, 0, wz], wood.sides, wood.radius[1]),
    box("nightWood", [wood.arm.size, wood.arm.size, wood.arm.long], [wx, wood.arm.y, wz]),
    box("nightPole", wood.box.size, [wx - 0.28, wood.box.y, wz]),
    post("nightSteel", slim.radius, slim.high, [sx, 0, sz], 8),
    box("nightSteel", [0.05, 0.05, slim.arm.reach], [sx, slim.arm.y, sz - slim.arm.reach / 2]),
    post("nightLamp", slim.shade.radius, slim.shade.high, [sx, slim.arm.y + 0.06, sz - slim.arm.reach], 12, slim.shade.radius * 0.35),
    post("nightLamp", slim.shade.bulb, slim.shade.tall, [sx, slim.arm.y - slim.shade.tall + 0.06, sz - slim.arm.reach], 10),
    post("nightPole", concrete.radius[0], concrete.high, [cx, 0, cz], concrete.sides, concrete.radius[1]),
    ...bands,
    ...wires.flatMap(({ y, side }) => hung([wx, y, wz + side], [cx, y + 0.3, cz + side * 0.6])),
    ...NIGHT_POLES.far.flatMap(({ y, side, to }) => hung([wx, y, wz + side], to)),
  ];
}

function cartParts() {
  const { at: [x, z], yaw, size: [deep, high, long], lift, lid, wheel, sign, rows } = NIGHT_CART;
  const top = lift + high;
  const wheels = [-1, 1].flatMap((side) => [-1, 1].map((end) => posed(post("nightBlack", wheel, 0.07, [0, -0.035, 0], 14), { tip: Math.PI / 2, at: [(side * deep) / 2, wheel, end * long * 0.36] })));
  const marks = range(rows).map((index) => box("nightRed", [0.012, 0.055, long * (0.52 + 0.1 * (index % 3))], [-deep / 2 - 0.006, lift + 0.14 + index * 0.16, 0]));
  const plates = [-0.17, 0.17].map((shift) => box("nightYellow", sign.plate, [0.1, sign.post - sign.plate[1], shift]));
  const parts = [box("nightYellow", [deep, high, long], [0, lift, 0]), box("nightPink", lid, [0, top, 0]), box("nightPink", [lid[0] * 0.7, 0.1, lid[2] * 0.8], [0, top + lid[1], 0]), ...marks, ...plates, post("nightWire", 0.015, sign.post - top, [0.1, top, 0], 6), ...wheels];
  return parts.map((item) => posed(item, { yaw, at: [x, 0, z] }));
}

function coatGeometry() {
  const { wide, tall, thick, sleeve } = NIGHT_RACK.coat;
  const [w, s] = [wide / 2, sleeve];
  const outline = [[-0.07, 0.04], [0.07, 0.04], [w * 0.62, -0.03], [w * 0.98, -0.14], [w + s, -tall * 0.86], [w + s * 0.35, -tall * 0.92], [w * 0.78, -0.34], [w * 0.8, -tall], [-w * 0.8, -tall], [-w * 0.78, -0.34], [-w - s * 0.35, -tall * 0.92], [-w - s, -tall * 0.86], [-w * 0.98, -0.14], [-w * 0.62, -0.03]];
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const body = new THREE.ExtrudeGeometry(shape, { depth: thick * 0.5, bevelEnabled: true, bevelSize: 0.02, bevelThickness: thick * 0.25, bevelSegments: 2, steps: 1 }).translate(0, 0, -thick * 0.25).rotateY(-Math.PI / 2);
  body.setIndex(range(body.getAttribute("position").count));
  return body;
}

function coatAt(key, [x, y, z], turn) {
  const hood = new THREE.TorusGeometry(0.085, 0.045, 6, 10).rotateY(Math.PI / 2).rotateZ(0.5).translate(-0.05, -0.01, 0);
  return [coatGeometry(), hood].map((geometry) => piece(key, geometry.rotateY(turn).translate(x, y, z)));
}

function rackParts() {
  const { at: [x, z], wide, rails, tube, shelf, upper, lower, caps } = NIGHT_RACK;
  const row = (keys, { y, x: out }, salt) => keys.flatMap((key, index) => coatAt(key, [x + out, y - 0.06, z + ((index + 0.5) / keys.length - 0.5) * wide], (hash(index, salt) - 0.5) * 0.3));
  const stands = [-0.5, 0.5].map((side) => post("nightWire", tube / 2, rails[0].y + 0.05, [x + rails[0].x, 0, z + side * wide], 6));
  const bars = rails.map(({ y, x: out }) => box("nightWire", [tube, tube, wide], [x + out, y, z]));
  const hats = caps.map((_, index) => post("nightWire", 0.1, 0.09, [x - 0.02, shelf.y + shelf.size[1], z + ((index + 0.5) / caps.length - 0.5) * shelf.size[2]], 10, 0.07));
  return [...stands, ...bars, box("nightWire", shelf.size, [x, shelf.y, z]), ...hats, ...row(upper, rails[0], 7), ...row(lower, rails[1], 13)];
}

function tableParts() {
  const { at: [x, z], size: [deep, thick, long], high, leg, goods, salt } = NIGHT_TABLE;
  const legs = [-1, 1].flatMap((end) => [beam("nightRed", [x - deep / 2, 0, z + end * long * 0.4], [x + deep / 2, high, z + end * long * 0.4], [leg, leg]), beam("nightRed", [x + deep / 2, 0, z + end * long * 0.4], [x - deep / 2, high, z + end * long * 0.4], [leg, leg])]);
  const things = range(goods).map((index) => box(index % 3 ? "nightYellow" : "nightRed", [0.05 + hash(index, salt) * 0.06, 0.02 + hash(index, salt + 1) * 0.05, 0.05 + hash(index, salt + 2) * 0.07], [x + (hash(index, salt + 3) - 0.5) * deep * 0.8, high + thick, z + (hash(index, salt + 4) - 0.5) * long * 0.85]));
  return [box("nightWire", [deep, thick, long], [x, high, z]), ...legs, ...things];
}

function groundParts() {
  const { ring, lift, red: [[x0, z0], [x1, z1]] } = NIGHT_GROUND;
  return [piece("laneAsphalt", metricShape(ring, lift, 1)), beam("laneRed", [x0, lift + 0.004, z0], [x1, lift + 0.004, z1], [0.12, 0.01])];
}

export function nightPieces() {
  const walls = [...ledgeParts(), ...groundParts()];
  return QUALITY.id === "low" ? [...walls, ...poleParts(), ...cartParts()] : [...walls, ...poleParts(), ...cartParts(), ...rackParts(), ...tableParts()];
}
