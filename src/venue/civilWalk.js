// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪：木棧步道」：兩側弧形矮牆花台、白矮牆、紅褐木格柵、紅花；併進土木水利館的網格。
import { hash } from "../city/planMath.js";
import { CIVIL_COLORS as C } from "../city/civilHallFaceConfig.js";
import { CIVIL_WALK as W } from "./civilHallConfig.js";

const pair = (a, b) => Object.freeze([a, b]);
const box = (x, y, z, color) => ({ x, y, z, color });
const between = ([low, high], share) => low + (high - low) * share;

// line 是 [x, 牆頂高] 的折線，沿 x 方向拉成一道頂面有弧度的薄牆。
function ridgeWall(line, [z0, z1], color) {
  return line.slice(1).flatMap(([xb, hb], index) => {
    const [xa, ha] = line[index];
    const face = (z, sign) => ({ points: [[xa, 0, z], [xb, 0, z], [xb, hb, z], [xa, ha, z]], normal: [0, 0, sign], color });
    const length = Math.hypot(xb - xa, hb - ha);
    const top = { points: [[xa, ha, z0], [xb, hb, z0], [xb, hb, z1], [xa, ha, z1]], normal: [(ha - hb) / length, (xb - xa) / length, 0], color };
    return [face(z0, -1), face(z1, 1), top];
  });
}

function arcLine() {
  const { x, height, power, pieces } = W.arc;
  return Array.from({ length: pieces + 1 }, (_, index) => {
    const share = (1 - Math.cos((index / pieces) * Math.PI)) / 2;
    return [between(x, share), height * Math.max(0, Math.sin(share * Math.PI)) ** power];
  });
}

function curbs() {
  const { width, height } = W.curb;
  const strip = (x, z) => box(x, pair(0, height), z, C.stone);
  const { north, south, deck } = W;
  return [
    strip(north.x, pair(deck.z[0] - width, deck.z[0])),
    strip(south.x, pair(deck.z[1], deck.z[1] + width)),
    strip(pair(north.x[1], north.x[1] + width), pair(north.z[0], north.z[1])),
    strip(pair(south.x[1], south.x[1] + width), south.z),
  ];
}

function beds() {
  const { north, south, wall, back } = W;
  return [box(north.x, pair(0, north.soil), north.z, C.soil), box(south.x, pair(0, south.soil), south.z, C.soil), box(wall.x, pair(0, wall.soil), back, C.soil)];
}

// 格柵只看得到朝步道那一面，每條畫正面與底面。
function fenceSlats() {
  const { x, z, y, slats, slat, thick } = W.fence;
  const step = (y[1] - y[0] - slat) / (slats - 1);
  const front = z - thick;
  return Array.from({ length: slats }, (_, index) => y[0] + step * index).flatMap((low) => [
    { points: [[x[0], low, front], [x[1], low, front], [x[1], low + slat, front], [x[0], low + slat, front]], normal: [0, 0, -1], color: C.slat },
    { points: [[x[0], low, front], [x[1], low, front], [x[1], low, z], [x[0], low, z]], normal: [0, -1, 0], color: C.slat },
  ]);
}

// 格柵後面的立柱，只看得到朝外那一面。
function fencePosts() {
  const { x, z, y, post, every } = W.fence;
  const count = Math.round((x[1] - x[0]) / every);
  return Array.from({ length: count + 1 }, (_, index) => between(x, index / count)).map((s) => ({ points: [[s - post / 2, 0, z], [s + post / 2, 0, z], [s + post / 2, y[1], z], [s - post / 2, y[1], z]], normal: [0, 0, -1], color: C.slatPost }));
}

export function walkMass() {
  const { arc, deck, wall } = W;
  const line = arcLine();
  return {
    boxes: [...curbs(), ...beds()],
    quads: [
      ...fencePosts(),
      ...fenceSlats(),
      ...ridgeWall(line, [deck.z[0] - arc.thick, deck.z[0]], C.wall),
      ...ridgeWall(line, [deck.z[1], deck.z[1] + arc.thick], C.wall),
      ...ridgeWall(wall.heights, wall.z, C.wall),
    ],
  };
}

// 紅花是小方塊，跟花台綠籬同一個場地，離遠了不畫。
export function flowerCubes() {
  const { beds, y, size, look } = W.flowers;
  const spots = beds.flatMap(({ x, z, count }, bed) => Array.from({ length: count }, (_, index) => {
    const seed = bed * 1000 + index;
    return { at: Object.freeze([between(x, hash(seed, 1)), between(z, hash(seed, 3))]), y: between(y, hash(seed, 2)), size: between(size, hash(seed, 4)), yaw: hash(seed, 5) * Math.PI };
  }));
  return Object.freeze(spots.map(({ at, y: lift, size: wide, yaw }) => Object.freeze({ at, yaw, parts: Object.freeze([Object.freeze({ material: look, size: [wide, wide * 0.5, wide], from: [0, lift, 0] })]) })));
}
