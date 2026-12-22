import { posed, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { MOS_NORTH } from "./mosNorthConfig.js";
import { worldOf } from "./mosGateKit.js";
import { northLook } from "./mosSideLooks.js";
import { chips, mullions, quadMesh, slab } from "./mosParts.js";

// 規則見 docs/技術規範.md 第 9 節第 164 條「第三輪」：北段一樓六間店面（內凹、亮的室內、門口雜物）、兩階平台、方磚人行道、波浪形花台。
const N = MOS_NORTH;
const FULL = QUALITY.id !== "low";
const pick = (list, index) => list[index % list.length];

function shell({ x: [x0, x1], trim, sign }) {
  const front = N.face;
  const piers = [[x0, x0 + N.pier], [x1 - N.pier, x1]].map((span) => slab(trim, span, [N.floor, N.top], [N.back, front]));
  return [
    slab("mosLit", [x0, x1], [N.floor, N.opening], [N.back, N.back + 0.05]),
    ...piers,
    slab(trim, [x0, x1], [N.opening, N.top], [N.back, front]),
    slab(sign, [x0 + 0.1, x1 - 0.1], N.sign, [front, front + 0.16]),
    slab("mosCream", [x0 + (x1 - x0) * 0.3, x0 + (x1 - x0) * 0.7], [N.sign[0] + 0.3, N.sign[1] - 0.3], [front + 0.16, front + 0.18]),
  ];
}

function shelfGoods({ x: [x0, x1], goods }) {
  const { width, gap, tall, deep, rows } = N.goods;
  const count = Math.floor((x1 - x0 - N.pier * 2) / (width + gap));
  const base = N.floor + 0.5;
  const rise = (N.opening - base) / rows;
  return Array.from({ length: rows }, (_, row) => row).flatMap((row) => [
    slab("mosWood", [x0 + N.pier, x1 - N.pier], [base + rise * row - 0.05, base + rise * row], [N.back + 0.05, N.back + 0.1 + deep]),
    ...Array.from({ length: count }, (_, index) => index).filter((index) => (index * 7 + row * 3) % 5 !== 0).map((index) => {
      const left = x0 + N.pier + index * (width + gap);
      return slab(pick(goods, index * 3 + row), [left, left + width], [base + rise * row, base + rise * row + tall[(index + row) % 2]], [N.back + 0.06, N.back + 0.06 + deep]);
    }),
  ]);
}

function glassFront({ x: [x0, x1], frame, doors, low }) {
  if (!doors) return [];
  const span = [x0 + N.pier, x1 - N.pier];
  return [...mullions(frame, { x: span, y: [N.floor, N.opening], z: N.face - 0.12, cols: doors, rows: [0.72], bar: 0.08 }), slab(frame, [span[0], span[0] + (span[1] - span[0]) * 0.36], [N.floor, N.floor + low], [N.face - 0.12, N.face - 0.04])];
}

function counterFront({ x: [x0, x1], counter, board, goods }) {
  if (!counter) return [];
  const { z, height, top } = N.counter;
  const [a, b] = [x0 + N.pier, x1 - N.pier];
  const { count, gap, y, z: hang } = N.board;
  const wide = (b - a) / count;
  const boards = board ? Array.from({ length: count }, (_, index) => slab(pick(goods, index), [a + wide * index + gap, a + wide * (index + 1) - gap], y, [hang, hang + 0.05])) : [];
  return [slab(counter, [a, b], [N.floor, N.floor + height], z), slab("mosCream", [a, b], [N.floor + height, N.floor + height + top], [z[0], z[1] + 0.12]), ...boards];
}

function awningFront({ x: [x0, x1], awning }) {
  if (!awning) return [];
  const { y: [high, low], z: [z0, z1], stripe } = N.awning;
  const count = Math.round((x1 - x0) / stripe);
  const wide = (x1 - x0) / count;
  const band = (index) => {
    const [a, b] = [x0 + wide * index, x0 + wide * (index + 1)];
    const top = [[a, high, z0], [b, high, z0], [b, low, z1], [a, low, z1]];
    return [{ points: top, toward: [0, 1, 0] }, { points: top, toward: [0, -1, 0] }, { points: [[a, low - 0.18, z1], [b, low - 0.18, z1], [b, low, z1], [a, low, z1]], toward: [0, 0, 1] }];
  };
  return awning.map((look, turn) => quadMesh(look, Array.from({ length: count }, (_, index) => index).filter((index) => index % 2 === turn).flatMap(band)));
}

function machines({ machines: row }) {
  if (!row) return [];
  const { size: [w, h, d], rows, gap, z } = N.machine;
  const count = Math.floor((row[1] - row[0]) / (w + gap));
  const spots = Array.from({ length: count * rows }, (_, index) => [row[0] + (index % count) * (w + gap), N.floor + 0.12 + Math.floor(index / count) * (h + gap)]);
  return [
    slab("mosPink", row, [N.floor, N.floor + 0.12], [z - d / 2, z + d / 2 + 0.12]),
    ...spots.flatMap(([x, y]) => [
      slab("mosShopRed", [x, x + w], [y, y + h], [z - d / 2, z + d / 2]),
      slab("mosCream", [x + 0.07, x + w - 0.07], [y + h * 0.5, y + h - 0.07], [z + d / 2, z + d / 2 + 0.012]),
      slab("mosInk", [x + w * 0.32, x + w * 0.68], [y + 0.08, y + h * 0.32], [z + d / 2, z + d / 2 + 0.012]),
    ]),
  ];
}

const shop = (spec) => [...shell(spec), ...(FULL ? shelfGoods(spec) : []), ...glassFront(spec), ...counterFront(spec), ...awningFront(spec), ...machines(spec)];

function kiosk() {
  const { x: [x0, x1], z, hole, shelf } = N.kiosk;
  const wall = (span, y) => slab("mosTile", span, y, [N.back, z]);
  const count = Math.floor((hole.x[1] - hole.x[0]) / shelf.every);
  const jars = Array.from({ length: count }, (_, index) => slab(pick(["mosAmber", "mosForest", "mosCream", "mosTeal"], index), [hole.x[0] + shelf.every * index, hole.x[0] + shelf.every * (index + 0.6)], [shelf.y[1], shelf.y[1] + shelf.rise], [z - 0.4, z - 0.2]));
  return [
    wall([x0, hole.x[0]], [0, N.top]),
    wall([hole.x[1], x1], [0, N.top]),
    wall(hole.x, [0, hole.y[0]]),
    wall(hole.x, [hole.y[1], N.top]),
    slab("mosInk", hole.x, hole.y, [N.back, N.back + 0.1]),
    slab("mosWood", hole.x, shelf.y, [z - 0.5, z - 0.1]),
    ...jars,
  ];
}

function platform() {
  const { x, z, tread, rise } = N.platform;
  const { link } = N;
  const plaza = Array.from({ length: link.count }, (_, index) => slab("mosPaveBase", [link.x - link.run * (link.count - index), link.x], [N.floor, N.floor + ((0.7 - N.floor) * (index + 1)) / link.count], link.z));
  return [slab("mosPaveBase", x, [0, N.floor], [N.back, z]), slab("mosPaveBase", x, [0, rise], [z, z + tread]), ...plaza];
}

function paving() {
  const { walk, platform: deck } = N;
  const tiles = FULL ? N.tiles : { ...N.tiles, size: N.tiles.lowSize };
  const looks = ["mosPaveLight", "mosPaveDark"];
  return [
    slab("mosPaveBase", walk.x, [0, walk.y], walk.z),
    ...chips({ x: walk.x, z: walk.z, y: walk.y + 0.004 }, tiles, looks),
    ...chips({ x: [deck.x[0], N.kiosk.x[0]], z: [N.face, deck.z], y: N.floor + 0.004 }, tiles, looks),
    ...chips({ x: deck.x, z: [deck.z, deck.z + deck.tread], y: deck.rise + 0.004 }, tiles, looks),
  ];
}

function planter() {
  const { x: [x0, x1], z: [z0, z1], height, rim, wave, period, part, soil } = N.planter;
  const count = Math.round((x1 - x0) / part);
  const point = (index) => {
    const x = x0 + ((x1 - x0) * index) / count;
    return [x, z0 + wave * (0.5 + 0.5 * Math.sin((x / period) * Math.PI * 2))];
  };
  const quads = Array.from({ length: count }, (_, index) => [point(index), point(index + 1)]).flatMap(([a, b]) => [
    { points: [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], height, b[1]], [a[0], height, a[1]]], toward: [0, 0, -1] },
    { points: [[a[0], height, a[1]], [b[0], height, b[1]], [b[0], height, b[1] + rim], [a[0], height, a[1] + rim]], toward: [0, 1, 0] },
  ]);
  return [quadMesh("mosStone", quads), slab("mosStone", [x0, x1], [0, height], [z1 - rim, z1]), slab("mosSoil", [x0, x1], [0, soil], [z0 + wave + rim, z1 - rim]), ...[x0, x1 - rim].map((x) => slab("mosStone", [x, x + rim], [0, height], [z0 + wave, z1]))];
}

function aFrame({ at: [x, z], look }) {
  const { width, height, spread } = N.aFrame;
  const y = N.floor;
  const leaf = (sign) => ({ points: [[x - width / 2, y, z + spread * sign], [x + width / 2, y, z + spread * sign], [x + width / 2, y + height, z], [x - width / 2, y + height, z]], toward: [0, 0.1, sign] });
  return quadMesh(look, [leaf(1), leaf(-1)]);
}

function totem({ at: [x, z], look, foot, y }) {
  const { width, thick, share } = N.totem;
  const cut = y[0] + (y[1] - y[0]) * share;
  const span = [x - width / 2, x + width / 2];
  return [slab(foot, span, [0, cut], [z - thick / 2, z + thick / 2]), slab(look, span, [cut, y[1]], [z - thick / 2, z + thick / 2])];
}

function clutter() {
  const { fan, blade } = N;
  const [fx, fz] = fan.at;
  return [
    ...N.aFrames.map(aFrame),
    ...N.totems.flatMap(totem),
    ...N.blades.map(({ x, look }) => slab(look, [x - blade.thick / 2, x + blade.thick / 2], blade.y, blade.z)),
    post("mosShopRed", fan.radius, fan.base, [fx, N.floor, fz], 14),
    post("mosSteel", 0.04, fan.lift, [fx, N.floor, fz], 6),
    slab("mosCream", [fx - fan.head, fx + fan.head], [N.floor + fan.lift - fan.head, N.floor + fan.lift + fan.head], [fz - 0.08, fz + 0.08]),
  ];
}

export function northPieces() {
  const { at: [x, z], turn } = N.frame;
  const local = [...platform(), ...paving(), ...planter(), ...kiosk(), ...N.shops.flatMap(shop), ...clutter()];
  return local.map((item) => posed({ ...item, material: northLook(item.material) }, { yaw: turn, at: [x, 0, z] }));
}

const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function northFrame(spot) {
  return { at: worldOf(spot)(N.frame.at), yaw: spot.yaw + N.frame.turn };
}

export function northSolids(spot) {
  const world = worldOf(northFrame(spot));
  const { z, size } = N.machine;
  const rows = N.shops.filter(({ machines: row }) => row).map(({ machines: row }) => rect(row, [N.back, z + size[2] / 2 + 0.12]));
  return [rect([-N.length, N.kiosk.x[0]], [N.back, N.face]), rect(N.kiosk.x, [N.back, N.kiosk.z]), ...rows].map((ring) => ring.map(world));
}

export function northStops(spot) {
  const world = worldOf(northFrame(spot));
  const circle = (point, radius) => {
    const [x, z] = world(point);
    return { x, z, radius };
  };
  return [...N.aFrames.map(({ at }) => circle(at, N.aFrame.width / 2)), circle(N.fan.at, N.fan.radius)];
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
