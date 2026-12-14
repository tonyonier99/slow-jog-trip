import { box, plate } from "../city/landmarkParts.js";
import { SCOREBOARD } from "./standDetailConfig.js";
import { STANDS } from "./venueKitConfig.js";
import { paintKey, TITLE } from "./venueMaterials.js";
import { digitsKey } from "./scoreDigits.js";

const SIDES = Object.freeze([-1, 1]);

function face({ width, height, depth, lift, frame, panel, rule, face: skin }) {
  const front = depth / 2;
  return [
    box("steel", [width + frame * 2, height + frame * 2, depth], [0, lift - frame, 0]),
    box(paintKey(panel), [width, height, skin], [0, lift, front + skin / 2]),
    ...rule.shares.map((share) => box(paintKey(rule.color), [width, rule.thick, skin], [0, lift + height * share, front + skin * 1.5])),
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

function readouts({ width, height, depth, lift, face: skin, labels: spec, digits }) {
  const aspect = digits.pixels[0] / digits.pixels[1];
  const z = depth / 2 + skin * 3;
  const { scores, clock } = digits;
  return [
    ...scores.texts.map((text, index) => plate(digitsKey(text), [scores.height * aspect, scores.height], [(index * 2 - 1) * width * spec.across, lift + height * scores.share, z], 0)),
    plate(digitsKey(clock.text), [clock.height * aspect, clock.height], [0, lift + height * clock.share, z], 0),
  ];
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
    ...readouts(SCOREBOARD),
  ];
}
