import { isBlankEdge } from "./edgeWindows.js";
import * as THREE from "three";
import { CITY, DETAIL, EXTRAS } from "./cityConfig.js";
import { STYLE, roofOf } from "./districts/index.js";
import { frameOf, pushBox } from "./detailBuffers.js";
import { hinted } from "./houseKitParts.js";
import { HOUSE_KIT } from "./houseKitConfig.js";
import { hash } from "./planMath.js";
import { solidSpans } from "./groundLayout.js";

const tone = (hex) => new THREE.Color(hex);
const CLOTHES = EXTRAS.laundry.colors.map(tone);
const TRIM = tone(EXTRAS.trimColor);
const PLINTH = tone(EXTRAS.plinth.color);
const ROD = tone(EXTRAS.laundry.rodColor);
const LEAF = tone(EXTRAS.plant.leaf);
const POT = tone(EXTRAS.plant.potColor);
const AERIAL = tone(EXTRAS.aerial.color);

const isFlat = (building) => roofOf(building) === null;

function pushParapet(buffers, frame, edge, building) {
  const { height, out, back } = EXTRAS.parapet;
  const roof = building.levels * CITY.levelHeight;
  pushBox(buffers, frame, [-out, edge.length + out], [roof - height / 2, roof + height], [-back, out], TRIM);
}

function pushBands(buffers, frame, edge, building) {
  const { height, out } = EXTRAS.band;
  for (let storey = 1; storey < building.levels; storey += 1) {
    const at = storey * CITY.levelHeight;
    pushBox(buffers, frame, [0, edge.length], [at - height, at], [0, out], TRIM);
  }
}

function pushLaundry(buffers, frame, edge, building, storey) {
  const { rodHeight, rod, width, gap, drop, thick } = EXTRAS.laundry;
  const depth = DETAIL.balcony.depth - EXTRAS.laundry.inset;
  const floor = storey * CITY.levelHeight;
  const from = DETAIL.balcony.inset + 1.6;
  const count = Math.min(EXTRAS.laundry.most, Math.floor((edge.length - from - 1) / (width + gap)));
  if (count < 2) return;
  pushBox(buffers, frame, [from - 0.2, from + count * (width + gap)], [floor + rodHeight, floor + rodHeight + rod], [depth, depth + rod], ROD);
  for (let index = 0; index < count; index += 1) {
    const roll = hash(building.index * 17 + index, storey + 70);
    if (roll < EXTRAS.laundry.skip) continue;
    const at = from + index * (width + gap);
    const length = drop * (0.6 + 0.4 * hash(building.index + index, storey + 71));
    pushBox(buffers, frame, [at, at + width * (0.7 + 0.3 * roll)], [floor + rodHeight - length, floor + rodHeight], [depth, depth + thick], CLOTHES[Math.floor(roll * CLOTHES.length)]);
  }
}

function pushPlants(buffers, frame, edge, building, storey) {
  const { size, pot } = EXTRAS.plant;
  const floor = storey * CITY.levelHeight + DETAIL.balcony.rail;
  const depth = DETAIL.balcony.depth;
  const at = edge.length - DETAIL.balcony.inset - 0.5 - hash(building.index, storey + 80) * 1.5;
  pushBox(buffers, frame, [at, at + size], [floor, floor + pot], [depth - size, depth], POT);
  pushBox(buffers, frame, [at - 0.05, at + size + 0.05], [floor + pot, floor + pot + size * 1.3], [depth - size - 0.05, depth + 0.05], LEAF);
}

function pushAerial(buffers, building) {
  const { height, thick, arm, arms } = EXTRAS.aerial;
  const [x, z] = building.ring[0];
  const [cx, cz] = building.center;
  const frame = { origin: [x + (cx - x) * 0.25, z + (cz - z) * 0.25], along: [1, 0], out: [0, 1] };
  const roof = building.levels * CITY.levelHeight;
  pushBox(buffers, frame, [0, thick], [roof, roof + height], [0, thick], AERIAL);
  for (let index = 0; index < arms; index += 1) {
    const at = roof + height - 0.15 - index * 0.28;
    pushBox(buffers, frame, [-arm / 2, arm / 2], [at, at + thick / 2], [0, thick / 2], AERIAL);
  }
}

export function pushExtras(buffers, building, balcony) {
  if (STYLE.pushExtras(buffers, building)) return;
  const flat = isFlat(building);
  const banded = hash(building.index, 90) < EXTRAS.band.share;
  building.edges.forEach((edge) => {
    const frame = frameOf(edge);
    if (flat) hinted(buffers, HOUSE_KIT.roof.copingTile, () => pushParapet(buffers, frame, edge, building));
    if (!edge.faces) return;
    const spans = buffers.kit ? solidSpans(building, edge) : [[0, edge.length]];
    hinted(buffers, HOUSE_KIT.plinth.tile, () => spans.forEach((span) => pushBox(buffers, frame, span, [0, EXTRAS.plinth.height], [0, EXTRAS.plinth.out], PLINTH)));
    if (banded && !balcony && !isBlankEdge(building, edge)) pushBands(buffers, frame, edge, building);
    if (!balcony || edge.length < DETAIL.balcony.minLength) return;
    for (let storey = 1; storey < building.levels; storey += 1) {
      if (hash(building.index, storey + 91) < CITY.detail.laundry) pushLaundry(buffers, frame, edge, building, storey);
      if (hash(building.index, storey + 92) < EXTRAS.plant.share) pushPlants(buffers, frame, edge, building, storey);
    }
  });
  if (flat && hash(building.index, 93) < EXTRAS.aerial.share) pushAerial(buffers, building);
}
