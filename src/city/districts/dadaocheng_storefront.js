import { CITY } from "../cityConfig.js";
import { pushBox } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { pushGoods } from "./dadaocheng_goods.js";
import { PALETTE } from "./dadaocheng_palette.js";
import { pushFace } from "./dadaocheng_shapes.js";

const FRONT = Object.freeze({
  margin: 0.16,
  doorTop: 2.1,
  backing: 0.04,
  batten: Object.freeze({ width: 0.06, spacing: 0.4, proud: 0.015 }),
  plaque: Object.freeze({ height: 0.4, share: 0.78, frame: 0.05, out: 0.07, lift: 0.06, proud: 0.012, lettering: 4.4 }),
  vertical: Object.freeze({ share: 0.75, width: 0.62, height: 2.1, thick: 0.1, standoff: 0.18, lift: 0.35, inset: 0.45 }),
  open: Object.freeze({ share: 0.65, stack: 0.55, depth: 0.02 }),
  lantern: Object.freeze({ share: 0.75, width: 0.36, height: 0.46, cap: 0.07, tassel: 0.2, rod: 0.03, under: 1.85, wallUnder: 2.32, reach: 0.55, inset: 0.22, pairFrom: 3.4, bracketAbove: 0.35, belly: Object.freeze([0.12, 0.88]), core: 0.72, tip: 0.6 }),
  goodsDepth: Object.freeze({ arcade: 0.65, street: 0.55 }),
  goodsBlock: Object.freeze({ side: 0.35, most: 0.4, clearance: 0.75 }),
  backWallGap: 0.02,
  boardLabels: Object.freeze(["plaque", "red", "paper", "indigo"]),
  salts: Object.freeze({ open: 140, lantern: 141, vertical: 162, board: 163, shop: 164 }),
});

const shop = (title, short) => Object.freeze({ title, short });
const SHOPS = Object.freeze([
  shop("協成南北貨", "南北貨"),
  shop("永豐參藥行", "參藥行"),
  shop("大春茶行", "茶行"),
  shop("錦記布莊", "布莊"),
  shop("福源乾貨", "乾貨"),
  shop("和成中藥房", "中藥"),
  shop("義興蜜餞", "蜜餞"),
  shop("隆昌竹器", "竹器"),
  shop("金泰香鋪", "香鋪"),
  shop("合發米行", "米行"),
  shop("瑞芳餅舖", "餅舖"),
  shop("順泰茶莊", "茶莊"),
  shop("寶興燈籠", "燈籠"),
  shop("益昌雜糧", "雜糧"),
]);

const roll = (lot, salt) => hash(lot.seed, salt);
const shopOf = (lot) => SHOPS[Math.floor(roll(lot, FRONT.salts.shop) * SHOPS.length)];

function pushDoors(buffers, frame, lot, plane, open) {
  const { margin, doorTop, backing, batten } = FRONT;
  const [from, to] = [lot.from + margin, lot.to - margin];
  pushBox(buffers, frame, [from, to], [0, doorTop], [plane, plane + backing], PALETTE.darkWood);
  const gap = open ? [from + FRONT.open.stack, to - FRONT.open.stack] : null;
  if (gap && gap[1] > gap[0]) pushFace(buffers, frame, gap, [0, doorTop], plane + backing + FRONT.open.depth, PALETTE.interior);
  if (lot.tier === "bare") return;
  const count = Math.floor((to - from) / batten.spacing);
  for (let index = 1; index < count; index += 1) {
    const at = from + ((to - from) * index) / count;
    if (gap && at > gap[0] && at < gap[1]) continue;
    pushFace(buffers, frame, [at - batten.width / 2, at + batten.width / 2], [0, doorTop], plane + backing + batten.proud, PALETTE.wood);
  }
}

function pushPlaque(buffers, frame, lot, plane) {
  const { height, share, frame: rim, out, lift, proud } = FRONT.plaque;
  const middle = (lot.from + lot.to) / 2;
  const half = ((lot.to - lot.from) * share) / 2;
  const [low, high] = [FRONT.doorTop + lift, FRONT.doorTop + lift + height];
  pushBox(buffers, frame, [middle - half - rim, middle + half + rim], [low - rim, high + rim], [plane, plane + out], PALETTE.gold);
  pushBox(buffers, frame, [middle - half, middle + half], [low, high], [plane, plane + out + proud], PALETTE.plaque);
  const reach = Math.min(half, (height * FRONT.plaque.lettering) / 2);
  buffers.label?.({ frame, s: [middle - reach, middle + reach], y: [low, high], t: plane + out + proud * 2, text: shopOf(lot).title, palette: "plaque", serif: true, seed: lot.seed });
}

function pushVerticalSign(buffers, frame, lot) {
  const { width, height, thick, standoff, lift, inset } = FRONT.vertical;
  const pick = Math.floor(roll(lot, FRONT.salts.board) * PALETTE.signBoards.length);
  const s = lot.to - inset;
  const [low, high] = [CITY.levelHeight + lift, CITY.levelHeight + lift + Math.min(height, (lot.levels - 1) * CITY.levelHeight - lift * 2)];
  pushBox(buffers, frame, [s - thick / 2, s + thick / 2], [low, high], [standoff, standoff + width], PALETTE.signBoards[pick]);
  buffers.label?.({ frame, s, y: [low, high], t: [standoff, standoff + width], text: shopOf(lot).short, palette: FRONT.boardLabels[pick], upright: true, serif: true, seed: lot.seed, thick });
}

function pushLantern(buffers, frame, s, [t, bottom], hang) {
  const { width, height, cap, tassel, rod, belly, core, tip } = FRONT.lantern;
  const half = width / 2;
  const box = (w, [y0, y1], color) => pushBox(buffers, frame, [s - w / 2, s + w / 2], [y0, y1], [t - w / 2, t + w / 2], color);
  box(width, [bottom + height * belly[0], bottom + height * belly[1]], PALETTE.lantern);
  box(width * core, [bottom, bottom + height], PALETTE.lantern);
  box(half, [bottom + height, bottom + height + cap], PALETTE.gold);
  box(half * tip, [bottom - tassel, bottom], PALETTE.gold);
  if (hang > bottom + height + cap) pushFace(buffers, frame, [s - rod / 2, s + rod / 2], [bottom + height + cap, hang], t, PALETTE.plaque);
}

function pushLanterns(buffers, frame, lot, arcade) {
  const { inset, under, wallUnder, reach, height, rod, pairFrom, bracketAbove } = FRONT.lantern;
  const width = lot.to - lot.from;
  const spots = width > pairFrom ? [lot.from + width * inset, lot.to - width * inset] : [(lot.from + lot.to) / 2];
  const place = arcade ? [-reach, under] : [reach, wallUnder];
  const hang = arcade ? CITY.arcade.clear : wallUnder + height + bracketAbove;
  spots.forEach((s) => pushLantern(buffers, frame, s, place, hang));
  if (!arcade) pushBox(buffers, frame, [spots[0] - rod, spots[spots.length - 1] + rod], [hang - rod, hang], [0, reach + rod], PALETTE.plaque);
}

export function pushStorefront(buffers, frame, lot, arcade) {
  const plane = arcade ? -CITY.arcade.depth + FRONT.backWallGap : 0;
  const open = roll(lot, FRONT.salts.open) < FRONT.open.share;
  pushDoors(buffers, frame, lot, plane, open);
  pushPlaque(buffers, frame, lot, plane);
  if (lot.tier === "bare") return;
  if (lot.levels >= 2 && roll(lot, FRONT.salts.vertical) < FRONT.vertical.share) pushVerticalSign(buffers, frame, lot);
  if (lot.tier !== "full") return;
  if (roll(lot, FRONT.salts.lantern) < FRONT.lantern.share) pushLanterns(buffers, frame, lot, arcade);
  if (open) pushStall(buffers, frame, lot, arcade ? plane + FRONT.backing : 0, arcade ? FRONT.goodsDepth.arcade : FRONT.goodsDepth.street);
}

function roomFor(buffers, frame, lot, front) {
  const { side, clearance } = FRONT.goodsBlock;
  const spots = [lot.from + side, (lot.from + lot.to) / 2, lot.to - side];
  return spots.every((s) => (buffers.clearAt?.(frame, s, front) ?? Infinity) >= clearance);
}

function pushStall(buffers, frame, lot, back, reach) {
  const front = back + reach;
  if (!roomFor(buffers, frame, lot, front)) return;
  pushGoods(buffers, frame, lot, [back, front]);
  const radius = Math.min(FRONT.goodsBlock.most, reach / 2);
  const [from, to] = [lot.from + FRONT.goodsBlock.side + radius, lot.to - FRONT.goodsBlock.side - radius];
  if (to > from) buffers.block?.({ frame, s: [from, to], t: back + reach / 2, radius });
}
