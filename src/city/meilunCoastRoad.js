// 見 docs/技術規範.md 第 9 節第 163 條「193 縣道車道寬」。
const point = (x, z) => Object.freeze([x, z]);

const LINE = Object.freeze([point(350, -289.1), point(334.4, -273.1), point(313.7, -248.4), point(230.3, -158.2), point(-33.7, 125.6)]);
const LANE_WIDTH = 4.5;
const SHIFT = 1.5;
const PARK_SIDE = point(0.7322, 0.6811);
const CORE_HALF = 0.6;
const FADE = 0.3;

export const COAST_SHIFT = point(PARK_SIDE[0] * SHIFT, PARK_SIDE[1] * SHIFT);

function stripOf([ax, az], [bx, bz]) {
  const length = Math.hypot(bx - ax, bz - az);
  const [nx, nz] = [(-(bz - az) / length) * CORE_HALF, ((bx - ax) / length) * CORE_HALF];
  return Object.freeze([point(ax + nx, az + nz), point(bx + nx, bz + nz), point(bx - nx, bz - nz), point(ax - nx, az - nz)]);
}

export const COAST_ROAD_WIDTHS = Object.freeze([Object.freeze({ start: LINE[0], next: LINE[1], laneWidth: LANE_WIDTH })]);

export const COAST_ROAD_MOVES = Object.freeze([Object.freeze({ by: COAST_SHIFT, fade: FADE, cores: Object.freeze(LINE.slice(1).map((end, index) => stripOf(LINE[index], end))) })]);

export const movedNode = ([x, z]) => point(Math.round((x + COAST_SHIFT[0]) * 100) / 100, Math.round((z + COAST_SHIFT[1]) * 100) / 100);
