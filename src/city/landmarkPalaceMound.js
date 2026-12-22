// 規則見 docs/技術規範.md 第 9 節第 102、106 條：台基做成草坡（四面斜坡、頂上一圈白色壓邊、坡面有起伏），正面一道白色石階、兩側白色立柱欄杆。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { moundReach, moundToe } from "./landmarkPalaceFootprint.js";
import { box, metricGrid, posed } from "./landmarkParts.js";
import { stairs } from "./landmarkTimber.js";

const corner = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

const hash = (i, j, seed) => {
  const n = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const smooth = (t) => t * t * (3 - 2 * t);

function valueNoise(x, z, seed) {
  const [i, j] = [Math.floor(x), Math.floor(z)];
  const [u, v] = [smooth(x - i), smooth(z - j)];
  const top = hash(i, j, seed) + (hash(i + 1, j, seed) - hash(i, j, seed)) * u;
  const bottom = hash(i, j + 1, seed) + (hash(i + 1, j + 1, seed) - hash(i, j + 1, seed)) * u;
  return (top + (bottom - top) * v) * 2 - 1;
}

// relief.noise：不規則起伏（幾層雜訊疊加）；沒設定照舊用 waves 的正弦乘積（見 docs/技術規範.md 第 9 節第 111 條）。
function swell([x, z], R) {
  if (!R.noise) return R.waves.reduce((sum, [kx, kz, phase]) => sum * Math.sin(x * kx + z * kz + phase), R.height);
  return R.noise.layers.reduce((sum, [size, weight], index) => sum + weight * valueNoise(x / size, z / size, R.noise.seed + index), 0) * R.height;
}

// skirt：坡底多一圈藏在矮牆後面、往下到牆腳的邊，整片坡才會跟台基用同一個底高（見 docs/技術規範.md 第 9 節第 116 條）。
function tucked(points, low) {
  const tuck = P.mound.plinth.tuck;
  const skirt = points[0].map((point, col) => {
    const [x, , z] = mix(point, points[1][col], tuck / Math.max(span(point, points[1][col]), tuck));
    return [x, low, z];
  });
  return [skirt, ...points];
}

function rolling(material, bottom, top, facing, skirt) {
  const R = P.mound.relief;
  const cols = Math.max(1, Math.round(Math.max(span(...bottom), span(...top)) / R.cell));
  const rows = Math.max(1, Math.round(span(bottom[0], top[0]) / R.cell));
  const points = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: cols + 1 }, (_, col) => {
      const point = mix(mix(bottom[0], bottom[1], col / cols), mix(top[0], top[1], col / cols), row / rows);
      const inner = row > 0 && row < rows && col > 0 && col < cols;
      return inner ? [point[0], point[1] + swell([point[0], point[2]], R), point[2]] : point;
    }),
  );
  return metricGrid(material, skirt === undefined ? points : tucked(points, skirt), facing);
}

// mound.plinth：坡腳先立一道矮擋土牆，坡從牆頂開始（見 docs/技術規範.md 第 9 節第 111 條）；沒設定照舊整面草坡落地。
function footWall(bottom, low, facing) {
  const W = P.mound.plinth;
  if (!W) return { from: low, parts: [] };
  const wall = metricGrid(P.paint[W.paint], [bottom.map((point) => corner(point, low)), bottom.map((point) => corner(point, W.height))], facing);
  return { from: W.height, parts: [wall], skirt: low };
}

// stairs.at：石階離正中多遠（見 docs/技術規範.md 第 9 節第 174 條「第四輪」）；沒設照舊在正中。
function slopes(material, [hx, hz], { left, right, back, front, foot }, [low, high], [from, to]) {
  const face = (bottom, top, facing) => {
    const { from, parts, skirt } = footWall(bottom, low, facing);
    return [...parts, rolling(material, bottom.map((point) => corner(point, from)), top.map((point) => corner(point, high)), facing, skirt)];
  };
  return [
    face([[right, -back], [-left, -back]], [[hx, -hz], [-hx, -hz]], [0, 0.5, -1]),
    face([[-left, -back], [-foot, front]], [[-hx, -hz], [-hx, hz]], [-1, 0.5, 0]),
    face([[foot, front], [right, -back]], [[hx, hz], [hx, -hz]], [1, 0.5, 0]),
    face([[-foot, front], [from, front]], [[-hx, hz], [from, hz]], [0, 0.5, 1]),
    face([[to, front], [foot, front]], [[to, hz], [hx, hz]], [0, 0.5, 1]),
  ].flat();
}

// balustrade.panel：柱間加一片斜的實心欄板（見 docs/技術規範.md 第 9 節第 135 條）；沒設定照舊只有柱與扶手。
function balustrade(M, floor, front, reach) {
  const B = M.balustrade;
  const count = Math.max(1, Math.round(reach / B.spacing));
  const posts = Array.from({ length: count + 1 }, (_, index) => index / count).map((t) => box(P.paint.base, [B.post, B.height + B.slack, B.post], [0, floor * (1 - t) - B.slack, front + reach * t]));
  const rail = (height) => posed(box(P.paint.base, [B.rail[0], B.rail[1], Math.hypot(reach, floor)], [0, height - B.rail[1] / 2, 0]), { tip: Math.atan2(floor, reach), at: [0, floor / 2, front + reach / 2] });
  const panel = B.panel ? [posed(box(P.paint.base, [B.panel[0], B.panel[1], Math.hypot(reach, floor)], [0, B.panel[2], 0]), { tip: Math.atan2(floor, reach), at: [0, floor / 2, front + reach / 2] })] : [];
  const side = moundOpening(M) / 2 - B.post / 2;
  return [-1, 1].flatMap((sign) => [...posts, ...B.rails.map(rail), ...panel].map((item) => posed(item, { at: [sign * side, 0, 0] })));
}

// mound.ramp：中央御路＋左右白色矮牆，兩側各一道石階（見 docs/技術規範.md 第 9 節第 120 條）；沒設定照舊只有一道石階。
const rampSpan = (M) => (M.ramp ? M.ramp.width + 2 * M.ramp.parapet[0] : 0);

export function moundOpening(M) {
  return rampSpan(M) + (M.ramp ? 2 : 1) * M.stairs.width + 2 * M.balustrade.post;
}

function sloped(material, [width, height, x], floor, front, reach) {
  const length = Math.hypot(reach, floor);
  return posed(box(material, [width, height, length], [0, -height / 2, 0]), { tip: Math.atan2(floor, reach), at: [x, floor / 2, front + reach / 2] });
}

// mound.landing：台階分上下兩段，中間一塊平台；上段整個開口寬、兩側欄杆，下段是御路＋兩道石階、外側實心白牆 mound.cheek（見 docs/技術規範.md 第 9 節第 126 條）。
function cheekWall(M, x, high, from, reach) {
  const { thick, rise } = M.cheek;
  const [length, tall] = [Math.hypot(reach, high), high + rise];
  return posed(box(P.paint.base, [thick, tall, length], [0, rise - tall, 0]), { tip: Math.atan2(high, reach), at: [x, high / 2, from + reach / 2] });
}

function lowerFlight(M, high, from, steps) {
  const R = M.ramp;
  const reach = (M.stairs.steps - M.landing.steps) * M.stairs.run;
  const [wall, rise] = R.parapet;
  const edge = R.width / 2 + wall / 2;
  const sideAt = rampSpan(M) / 2 + M.stairs.width / 2;
  const outer = moundOpening(M) / 2 - M.cheek.thick / 2;
  return [
    sloped(P.paint[R.paint], [R.width, R.thick, 0], high, from, reach),
    ...[-1, 1].map((sign) => sloped(P.paint.base, [wall, R.thick + rise * 2, sign * edge], high, from, reach)),
    ...[-1, 1].flatMap((sign) => steps.map((item) => posed(item, { at: [sign * sideAt, 0, 0] }))),
    ...[-1, 1].map((sign) => cheekWall(M, sign * outer, high, from, reach)),
  ];
}

function landed(M, floor, front) {
  const { steps: count, run, width } = M.stairs;
  const upper = M.landing.steps;
  const depth = M.landing.depth;
  const span = rampSpan(M) + 2 * width;
  const heightOf = (step) => (floor * (count - step + 1)) / (count + 1);
  const high = heightOf(upper + 1);
  const from = front + upper * run + depth;
  const top = Array.from({ length: upper }, (_, index) => box(P.paint.base, [span, heightOf(index + 1), run], [0, 0, front + run * (index + 0.5)]));
  const low = Array.from({ length: count - upper }, (_, index) => box(P.paint.base, [width, heightOf(upper + index + 1), run], [0, 0, from + run * (index + 0.5)]));
  const rails = balustrade(M, floor - high, front, upper * run).map((item) => posed(item, { at: [0, high, 0] }));
  return [...top, box(P.paint.base, [span, high, depth], [0, 0, from - depth / 2]), ...lowerFlight(M, high, from, low), ...rails];
}

function flights(M, floor, front) {
  if (M.landing && M.ramp) return landed(M, floor, front);
  const flight = stairs(P.paint.base, M.stairs, floor, front);
  if (!M.ramp) return flight;
  const R = M.ramp;
  const reach = moundReach(M);
  const [wall, rise] = R.parapet;
  const edge = R.width / 2 + wall / 2;
  const sideAt = rampSpan(M) / 2 + M.stairs.width / 2;
  return [
    sloped(P.paint[R.paint], [R.width, R.thick, 0], floor, front, reach),
    ...[-1, 1].map((sign) => sloped(P.paint.base, [wall, R.thick + rise * 2, sign * edge], floor, front, reach)),
    ...[-1, 1].flatMap((sign) => flight.map((item) => posed(item, { at: [sign * sideAt, 0, 0] }))),
  ];
}

// mound.side：台基側面一道窄石階（見 docs/技術規範.md 第 9 節第 174 條）；沒設定不畫。
function sideFlight(M, [hx], floor) {
  const S = M.side;
  if (!S) return [];
  return stairs(P.paint[S.paint] ?? P.paint.base, S, floor, 0).map((item) => posed(item, { yaw: (S.sign * Math.PI) / 2, at: [S.sign * hx, 0, S.at] }));
}

export function mound(platform, floor) {
  const M = P.mound;
  const { top, base } = moundToe(platform, floor);
  const [at, gap] = [M.stairs.at ?? 0, moundOpening(M) / 2];
  const beside = (items) => (at === 0 ? items : items.map((item) => posed(item, { at: [at, 0, 0] })));
  return [
    box(P.paint.base, [platform[0] * 2, M.curb, platform[1] * 2], [0, top, 0]),
    ...slopes(P.paint.mound, platform, base, [-M.sink, top], [at - gap, at + gap]),
    ...beside(flights(M, floor, platform[1])),
    ...sideFlight(M, platform, floor),
    ...(M.landing ? [] : beside(balustrade(M, floor, platform[1], moundReach(M)))),
  ];
}
