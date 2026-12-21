import { beam, box, metricGrid, plate } from "../city/landmarkParts.js";
import { MURAL, STANDS } from "./venueKitConfig.js";
import { paintKey, TITLE } from "./venueMaterials.js";
import { campusDetail, campusUnderside } from "./standDetailCampus.js";
import { STAND_DETAIL } from "./standDetailConfig.js";
import { DRESS } from "./standDressConfig.js";
import { countyDetail } from "./standDetailCounty.js";
import { countyDress, rustRail } from "./standDressCounty.js";
import { campusBackWall, campusBase, campusFascia, campusFrontStairs, campusSeats, vomitories } from "./standDressCampus.js";

const HALF_TURN = Math.PI;
const SIDES = Object.freeze([-1, 1]);

const steps = (material, { length, rows, riser, base, tread }, centre) =>
  Array.from({ length: rows }, (_, index) => box(material, [length, base + (index + 1) * riser, tread], [centre, 0, index * tread + tread / 2]));

function slope([seat, shade], { length, rows, riser, base, tread }, centre) {
  const [left, right] = [centre - length / 2, centre + length / 2];
  const band = (material, from, to) =>
    metricGrid(material, [[[left, base + from * riser, from * tread], [right, base + from * riser, from * tread]], [[left, base + to * riser, to * tread], [right, base + to * riser, to * tread]]], [0, 1, -1]);
  return Array.from({ length: rows }, (_, index) => [band(seat, index, index + STANDS.seatShare), band(shade, index + STANDS.seatShare, index + 1)]).flat();
}

const shaded = (color) => paintKey(((((color >> 16) & 255) * STANDS.shade) << 16) | ((((color >> 8) & 255) * STANDS.shade) << 8) | ((color & 255) * STANDS.shade));

function railing(length, centre, level, depth) {
  const { height, bar, postEvery } = STANDS.rail;
  const posts = Math.max(2, Math.round(length / postEvery) + 1);
  return [
    box("white", [length, bar, bar], [centre, level + height, depth]),
    box("white", [length, bar, bar], [centre, level + height / 2, depth]),
    ...Array.from({ length: posts }, (_, index) => box("white", [bar, height, bar], [centre - length / 2 + (length * index) / (posts - 1), level, depth])),
  ];
}

const sideWall = (material, x, [frontHeight, backHeight], depth) =>
  metricGrid(material, [[[x, 0, 0], [x, 0, depth]], [[x, frontHeight, 0], [x, backHeight, depth]]], [Math.sign(x), 0, 0]);

const title = (text, { width, height, lift }, depth) => plate(`${TITLE}${text}`, [width, height], [0, lift, depth], HALF_TURN);

function taperedRib(material, x, { back, front, overhang, rib, ribFront }, depth) {
  const [half, top] = [rib[0] / 2, [[back, depth], [front, -overhang]]];
  const low = [[back - rib[1], depth], [front - ribFront, -overhang]];
  const side = (at) => metricGrid(material, [top.map(([y, z]) => [at, y, z]), low.map(([y, z]) => [at, y, z])], [Math.sign(at - x), 0, 0]);
  return [side(x - half), side(x + half), metricGrid(material, [low.map(([y, z]) => [x - half, y, z]), low.map(([y, z]) => [x + half, y, z])], [0, -1, 0])];
}

function campusRoof(style, centre, depth) {
  const { back, front, overhang, thick, ribEvery } = style.roof;
  const ribs = Math.round(centre / ribEvery);
  return [
    beam("roof", [0, back, depth], [0, front, -overhang], [centre + 2, thick]),
    ...Array.from({ length: ribs + 1 }, (_, index) => taperedRib(campusUnderside(), -centre / 2 + (centre * index) / ribs, style.roof, depth)).flat(),
  ];
}

function campus(spec) {
  const style = STANDS.campus;
  const shape = { rows: spec.rows, riser: style.riser, base: style.base, tread: STANDS.tread };
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  const wings = SIDES.flatMap((side) => {
    const x = side * (spec.centre / 2 + spec.wing / 2);
    return [
      ...slope(["terrace", "terraceShade"], { ...shape, length: spec.wing }, x),
      box("wallGrey", [spec.wing, top + STANDS.rail.height, 0.3], [x, 0, run + 0.15]),
      ...railing(spec.wing, x, style.base, -0.1),
      sideWall("wallGrey", side * (spec.centre / 2 + spec.wing), [style.base, top], run),
    ];
  });
  const columns = Math.round(spec.centre / style.columns.every);
  return [
    ...wings,
    ...slope(["terrace", "terraceShade"], { ...shape, length: spec.centre }, 0),
    box("beige", [spec.centre, style.centreWall, style.back], [0, 0, run + style.back / 2]),
    ...SIDES.map((side) => box("beige", [0.5, style.centreWall, run / 2], [(side * spec.centre) / 2, 0, run * 0.75])),
    ...Array.from({ length: columns + 1 }, (_, index) => box("wallGrey", [style.columns.size, style.roof.back, style.columns.size], [-spec.centre / 2 + (spec.centre * index) / columns, 0, run + style.columns.size / 2])),
    ...campusRoof(style, spec.centre, run + style.back),
    title(spec.title, style.banner, run - 0.05),
    ...campusDetail(spec),
    ...campusBase(spec),
    ...campusSeats(spec),
    ...vomitories(spec),
    ...campusFascia(spec),
    ...campusBackWall(spec),
    ...campusFrontStairs(spec),
  ];
}

function countyWing(spec, style, side) {
  const shape = { rows: spec.rows, riser: style.riser, base: style.base, tread: STANDS.tread };
  const run = spec.rows * STANDS.tread;
  const top = style.base + spec.rows * style.riser;
  const inner = side * (spec.centre / 2);
  const band = spec.wing / style.bands.length;
  const edge = (index) => inner + side * (spec.wing - band * index);
  return [
    ...style.bands.flatMap((color, index) => slope([paintKey(color), shaded(color)], { ...shape, length: band }, (edge(index) + edge(index + 1)) / 2)),
    box(STANDS.county.backWall, [spec.wing, top, 0.3], [inner + (side * spec.wing) / 2, 0, run + 0.15]),
    sideWall("wallGrey", inner + side * spec.wing, [style.base, top], run),
    ...rustRail([Math.min(inner, inner + side * spec.wing), Math.max(inner, inner + side * spec.wing)], style.base, -0.1),
  ];
}

function mural(from, to, depth) {
  const [low, high] = [MURAL.lift, MURAL.lift + MURAL.height];
  return metricGrid("mural", [[[from, low, depth], [to, low, depth]], [[from, high, depth], [to, high, depth]]], [0, 0, -1]);
}

function countyFront(spec, style) {
  const total = spec.centre + 2 * spec.wing;
  const { every, size, lift } = style.windows;
  const count = Math.floor(total / every);
  return [
    box("wallWhite", [total, style.base, 0.3], [0, 0, -0.15]),
    mural(-total / 2, total / 2, -0.31),
    ...Array.from({ length: count }, (_, index) => box("window", [size, size, 0.05], [-total / 2 + every * (index + 0.5), lift, -0.33])),
  ];
}

function deckBanner(text, { width, height, lift, x, ahead }, depth) {
  return plate(`${TITLE}${text}`, [width, height], [x, lift + height / 2, depth - ahead], HALF_TURN);
}

function blueFlight(style, rows, body) {
  const { riser, stair, stairSteps } = style.centre.seats;
  const flight = stairSteps * rows;
  const [rise, run] = [(body - style.base) / flight, (rows * STANDS.tread) / flight];
  const above = riser - rise + STAND_DETAIL.aisle.lift;
  return Array.from({ length: flight }, (_, index) => box("blueStep", [stair, style.base + (index + 1) * rise + above, run], [0, 0, (index + 0.5) * run]));
}

function centreSteps(spec, style, body) {
  const { riser, material } = style.centre.seats;
  const rows = Math.round((body - style.base) / riser);
  const seats = Array.from({ length: rows }, (_, index) => box(material, [spec.centre, (index + 1) * riser, STANDS.tread], [0, style.base, (index + 0.5) * STANDS.tread]));
  return { run: rows * STANDS.tread, pieces: [...seats, ...blueFlight(style, rows, body)] };
}

// 規則見 docs/技術規範.md 第 9 節第 131 條（endPosts）。
function roofEndPosts(spec, style) {
  if (!style.columns.endPosts) return [];
  const { height, span } = style.roof;
  const top = style.base + spec.rows * style.riser;
  const z = spec.rows * STANDS.tread - style.columns.inset;
  return [-1, 1].map((side) => box("column", [style.columns.size, height - top, style.columns.size], [side * (span / 2 - style.columns.inset), top, z]));
}

function countyCentre(spec, style) {
  const run = spec.rows * STANDS.tread;
  const { floors, floorHeight, depth, upperShare } = style.centre;
  const { height, thick, span, depth: roofDepth, overhang } = style.roof;
  const body = (floors - 1) * floorHeight;
  const corner = style.columns.inset;
  const steps = centreSteps(spec, style, body);
  const posts = [-1, 1].flatMap((side) => [corner, depth - corner].map((z) => box("column", [style.columns.size, height - body, style.columns.size], [side * (spec.centre / 2 - corner), body, run - depth + z])));
  return [
    ...roofEndPosts(spec, style),
    box("slab", [spec.centre, style.base, depth], [0, 0, run - depth / 2]),
    ...steps.pieces,
    box("slab", [spec.centre, body - style.base, run - steps.run], [0, style.base, (run + steps.run) / 2]),
    box("wallGrey", [spec.centre - 2 * corner, floorHeight, depth * upperShare], [0, body, run - (depth * upperShare) / 2]),
    ...posts,
    box(paintKey(STAND_DETAIL.county.truss.color), [span, thick, roofDepth], [0, height, run - roofDepth / 2 + STAND_DETAIL.county.roofLip - overhang / 2]),
    deckBanner(spec.title, style.banner, run - depth - DRESS.county.walkway.depth),
  ];
}

function county(spec) {
  const style = STANDS.county;
  return [...SIDES.flatMap((side) => countyWing(spec, style, side)), ...countyFront(spec, style), ...countyCentre(spec, style), ...countyDetail(spec), ...countyDress(spec)];
}

function terrace(spec) {
  const { tread, riser } = STANDS.terrace;
  return steps(paintKey(spec.color), { length: spec.length, rows: spec.rows, riser, base: 0, tread }, 0);
}

// 彎道看台背牆與兩端封板：規則見 docs/技術規範.md 第 9 節第 143 條。
function arcShell(arc, at) {
  const { tread, riser } = STANDS.terrace;
  const outer = arc.inner + arc.rows * tread;
  const height = arc.rows * riser;
  const color = shaded(arc.color);
  // 見 docs/技術規範.md 第 9 節第 160 條：arc.back 指定背牆材質（D14、D15 從路上看到的是水泥背牆）；沒設照舊用座位色。
  const wall = arc.back ?? color;
  const back = arc.stations.slice(1).map((to, index) => {
    const from = arc.stations[index];
    const [x, , z] = at(from, outer, 0);
    const [cx, , cz] = at(from, arc.inner, 0);
    return metricGrid(wall, [[at(from, outer, 0), at(to, outer, 0)], [at(from, outer, height), at(to, outer, height)]], [x - cx, 0, z - cz]);
  });
  const ends = [[arc.stations[0], -1], [arc.stations.at(-1), 1]].flatMap(([along, side]) => Array.from({ length: arc.rows }, (_, row) => {
    const [near, top] = [arc.inner + row * tread, (row + 1) * riser];
    const [ax, , az] = at(along, near, 0);
    const [bx, , bz] = at(along + side, near, 0);
    return metricGrid(color, [[at(along, near, 0), at(along, outer, 0)], [at(along, near, top), at(along, outer, top)]], [bx - ax, 0, bz - az]);
  }));
  return [...back, ...ends];
}

export function arcPieces(track, arc) {
  const { tread, riser } = STANDS.terrace;
  const [cx, cz] = track.world(0, 0);
  const at = (along, offset, level) => {
    const [x, z] = track.rib(along, offset);
    return [x, level, z];
  };
  return [...arcShell(arc, at), ...arc.stations.slice(1).flatMap((to, index) => {
    const from = arc.stations[index];
    const [x, , z] = at(from, arc.inner, 0);
    return Array.from({ length: arc.rows }, (_, row) => {
      const [near, far, top] = [arc.inner + row * tread, arc.inner + (row + 1) * tread, (row + 1) * riser];
      return [
        metricGrid(paintKey(arc.color), [[at(from, near, top), at(to, near, top)], [at(from, far, top), at(to, far, top)]], [0, 1, 0]),
        metricGrid(shaded(arc.color), [[at(from, near, top - riser), at(to, near, top - riser)], [at(from, near, top), at(to, near, top)]], [cx - x, 0, cz - z]),
      ];
    }).flat();
  })];
}

const STYLES = Object.freeze({ campus, county, terrace });

export const standPieces = (spec) => STYLES[spec.style](spec);
