import * as THREE from "three";
import { box, disc, frustum, piece, post } from "../city/landmarkParts.js";
import { RENYAN } from "./campusLookConfig.js";
import { SKIN_KEYS as SKIN } from "./landmarkSkinConfig.js";

const SIDES = Object.freeze([-1, 1]);
const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);

const T = RENYAN.trim;

function paneBox([w, h, d], [x, y, z]) {
  const geometry = new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
  const uv = geometry.getAttribute("uv");
  const seed = 1 + (Math.round(Math.abs(x * T.seed[0] + y * T.seed[1])) % T.seed[2]);
  for (let index = 0; index < uv.count; index += 1) uv.setX(index, uv.getX(index) * T.uvShrink + seed);
  return piece(SKIN.pane, geometry);
}

function zonesOf(width) {
  const { end, red, glass } = RENYAN.zones;
  const [e, r, g] = [width * end, width * red, width * glass];
  const half = width / 2;
  return { e, r, g, centre: width - 2 * (e + r + g), red: [half - e - r, half - e], glass: [half - e - r - g, half - e - r] };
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
    ...range(0, count).map((index) => paneBox([win.width, win.height, depth + T.glassGap], [from + (index + 0.5) * pitch, storey * floor + win.sill, 0])),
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
  ];
}

function centreTower(depth, zones, height) {
  const { floor, base, centre: c, proud } = RENYAN;
  const outer = depth + 2 * (proud + T.centreOut);
  const top = height + c.rise;
  const fins = range(0, c.fins).map((index) => box(SKIN.cream, [c.fin, top - base * floor, outer + 2 * c.proud], [((index + 0.5) / c.fins - 0.5) * (zones.centre - c.fin), base * floor, 0]));
  const lip = outer + 2 * c.proud + T.lip;
  const { oculus: o } = c;
  return [
    box(SKIN.cream, [zones.centre, top, outer], [0, 0, 0]),
    ...fins,
    ...loggia(zones.centre, outer + 2 * c.proud, top - T.cap),
    box(SKIN.cream, [zones.centre + T.capOver, T.cap, lip], [0, top - T.cap, 0]),
    frustum(SKIN.cream, [zones.centre + T.capOver, lip], [T.ridge, lip], c.gable, [0, top, 0]),
    disc(o.rim, o.radius + o.ring, lip + T.oculusRing, [0, top + o.lift, 0], o.sides),
    disc(o.face, o.radius, lip + T.oculusFace, [0, top + o.lift, 0], o.sides),
  ];
}

function loggia(wide, deep, under) {
  const { height, openings, pier, proud, rail, railThick, material, railMaterial } = RENYAN.centre.loggia;
  const face = -deep / 2 - T.loggiaGap;
  const pitch = (wide - pier) / openings;
  const bottom = under - height;
  return [
    box(material, [wide - pier, height, T.loggiaGap * 2], [0, bottom, face]),
    ...range(0, openings + 1).map((index) => box(SKIN.cream, [pier, height, proud], [-wide / 2 + pier / 2 + index * pitch, bottom, face - proud / 2])),
    box(railMaterial, [wide - pier, railThick, railThick], [0, bottom + rail, face - proud / 2]),
  ];
}

function podium(depth, zones) {
  const { floor, base, podium: p, proud } = RENYAN;
  const reach = zones.red[1];
  const count = Math.floor((2 * reach) / p.bay);
  const pitch = (2 * reach) / count;
  const bays = range(0, count).map((index) => -reach + (index + 0.5) * pitch).filter((x) => Math.abs(x) > zones.centre / 2 + p.glass / 2);
  const tall = base * floor - 2 * p.from;
  return [
    box(SKIN.podium, [2 * reach, base * floor, depth + T.podiumSkin], [0, 0, 0]),
    ...range(0, count + 1).map((index) => box(SKIN.podium, [pitch - p.glass, base * floor, depth + 2 * proud], [-reach + index * pitch, 0, 0])),
    box(SKIN.podium, [2 * reach, p.from, depth + 2 * proud], [0, 0, 0]),
    box(SKIN.podium, [2 * reach, p.from + T.podiumHead, depth + 2 * proud], [0, base * floor - p.from - T.podiumHead, 0]),
    ...bays.flatMap((x) => [
      paneBox([p.glass, tall, depth + T.podiumGlass], [x, p.from, 0]),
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

export function renyanTower(fit) {
  const { floor, floors, base, glassStoreys } = RENYAN;
  const height = floors * floor;
  const zones = zonesOf(fit.width);
  const wings = SIDES.flatMap((side) => {
    const red = side > 0 ? zones.red : [-zones.red[1], -zones.red[0]];
    const glass = side > 0 ? zones.glass : [-zones.glass[1], -zones.glass[0]];
    return [
      ...punched(fit.depth, red, [base, floors]),
      ...curtainBay(fit.depth, glass),
      ...punched(fit.depth, glass, [glassStoreys[1], floors]),
      ...endBay(fit.depth, side, zones, height),
    ];
  });
  return [
    box(SKIN.brick, [fit.width - T.coreInset, height, fit.depth], [0, 0, 0]),
    ...podium(fit.depth, zones),
    ...wings,
    ...centreTower(fit.depth, zones, height),
    ...roofKit(fit, height),
  ];
}
