import { lathe, metricGrid, post } from "../city/landmarkParts.js";
import { FINE, GYM_DRUM, GYM_LOOKS } from "./gymHallConfig.js";
import { lerp, range } from "./gymSkin.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「東南圓筒」。
const [X, Z] = GYM_DRUM.at;

const ringLathe = (look, profile) => lathe(GYM_LOOKS[look], profile, [X, 0, Z], GYM_DRUM.sides);

function bandRing({ look, out, y: [low, high] }) {
  const radius = GYM_DRUM.radius + out;
  const inside = GYM_DRUM.radius - 1;
  const wall = ringLathe(look, [[radius, low], [radius, high]]);
  return out < 0 ? [wall] : [wall, ringLathe(look, [[inside, low], [radius, low]]), ringLathe(look, [[radius, high], [inside, high]])];
}

const onCircle = (angle, radius) => [X + Math.sin(angle) * radius, Z + Math.cos(angle) * radius];

export function drumColumns() {
  const { from, to, count, inset } = GYM_DRUM.columns;
  return range(count).map((index) => onCircle(lerp(from, to, index / (count - 1)), GYM_DRUM.radius - inset));
}

function bandBars({ out, y: [low, high], bars }) {
  if (!bars || !FINE) return [];
  const radius = GYM_DRUM.radius + out + 0.03;
  const count = Math.round((2 * Math.PI * radius) / bars);
  const half = 0.035 / radius;
  const upright = (angle) => metricGrid(GYM_LOOKS.mullion, [low, high].map((y) => [angle - half, angle + half].map((turn) => { const [x, z] = onCircle(turn, radius); return [x, y, z]; })), [Math.sin(angle), 0, Math.cos(angle)]);
  return range(count).map((index) => (index / count) * 2 * Math.PI).filter((angle) => Math.cos(angle) > -0.45).map(upright);
}

function plinth() {
  const { high, radius, steps, tread, look, sides } = GYM_DRUM.plinth;
  return range(steps).map((index) => post(GYM_LOOKS[look], radius + tread * index, (high * (steps - index)) / steps, [X, 0, Z], sides));
}

function podRings() {
  const { at: [x, z], radius, levels, rings, gap, height, segments, look } = GYM_DRUM.pods;
  const arc = range(segments + 1).map((index) => lerp(-0.6, Math.PI + 0.2, index / segments)).map((angle) => [x + Math.sin(angle) * radius, z + Math.cos(angle) * radius]);
  const ringAt = (y) => metricGrid(GYM_LOOKS[look], [arc.map(([px, pz]) => [px, y, pz]), arc.map(([px, pz]) => [px, y + height, pz])], [1, 0, 0]);
  return levels.flatMap((level) => range(rings).map((index) => ringAt(level + index * gap)));
}

export function drumPieces() {
  const { lobby, columns, radius, plinth: base, bands } = GYM_DRUM;
  const top = bands[bands.length - 1].y[1];
  return [
    ...bands.flatMap(bandRing),
    ...bands.flatMap(bandBars),
    post(GYM_LOOKS.roof, radius - 0.2, 0.2, [X, top - 0.4, Z], GYM_DRUM.sides),
    post(GYM_LOOKS.tan, radius - 0.2, 0.2, [X, bands[0].y[0], Z], GYM_DRUM.sides),
    post(GYM_LOOKS[lobby.look], lobby.radius, lobby.top - base.high, [X, base.high, Z], GYM_DRUM.sides),
    ...drumColumns().map(([x, z]) => post(GYM_LOOKS[columns.look], columns.radius, bands[0].y[0] - base.high, [x, base.high, z], 12)),
    ...plinth(),
    ...podRings(),
  ];
}
