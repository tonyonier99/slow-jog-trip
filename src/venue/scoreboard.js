import { box, plate } from "../city/landmarkParts.js";
import { SCOREBOARD } from "./standDetailConfig.js";
import { STANDS } from "./venueKitConfig.js";
import { paintKey, TITLE } from "./venueMaterials.js";

const SIDES = Object.freeze([-1, 1]);

function face({ width, height, depth, lift, frame, panel, rule, face: skin }) {
  const front = depth / 2;
  return [
    box("steel", [width + frame * 2, height + frame * 2, depth], [0, lift - frame, 0]),
    box(paintKey(panel), [width, height, skin], [0, lift, front + skin / 2]),
    ...Array.from({ length: rule.rows }, (_, index) => box(paintKey(rule.color), [width, rule.thick, skin], [0, lift + (height * (index + 1)) / (rule.rows + 1), front + skin * 1.5])),
  ];
}

function nameBoard(text, { height, depth, lift, frame, title }) {
  const width = title.height * STANDS.title.aspect;
  const bottom = lift + height + frame + title.gap;
  return [
    box("steel", [width + frame * 2, title.height + frame * 2, depth / 2], [0, bottom, 0]),
    plate(`${TITLE}${text}`, [width, title.height], [0, bottom + frame + title.height / 2, depth / 4 + SCOREBOARD.face], 0),
  ];
}

function labels({ width, height, depth, lift, face: skin, labels: spec }) {
  const wide = spec.height * STANDS.title.aspect;
  const y = lift + height - spec.inset - spec.height / 2;
  return spec.texts.map((text, index) => plate(`${TITLE}${text}`, [wide, spec.height], [(index * 2 - 1) * width * spec.across, y, depth / 2 + skin * 3], 0));
}

export function scoreboardPieces(item) {
  const { width, height, depth, lift, leg, legInset, frame, title, footing } = SCOREBOARD;
  const tall = lift + height + frame * 2 + title.gap + title.height;
  const legZ = -(depth / 2 + leg / 2);
  return [
    ...SIDES.flatMap((side) => {
      const x = side * (width / 2 - legInset);
      return [box("steel", [leg, tall, leg], [x, 0, legZ]), box("concrete", [footing.size, footing.height, footing.size], [x, 0, legZ])];
    }),
    ...face(SCOREBOARD),
    ...nameBoard(item.title, SCOREBOARD),
    ...labels(SCOREBOARD),
  ];
}
