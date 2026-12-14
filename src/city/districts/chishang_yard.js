import { frameOf } from "../detailBuffers.js";
import { hash } from "../planMath.js";
import { at } from "./dadaocheng_shapes.js";
import { roomAt } from "./chishang_parts.js";
import { PROPS, pushChair, pushCrates, pushPalletStack, pushPot, pushScooter, pushTiller, pushTools } from "./chishang_props.js";

const YARD = Object.freeze({
  edgeGap: 0.5,
  scooterPitch: 0.95,
  scooters: 2,
  wallGap: 0.25,
  chairPitch: 0.6,
  chairOut: 1.9,
  potOut: 0.35,
  minSide: 4.5,
  sideSlots: Object.freeze({ tiller: 0.8, tools: 2.8, crates: 3.8, pallet: 4.8 }),
  palletMin: 6.5,
  salts: Object.freeze({ scooter: 801, chair: 802, pot: 803, crate: 804, count: 805 }),
  footprints: Object.freeze({
    scooter: Object.freeze([Object.freeze([0, 0.45, 0.45]), Object.freeze([0, 1.3, 0.45])]),
    chair: Object.freeze([Object.freeze([0.23, 0.23, 0.3])]),
    pot: Object.freeze([Object.freeze([0, 0, 0.28])]),
    tiller: Object.freeze([Object.freeze([0.3, 0.4, 0.4]), Object.freeze([0.3, 1.2, 0.4])]),
    tools: Object.freeze([Object.freeze([0.3, 0, 0.3])]),
    crates: Object.freeze([Object.freeze([0.27, 0.19, 0.3])]),
    pallet: Object.freeze([Object.freeze([0.55, 0.55, 0.55])]),
  }),
});

function solid(buffers, frame, [s, t], kind, draw) {
  const circles = YARD.footprints[kind].map(([ds, dt, radius]) => ({ s: s + ds, t: t + dt, radius }));
  if (!circles.every((c) => roomAt(buffers, frame, c.s, c.t, c.radius))) return false;
  draw();
  circles.forEach((c) => buffers.block?.({ frame, ...c }));
  return true;
}

export function pushFrontLife(buffers, building, edge, [from, to]) {
  const frame = frameOf(edge);
  const width = PROPS.scooter.width;
  let s = from + YARD.edgeGap + width / 2;
  const count = Math.min(YARD.scooters, 1 + Math.floor(hash(building.index, YARD.salts.count) * YARD.scooters));
  for (let index = 0; index < count && s + width / 2 < to - YARD.edgeGap; index += 1) {
    const place = [s, YARD.wallGap];
    solid(buffers, frame, place, "scooter", () => pushScooter(buffers, frame, place, hash(building.index * 3 + index, YARD.salts.scooter)));
    s += YARD.scooterPitch;
  }
  const chairs = [s, s + YARD.chairPitch].filter((c) => c + PROPS.chair.size < to - YARD.edgeGap);
  chairs.forEach((c, index) => solid(buffers, frame, [c, YARD.chairOut], "chair", () => pushChair(buffers, frame, [c, YARD.chairOut], hash(building.index * 5 + index, YARD.salts.chair))));
  const pots = [from + YARD.edgeGap, to - YARD.edgeGap, s + YARD.chairPitch * 2].filter((p) => p > from && p < to);
  pots.forEach((p, index) => {
    const spot = at(frame, p, 0, YARD.potOut);
    solid(buffers, frame, [p, YARD.potOut], "pot", () => pushPot(buffers, [spot[0], spot[2]], hash(building.index * 11 + index, YARD.salts.pot)));
  });
}

export function pushSideYard(buffers, building, edge, { farm = true } = {}) {
  if (!edge || edge.length < YARD.minSide) return;
  const frame = frameOf(edge);
  const { tiller, tools, crates, pallet } = YARD.sideSlots;
  const roll = hash(building.index, YARD.salts.crate);
  const wall = YARD.wallGap;
  if (farm) solid(buffers, frame, [tiller, wall], "tiller", () => pushTiller(buffers, frame, [tiller, wall]));
  solid(buffers, frame, [tools, wall], "tools", () => pushTools(buffers, frame, tools, roll));
  solid(buffers, frame, [crates, wall], "crates", () => pushCrates(buffers, frame, [crates, wall], roll));
  if (edge.length >= YARD.palletMin) solid(buffers, frame, [pallet, wall], "pallet", () => pushPalletStack(buffers, frame, [pallet, wall], roll));
}
