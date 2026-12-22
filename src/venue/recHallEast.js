import { beam, box } from "../city/landmarkParts.js";
import { R, SKIN, bars, facePoint, faceBox, rows, spans, steps } from "./recHallKit.js";
import { upperWall } from "./recHallFaces.js";

// 見 docs/技術規範.md 第 9 節第 177 條「育樂館專屬建模」（東面、三層南段、西側戶外梯）。
const [WIDE] = R.size;
const shifted = (t, back) => [back + t[0], back + t[1]];

export function eastPieces() {
  const { back, span, glass, every, bar, transom, pier } = R.east;
  const front = shifted([SKIN, SKIN + 0.05], back);
  return [
    faceBox("east", "recTeal", span, glass, shifted([0, SKIN], back)),
    ...bars("east", "recDoor", span, glass, front, every / 2, bar),
    ...rows("east", "recDoor", span, [glass[0], transom, glass[1]], front, bar),
    ...steps(span, every * 2).map((s) => faceBox("east", "recPier", [s - pier.wide / 2, s + pier.wide / 2], [0, pier.top], shifted([0, pier.out], back))),
    ...upperWall("east"),
  ];
}

function southBay(face, [a, b], { window: y, pier }) {
  const { back, pierShift, pierWide, door, window: { inset, every, bar } } = R.south;
  const [w0, w1] = [a + inset[0], Math.max(a + inset[0] + every, b - inset[1])];
  const front = shifted([SKIN, SKIN + 0.05], back);
  return [
    faceBox(face, "recGlass", [w0, w1], y, shifted([0, SKIN], back)),
    ...bars(face, "recFrame", [w0, w1], y, front, every, bar),
    faceBox(face, "recCream", [b - pierShift - pierWide / 2, b - pierShift + pierWide / 2], pier, shifted([0, 0.5], back)),
    ...(b - a > door[1] ? [faceBox(face, "recDark", [a + door[0], a + door[1]], [pier[0], y[1] - 0.2], shifted([0, SKIN], back))] : []),
  ];
}

function southFace(face) {
  const { span, fascia, column, levels, back } = R.south;
  const gallery = R.galleries.find((item) => item.face === face && item.span[0] === span[0]);
  const cuts = [span[0], ...gallery.joints, span[1]];
  const half = column.wide / 2;
  return [
    ...levels.flatMap((level) => spans(cuts).flatMap((bay) => southBay(face, bay, level))),
    faceBox(face, gallery.look, span, fascia.y, [back, 0.05]),
    faceBox(face, "recEave", span, [fascia.y[1], fascia.y[1] + fascia.lip / 2], [back, fascia.lip]),
    ...gallery.joints.map((s) => faceBox(face, "recFin", [s - half, s + half], [column.y[0], fascia.y[1]], [0.12 - column.deep, 0.12])),
  ];
}

function southEnds() {
  const { span, back, endWall, roof } = R.south;
  const caps = ["west", "east"].flatMap((face) => [[span[0], span[0] + endWall], [span[1] - endWall, span[1]]].map((s) => faceBox(face, "recFin", s, [s[0] === span[0] ? 7.45 : 0, roof.y[0]], [back, 0])));
  return [...caps, box("recSteel", [WIDE + roof.over * 2, roof.y[1] - roof.y[0], span[1] - span[0] + roof.over], [WIDE / 2, roof.y[0], (span[0] + span[1]) / 2])];
}

export const southPieces = () => [...southFace("west"), ...southFace("east"), ...southEnds(), ...plainPieces()];

function plainPieces() {
  const { levels, window, every, wide } = R.plain;
  const centres = steps([every / 2 + R.south.pierShift, WIDE - every / 2 - R.south.pierShift], every);
  return [faceBox("south", "recWall", [0, WIDE], [0, R.south.roof.y[0]], [-0.3, 0]), ...levels.flatMap((level) => centres.map((s) => faceBox("south", "recGlass", [s - wide / 2, s + wide / 2], [level + window[0], level + window[1]], [0, SKIN])))];
}

export function stairPieces() {
  const { t, s: [s0, s1], top, steps: count, stringer, rail, rails, landing, screen, leg } = R.westStair;
  const run = (s1 - s0) / count;
  const treads = Array.from({ length: count }, (_, index) => faceBox("west", "recConcrete", [s0 + index * run, s0 + (index + 1) * run + 0.04], [((index + 1) * top) / count - 0.07, ((index + 1) * top) / count], t));
  const line = (at, look, lift, size) => {
    const [x, z0] = facePoint("west", s0, at);
    return beam(look, [x, lift, z0], [x, top + lift, z0 + s1 - s0], size);
  };
  const sides = t.flatMap((at) => [line(at, "recSteel", -stringer / 2, [0.08, stringer]), ...steps([rail / rails, rail], rail / rails).map((lift) => line(at, "recBoard", lift, [0.05, 0.05]))]);
  return [...treads, ...sides, faceBox("west", "recSoffit", landing, [top - 0.2, top], [0, t[1]]), faceBox("west", "recBand", landing, [top, top + screen], [t[1] - 0.06, t[1]]), faceBox("west", "recConcrete", [landing[1] - leg, landing[1]], [0, top - 0.2], [t[1] - leg, t[1]])];
}

