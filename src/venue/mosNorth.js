import { posed } from "../city/landmarkParts.js";
import { MOS_NORTH } from "./mosNorthConfig.js";
import { worldOf } from "./mosGateKit.js";
import { northLook } from "./mosSideLooks.js";
import { quadMesh, slab, tileFloor, tileRiser } from "./mosParts.js";
import { MOS_SHOPS } from "./mosShopsConfig.js";
import { shopPieces } from "./mosShops.js";
import { kioskPieces } from "./mosKiosk.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」：北段兩階平台、人行道、波浪形花台；店面見第 224 條「北段店面」。
const N = MOS_NORTH;

function platform() {
  const { x, z, tread, rise } = N.platform;
  const { link } = N;
  const plaza = Array.from({ length: link.count }, (_, index) => slab("mosPaveBase", [link.x - link.run * (link.count - index), link.x], [N.floor, N.floor + ((0.7 - N.floor) * (index + 1)) / link.count], link.z));
  return [slab("mosPaveBase", x, [0, N.floor], [N.back, z]), slab("mosPaveBase", x, [0, rise], [z, z + tread]), ...plaza];
}

function paving() {
  const { walk, platform: deck, look } = N;
  const edge = deck.z + deck.tread;
  return [
    slab("mosPaveBase", walk.x, [0, walk.y], walk.z),
    tileFloor(look, walk.x, walk.z, walk.y + 0.004),
    tileFloor(look, deck.x, [N.back, deck.z], N.floor + 0.004),
    tileFloor(look, deck.x, [deck.z, edge], deck.rise + 0.004),
    tileRiser(look, deck.x, [deck.rise, N.floor], deck.z + 0.004),
    tileRiser(look, deck.x, [0, deck.rise], edge + 0.004),
  ];
}

function planter() {
  const { x: [x0, x1], z: [z0, z1], height, rim, wave, period, part, soil, look, round } = N.planter;
  const count = Math.round((x1 - x0) / part);
  const profile = [[0, 0], [0, height - round], [round * 0.3, height - round * 0.3], [round, height], [rim, height], [rim, soil]];
  const point = (index) => {
    const x = x0 + ((x1 - x0) * index) / count;
    return [x, z0 + wave * (0.5 + 0.5 * Math.sin((x / period) * Math.PI * 2))];
  };
  const spans = Array.from({ length: count }, (_, index) => [point(index), point(index + 1)]);
  const quads = profile.slice(1).flatMap(([out, y], step) => {
    const [before, low] = profile[step];
    return spans.map(([a, b]) => ({ points: [[a[0], low, a[1] + before], [b[0], low, b[1] + before], [b[0], y, b[1] + out], [a[0], y, a[1] + out]], toward: step === profile.length - 2 ? [0, 0, 1] : [0, 0.6, -1] }));
  });
  return [quadMesh(look, quads), slab(look, [x0, x1], [0, height], [z1 - rim, z1]), slab("mosSoil", [x0, x1], [0, soil], [z0 + wave + rim, z1 - rim]), ...[x0, x1 - rim].map((x) => slab(look, [x, x + rim], [0, height], [z0 + wave, z1]))];
}

function drain() {
  const { x: [x0, x1], z: [z0, z1], bars, rim, y } = N.drain;
  const every = (x1 - x0) / bars;
  return [
    slab("mosInk", [x0, x1], [y, y + 0.004], [z0, z1]),
    ...Array.from({ length: bars }, (_, index) => slab("mosSteel", [x0 + every * index, x0 + every * (index + 0.5)], [y, y + 0.012], [z0, z1])),
    ...[z0, (z0 + z1) / 2, z1 - rim].map((z) => slab("mosSteel", [x0, x1], [y, y + 0.014], [z, z + rim])),
  ];
}

export function northPieces() {
  const { at: [x, z], turn } = N.frame;
  const local = [...platform(), ...paving(), ...planter(), ...drain(), ...kioskPieces(), ...shopPieces()];
  return local.map((item) => posed({ ...item, material: northLook(item.material) }, { yaw: turn, at: [x, 0, z] }));
}

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function northFrame(spot) {
  return { at: worldOf(spot)(N.frame.at), yaw: spot.yaw + N.frame.turn };
}

const FACE_OUT = 0.1;

export function northSolids(spot) {
  const world = worldOf(northFrame(spot));
  const { toy, face, back, machine } = MOS_SHOPS;
  const rows = toy.walls.filter(({ z }) => z > face).map(({ x: [from], z, cols }) => rect([from, from + cols * machine[0]], [back, z + machine[1]]));
  return [rect([-N.length, N.kiosk.x[0]], [N.back, face + FACE_OUT]), rect(N.kiosk.x, [N.back, N.kiosk.z]), ...rows].map((ring) => ring.map(world));
}

export function northStops(spot) {
  const world = worldOf(northFrame(spot));
  const circle = (point, radius) => {
    const [x, z] = world(point);
    return { x, z, radius };
  };
  const { aFrames, stops, fan } = MOS_SHOPS;
  return [...aFrames.map(({ at }) => circle(at, stops.aFrame)), circle(fan, stops.fan)];
}

export function northPads(spot) {
  const frame = northFrame(spot);
  const { link, platform: deck } = N;
  const turned = { at: worldOf(frame)([link.x, 0]), yaw: frame.yaw - Math.PI / 2 };
  const x = [deck.x[0], link.x];
  const flat = { ...frame, x, z: [N.back, deck.z], low: N.floor, high: N.floor, steps: 0, lowSide: 1 };
  const step = { ...frame, x, z: [deck.z, deck.z + deck.tread], low: 0, high: deck.rise, steps: 1, lowSide: 1 };
  const stair = { ...turned, x: [link.z[0], link.z[1]], z: [-link.lap, link.run * link.count], low: N.floor, high: 0.7, steps: link.count, lowSide: 1 };
  return [stair, flat, step];
}
