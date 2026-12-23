import * as THREE from "three";
import { pushBox, pushPanel } from "./detailBuffers.js";
import { QUALITY } from "../quality.js";
import { hash } from "./planMath.js";

const FULL = QUALITY.id === "high";

// 規則見 docs/技術規範.md 第 9 節第 60、201 條（攤車、帆布棚、桌椅、衣架、瓦斯桶都是頂點色方塊，併成一個網格）。
const tone = (hex) => new THREE.Color(hex);
const pickTone = (list, salt, key) => tone(list[Math.floor(hash(salt, key) * list.length)]);

function pushCylinder(buffers, frame, [s, t], radius, [low, high], sides, color) {
  if (!FULL) return;
  const at = (angle, y) => {
    const [ds, dt] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
    return [frame.origin[0] + frame.along[0] * (s + ds) + frame.out[0] * (t + dt), y, frame.origin[1] + frame.along[1] * (s + ds) + frame.out[1] * (t + dt)];
  };
  for (let side = 0; side < sides; side += 1) {
    const [a0, a1] = [(side / sides) * Math.PI * 2, ((side + 1) / sides) * Math.PI * 2];
    const mid = (a0 + a1) / 2;
    const normal = [frame.along[0] * Math.cos(mid) + frame.out[0] * Math.sin(mid), 0, frame.along[1] * Math.cos(mid) + frame.out[1] * Math.sin(mid)];
    pushPanel(buffers, [at(a0, low), at(a1, low), at(a1, high), at(a0, high)], normal, color);
    pushPanel(buffers, [at(a0, high), at(a1, high), at(mid, high + radius * 0.35), at(mid, high + radius * 0.35)], [0, 1, 0], color);
  }
}

function pushBulbs(glow, frame, [from, to], y, t, bulb) {
  if (!FULL) return;
  const count = Math.max(1, Math.floor((to - from) / bulb.every));
  const half = bulb.size / 2;
  for (let index = 0; index <= count; index += 1) {
    const s = from + ((to - from) * index) / count;
    pushBox(glow, frame, [s - half, s + half], [y - bulb.size, y], [t - half, t + half], tone(bulb.color));
  }
}

function pushLegs(buffers, frame, length, depth, height, color) {
  if (!FULL) return;
  const leg = 0.04;
  [-1, 1].forEach((side) => [-1, 1].forEach((face) => {
    const [s, t] = [(side * length) / 2 - side * leg, (face * depth) / 2 - face * leg];
    pushBox(buffers, frame, [s - leg / 2, s + leg / 2], [0, height], [t - leg / 2, t + leg / 2], color);
  }));
}

function pushGoods(buffers, frame, [from, to], [near, far], top, look) {
  const { tray } = look.stall;
  if (!FULL) return;
  const count = Math.max(1, Math.floor((to - from) / (tray.width + tray.gap)));
  for (let row = 0; row < tray.rows; row += 1) {
    const t = near + ((far - near) * (row + 0.5)) / tray.rows;
    for (let index = 0; index < count; index += 1) {
      const s = from + ((to - from) * (index + 0.5)) / count;
      const tall = tray.low + hash(index + row * 7, top * 13) * (tray.high - tray.low);
      pushBox(buffers, frame, [s - tray.width / 2, s + tray.width / 2], [top, top + tall], [t - tray.depth / 2, t + tray.depth / 2], pickTone(look.stall.goods, index + row * 5, top * 7));
    }
  }
}

function pushCart(parts, frame, spot, look, open) {
  const { cart, gas, bulb } = look.stall;
  const [half, deep] = [cart.length / 2, cart.depth / 2];
  pushBox(parts.body, frame, [-half, half], [cart.leg, cart.body], [-deep, deep], tone(cart.steel));
  pushLegs(parts.body, frame, cart.length, cart.depth, cart.leg, tone(cart.steel).multiplyScalar(0.5));
  pushCylinder(parts.body, frame, [half + gas.at[0], -deep + gas.at[1]], gas.radius, [0, gas.height], gas.sides, pickTone(gas.colors, spot.salt, 211));
  const { skirt } = look.stall;
  parts.write({ frame, s: [-half + skirt.inset, half - skirt.inset], y: skirt.y, t: deep + skirt.proud, ...parts.signs.pick("small", spot.salt + 11), lit: 0 });
  if (!open) {
    pushBox(parts.body, frame, [-half - 0.03, half + 0.03], [cart.body - 0.05, cart.body + cart.case], [-deep - 0.03, deep + 0.03], tone(cart.cover));
    return;
  }
  pushBox(parts.glow, frame, [-half + 0.06, half - 0.06], [cart.body, cart.body + cart.case], [-deep + 0.06, deep - 0.12], tone(cart.glass));
  pushBox(parts.body, frame, [-half, half], [cart.body - 0.02, cart.body + 0.02], [deep, deep + 0.2], tone(cart.steel));
  [-1, 1].forEach((side) => pushBox(parts.body, frame, [side * (half - 0.03) - 0.025, side * (half - 0.03) + 0.025], [cart.body, cart.roof], [-deep, -deep + 0.05], tone(cart.steel)));
  pushBox(parts.body, frame, [-half - 0.15, half + 0.15], [cart.roof - 0.04, cart.roof], [-deep - 0.1, deep + 0.38], tone(cart.roofColor));
  pushBulbs(parts.glow, frame, [-half, half], cart.roof - bulb.drop, deep + 0.3, bulb);
  pushBox(parts.body, frame, [-half - 0.05, half + 0.05], [cart.sign[0] - 0.03, cart.sign[1] + 0.03], [deep + 0.33, deep + 0.38], tone(look.stall.colors.signBack));
  parts.write({ frame, s: [-half, half], y: cart.sign, t: deep + 0.39, ...parts.signs.pick("small", spot.salt) });
}

function pushTarp(buffers, frame, tent, salt) {
  const [half, deep] = [tent.length / 2, tent.depth / 2];
  const main = pickTone(tent.tarps, salt, 221);
  const rise = tent.ridge - tent.eave;
  const normal = [frame.out[0] * rise, tent.depth, frame.out[1] * rise].map((value) => value / Math.hypot(rise, tent.depth));
  const at = (s, y, t) => [frame.origin[0] + frame.along[0] * s + frame.out[0] * t, y, frame.origin[1] + frame.along[1] * s + frame.out[1] * t];
  const stripes = FULL ? tent.stripes : 1;
  for (let band = 0; band < stripes; band += 1) {
    const [s0, s1] = [-half - 0.1 + ((tent.length + 0.2) * band) / stripes, -half - 0.1 + ((tent.length + 0.2) * (band + 1)) / stripes];
    const color = band % 2 === 0 ? main : tone(tent.stripe);
    const corners = [at(s0, tent.ridge, -deep - 0.1), at(s1, tent.ridge, -deep - 0.1), at(s1, tent.eave, deep + 0.15), at(s0, tent.eave, deep + 0.15)];
    pushPanel(buffers, corners, normal, color);
    pushPanel(buffers, [...corners].reverse(), normal.map((value) => -value), color.clone().multiplyScalar(0.55));
  }
  pushBox(buffers, frame, [-half - 0.1, half + 0.1], [tent.eave - 0.22, tent.eave], [deep + 0.13, deep + 0.15], main);
}

function pushTent(parts, frame, spot, look, open) {
  const { tent, bulb, gas } = look.stall;
  const [half, deep] = [tent.length / 2, tent.depth / 2];
  if (!open) return;
  const post = tone(look.stall.colors.post);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([side, face]) => {
    const [s, t] = [side * half, face * deep];
    pushBox(parts.body, frame, [s - tent.post / 2, s + tent.post / 2], [0, face < 0 ? tent.ridge : tent.eave], [t - tent.post / 2, t + tent.post / 2], post);
  });
  pushTarp(parts.body, frame, tent, spot.salt);
  pushBox(parts.body, frame, [-half + 0.15, half - 0.15], [tent.table - 0.04, tent.table], [-0.1, deep - 0.05], tone(look.stall.colors.tableTop));
  pushLegs(parts.body, frame, tent.length - 0.3, deep, tent.table - 0.04, post);
  pushGoods(parts.body, frame, [-half + 0.25, half - 0.25], [0.05, deep - 0.15], tent.table, look);
  pushCylinder(parts.body, frame, [-half + 0.35, -deep + 0.35], gas.radius, [0, gas.height], gas.sides, pickTone(gas.colors, spot.salt, 212));
  pushBulbs(parts.glow, frame, [-half, half], tent.eave - bulb.drop - 0.2, deep + 0.05, bulb);
  pushBox(parts.glow, frame, [-half * 0.7, half * 0.7], [tent.ridge - 0.42, tent.ridge - 0.38], [-deep * 0.6, -deep * 0.2], tone(tent.lamp));
  pushBulbs(parts.glow, frame, [-half * 0.6, half * 0.6], (tent.eave + tent.ridge) / 2 - 0.25, 0, bulb);
  parts.write({ frame, s: [-half + 0.1, half - 0.1], y: tent.sign, t: deep + 0.17, ...parts.signs.pick("small", spot.salt) });
}

function pushTableSet(parts, frame, spot, look, open) {
  const { table } = look.stall;
  if (!open) return;
  const [half, deep] = [table.length / 2, table.depth / 2];
  pushBox(parts.body, frame, [-half, half], [table.height - 0.03, table.height], [-deep, deep], tone(look.stall.colors.tableTop));
  pushLegs(parts.body, frame, table.length, table.depth, table.height - 0.03, tone(look.stall.colors.post));
  [[-0.45, -1], [0.45, -1], [-0.45, 1], [0.45, 1]].forEach(([s, face], index) => {
    const t = face * (deep + 0.3);
    pushBox(parts.body, frame, [s - 0.15, s + 0.15], [table.stool - 0.03, table.stool], [t - 0.15, t + 0.15], pickTone(table.stools, spot.salt + index, 231));
    pushBox(parts.body, frame, [s - 0.12, s + 0.12], [0, table.stool - 0.03], [t - 0.12, t + 0.12], pickTone(table.stools, spot.salt + index, 231).multiplyScalar(0.8));
  });
}

function pushRack(parts, frame, spot, look, open) {
  const { rack, bulb } = look.stall;
  if (!open) return;
  const half = rack.length / 2;
  const metal = tone(look.stall.colors.rack);
  [-1, 1].forEach((side) => pushBox(parts.body, frame, [side * half - rack.rail, side * half + rack.rail], [0, rack.height], [-rack.rail, rack.rail], metal));
  pushBox(parts.body, frame, [-half, half], [rack.height - rack.rail * 2, rack.height], [-rack.rail, rack.rail], metal);
  const count = Math.floor(rack.length / 0.2);
  for (let index = 0; index < count; index += 1) {
    const s = -half + 0.1 + index * 0.2;
    const drop = 0.6 + hash(spot.salt + index, 241) * 0.35;
    pushBox(parts.body, frame, [s - 0.07, s + 0.07], [rack.height - drop, rack.height - 0.06], [-0.24, 0.24], pickTone(rack.cloth, spot.salt + index, 242));
  }
  pushBulbs(parts.glow, frame, [-half * 0.5, half * 0.5], rack.height + 0.25, 0.1, bulb);
}

function pushHanging(parts, frame, spot, look) {
  const { hanging } = look.signs;
  const along = (hash(spot.salt, 252) < 0.5 ? -1 : 1) * hanging.along;
  parts.write({ frame, s: along, y: [hanging.low, hanging.high], t: [hanging.out - hanging.width / 2, hanging.out + hanging.width / 2], thick: 0.04, ...parts.signs.pick("small", spot.salt + 3) });
}

function pushStandSign(parts, frame, spot, look) {
  const { standSign } = look.stall;
  if (hash(spot.salt, 251) >= standSign.share) return;
  const [side, ahead] = standSign.at;
  const sign = { origin: [frame.origin[0] + frame.out[0] * ahead + frame.along[0] * side, frame.origin[1] + frame.out[1] * ahead + frame.along[1] * side], along: frame.along, out: frame.out };
  const half = standSign.width / 2;
  pushBox(parts.body, sign, [-half - 0.03, half + 0.03], [standSign.foot - 0.03, standSign.foot + standSign.height + 0.03], [-0.03, 0.03], tone(look.stall.colors.signBack));
  parts.write({ frame: sign, s: [-half, half], y: [standSign.foot, standSign.foot + standSign.height], t: 0.035, ...parts.signs.pick("menus", spot.salt) });
}

const BUILDERS = Object.freeze({ cart: pushCart, tent: pushTent, table: pushTableSet, rack: pushRack });

export function pushStall(parts, spot, look, open) {
  const frame = { origin: [spot.x, spot.z], along: spot.along, out: spot.out };
  BUILDERS[spot.kind](parts, frame, spot, look, open);
  if (open && spot.kind !== "table") pushStandSign(parts, frame, spot, look);
  if (open && (spot.kind === "cart" || spot.kind === "tent")) pushHanging(parts, frame, spot, look);
}
