import { box } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { EIGHTH_ARCADE } from "./eighthHomesConfig.js";

const LOW = QUALITY.id === "low";
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

function lowPost(z) {
  const { x, half, top, base, proud } = EIGHTH_ARCADE.posts;
  const wide = [z - half, z + half];
  const foot = block("lowStone", [x[0] - proud, x[1] + proud], [0, base], [wide[0] - proud, wide[1] + proud]);
  return [foot, block("laneGranite", x, [base, top], wide)];
}

function doorPieces() {
  const { z, wide, high, awning } = EIGHTH_ARCADE.door;
  const face = 3.2;
  const pane = block("laneDark", [face - 0.12, face], [0.1, high], [z - wide / 2, z + wide / 2]);
  return LOW ? [pane] : [pane, block("laneFrame", [face - awning.out, face], awning.y, [z - awning.wide / 2, z + awning.wide / 2])];
}

function faceAt(z) {
  const { front } = EIGHTH_ARCADE;
  const [a, b] = z <= front[1][1] ? [front[0], front[1]] : [front[1], front[2]];
  return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
}

function tallPieces() {
  const { band, beam: girt, zs, out, half, top } = EIGHTH_ARCADE.tall;
  const { base, proud } = EIGHTH_ARCADE.posts;
  const spans = zs.slice(1).map((to, index) => [zs[index], to]);
  const strip = (material, spec) => spans.map(([a, b]) => { const x = Math.min(faceAt(a), faceAt(b)); return block(material, [x - spec.out, x + 0.6], spec.y, [a, b]); });
  const posts = zs.flatMap((z) => {
    const x = faceAt(z);
    return [block("lowStone", [x - out - proud, x + 0.1], [0, base], [z - half - proud, z + half + proud]), block("laneGranite", [x - out, x + 0.1], [base, top], [z - half, z + half])];
  });
  const shade = spans.map(([a, b]) => { const x = Math.min(faceAt(a), faceAt(b)); return block("laneShade", [x - 0.03, x], [0, top], [a, b]); });
  return [...strip("lanePale", band), ...strip("laneTile", girt), ...posts, ...shade];
}

export function eighthArcadePieces() {
  const { fascia, posts } = EIGHTH_ARCADE;
  return [block("laneTile", fascia.x, fascia.y, fascia.z), ...posts.zs.flatMap(lowPost), ...doorPieces(), ...tallPieces()];
}
