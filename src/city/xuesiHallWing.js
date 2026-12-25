import { XUESI_COLORS, XUESI_HALL } from "./xuesiHallConfig.js";
import { box, faceOf, floorAt, glazing, merge, pair, pane, railing, ribbon } from "./xuesiHallParts.js";

const H = XUESI_HALL;
const C = XUESI_COLORS;
const lifted = (floor, [low, high]) => pair(floor + low, floor + high);
const windowSpec = (pitch, salt, tones = C.glass, transom = 0) => ({ pitch, bar: 0.07, transom, tones, frame: C.frame, salt });
const lid = ([x0, x1], y, [z0, z1]) => ({ points: [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], normal: [0, 1, 0], color: C.roof });

function northWing() {
  const { x, z, bump, levels, roof, cap, slab, lowSlab, outer, inner, glass } = H.wingNorth;
  const storey = (level) => {
    const floor = floorAt(level);
    const rows = pair(floor + lowSlab, floor + H.floor.storey);
    return [
      ...ribbon(outer.slice(0, 2), inner.slice(0, 2), pair(floor, floor + lowSlab), C.band, C.soffit),
      ...ribbon(outer.slice(1), inner.slice(1), pair(floor, floor + slab), C.band, C.soffit),
      ...glass.flatMap((side, index) => glazing(faceOf("x", side.x, 1), side.span, rows, windowSpec(1.5, level + index * 9, C.glass, 0.72))),
    ];
  };
  return {
    boxes: [box(x, pair(4, roof), z, C.wall), box(bump.x, pair(4, roof), bump.z, C.wall)],
    quads: [...levels.flatMap(storey), ...ribbon(outer, inner, pair(roof, roof + cap), C.band, C.soffit), lid(x, roof + 0.04, z)],
  };
}

function storefront() {
  const { x, span, y, pitch, wall } = H.wingNorth.front;
  const east = faceOf("x", x, 1);
  return {
    boxes: [box(pair(x - 2.0, x), pair(0, floorAt(1)), pair(wall[0], span[1]), C.wall)],
    quads: glazing(east, span, y, windowSpec(pitch, 5, C.northGlass, 0.55)),
  };
}

function middle() {
  const { x, z, top, low, panel, pier, reveal } = H.wingMid;
  const lower = faceOf("x", low.x[1], 1);
  const east = faceOf("x", x[1], 1);
  return {
    boxes: [
      box(x, pair(4, top), z, C.wall),
      box(low.x, pair(0, low.top), pair(pier.z[1], low.z[1]), C.wall),
      box(low.x, pair(0, low.top), pair(low.z[0], pier.z[0]), C.shaft),
      box(pier.x, pier.y, pier.z, C.pier),
      box(pier.foot, pair(0, pier.y[0]), pier.z, C.pier),
    ],
    quads: [
      pane(east, panel.z, panel.y, 0.03, C.wallShade),
      pane(lower, pair(pier.z[1], low.z[1]), pair(low.top - reveal.drop, low.top), 0.03, C.reveal),
      lid(x, top + 0.04, z),
    ],
  };
}

function balconies() {
  const { levels, x, z, thick, window } = H.wingMid.balcony;
  const east = faceOf("x", x[0], 1);
  return {
    boxes: levels.map((level) => box(x, pair(floorAt(level) - thick, floorAt(level)), z, C.band)),
    quads: levels.flatMap((level) => glazing(east, window.span, lifted(floorAt(level), window.y), windowSpec(window.pitch, level, C.skyGlass, 0.75))),
  };
}

const around = ([x0, x1], [z0, z1]) => [pair(x0, z1), pair(x1, z1), pair(x1, z0), pair(x0, z0)];
const inset = ([a, b], by) => pair(a + by, b - by);

function trays() {
  const { levels, drop, x, z, thick, under, shaft } = H.trays;
  const plates = levels.map((level) => floorAt(level) - drop);
  return {
    boxes: [
      ...plates.map((y) => box(x, pair(y - thick, y), z, C.steel)),
      ...plates.map((y) => box(inset(x, 0.12), pair(y - thick - under, y - thick), inset(z, 0.12), C.shaft)),
      box(shaft.x, shaft.y, shaft.z, C.shaft),
    ],
  };
}

function railings() {
  const { balcony } = H.wingMid;
  const { levels, drop, x, z } = H.trays;
  const slats = Array.from({ length: H.trays.shaft.slats }, (_, index) => H.trays.shaft.y[0] + (index * (H.trays.shaft.y[1] - H.trays.shaft.y[0])) / H.trays.shaft.slats);
  const plants = balcony.levels.map((level) => box(pair(-233.55, -233.2), pair(floorAt(level), floorAt(level) + 0.5), pair(-54.6 + level * 0.5, -53.2 + level * 0.7), C.leaf));
  return merge(
    ...balcony.levels.map((level) => railing(around(pair(balcony.x[0], balcony.x[1] - 0.08), inset(balcony.z, 0.08)), floorAt(level), C.rail)),
    ...levels.map((level) => railing(around(pair(x[0], x[1] - 0.08), inset(z, 0.08)), floorAt(level) - drop, C.steel)),
    { boxes: plants, quads: slats.map((y) => pane(faceOf("x", H.trays.shaft.x[1], 1), H.trays.shaft.z, pair(y, y + H.trays.shaft.slat), 0.03, C.slat)) },
  );
}

function southBody() {
  const { x, z, top, tiles, bay } = H.wingSouth;
  const front = z[1] - tiles.thick;
  const slices = (depth, color) => [
    box(x, pair(bay.top, top), depth, color),
    box(pair(x[0], bay.x[0]), pair(0, bay.top), depth, color),
    box(pair(bay.x[1], x[1]), pair(0, bay.top), depth, color),
  ];
  return [...slices(pair(bay.back, front), C.wall), ...slices(pair(front, z[1]), C.tile), box(x, pair(0, top), pair(z[0], bay.back), C.wall)];
}

function tileLines(south) {
  const { x, top, tiles, bay } = H.wingSouth;
  const rows = Array.from({ length: Math.floor(top / tiles.every) }, (_, index) => tiles.every * (index + 1));
  const at = (span, y) => pane(south, span, pair(y - tiles.line, y), 0.01, C.tileLine);
  return rows.flatMap((y) => (y > bay.top ? [at(x, y)] : [at(pair(x[0], bay.x[0]), y), at(pair(bay.x[1], x[1]), y)]));
}

function southBlock() {
  const { x, z, top, coping, levels, window, lines, line } = H.wingSouth;
  const [east, south] = [faceOf("x", x[1], 1), faceOf("z", z[1], 1)];
  const rows = (level) => lifted(floorAt(level), window.y);
  const wide = ([a, b]) => pair(a - coping.reach, b + coping.reach);
  return {
    boxes: [...southBody(), box(wide(x), pair(top, top + coping.thick), wide(z), C.coping)],
    quads: [
      ...levels.flatMap((level) => glazing(east, window.east, rows(level), windowSpec(window.pitch, level, C.skyGlass))),
      ...levels.flatMap((level) => window.south.flatMap((span, index) => glazing(south, span, rows(level), windowSpec(window.pitch, level + index * 7, C.skyGlass)))),
      ...lines.map((y) => pane(east, z, pair(y, y + line), 0.01, C.joint)),
      ...tileLines(south),
    ],
  };
}

function canopy() {
  const { x, canopy: spec } = H.wingSouth;
  const [near, far] = [x[1], x[1] + spec.reach];
  const step = (spec.z[1] - spec.z[0]) / (spec.ribs - 1);
  const ribs = Array.from({ length: spec.ribs }, (_, index) => spec.z[0] + step * index);
  return {
    boxes: [
      box(pair(near, far), pair(spec.y, spec.y + spec.thick), spec.z, C.canopy),
      ...ribs.map((z) => box(pair(near, far - 0.1), pair(spec.y - spec.rib.drop, spec.y), pair(z - spec.rib.width / 2, z + spec.rib.width / 2), C.canopyRib)),
      box(pair(near, far), spec.beam, pair(spec.z[0] - 0.12, spec.z[0]), C.canopyEnd),
    ],
  };
}

function westFace() {
  const west = faceOf("x", H.west.x, -1);
  return { quads: H.west.bars.flatMap(({ z, levels }) => levels.flatMap((level) => glazing(west, z, lifted(floorAt(level), H.wingSouth.window.y), windowSpec(2.4, level, C.glass)))) };
}

export const wingMass = () => merge(northWing(), storefront(), middle(), balconies(), trays(), southBlock(), canopy(), westFace());
export const wingExtras = () => railings();
