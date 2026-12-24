import { hash } from "../city/planMath.js";
import { beam, posed } from "../city/landmarkParts.js";
import { FINE, cheek, cooler, grille, lid, niche, pane, rod, sign, signBox, solid, wallWith, wide, windowIn } from "./cornerKit.js";
import { signGrid } from "./cornerSigns.js";
import { loft } from "./westParts.js";
import { ROW_KIT as K, columnsOf } from "./rowFrontConfig.js";

export const fine = (make) => (FINE ? make() : []);
const inset = ([a, b], by) => [a + by, b - by];

export function laundry([a, b], y, t, salt) {
  const count = Math.floor((b - a) / 0.42);
  const looks = K.laundry;
  return [
    solid("cornerSteel", [a, b], [y, y + 0.025], [t, t + 0.025]),
    ...Array.from({ length: count }, (_, index) => index).filter((index) => hash(index, salt) < 0.75).map((index) => {
      const from = a + index * 0.42 + 0.04;
      return solid(looks[Math.floor(hash(index, salt + 1) * looks.length)], [from, from + 0.3], [y - 0.45 - hash(index, salt + 2) * 0.3, y], [t - 0.01, t + 0.03]);
    }),
  ];
}

function balconyBay({ s, look, wall, rail = "solid", salt }, floor, high) {
  const y = [floor + 0.1, floor + high - 0.45];
  const back = -K.balcony.deep;
  const door = inset(s, wide(s) * 0.14);
  const front = [-0.08, K.balcony.out];
  const fence = rail === "glass"
    ? [solid("rowAqua", s, [floor + 0.2, floor + 1.0], [K.balcony.out - 0.05, K.balcony.out]), solid("cornerAlu", s, [floor + 1.0, floor + 1.06], [K.balcony.out - 0.07, K.balcony.out + 0.02])]
    : [solid(look, s, [floor - 0.12, floor + 1.0], [K.balcony.out - 0.12, K.balcony.out]), solid(wall, [s[0], s[1]], [floor + 1.0, floor + 1.06], [K.balcony.out - 0.16, K.balcony.out + 0.04])];
  return [
    ...niche(s, y, K.balcony.deep, { back: wall, side: wall, floor: "cornerGrey", top: wall }),
    pane("cornerGlass", door, [floor + 0.15, floor + 2.25], back + 0.02),
    solid(look, s, [floor - 0.14, floor + 0.1], [-0.1, K.balcony.out]),
    ...fence,
    ...fine(() => [
      ...[0, 0.5, 1].map((share) => door[0] + (wide(door) - 0.05) * share).map((at) => pane("cornerAlu", [at, at + 0.05], [floor + 0.15, floor + 2.25], back + 0.06)),
      ...(hash(salt, 3) < 0.55 ? laundry(inset(s, 0.25), floor + 2.15, 0.05, salt) : []),
      ...(hash(salt, 5) < 0.45 ? cooler([s[1] - 1.0, floor + 0.98, front[1] - 0.36], { plain: true }) : []),
    ]),
  ];
}

function awningOver([a, b], y, look) {
  const [out, drop] = K.hood;
  return [loft(look, [[0, y], [out, y - drop], [out, y - drop - 0.05], [0, y - 0.05]], ([t, h]) => [a - 0.12, h, t], ([t, h]) => [b + 0.12, h, t])];
}

function windowBay(bay, floor, high, wall) {
  const { s, salt, sill = 0.95, head = 2.45, sashes = 2, transom = 0, cage = 0, hood = null, frame = "cornerAlu" } = bay;
  const y = [floor + sill, floor + Math.min(head, high - 0.3)];
  const spec = { s, y, sashes, transom, frame, flat: true, glass: hash(salt, 7) < 0.35 ? ["cornerGlass", "cornerPale"] : ["cornerGlass"] };
  return [
    ...windowIn(spec, wall),
    ...(hash(salt, 11) < cage ? grille({ s: [s[0] - 0.12, s[1] + 0.12], y: [y[0] - 0.15, y[1] + 0.12], out: 0.42, every: 0.28, look: "cornerIron", flat: true }) : []),
    ...(hood ? awningOver(s, y[1] + 0.42, hood) : []),
    ...fine(() => (hash(salt, 13) < (bay.cooler ?? 0.4) ? cooler([s[0] + 0.05, y[0] - 0.75, 0.1], { plain: true }) : [])),
  ];
}

function latticeBay({ s, look }, floor, high) {
  const cell = high / 2;
  const mid = (s[0] + s[1]) / 2;
  const ribs = [s[0], mid - 0.07, s[1] - 0.14].map((at) => solid(look, [at, at + 0.14], [floor, floor + high], [-0.05, 0.32]));
  const rows = [0, 1].flatMap((row) => {
    const low = floor + row * cell;
    return [solid(look, s, [low, low + 0.2], [-0.05, 0.28]), ...fine(() => [s[0], mid].map((at) => solid(look, [at + 0.12, at + wide(s) / 2 - 0.02], [low + cell - 0.34, low + cell], [-0.02, 0.22])))];
  });
  return [pane("cornerNight", s, [floor, floor + high], -0.2), ...ribs, ...rows];
}

const HOLES = Object.freeze({
  window: ({ s, sill = 0.95, head = 2.45 }, floor, high) => ({ s, y: [floor + sill, floor + Math.min(head, high - 0.3)] }),
  balcony: ({ s }, floor, high) => ({ s, y: [floor + 0.1, floor + high - 0.45] }),
  lattice: ({ s }, floor, high) => ({ s, y: [floor, floor + high] }),
});
const BAYS = Object.freeze({
  window: (bay, floor, high, wall) => windowBay(bay, floor, high, wall),
  balcony: (bay, floor, high, wall) => balconyBay({ look: wall, wall, ...bay }, floor, high),
  lattice: (bay, floor, high) => latticeBay(bay, floor, high),
});

export const storeyBay = (bay, floor, high, wall) => BAYS[bay.kind](bay, floor, high, wall);

function upperPieces({ wall, wide: long, first, storey, floors, top, bays, slabs }, seed) {
  const rows = Array.from({ length: floors - 1 }, (_, index) => ({ index: index + 2, floor: first + index * storey }));
  const cells = rows.flatMap(({ index, floor }) => bays.filter((bay) => !bay.only || bay.only.includes(index)).map((bay, order) => ({ bay: { ...bay, salt: seed * 37 + index * 11 + order }, floor })));
  const bands = slabs ? rows.map(({ floor }) => solid(slabs.look, [0, long], [floor - slabs.high / 2, floor + slabs.high / 2], [0, slabs.out])) : [];
  return [
    ...wallWith(wall, [0, long], [first, top], cells.map(({ bay, floor }) => HOLES[bay.kind](bay, floor, storey))),
    ...cells.flatMap(({ bay, floor }) => storeyBay(bay, floor, storey, wall)),
    ...bands,
  ];
}

function shutterFront({ s, art }, high) {
  return [sign(art, s, [0.08, high], -0.1), solid("cornerIron", s, [high - 0.25, high], [-0.1, 0.05])];
}

function counterRow([a, b], t, look) {
  return [solid(look, [a, b], [0.08, 0.92], [t - 0.6, t]), solid("cornerSteel", [a - 0.03, b + 0.03], [0.92, 0.97], [t - 0.66, t + 0.05])];
}

function trays([a, b], t, salt) {
  const count = Math.floor((b - a) / 0.68);
  return Array.from({ length: count }, (_, index) => solid(K.goods[Math.floor(hash(index, salt) * K.goods.length)], [a + index * 0.68 + 0.02, a + index * 0.68 + 0.5], [0.97, 1.03 + hash(index, salt + 1) * 0.14], [t - 0.55, t - 0.08]));
}

function openFront({ s, art, counter, stools = 0 }, high, seed) {
  const bar = counter ? [s[0] + wide(s) * counter[0], s[0] + wide(s) * counter[1]] : null;
  return [
    ...niche(s, [0.06, high], K.shop, { back: "cornerNight", side: "cornerDim" }),
    sign(art, inset(s, 0.06), [0.5, high - 0.1], -K.shop + 0.03),
    ...(bar ? counterRow(bar, -0.35, K.counters[seed % K.counters.length]) : []),
    ...fine(() => [
      sign("pale", [s[0] + wide(s) * 0.2, s[1] - wide(s) * 0.2], [high - 0.12, high - 0.06], -1.12, { crop: K.tubeCrop }),
      ...(bar ? trays(bar, -0.35, seed) : []),
      ...(counter ? [sign("menuA", [bar[1] + 0.08, Math.min(s[1] - 0.05, bar[1] + 0.68)], [1.2, 2.1], -0.3)] : []),
      ...Array.from({ length: stools }, (_, index) => s[0] + 0.5 + index * 0.55).flatMap((at) => [rod("cornerRed", 0.15, 0.03, [at, 0.44, 0.2], 10), ...[-0.1, 0.1].map((side) => solid("cornerRed", [at + side - 0.015, at + side + 0.015], [0.06, 0.44], [0.12, 0.28]))]),
    ]),
  ];
}

const SHOPS = Object.freeze({ shutter: shutterFront, open: openFront });

const back = (items, t) => items.map((item) => posed(item, { at: [0, 0, t] }));

function arcadeRoof(long, high, first, { shops, boards = [] }) {
  const { deep, ceiling, beam: thick, roof, light, hang } = K.arcade;
  const top = first - ceiling;
  const middles = shops.map(({ s }) => (s[0] + s[1]) / 2);
  const tube = (at) => signGrid("pale", [[[at - light.long / 2, top - light.drop, -deep / 2 - light.wide / 2], [at + light.long / 2, top - light.drop, -deep / 2 - light.wide / 2]], [[at - light.long / 2, top - light.drop, -deep / 2 + light.wide / 2], [at + light.long / 2, top - light.drop, -deep / 2 + light.wide / 2]]], [0, -1, 0], K.tubeCrop);
  return [
    lid(roof, [0, long], top, [-deep, 0], -1),
    ...columnsOf(long, shops).map(([a, b]) => solid(roof, [(a + b - thick) / 2, (a + b + thick) / 2], [high, top], [-deep, -0.2])),
    ...middles.map(tube),
    ...fine(() => middles.flatMap((s, index) => (boards.length > 0 ? bladePieces({ s: s + 0.6, y: hang.y, t: hang.t, name: boards[index % boards.length].name, thick: hang.thick }) : []))),
  ];
}

export function groundShops({ wall, wide: long, first, shops, boards }, seed) {
  const high = first - K.lintel;
  const { deep, column, floor, ceiling } = K.arcade;
  const holes = shops.map(({ s }) => ({ s, y: [0.06, high] }));
  return [
    solid("cornerGrey", [0, long], [0, 0.06], [-deep - K.shop, 0.25]),
    lid(floor, [0, long], 0.064, [-deep, 0.2], 1),
    ...columnsOf(long, shops).map((s) => solid(wall, s, [0.06, high], [-column, 0.02])),
    solid(wall, [0, long], [high, first], [-0.24, 0.02]),
    ...arcadeRoof(long, high, first, { shops, boards }),
    ...back([...wallWith(wall, [0, long], [0.06, first - ceiling], holes), ...shops.flatMap((shop, index) => SHOPS[shop.kind](shop, high, seed * 13 + index))], -deep),
  ];
}

export function eavePieces({ s, y, out, drop, look = "rowEave", ribs = 0.8 }) {
  const slope = loft(look, [[0, y], [out, y - drop], [out, y - drop - 0.04], [0, y - 0.04]], ([t, h]) => [s[0], h, t], ([t, h]) => [s[1], h, t]);
  const count = Math.floor(wide(s) / ribs);
  return [
    slope,
    solid("rowEaveDark", s, [y - drop - 0.12, y - drop + 0.01], [out - 0.03, out + 0.06]),
    ...fine(() => [
      ...Array.from({ length: count }, (_, index) => s[0] + (index + 0.5) * ribs).map((at) => beam("rowEaveDark", [at, y + 0.01, 0], [at, y - drop + 0.01, out], [0.03, 0.02])),
      ...Array.from({ length: Math.floor(wide(s) / 2.2) + 1 }, (_, index) => s[0] + 0.15 + index * 2.2).filter((at) => at < s[1]).map((at) => beam("cornerIron", [at, y - 0.75, 0.02], [at, y - drop - 0.05, out - 0.15], [0.035, 0.035])),
    ]),
  ];
}

export function bladePieces({ s, y, t: [near, far], name, thick = 0.2, truss = false }) {
  const face = (at, side) => signGrid(name, y.map((level) => (side > 0 ? [[at, level, far], [at, level, near]] : [[at, level, near], [at, level, far]])), [side, 0, 0]);
  const half = thick / 2;
  const levels = [y[0] + 0.08, (y[0] + y[1]) / 2, y[1] - 0.08];
  const step = near / K.trussBays;
  return [
    face(s + half + 0.006, 1),
    face(s - half - 0.006, -1),
    solid("cornerAlu", [s - half, s + half], y, [near, far]),
    ...(near > 0.15 ? levels.map((level) => solid("cornerIron", [s - 0.025, s + 0.025], [level - 0.025, level + 0.025], [0, near])) : []),
    ...fine(() => (truss ? Array.from({ length: K.trussBays }, (_, index) => beam("cornerIron", [s, levels[index % 2 ? 2 : 0], step * index], [s, levels[index % 2 ? 0 : 2], step * (index + 1)], [0.03, 0.03])) : [])),
  ];
}

export const boardPieces = ({ s, y, t, name, crop, rim }) => signBox(name, s, y, t, { crop, rim });

export function topPieces({ wall, wide: long, top, cap = wall, attic = null }) {
  return [
    lid("cornerGrey", [0, long], top - 0.45, [-K.deep, 0], 1),
    solid(cap, [0, long], [top - 0.02, top + 0.08], [-0.2, 0.06]),
    pane(wall, [0, long], [top - 0.45, top], -0.16),
    ...(attic ? [loft(attic.look, [[-K.deep, top + attic.high], [attic.out, top + attic.low], [attic.out, top + attic.low - 0.07], [-K.deep, top + attic.high - 0.07]], ([t, h]) => [0, h, t], ([t, h]) => [long, h, t]), pane(attic.wall, [0.1, long - 0.1], [top, top + attic.low + 0.1], -0.5)] : []),
  ];
}

export const endCheek = (wall, s, first, top, side) => [cheek(wall, s, [first, top], [-K.deep, 0], side), cheek(wall, s, [0, first], [-K.deep, -K.arcade.deep], side)];
const endPieces = ({ wall, wide: long, first, top }) => [...endCheek(wall, 0, first, top, -1), ...endCheek(wall, long, first, top, 1)];

export function frontPieces(front, seed) {
  return [...groundShops(front, seed), ...upperPieces(front, seed), ...topPieces(front), ...endPieces(front)];
}
