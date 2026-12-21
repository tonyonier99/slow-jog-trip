import * as THREE from "three";
import { box, disc, frustum, piece, posed, post } from "../city/landmarkParts.js";
import { RENYAN } from "./campusLookConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";
import { renyanNorth } from "./renyanNorth.js";
import { crownWidth, endHeight, renyanSouth } from "./renyanSouth.js";

const SIDES = Object.freeze([-1, 1]);
const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);

const T = RENYAN.trim;

function paneBox([w, h, d], [x, y, z], material = SKIN.pane) {
  const geometry = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
  const uv = geometry.getAttribute("uv");
  const seed = 1 + (Math.round(Math.abs(x * T.seed[0] + y * T.seed[1])) % T.seed[2]);
  for (let index = 0; index < uv.count; index += 1) uv.setX(index, uv.getX(index) * T.uvShrink + seed);
  return piece(material, geometry);
}

function zonesOf(width) {
  const { end, red, glass } = RENYAN.zones;
  const [e, r, g] = [width * end, width * red, width * glass];
  const half = width / 2;
  return { e, r, g, centre: width - 2 * (e + r + g), red: [half - e - r, half - e], glass: [half - e - r - g, half - e - r] };
}

function jambs(x, y, deep) {
  const { jambs: j, window: win } = RENYAN;
  return SIDES.map((side) => box(j.material, [j.width, win.height + 2 * j.over, deep + 2 * j.proud], [x + side * (win.width + j.width) / 2, y - j.over, 0]));
}

function punched(depth, [from, to], [low, high]) {
  const { floor, proud, window: win } = RENYAN;
  const span = to - from;
  const count = Math.max(1, Math.floor((span - win.edge) / win.pitch));
  const pitch = span / count;
  const tall = (high - low) * floor;
  const deep = depth + 2 * proud;
  const piers = range(0, count + 1).map((index) => {
    const wide = index === 0 || index === count ? (pitch - win.width) / 2 : pitch - win.width;
    const at = from + index * pitch + (index === 0 ? wide / 2 : index === count ? -wide / 2 : 0);
    return box(SKIN.brick, [wide, tall, deep], [at, low * floor, 0]);
  });
  const rows = range(low, high).flatMap((storey) => [
    box(SKIN.brick, [span, win.sill, deep], [(from + to) / 2, storey * floor, 0]),
    box(SKIN.brick, [span, floor - win.sill - win.height, deep], [(from + to) / 2, storey * floor + win.sill + win.height, 0]),
    ...range(0, count).flatMap((index) => [
      paneBox([win.width, win.height, depth + T.glassGap], [from + (index + 0.5) * pitch, storey * floor + win.sill, 0]),
      ...jambs(from + (index + 0.5) * pitch, storey * floor + win.sill, deep),
    ]),
  ]);
  return [...piers, ...rows];
}

function curtainBay(depth, [from, to]) {
  const { floor, glassStoreys: [low, high], curtain } = RENYAN;
  const [span, bottom, tall] = [to - from, low * floor, (high - low) * floor];
  const count = Math.max(1, Math.round(span / curtain.every));
  const mid = (from + to) / 2;
  return [
    box(SKIN.curtain, [span, tall, depth + T.curtainGap], [mid, bottom, 0]),
    ...range(1, count).map((index) => box(SKIN.cream, [curtain.mullion, tall, depth + 2 * curtain.proud * T.mullionShare], [from + (index * span) / count, bottom, 0])),
    ...SIDES.map((side) => box(SKIN.cream, [curtain.frame, tall, depth + 2 * curtain.proud], [mid + side * (span / 2 - curtain.frame / 2), bottom, 0])),
    box(SKIN.cream, [span, curtain.frame, depth + 2 * curtain.proud], [mid, bottom, 0]),
    box(SKIN.cream, [span, curtain.frame, depth + 2 * curtain.proud], [mid, bottom + tall - curtain.frame, 0]),
  ];
}

function endBay(depth, side, zones, height) {
  const { floor, base, endWindows: ew, endCorner, endRoof, proud } = RENYAN;
  const centre = side * (zones.red[1] + zones.e / 2);
  const outer = depth + 2 * (proud + T.endOut);
  const pairAt = (pair) => centre + ((pair + 0.5) / ew.pairs - 0.5) * zones.e;
  const panes = range(1, Math.round(height / floor)).flatMap((storey) => range(0, ew.pairs).flatMap((pair) =>
    SIDES.map((half) => paneBox([ew.width, ew.height, outer + T.paneProud], [pairAt(pair) + half * (ew.width + ew.gap) / 2, storey * floor + ew.sill, 0]))));
  return [
    box(SKIN.cream, [zones.e, height, outer], [centre, 0, 0]),
    box(SKIN.brick, [endCorner, height - base * floor, outer + T.corner], [side * (zones.red[1] + zones.e - endCorner / 2), base * floor, 0]),
    ...panes,
    frustum(endRoof.material, [zones.e + 2 * endRoof.eave, outer + 2 * endRoof.eave], [zones.e * T.roofTop[0], outer * T.roofTop[1]], endRoof.rise, [centre, height, 0]),
    box(RENYAN.endCornice.material, [zones.e + 2 * RENYAN.endCornice.out, RENYAN.endCornice.height, outer + 2 * RENYAN.endCornice.out], [centre, RENYAN.endCornice.storey * floor - RENYAN.endCornice.height, 0]),
  ];
}

// 見 docs/技術規範.md 第 9 節第 121 條「人言側牆」（沒設 low 照舊不畫）。
function lowPanes(brick, base, floor, low) {
  if (!low) return [];
  const pitch = brick / low.columns;
  return range(0, base).flatMap((storey) => range(0, low.columns).map((index) => paneBox([low.width, low.height, T.paneProud * 2], [-brick / 2 + (index + 0.5) * pitch, storey * floor + low.sill, 0])));
}

// 見 docs/技術規範.md 第 9 節第 74 條。
function endFace(depth, side, width, height) {
  const { floor, base, endWindows: ew, endFace: ef, proud } = RENYAN;
  const floors = Math.round(height / floor);
  const outer = depth + 2 * (proud + T.endOut);
  const brick = outer * ef.brickShare;
  const margin = (outer - brick) / 2;
  const pairs = range(ef.pairsFrom ?? 1, floors).flatMap((storey) => SIDES.flatMap((edge) => SIDES.map((half) =>
    paneBox([ew.width, ew.height, T.paneProud * 2], [edge * (brick / 2 + margin / 2) + half * (ew.width + ew.gap) / 2, storey * floor + ew.sill, 0]))));
  const strips = SIDES.map((edge) => box(SKIN.brick, [ef.strip, (floors - base) * floor, ef.stripProud * 2], [edge * (brick / 2 + margin - ef.strip / 2 - ef.stripInset), base * floor, 0]));
  return [...punched(0, [-brick / 2, brick / 2], [base, floors]), ...pairs, ...strips, ...lowPanes(brick, base, floor, ef.low)].map((item) => posed(item, { yaw: (side * Math.PI) / 2, at: [side * (width / 2), 0, 0] }));
}

function centreTower(depth, zones, height) {
  const { floor, base, glassStoreys, centre: c, proud } = RENYAN;
  const outer = depth + 2 * (proud + T.centreOut);
  const [top, foot, finTop] = [height + c.rise, base * floor, glassStoreys[1] * floor];
  const fins = range(0, c.fins).map((index) => box(SKIN.cream, [c.fin, finTop - foot, outer + 2 * c.proud], [((index + 0.5) / c.fins - 0.5) * (zones.centre - c.fin), foot, 0]));
  const lip = outer + 2 * c.proud + T.lip;
  const { oculus: o } = c;
  const crown = crownWidth(zones);
  return [
    box(SKIN.cream, [zones.centre, height - foot, outer], [0, foot, 0]),
    box(SKIN.cream, [crown, top - height, outer], [0, height, 0]),
    ...fins,
    ...loggia(c.loggia, crown, outer + 2 * c.proud, top - T.cap - c.loggia.height, -1),
    ...loggia(c.slots, zones.centre, outer, finTop + c.slots.gap, 1),
    box(SKIN.cream, [crown + T.capOver, T.cap, lip], [0, top - T.cap, 0]),
    frustum(SKIN.cream, [crown + T.capOver, lip], [T.ridge, lip], c.gable, [0, top, 0]),
    disc(o.rim, o.radius + o.ring, lip + T.oculusRing, [0, top + o.lift, 0], o.sides),
    disc(o.face, o.radius, lip + T.oculusFace, [0, top + o.lift, 0], o.sides),
  ];
}

function loggia(spec, wide, deep, bottom, sign) {
  const { height, openings, pier, proud, rail, railThick, material, railMaterial } = spec;
  const face = sign * (deep / 2 + T.loggiaGap);
  const front = face + (sign * proud) / 2;
  const pitch = (wide - pier) / openings;
  return [
    box(material, [wide - pier, height, T.loggiaGap * 2], [0, bottom, face]),
    ...range(0, openings + 1).map((index) => box(SKIN.cream, [pier, height, proud], [-wide / 2 + pier / 2 + index * pitch, bottom, front])),
    ...(rail > 0 ? [box(railMaterial, [wide - pier, railThick, railThick], [0, bottom + rail, front])] : []),
  ];
}

function podium(depth, zones) {
  const { floor, base, podium: p, proud } = RENYAN;
  const reach = zones.red[1];
  const count = Math.floor((2 * reach) / p.bay);
  const pitch = (2 * reach) / count;
  const bays = range(0, count).map((index) => -reach + (index + 0.5) * pitch);
  const tall = base * floor - 2 * p.from;
  return [
    box(SKIN.podium, [2 * reach, base * floor, depth + T.podiumSkin], [0, 0, 0]),
    ...range(0, count + 1).map((index) => box(SKIN.podium, [pitch - p.glass, base * floor, depth + 2 * proud], [-reach + index * pitch, 0, 0])),
    box(SKIN.podium, [2 * reach, p.from, depth + 2 * proud], [0, 0, 0]),
    box(SKIN.podium, [2 * reach, p.from + T.podiumHead, depth + 2 * proud], [0, base * floor - p.from - T.podiumHead, 0]),
    ...bays.flatMap((x) => [
      paneBox([p.glass, tall, depth + T.podiumGlass], [x, p.from, 0], SKIN.lobby),
      box(p.bandMaterial, [p.glass, p.band, depth + T.bandOut], [x, floor - p.band / 2, 0]),
    ]),
  ];
}

function roofKit(fit, height) {
  const { tanks: t, stairHouse: s, coping } = RENYAN;
  const tanks = range(0, t.count).map((index) => (index - (t.count - 1) / 2) * t.spacing + t.at * fit.width);
  return [
    box(SKIN.cream, [fit.width - 2 * fit.width * RENYAN.zones.end, coping.height, fit.depth + 2 * coping.out], [0, height, 0]),
    box("concrete", [t.spacing * t.count, t.plinth, t.radius * T.plinthWide], [t.at * fit.width, height, t.deep * fit.depth]),
    ...tanks.map((x) => post(t.material, t.radius, t.height, [x, height + t.plinth, t.deep * fit.depth], t.sides)),
    box(SKIN.cream, s.size, [s.at * fit.width, height, -t.deep * fit.depth]),
  ];
}

// 見 docs/技術規範.md 第 9 節第 175 條「人言端塔」：端塔降低時，紅磚核心只到紅磚翼外緣，端塔量體自己是實心（沒設 endDrop 照舊整寬）。
const coreWidth = (fit, zones) => (RENYAN.endDrop ? 2 * zones.red[1] : fit.width - T.coreInset);

export function renyanTower(fit) {
  const { floor, floors, base, glassStoreys } = RENYAN;
  const height = floors * floor;
  const ends = endHeight(height);
  const zones = zonesOf(fit.width);
  const wings = SIDES.flatMap((side) => {
    const red = side > 0 ? zones.red : [-zones.red[1], -zones.red[0]];
    const glass = side > 0 ? zones.glass : [-zones.glass[1], -zones.glass[0]];
    return [
      ...punched(fit.depth, red, [base, floors]),
      ...curtainBay(fit.depth, glass),
      ...punched(fit.depth, glass, [glassStoreys[1], floors]),
      ...endBay(fit.depth, side, zones, ends),
      ...endFace(fit.depth, side, fit.width, ends),
    ];
  });
  return [
    box(SKIN.brick, [coreWidth(fit, zones), height, fit.depth], [0, 0, 0]),
    ...podium(fit.depth, zones),
    ...wings,
    ...centreTower(fit.depth, zones, height),
    ...roofKit(fit, height),
    ...renyanSouth(fit, zones, paneBox),
    ...renyanNorth(fit, zones),
  ];
}
