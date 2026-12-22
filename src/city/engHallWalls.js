// 規則見 docs/技術規範.md 第 9 節第 190 條「開間」：四面牆的直柱、窗下牆、窗、細遮陽板、氣窗、五樓板帶與退縮的一樓（數字在 engHallConfig.js）。
import { QUALITY } from "../quality.js";
import { ENG, ENG_COLORS } from "./engHallConfig.js";
import { faceOf, pickOf, quads, rangeOf, shareOf } from "./engHallParts.js";

const C = ENG_COLORS;
const { y: Y, out: OUT } = ENG;
const PANES = QUALITY.id === "low" ? 1 : ENG.panes;
const FULL = Object.freeze({ fullOnly: true });
const highTone = pickOf(C.high);
const clearTone = pickOf(C.clear);
const shopTone = pickOf(C.shop);
const topTone = pickOf(C.top);
const SOLID = Object.freeze({ slats: C.slatBack, plain: C.spandrel });

const raise = (base, [a, b]) => [a + base, b + base];

// 把相連、沒有特殊做法的開間併成一長條，水平構件整條畫。
function runsOf(count, skip) {
  return rangeOf(count).reduce((runs, bay) => {
    if (skip(bay)) return runs;
    const last = runs.at(-1);
    return last && last[1] === bay ? [...runs.slice(0, -1), [last[0], bay + 1]] : [...runs, [bay, bay + 1]];
  }, []);
}

function paneRow(face, [s0, s1], y, tone, seed, count = PANES) {
  const step = (s1 - s0) / count;
  return rangeOf(count).map((index) => face.pane([s0 + step * index, s0 + step * (index + 1)], y, OUT.glass, tone(seed + index * 0.7, y[0])));
}

function barsOf(face, [s0, s1], [y0, y1], count, t = OUT.glass + 0.03) {
  const step = (s1 - s0) / count;
  const half = ENG.bar / 2;
  return [
    ...rangeOf(count - 1).map((index) => face.pane([s0 + step * (index + 1) - half, s0 + step * (index + 1) + half], [y0, y1], t, C.frame)),
  ];
}

function coolers(face, [s0, s1], y, seed) {
  const { share, size: [width, height, deep], gap, lift } = ENG.cooler;
  if (shareOf(seed, y) > share) return [];
  const middle = (s0 + s1) / 2 + (shareOf(y, seed) - 0.5) * 1.2;
  const units = shareOf(seed + 3, y) > 0.45 ? [-gap / 2, gap / 2] : [0];
  return units.flatMap((shift) => {
    const span = [middle + shift - width / 2, middle + shift + width / 2];
    const box = [y - lift, y - lift + height];
    return [...face.fin(span, box, [0, deep], C.cooler), face.flat(span, box[1], [0, deep], C.cooler, 1), face.pane([span[0] + 0.06, span[0] + width * 0.62], [box[0] + 0.07, box[1] - 0.07], deep + 0.01, C.grille)];
  });
}

function storeyRow(face, wall, index) {
  const { bay, bays, base, kinds = {} } = wall;
  const floor = Y.floors[index] + base;
  const sill = floor + Y.sill;
  const slab = Y.slabs[index] + base;
  const special = (at) => Boolean(kinds[at]) && !(kinds[at] === "pink" && index < 2);
  const solid = runsOf(bays, special).flatMap(([a, b]) => [face.pane([a * bay, b * bay], [floor, sill], OUT.spandrel, C.spandrel), face.flat([a * bay, b * bay], sill, [OUT.glass, OUT.spandrel], C.rail, 1), ...face.ledge([a * bay, b * bay], [slab, slab + Y.slab], [OUT.glass, OUT.slab], C.slab, C.soffit)]);
  const open = rangeOf(bays).filter((at) => !special(at)).map((at) => ({ at, span: [at * bay + ENG.rib / 2, (at + 1) * bay - ENG.rib / 2] }));
  const glass = open.flatMap(({ at, span }) => [...paneRow(face, span, [sill, slab], highTone, at + index * 9 + wall.x), ...paneRow(face, span, [slab + Y.slab, Y.tops[index] + base], clearTone, at + index * 5, 1)]);
  const fine = open.flatMap(({ at, span }) => [...barsOf(face, span, [sill, slab], 4), ...coolers(face, span, sill, at + index * 13 + wall.z)]);
  return [quads([...solid, ...glass]), quads(fine, FULL)];
}

function specialBays(face, { bay, base, kinds = {} }) {
  const y = raise(base, [Y.canopy[1], Y.band[0]]);
  return Object.entries(kinds).flatMap(([key, kind]) => {
    const [s0, s1] = [Number(key) * bay, (Number(key) + 1) * bay];
    if (kind === "pink") return [quads([face.pane([s0, s1], raise(base, [Y.floors[2], Y.band[0]]), -0.02, C.pink)])];
    const back = quads([face.pane([s0, s1], y, kind === "slats" ? -0.1 : 0, SOLID[kind])]);
    if (kind === "plain") return [back, quads(Y.slabs.flatMap((slab) => face.ledge([s0, s1], raise(base, [slab, slab + Y.slab]), [0, OUT.slab], C.slab, C.soffit)))];
    const count = Math.round((s1 - s0) / ENG.slatPitch);
    const step = (s1 - s0) / count;
    const lines = Y.slabs.slice(0, 2).map((slab) => face.pane([s0, s1], raise(base, [slab, slab + 0.08]), 0.09, C.frame));
    return [back, quads([...rangeOf(count).map((index) => face.pane([s0 + step * index, s0 + step * (index + 0.58)], y, 0.06, C.slat)), ...lines])];
  });
}

function ribs(face, { bays, bay, base, top }) {
  const half = ENG.rib / 2;
  const spot = (index) => Math.min(bays * bay - half, Math.max(half, index * bay));
  const low = rangeOf(bays + 1).flatMap((index) => face.fin([spot(index) - half, spot(index) + half], raise(base, [Y.canopy[1], Y.band[0]]), [OUT.core, OUT.rib], C.rib));
  if (!top) return low;
  const thin = ENG.topRib / 2;
  return [...low, ...rangeOf(bays + 1).flatMap((index) => face.fin([spot(index) - thin, spot(index) + thin], raise(base, [Y.band[1], Y.head]), [OUT.core, OUT.topRib], C.rib))];
}

function crown(face, wall, full) {
  const { base, top, bays, bay } = wall;
  if (!top) return [quads(face.ledge(full, raise(base, [Y.band[0], Y.band[1] + 0.05]), [OUT.core, OUT.fascia], C.band, C.soffit))];
  const line = [0, bays * bay];
  const open = rangeOf(bays).map((at) => [at * bay + ENG.topRib / 2, (at + 1) * bay - ENG.topRib / 2]);
  return [
    quads([
      ...face.ledge(full, raise(base, Y.band), [OUT.core, OUT.band], C.band, C.soffit),
      face.pane(line, raise(base, [Y.band[1], Y.rail]), 0.12, C.rail),
      face.flat(line, Y.rail + base, [OUT.glass, 0.12], C.rail, 1),
      ...face.ledge(full, raise(base, [Y.head, Y.top]), [OUT.core, OUT.fascia], C.band, C.soffit),
      ...open.flatMap((span, at) => paneRow(face, span, raise(base, [Y.rail, Y.head]), topTone, at + wall.z)),
    ]),
    quads(open.flatMap((span) => [...barsOf(face, span, raise(base, [Y.rail, Y.head]), 4), face.pane(span, raise(base, [Y.rail + 1.35, Y.rail + 1.4]), OUT.glass + 0.03, C.frame)]), FULL),
  ];
}

function groundRow(face, wall) {
  const { bays, bay, base, gaps = [], grow } = wall;
  const t = OUT.ground;
  const ends = [grow[0] ? -t : 0, bays * bay - (grow[1] ? -t : 0)];
  const clip = ([a, b]) => [Math.max(a, ends[0]), Math.min(b, ends[1])];
  const open = rangeOf(bays).filter((at) => !gaps.includes(at)).map((at) => ({ at, span: clip([at * bay, (at + 1) * bay]) }));
  const low = base + ENG.dado;
  const head = base + Y.canopy[0];
  const walls = open.flatMap(({ at, span }) => {
    const half = (span[0] + span[1]) / 2;
    return [
      face.pane(span, [0, low], t, base ? C.base : C.dado),
      ...[[span[0], half], [half, span[1]]].map((part, index) => face.pane(part, [low, head], t, shopTone(at + index * 0.5, wall.x))),
    ];
  });
  const posts = rangeOf(bays + 1).map((index) => Math.min(ends[1] - 0.2, Math.max(ends[0] + 0.2, index * bay))).flatMap((s) => face.fin([s - 0.2, s + 0.2], [0, head], [t, t + 0.22], C.post));
  const fine = open.flatMap(({ span }) => [...barsOf(face, span, [low, head], 4, t + 0.03), face.pane(span, [head - 0.7, head - 0.64], t + 0.03, C.frame)]);
  return [quads([...walls, ...posts]), quads(fine, FULL)];
}

const soffitOf = (face, full, { base }) => quads([face.pane(full, raise(base, Y.canopy), OUT.band, C.band), face.flat(full, Y.canopy[1] + base, [0, OUT.band], C.band, 1), face.flat(full, Y.canopy[0] + base, [OUT.ground, OUT.band], C.soffit, -1)]);

export function hallWall(wall) {
  const face = faceOf(wall.side, wall);
  const length = wall.bays * wall.bay;
  const full = [wall.grow[0] ? -OUT.fascia : 0, length + (wall.grow[1] ? OUT.fascia : 0)];
  const ends = [face.cheek(full[0], raise(wall.base, Y.canopy), [OUT.core, OUT.band], C.band, -1), face.cheek(full[1], raise(wall.base, Y.canopy), [OUT.core, OUT.band], C.band, 1)];
  return [
    ...rangeOf(Y.floors.length).flatMap((index) => storeyRow(face, wall, index)),
    ...specialBays(face, wall),
    quads([...ribs(face, wall), ...ends]),
    ...crown(face, wall, full),
    ...groundRow(face, wall),
    soffitOf(face, full, wall),
  ];
}

export const hallWalls = () => ENG.walls.flatMap(hallWall);
