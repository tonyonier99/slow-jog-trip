import { box } from "../city/landmarkParts.js";
import { facadePieces, galleryPieces } from "./eighthFacade.js";
import { EIGHTH_ARCADE } from "./eighthHomesConfig.js";

const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

function lowPost(z) {
  const { x, half, top, base, proud } = EIGHTH_ARCADE.posts;
  const wide = [z - half, z + half];
  const foot = block("lowStone", [x[0] - proud, x[1] + proud], [0, base], [wide[0] - proud, wide[1] + proud]);
  return [foot, block("laneGranite", x, [base, top], wide)];
}

export function eighthArcadePieces() {
  const { fascia, posts } = EIGHTH_ARCADE;
  return [block("laneTile", fascia.x, fascia.y, fascia.z), ...posts.zs.flatMap(lowPost), ...facadePieces(), ...galleryPieces()];
}
