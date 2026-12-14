import { CITY } from "../cityConfig.js";
import { frameOf, pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { PALETTE } from "./dadaocheng_palette.js";

const SIGN = Object.freeze({
  minLevels: 4,
  minFront: 8,
  pairFront: 15,
  pairShare: 0.45,
  inset: Object.freeze({ least: 1.2, share: 0.12 }),
  width: 0.85,
  tallest: 5.6,
  roofGap: 1,
  lift: 0.4,
  standoff: 0.25,
  thick: 0.12,
  rim: 0.05,
  arm: Object.freeze({ size: 0.08, every: 1.6 }),
  salts: Object.freeze({ name: 190, pair: 191, second: 192 }),
});

const board = (text, palette) => Object.freeze({ text, palette });
const TOWER_SIGNS = Object.freeze([
  board("大同牙醫診所", "white"),
  board("仁心中醫診所", "green"),
  board("日新補習班", "yellow"),
  board("福星大旅社", "red"),
  board("永利當舖", "red"),
  board("建成眼科診所", "blue"),
  board("華安小兒科", "white"),
  board("金城銀樓", "red"),
  board("新世界美語", "blue"),
  board("長春復健科", "green"),
  board("協和汽車旅館", "black"),
  board("南京歌廳", "yellow"),
]);

const signOf = (building, salt) => TOWER_SIGNS[Math.floor(hash(building.index, salt) * TOWER_SIGNS.length)];

function frontEdge(building) {
  const fronts = building.edges.filter((edge) => edge.faces && edge.length >= SIGN.minFront);
  return fronts.length ? fronts.reduce((best, edge) => (edge.length > best.length ? edge : best)) : null;
}

function pushHanging(buffers, frame, s, building, sign) {
  const { width, tallest, roofGap, lift, standoff, thick, rim, arm } = SIGN;
  const low = CITY.levelHeight + lift;
  const high = low + Math.min(tallest, building.levels * CITY.levelHeight - roofGap - low);
  const reach = [standoff, standoff + width];
  pushBox(buffers, frame, [s - thick / 2, s + thick / 2], [low - rim, high + rim], [reach[0] - rim, reach[1] + rim], PALETTE.steel);
  for (let y = low + arm.every / 2; y < high; y += arm.every) pushBox(buffers, frame, [s - arm.size / 2, s + arm.size / 2], [y, y + arm.size], [0, standoff], PALETTE.steel);
  buffers.label?.({ frame, s, y: [low, high], t: reach, text: sign.text, palette: sign.palette, upright: true, seed: building.index, thick });
}

export function pushTowerSigns(buffers, building) {
  if (building.levels < SIGN.minLevels) return;
  const edge = frontEdge(building);
  if (!edge) return;
  const frame = frameOf(edge);
  const inset = Math.max(SIGN.inset.least, edge.length * SIGN.inset.share);
  pushHanging(buffers, frame, edge.length - inset, building, signOf(building, SIGN.salts.name));
  if (edge.length >= SIGN.pairFront && hash(building.index, SIGN.salts.pair) < SIGN.pairShare) pushHanging(buffers, frame, inset, building, signOf(building, SIGN.salts.second));
}
