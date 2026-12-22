// 規則見 docs/技術規範.md 第 9 節第 136 條「人言下沉廣場」：抬高的廣場平台（矩形、四邊可各開台階口）。不引入 three。
const SIDES = Object.freeze({
  south: Object.freeze({ axis: "x", out: [0, 1], edge: ([, , , south]) => south }),
  north: Object.freeze({ axis: "x", out: [0, -1], edge: ([, north]) => north }),
  west: Object.freeze({ axis: "z", out: [-1, 0], edge: ([west]) => west }),
  east: Object.freeze({ axis: "z", out: [1, 0], edge: ([, , east]) => east }),
});

export const sideOf = (name) => SIDES[name];

export function daisRing({ rect: [west, north, east, south] }) {
  return [[west, north], [east, north], [east, south], [west, south]];
}

export function stairDepth(dais) {
  return (dais.height / dais.stair.rise) * dais.stair.run;
}

const spanOn = (side, along, across) => (SIDES[side].axis === "x" ? [along, across] : [across, along]);

export function stairFrame(dais, { side, span: [from, to] }) {
  const { out, edge } = SIDES[side];
  const line = edge(dais.rect);
  const depth = stairDepth(dais);
  const outward = out[0] + out[1];
  const centre = spanOn(side, (from + to) / 2, line + (outward * depth) / 2);
  return { centre, half: (to - from) / 2, depth, out };
}

// gaps：沒有台階、只留缺口（接斜坡）的一段，沒設照舊。見 docs/技術規範.md 第 9 節第 175 條「第三輪：前廣場」。
function openings(dais, side) {
  return [...dais.stairs, ...(dais.gaps ?? [])].filter((stair) => stair.side === side).map(({ span }) => span).sort((a, b) => a[0] - b[0]);
}

export function wallRuns(dais, side) {
  const [west, north, east, south] = dais.rect;
  const [low, high] = SIDES[side].axis === "x" ? [west, east] : [north, south];
  const cuts = openings(dais, side);
  const ends = [low, ...cuts.flat(), high];
  return Array.from({ length: cuts.length + 1 }, (_, index) => [ends[index * 2], ends[index * 2 + 1]]).filter(([a, b]) => b - a > 0.01);
}

export const runLine = (dais, side, [a, b]) => {
  const line = SIDES[side].edge(dais.rect);
  return [spanOn(side, a, line), spanOn(side, b, line)];
};

const pad = (at, yaw, xs, zs, low, high, steps, lowSide) => Object.freeze({ at: Object.freeze(at), yaw, x: Object.freeze(xs), z: Object.freeze(zs), low, high, steps, lowSide });

function stairPad(dais, stair) {
  const { centre, half, depth, out } = stairFrame(dais, stair);
  const steps = Math.round(dais.height / dais.stair.rise);
  if (SIDES[stair.side].axis === "x") return pad(centre, 0, [-half, half], [-depth / 2, depth / 2], 0, dais.height, steps, out[1]);
  return pad(centre, Math.PI / 2, [-half, half], [-depth / 2, depth / 2], 0, dais.height, steps, out[0]);
}

export function daisPads(dais) {
  const [west, north, east, south] = dais.rect;
  const top = pad([(west + east) / 2, (north + south) / 2], 0, [(west - east) / 2, (east - west) / 2], [(north - south) / 2, (south - north) / 2], dais.height, dais.height, 0, 1);
  return [...dais.stairs.map((stair) => stairPad(dais, stair)), top];
}

function cheekLines(dais, stair) {
  const { depth, out } = stairFrame(dais, stair);
  const line = SIDES[stair.side].edge(dais.rect);
  const reach = line + (out[0] + out[1]) * depth;
  return stair.span.map((along) => [spanOn(stair.side, along, line), spanOn(stair.side, along, reach)]);
}

export function daisEdges(dais) {
  const walls = dais.walled.flatMap((side) => wallRuns(dais, side).map((run) => runLine(dais, side, run)));
  return [...walls, ...dais.stairs.flatMap((stair) => cheekLines(dais, stair))];
}
