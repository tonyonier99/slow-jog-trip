import { post } from "../city/landmarkParts.js";
import { FINE, GYM_BULGE as B, GYM_LOOKS, GYM_ROOF, GYM_WEST as V } from "./gymHallConfig.js";
import { roofHeight } from "./gymRoof.js";
import { band, bar, cuts, fan, lerp, lines, offset, rail, range, ribbon, stripes } from "./gymSkin.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「西面」「西南弧形格柵」。
const front = ([north, south], x) => [[x, north], [x, south]];

function cornerGlass() {
  const { z: [north, south], x, east, low, high, every, bar: width } = V.corner;
  const sides = [[[east, north], [x, north]], [[x, north], [x, south]]];
  const boxed = [low, high].flatMap((y, index) => sides.flatMap((path) => [
    ribbon(index ? "dark" : "mist", path, y),
    ...stripes("steel", path, y, { every, width }),
    ...lines("steel", path, [y[0] + 0.05, lerp(...y, 0.52), y[1] - 0.05], width),
  ]));
  const [upper, lower] = V.slabs;
  const north2 = [[east, north - 0.5], [x - 0.3, north - 0.5]];
  return [...boxed, ...band("stained", north2, upper.y, 2), ...band("stained", north2, lower.y, 2), ...band("stained", [[east, north], [V.face, north]], V.crown.y, 2)];
}

function undercroft(path) {
  const { y, every, height, wall, beam, glass, pane, bar: width } = V.grille;
  return [
    ribbon("pale", path, wall),
    ribbon("shade", offset(path, -0.1), y),
    ...lines("louver", path, cuts(y, FINE ? every : every * 2), height),
    ribbon("pale", offset(path, 0.12), beam),
    ...glass.flatMap((span) => [ribbon("dark", path, span), ...stripes("frame", path, span, { every: pane, width })]),
  ];
}

// 一格格的鋼欄杆：立柱、四道橫桿、頂上扶手。
function balustrade(path, [low, high]) {
  const { every, post: size, bars, bar: thick } = V.railing;
  const tall = high - low;
  return [
    ...rail(path, [low, high]),
    ...stripes("steel", path, [low, high], { every, width: size }),
    ...(FINE ? lines("steel", path, bars.map((share) => low + tall * share), thick) : []),
  ];
}

function wallPieces() {
  const { face, z, crown, slabs, rails, back, grille, columns } = V;
  const top = roofHeight(face) - GYM_ROOF.thick;
  return [
    ...band("stained", front(z, face), crown.y, 2.5),
    ...band("steel", front(z, face - 0.15), crown.low, 0.3),
    ribbon("shade", front(z, face + 2.4), [crown.y[1], top + 0.4]),
    ...slabs.flatMap(({ y, x }) => band("stained", front(z, x), y, back.x - x)),
    ...rails.flatMap((y, index) => balustrade(front([V.corner.z[1], z[1]], slabs[index].x + 0.25), y)),
    ...back.spans.map((y, index) => ribbon(index ? "tan" : "dark", front(z, back.x), y)),
    ...undercroft(front(z, grille.x)),
    ...columns.zs.map((at) => post(GYM_LOOKS.pale, columns.radius, columns.top, [columns.x, 0, at], FINE ? 12 : 8)),
  ];
}

const swollen = (share) => offset(B.path, B.rings.swell * Math.sin(Math.PI * Math.min(1, share * 0.9 + 0.1)));

function ringPieces() {
  const { from, to, count, height, look } = B.rings;
  return range(count).flatMap((index) => {
    const y = lerp(from, to, index / (count - 1));
    const path = swollen(index / (count - 1));
    return band(look, path, [y, y + height], 0.12);
  });
}

function uprightPieces() {
  const { size, levels } = B.uprights;
  const { from, to } = B.rings;
  const stages = range(levels + 1).map((index) => index / levels);
  return B.path.flatMap((_, corner) => stages.slice(1).map((share, index) => {
    const [a, b] = [swollen(stages[index])[corner], swollen(share)[corner]];
    return bar("steel", [a[0], lerp(from, to, stages[index]), a[1]], [b[0], lerp(from, to, share) + 0.2, b[1]], [size, size]);
  }));
}

function bulgePieces() {
  const inner = offset(B.path, -B.slabInset);
  const { at, radius, top, look } = B.drums;
  return [
    ...ringPieces(),
    ...uprightPieces(),
    ...B.slabs.flatMap((y) => [ribbon("pale", inner, y), fan("pale", B.inside, inner, y[1], 1), fan("tan", B.inside, inner, y[0], -1)]),
    ribbon("tan", [[B.inside[0], V.z[1]], B.inside], [0, 17.2]),
    ribbon("tan", [B.inside, [B.path[B.path.length - 1][0], B.inside[1]]], [0, 15]),
    ...at.map(([x, z]) => post(GYM_LOOKS[look], radius, top, [x, 0, z], FINE ? 12 : 8)),
  ];
}

export const westPieces = () => [...wallPieces(), ...cornerGlass(), ...bulgePieces()];
