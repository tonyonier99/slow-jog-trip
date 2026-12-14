import { GOTHIC_SHAPES } from "./landmarkGothicConfig.js";
import { lancet, wimperg } from "./landmarkGothicOpenings.js";
import { octagon, octagonFaces, parapet, pinnacle, placed, range } from "./landmarkGothicKit.js";
import { beam, box, post } from "./landmarkParts.js";

const T = GOTHIC_SHAPES.tower;
const EIGHTH = Math.PI / 8;
const TURN = Math.PI * 2;
const apothem = (radius) => radius * Math.cos(EIGHTH);
const around = (angle, distance, y = 0) => [T.x + Math.sin(angle) * distance, y, T.z + Math.cos(angle) * distance];

function faces() {
  const reach = apothem(T.radius);
  const side = 2 * T.radius * Math.sin(EIGHTH);
  return octagonFaces().flatMap((angle) => [
    ...placed(lancet(T.window), angle, around(angle, reach, T.window.y)),
    ...placed(wimperg(T.gable), angle, around(angle, reach, T.gable.y)),
    ...placed(parapet("carve", side), angle, around(angle, reach, T.top)),
  ]);
}

function corners() {
  return octagonFaces().flatMap((angle) => pinnacle("carve", around(angle + EIGHTH, T.radius, T.top)));
}

function stairTurret(angle) {
  const S = T.turret;
  const [x, , z] = around(angle, apothem(T.radius) + S.out);
  const height = S.top - T.base;
  const columns = range(S.colonnettes).map((index) => (index * TURN) / S.colonnettes);
  const treads = range(S.turns * S.steps + 1).map((index) => {
    const t = index / (S.turns * S.steps);
    const spin = t * S.turns * TURN;
    return [x + Math.sin(spin) * S.radius, T.base + t * height, z + Math.cos(spin) * S.radius];
  });
  return [
    post("sandstone", S.core, height, [x, T.base, z], 6),
    ...columns.map((spin) => post("carve", S.colonnette, height, [x + Math.sin(spin) * S.radius, T.base, z + Math.cos(spin) * S.radius], 4)),
    ...range(S.bands).map((index) => octagon("carve", S.radius + S.band, S.band, [x, T.base + ((index + 1) * height) / (S.bands + 1), z])),
    ...treads.slice(1).map((point, index) => beam("carve", treads[index], point, S.tread)),
    octagon("carve", S.radius + S.band, S.band, [x, S.top, z]),
    octagon("carve", S.radius, S.cap, [x, S.top, z], 0),
  ];
}

function spireLevel(index) {
  const S = T.spire;
  const share = index / (S.levels - 1);
  const radius = S.from + (S.to - S.from) * share;
  const rise = (S.top - S.base) / S.levels;
  const y = S.base + index * rise;
  const corners = octagonFaces().map((angle) => around(angle + EIGHTH, radius, y));
  const thick = S.post[0] + (S.post[1] - S.post[0]) * share;
  return [
    ...corners.flatMap(([x, , z]) => [
      post("carve", thick, rise * S.postShare, [x, y, z], 6),
      post("carve", thick * S.cap, rise * S.capRise, [x, y + rise * S.postShare, z], 6, 0),
    ]),
    ...corners.map((point, at) => beam("carve", point, corners[(at + 1) % corners.length], S.bar)),
  ];
}

function spire() {
  const S = T.spire;
  const L = T.lantern;
  const [crossWidth, crossHeight, crossArm, armAt] = L.cross;
  const peak = S.top + L.height + L.cap;
  return [
    octagon("sandstone", S.from * S.core, S.top - S.base, [T.x, S.base, T.z], 0),
    ...range(S.levels).flatMap(spireLevel),
    octagon("carve", L.radius, L.height, [T.x, S.top, T.z]),
    octagon("carve", L.radius, L.cap, [T.x, S.top + L.height, T.z], 0),
    box("gold", [crossWidth, crossHeight, crossWidth], [T.x, peak - crossWidth, T.z]),
    box("gold", [crossArm, crossWidth, crossWidth], [T.x, peak + crossHeight * armAt, T.z]),
  ];
}

export function northTower() {
  return [
    octagon("sandstone", T.radius, T.top - T.base, [T.x, T.base, T.z]),
    ...faces(),
    ...corners(),
    ...octagonFaces().filter((_, index) => index % 2 === 1).map((angle) => stairTurret(angle)).flat(),
    ...spire(),
  ];
}
