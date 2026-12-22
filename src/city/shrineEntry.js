// 規則見 docs/技術規範.md 第 9 節第 174 條「第四輪」：主殿正面開間不等寬、右間內凹門廊、橫窗、彩繪額枋、密排彩色斗栱、右側白色斜欄。沒設定的項目不畫。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { box, post, posed } from "./landmarkParts.js";
import { steps } from "./landmarkRoof.js";

const BOTH = Object.freeze([-1, 1]);
const middleOf = ({ from, to }) => (from + to) / 2;

export const columnLines = (half) => P.columnShares.map((share) => share * half);

function doorway(bay, back, floor) {
  const E = P.entry;
  const middle = middleOf(bay);
  const leaf = (side) => box("doorRed", [E.leaf[0], E.leaf[1], E.leaf[2]], [middle + side * E.leafAt, floor, back + E.leaf[2]]);
  const posts = BOTH.map((side) => post("lacquer", P.column * E.innerPost, P.columnHeight, [middle + side * E.innerAt, floor, back + P.column], P.columnSides[0]));
  return [box("doorDark", [E.opening[0], E.opening[1], E.proud], [middle, floor, back + E.proud / 2]), ...BOTH.map(leaf), ...posts];
}

function wideWindow(bay, face, floor) {
  const { size: [width, height], sill, frame, proud } = P.entry.window;
  const middle = middleOf(bay);
  return [box("soffit", [width + frame * 2, height + frame * 2, proud], [middle, floor + sill - frame, face + proud / 2]), box("windowGold", [width, height, proud], [middle, floor + sill, face + proud])];
}

export function entryWalls([hx, hz], bays, floor, top) {
  const E = P.entry;
  const face = hz - E.wallBack;
  const back = hz - E.recess;
  const door = bays[E.bay];
  const deep = -(hz - P.column / 2);
  const slab = (from, to, front) => box("plaster", [to - from, top - floor, front - deep], [(from + to) / 2, floor, (front + deep) / 2]);
  const left = -hx + P.column / 2;
  return [slab(left, door.from, face), slab(door.from, hx - P.column / 2, back), ...doorway(door, back, floor), ...E.window.bays.flatMap((index) => wideWindow(bays[index], face, floor))];
}

const facesOf = ([hx, hz]) => [[hx, hz, 0], [hz, hx, Math.PI / 2], [hx, hz, Math.PI], [hz, hx, -Math.PI / 2]];
const aroundHall = (half, build) => facesOf(half).flatMap(([reach, out, yaw]) => build(reach, out).map((item) => posed(item, { yaw })));

export function paintedLintel(half, top) {
  const { height, depth, every, panel } = P.lintelPaint;
  return aroundHall(half, (reach, out) => {
    const count = Math.max(1, Math.round((reach * 2) / every));
    const width = (reach * 2) / count;
    const panels = steps(count - 1, -reach + width / 2, reach - width / 2).map((x) => box("plaster", [width * panel[0], height * panel[1], depth], [x, top - height * (1 + panel[1]) / 2, out + panel[2]]));
    return [box("lintelBlue", [reach * 2 + depth, height, depth], [0, top - height, out]), ...panels];
  });
}

function bracketSet(x, base, out, tall) {
  const S = P.bracketSets;
  const rise = (tall - S.drop) / S.tiers.length;
  return S.tiers.flatMap(([material, wide, reach], index) => [
    box(material, [S.arm, rise * S.fill, reach], [x, base + index * rise, out + reach / 2]),
    box(S.beads[index % S.beads.length], [wide, rise * S.bead, S.arm], [x, base + index * rise + rise * (S.fill - S.bead), out + reach]),
  ]);
}

export function bracketSets(half, base, tall) {
  const S = P.bracketSets;
  return aroundHall(half, (reach, out) => {
    const count = Math.max(1, Math.round((reach * 2) / S.every));
    return [box("bracketRed", [reach * 2 + S.back, tall, S.back], [0, base, out]), ...steps(count, -reach, reach).flatMap((x) => bracketSet(x, base, out + S.back / 2, tall))];
  });
}

export function sideBays([hx, hz], floor) {
  const S = P.sideBays;
  if (!S) return [];
  const lines = steps(S.count, -hz, hz);
  const [width, height] = S.window;
  return BOTH.flatMap((side) => [
    ...lines.slice(1, -1).map((z) => post("lacquer", P.column, P.columnHeight, [side * hx, floor, z], P.columnSides[0])),
    ...lines.slice(1, -1).flatMap((to, index) => {
      const middle = (lines[index] + to) / 2;
      const face = hx - P.column / 2;
      return [box("plaster", [S.proud, height + S.frame * 2, width + S.frame * 2], [side * (face + S.proud / 2), floor + S.sill - S.frame, middle]), box("doorDark", [S.proud, height, width], [side * (face + S.proud), floor + S.sill, middle])];
    }),
  ]);
}

export function risingWall([hx, hz], floor) {
  const W = P.risingWall;
  if (!W) return [];
  const tip = -Math.atan2(W.rise, W.run);
  const length = Math.hypot(W.run, W.rise);
  const slanted = (material, [tall, thick], lift) => posed(box(material, [thick, tall, length], [0, lift, 0]), { tip, yaw: Math.PI / 2, at: [hx + W.run / 2, floor + W.rise / 2, hz - W.inset] });
  const posts = steps(W.posts, 0, 1).map((t) => box("plaster", [W.post, W.height + W.below, W.post], [hx + W.run * t, floor + W.rise * t - W.below, hz - W.inset]));
  return [slanted("plaster", [W.below + W.body, W.thick], -W.below), slanted("plaster", [W.rail, W.thick], W.height - W.rail), ...posts];
}
