import * as THREE from "three";
import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { TENANT_SIGNS, pickName } from "./asakusa_names.js";
import { PALETTE, blockRun, pushSlope, pushWallUnit, wallUnitFits } from "./asakusa_parts.js";

const STREET = Object.freeze({
  stair: Object.freeze({ minLength: 5.2, share: 0.55, run: 2.9, landing: 1.0, steps: 5, tread: 0.18, from: 0.12, to: 0.95, rail: 1.0, bar: 0.05 }),
  sign: Object.freeze({ low: 3.4, panel: 1.35, gap: 0.12, most: 4, thick: 0.14, from: 0.15, to: 0.75, inset: 0.5, margin: 0.06 }),
  signLabels: Object.freeze(["red", "yellow", "blue", "white", "green", "ochre"]),
  stairBlock: Object.freeze({ t: 0.5, radius: 0.48, lowRun: 0.6 }),
  eave: Object.freeze({ height: 0.12, out: 0.45, side: 0.3 }),
  canopy: Object.freeze({ top: 2.45, drop: 0.22, reach: 0.75, from: 0.4, width: 1.3, fascia: 0.08 }),
  outdoorUnit: Object.freeze({ inset: 0.6, share: 0.6 }),
  roofEave: 0x34383d,
});
const ROOF_EAVE = new THREE.Color(STREET.roofEave);

const fronts = (building) => building.edges.filter((edge) => edge.faces).sort((p, q) => q.length - p.length);
const backs = (building) => building.edges.filter((edge) => !edge.faces).sort((p, q) => q.length - p.length);

function pushFlight(buffers, frame, base, storey, color) {
  const { run, landing, steps, tread, from, to, rail, bar } = STREET.stair;
  const rise = CITY.levelHeight / steps;
  const mirror = storey % 2 === 1;
  const place = ([s0, s1]) => (mirror ? [base * 2 + run + landing - s1, base * 2 + run + landing - s0] : [s0, s1]);
  const floor = storey * CITY.levelHeight;
  for (let step = 0; step < steps; step += 1) {
    const s0 = base + (run * step) / steps;
    pushBox(buffers, frame, place([s0, s0 + run / steps]), [floor + rise * (step + 1) - tread, floor + rise * (step + 1)], [from, to], color);
  }
  const top = floor + CITY.levelHeight;
  pushBox(buffers, frame, place([base + run, base + run + landing]), [top - tread, top], [0, to], color);
  pushBox(buffers, frame, place([base, base + run + landing]), [top + rail - bar, top + rail], [to - bar, to], PALETTE.steel);
}

function pushStair(buffers, building, edge) {
  const { run, landing } = STREET.stair;
  const frame = frameOf(edge);
  const base = (edge.length - run - landing) / 2;
  const color = hash(building.index, 301) < 0.5 ? PALETTE.steel : PALETTE.rust;
  for (let storey = 0; storey < building.levels - 1; storey += 1) pushFlight(buffers, frame, base, storey, color);
  const { t, radius, lowRun } = STREET.stairBlock;
  blockRun(buffers, frame, [base + radius, base + run * lowRun], t, radius);
}

function pushTallSign(buffers, building, edge) {
  const { low, panel, gap, most, thick, from, to, inset, margin } = STREET.sign;
  const roof = building.levels * CITY.levelHeight;
  const count = Math.min(most, Math.floor((roof - low) / (panel + gap)));
  const frame = frameOf(edge);
  for (let index = 0; index < count; index += 1) {
    const bottom = low + index * (panel + gap);
    const tenant = pickName(TENANT_SIGNS, building.index * 7 + index, 312);
    pushBox(buffers, frame, [inset, inset + thick], [bottom, bottom + panel], [from, to], PALETTE.signs[tenant.board]);
    buffers.label?.({ frame, s: inset + thick / 2, y: [bottom + margin, bottom + panel - margin], t: [from + margin, to - margin], text: tenant.text, palette: STREET.signLabels[tenant.board], upright: true, thick });
  }
}

function pushOutdoorUnit(buffers, edge) {
  const { inset } = STREET.outdoorUnit;
  if (wallUnitFits(edge.length, inset)) pushWallUnit(buffers, frameOf(edge), inset);
}

function pushHouseFront(buffers, building, edge) {
  const frame = frameOf(edge);
  const { height, out, side } = STREET.eave;
  const roof = building.levels * CITY.levelHeight;
  pushBox(buffers, frame, [-side, edge.length + side], [roof - height, roof], [0, out], ROOF_EAVE);
  const { top, drop, reach, from, width, fascia } = STREET.canopy;
  pushSlope(buffers, frame, [from, from + width], { top, drop, reach }, ROOF_EAVE);
  pushBox(buffers, frame, [from, from + width], [top - drop - fascia, top - drop], [reach - fascia, reach], ROOF_EAVE);
}

export function pushHouse(buffers, building) {
  const [main] = fronts(building);
  if (!main) return;
  pushHouseFront(buffers, building, main);
  const [back] = backs(building);
  if (back && hash(building.index, 331) < STREET.outdoorUnit.share && back.length > STREET.stair.minLength) pushOutdoorUnit(buffers, back);
}

export function pushZakkyo(buffers, building, { signs }) {
  const [main] = fronts(building);
  if (!main) return;
  if (main.shop && (signs || hash(building.index, 341) < 0.5)) pushTallSign(buffers, building, main);
  const [back] = backs(building);
  if (!back || back.length < STREET.stair.minLength) return;
  if (hash(building.index, 342) < STREET.stair.share && building.levels <= 5) pushStair(buffers, building, back);
  else if (hash(building.index, 343) < STREET.outdoorUnit.share) pushOutdoorUnit(buffers, back);
}
