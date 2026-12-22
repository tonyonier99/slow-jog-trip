// 規則見 docs/技術規範.md 第 9 節第 191 條：人文社會館、電子通訊館共用的帶窗、磚牆、簷口、陽台零件（館內座標與四邊形工具見 adminHallParts.js）。
import { boxQuads, coolerQuads, fine, mix, pair, pickFrom, range, steps, wallQuads } from "./adminHallParts.js";
import { TWIN, TWIN_COLORS } from "./twinHallsConfig.js";

const C = TWIN_COLORS;
const T = TWIN;

export const NORTH_TONE = Object.freeze({ wall: C.whiteNorth, brick: C.brickNorth, band: C.bandNorth, line: C.lineNorth, frame: C.frameNorth, plinth: C.plinthNorth });
export const LIT_TONE = Object.freeze({ wall: C.white, brick: C.brick, band: C.band, line: C.line, frame: C.frame, plinth: C.plinth });

export const storeyBase = (row) => T.raise + row * T.storey;
export const rowOf = (row, [low, high] = [T.sill, T.head]) => pair(storeyBase(row) + low, storeyBase(row) + high);
export const eaveOf = (storeys) => {
  const low = rowOf(storeys - 1)[1] + T.eave.gap;
  return pair(low, low + T.eave.high);
};
export const brickTopOf = (rows) => storeyBase(rows) + T.brickTop.share;

const outside = ([a, b], holes) => {
  const sorted = [...holes].sort((m, n) => m[0] - n[0]);
  return [a, ...sorted.map(([, end]) => end)].map((from, index) => pair(from, sorted[index]?.[0] ?? b)).filter(([from, to]) => to - from > 0.02);
};

// 紅磚牆上的白色細線：每層三道，碰到窗洞就斷開。
export function lineQuads(face, span, rows, holesAt, color) {
  return range(rows).flatMap((row) => T.lines.flatMap((share) => {
    const y = storeyBase(row) + share;
    return outside(span, holesAt(y)).map((part) => face.pane(part, [y - T.line / 2, y + T.line / 2], 0.02, color));
  }));
}

function stripDetail(face, marks, y, tone, salt, thick) {
  const { depth, panes, bar, transom } = T.window;
  const span = pair(marks[0], marks[marks.length - 1]);
  const mid = mix(y[0], y[1], transom);
  const cells = steps(marks).flatMap(([a, b], bay) => range(panes).map((index) => ({ at: pair(mix(a, b, index / panes), mix(a, b, (index + 1) / panes)), key: salt + bay * 2.9 + index })));
  const glass = cells.flatMap(({ at, key }) => [face.pane(at, [y[0], mid], 0.015 - depth, pickFrom(C.glass[0], key, y[0])), face.pane(at, [mid, y[1]], 0.015 - depth, pickFrom(C.glass[1], key, y[1]))]);
  const wide = thick ? T.window.thick : bar;
  const uprights = cells.filter((_, index) => index % panes !== 0).map(({ at: [s] }) => face.pane([s - wide / 2, s + wide / 2], y, thick ? -0.02 : 0.04 - depth, tone.frame));
  const rails = [y[0] + bar / 2, mid, y[1] - bar / 2].map((level) => face.pane(span, [level - bar / 2, level + bar / 2], 0.05 - depth, tone.frame));
  return fine([...glass, ...uprights, ...rails, face.lid(span, y[0], [-depth, 0], tone.wall, 1), face.lid(span, y[1], [-depth, 0], tone.wall, -1)]);
}

// 一整排帶窗：遠看是一片玻璃加每開間一根柱，走近才有分片、橫檔與窗台。
export function stripQuads(face, marks, y, tone, { salt = 0, thick = false } = {}) {
  const { depth, bay } = T.window;
  const span = pair(marks[0], marks[marks.length - 1]);
  const posts = marks.map((s) => face.pane([s - bay / 2, s + bay / 2], y, 0.01, tone.frame));
  return [face.pane(span, y, -depth, C.glass[0][0]), ...posts, ...stripDetail(face, marks, y, tone, salt, thick)];
}

// 小方窗（磚牆上的單窗）：一片玻璃加外框。
export function slotQuads(face, span, y, tone, depth = T.slot.depth, tints = C.small) {
  const { bar } = T.window;
  const mid = (span[0] + span[1]) / 2;
  return [
    face.pane(span, y, -depth, pickFrom(tints, span[0], y[0])),
    ...fine([
      ...[span[0] + bar / 2, mid, span[1] - bar / 2].map((s) => face.pane([s - bar / 2, s + bar / 2], y, 0.02 - depth, tone.frame)),
      ...[y[0] + bar / 2, y[1] - bar / 2].map((level) => face.pane(span, [level - bar / 2, level + bar / 2], 0.02 - depth, tone.frame)),
      face.lid(span, y[0], [-depth, 0], tone.line, 1), face.lid(span, y[1], [-depth, 0], tone.wall, -1),
      face.cheek(span[0], y, [-depth, 0], tone.wall, 1), face.cheek(span[1], y, [-depth, 0], tone.wall, -1),
    ]),
  ];
}

// 上白下磚的牆，holes 是每列的窗洞 [{ y, spans }]。
export function halfBrickWall(face, span, { rows, top, tone, windows }) {
  const brick = brickTopOf(rows);
  const parts = [{ y: pair(0, brick), color: tone.brick }, { y: pair(brick, top), color: tone.wall }];
  const inside = ({ y }, [low, high]) => y[0] >= low && y[1] <= high;
  const holesAt = (level) => windows.filter(({ y }) => level > y[0] && level < y[1]).flatMap(({ holes }) => holes);
  return [
    ...parts.flatMap(({ y, color }) => wallQuads(face, span, y, windows.filter((row) => inside(row, y)), color)),
    ...lineQuads(face, span, rows, holesAt, tone.line),
    face.pane(span, [brick, brick + T.line], 0.02, tone.line),
  ];
}

// 室外機：遠看只留正面一片，走近才有箱體側面與圓扇。
export function coolers(place, face, spots, marks) {
  const { size, gap, fan, drop } = T.cooler;
  return spots.flatMap(([row, bay]) => {
    const unit = coolerQuads(face, mix(marks[bay], marks[bay + 1], 0.3 + 0.1 * ((bay + row) % 4)), rowOf(row)[0] - drop, { size, gap: gap + 0.1, fan, color: C.cooler, dark: C.fan });
    const [front, ...rest] = unit.body;
    return [front, ...fine([...rest, ...unit.fan.spots.map((points) => ({ points: points.map(place.point), normal: front.normal, color: C.fan }))])];
  });
}

// 外挑簷板：四邊、底面、頂面。
export function slabQuads(place, [u0, u1], [v0, v1], [low, high]) {
  const [a, b, c, d] = [u0 - T.eave.out, u1 + T.eave.out, v0 - T.eave.out, v1 + T.eave.out];
  const box = boxQuads(place, [a, b], [low, high], [c, d], C.eave);
  const [, top, under, , , north] = box;
  return [...box.filter((item) => item !== top && item !== under && item !== north), { ...top, color: C.roof }, { ...under, color: C.soffit }, { ...north, color: C.eaveNorth }];
}

// 見第 191 條「端牆」：外挑陽台一疊、陽台後面的暗門洞、兩側的樓梯間窗。
export function endWall(face, { storeys, brickRows, depth, tone }) {
  const { span, out, y, groove, door, pole, count } = T.balcony;
  const top = eaveOf(storeys)[0];
  const windows = range(storeys).map((row) => ({ y: rowOf(row), holes: row < 2 ? [T.smallWindow, T.stairWindow] : [T.stairWindow] }));
  const decks = range(Math.min(count, storeys - 1)).flatMap((row) => {
    const [low, high] = [storeyBase(row) + y[0], storeyBase(row) + y[1]];
    return [
      ...face.block(span, [low, high], [0, out], C.panel),
      face.pane(span, [low + groove - 0.04, low + groove + 0.04], out + 0.01, C.dark),
      ...fine(face.block([span[1] - 0.25, span[1] - 0.25 + pole], [high, high + 0.7], [out - 0.2, out - 0.1], C.yellow)),
    ];
  });
  const doors = range(storeys).map((row) => {
    const low = row === 0 ? 0.1 : storeyBase(row - 1) + y[1];
    return face.pane(door, [low, Math.min(top - 0.3, storeyBase(row) + y[0])], 0.03, C.dark);
  });
  return [
    ...halfBrickWall(face, [0, depth], { rows: brickRows, top, tone, windows }),
    ...windows.flatMap(({ y: row, holes }) => holes.flatMap((hole) => slotQuads(face, hole, row, tone, T.window.depth, C.glass[1]))),
    ...doors,
    ...decks,
  ];
}
