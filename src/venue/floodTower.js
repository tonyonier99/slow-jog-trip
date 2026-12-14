import { beam, box, metricGrid, posed } from "../city/landmarkParts.js";
import { FLOOD_TOWER } from "./standDetailConfig.js";
import { KIT } from "./venueKitConfig.js";
import { paintKey } from "./venueMaterials.js";
import { QUALITY } from "../quality.js";

const DEG = Math.PI / 180;
const CORNERS = Object.freeze([[-1, -1], [1, -1], [1, 1], [-1, 1]]);

function mast(height) {
  const { base, top, leg, braceEvery, brace } = FLOOD_TOWER;
  const half = (y) => base + ((top - base) * y) / height;
  const at = ([cx, cz], y) => [cx * half(y), y, cz * half(y)];
  const levels = Math.max(1, Math.round(height / braceEvery));
  const level = (index) => (height * index) / levels;
  const faces = CORNERS.map((corner, index) => [corner, CORNERS[(index + 1) % CORNERS.length]]);
  return [
    ...CORNERS.map((corner) => beam("steel", at(corner, 0), at(corner, height), [leg, leg])),
    ...Array.from({ length: levels }, (_, index) =>
      faces.flatMap(([from, to]) => [
        beam("steel", at(from, level(index)), at(to, level(index + 1)), [brace, brace]),
        beam("steel", at(to, level(index)), at(from, level(index + 1)), [brace, brace]),
        beam("steel", at(from, level(index + 1)), at(to, level(index + 1)), [brace, brace]),
      ]),
    ).flat(),
  ];
}

function ladder(deck) {
  const { base, top } = FLOOD_TOWER;
  const { width, from, standoff, rail } = FLOOD_TOWER.ladder;
  const z = (y) => -(base + ((top - base) * y) / deck + standoff);
  const at = (side, y) => [(side * width) / 2, y, z(y)];
  return [
    metricGrid("ladderRungs", [[at(-1, from), at(-1, deck)], [at(1, from), at(1, deck)]], [0, 0, -1]),
    ...[-1, 1].map((side) => beam("steel", at(side, from), at(side, deck), [rail, rail])),
  ];
}

function lampBank() {
  const { lamps, frame } = FLOOD_TOWER;
  const [width, height, glass] = lamps.size;
  const [pitchX, pitchY] = [width + lamps.gap, height + lamps.gap];
  const [spanX, spanY] = [lamps.columns * pitchX, lamps.rows * pitchY];
  const cells = Array.from({ length: lamps.columns * lamps.rows }, (_, index) => {
    const [column, row] = [index % lamps.columns, Math.floor(index / lamps.columns)];
    const [x, y] = [(column - (lamps.columns - 1) / 2) * pitchX, (row - lamps.rows / 2) * pitchY + lamps.gap / 2];
    return [box(paintKey(lamps.color), [width + lamps.gap / 2, height + lamps.gap / 2, lamps.housing], [x, y - lamps.gap / 4, -lamps.housing / 2]), box("lamp", [width, height, glass], [x, y, glass / 2])];
  });
  return [...cells.flat(), box("steel", [spanX + frame, spanY + frame, frame], [0, -spanY / 2 - frame / 2, -lamps.housing - frame / 2])];
}

export function floodTowerPieces() {
  const { height } = KIT.lightPole;
  const { lamps, platform, tipDeg } = FLOOD_TOWER;
  const spanX = lamps.columns * (lamps.size[0] + lamps.gap);
  const deck = height - (lamps.rows * (lamps.size[1] + lamps.gap)) / 2 - platform.drop;
  const [footing, rise] = FLOOD_TOWER.plinth;
  const { size, lift, color } = FLOOD_TOWER.cabinet;
  return [
    box("concrete", [footing, rise, footing], [0, 0, 0]),
    box(paintKey(color), size, [0, lift, FLOOD_TOWER.base - size[2] / 2]),
    ...mast(deck),
    ...(QUALITY.id === "high" ? ladder(deck) : []),
    box("steel", [spanX, platform.thick, platform.depth], [0, deck, 0]),
    box("steel", [spanX, platform.thick, platform.thick], [0, deck + platform.rail, platform.depth / 2]),
    ...lampBank().map((item) => posed(item, { tip: tipDeg * DEG, at: [0, height, 0] })),
  ];
}
