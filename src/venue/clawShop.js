import { hash } from "../city/planMath.js";
import { beam, disc, grid, posed, post } from "../city/landmarkParts.js";
import { CLAW_EAST as E, CLAW_POLE as P, CLAW_SHOP as S, CLAW_THINGS as G, CLAW_TOWER as T, CLAW_WIRES, CLAW_WIRE_STEPS } from "./clawShopConfig.js";
import { FINE, cooler, grille, onWall, pane, sign, solid, wallWith, wide, windowIn } from "./cornerKit.js";
import { bladePieces, boardPieces, eavePieces, fine } from "./rowFrontKit.js";
import { tuftPieces } from "./wildPlants.js";

const slab = (look, [x0, x1], [z0, z1], y, up) => grid(look, [[[x0, y, z0], [x1, y, z0]], [[x0, y, z1], [x1, y, z1]]], [[[x0, z0], [x1, z0]], [[x0, z1], [x1, z1]]], [0, up, 0]);

function hallPieces() {
  const { x, z } = S.inside;
  const y = [S.floor, S.ceiling];
  return [
    slab("cornerGrey", x, z, S.floor, 1),
    slab("cornerNight", x, z, S.ceiling, -1),
    slab("rowEaveDark", [x[0] - 0.05, x[1]], [z[0], z[1] + 0.05], S.roof, 1),
    ...onWall([pane("cornerNight", [0, wide(x)], y)], [x[0], z[0]], [x[1], z[0]]),
    ...onWall([pane("cornerNight", [0, wide(z)], y)], [x[1], z[1]], [x[1], z[0]]),
    ...S.posts.map(([px, pz]) => solid("cornerDark", [px - 0.1, px + 0.1], y, [pz - 0.1, pz + 0.1])),
    ...S.lamps.map(([px, pz]) => solid("lamp", [px - 0.16, px + 0.16], [S.ceiling - 0.06, S.ceiling - 0.01], [pz - 0.16, pz + 0.16])),
    ...S.fronts.flatMap(({ from, to, wide: long, boards }) => onWall([solid("cornerDark", [0, long], [S.ceiling, S.roof], [-0.2, 0]), ...boards.flatMap(boardPieces)], from, to)),
  ];
}

function machinePieces({ from, to, wide: long, deep = S.machine.deep }) {
  const { base, deck, glass, top, high, rim } = S.machine;
  const s = [0.03, long - 0.03];
  const inner = [s[0] + rim, s[1] - rim];
  const bars = [s[0], s[1] - rim].map((a) => solid("rowClaw", [a, a + rim], [base, high], [-0.02, 0.05]));
  const rails = [deck[1], glass[1], high - 0.05].map((y) => solid("rowClaw", s, [y, y + 0.06], [-0.02, 0.06]));
  return onWall([
    solid("rowClaw", s, [base, high], [-deep, -0.02]),
    solid("cornerNight", s, [S.floor, base], [-deep + 0.05, -0.08]),
    sign("deck", inner, deck, 0.012), sign("prizes", inner, glass, -0.005), sign("topper", inner, top, 0.012),
    ...bars, ...rails,
    ...[s[0] - 0.03, s[1] - 0.01].map((a) => solid("rowNeon", [a, a + 0.045], [base, high], [0.02, 0.08])),
    ...fine(() => [0.3, 0.7].flatMap((share) => {
      const mid = inner[0] + wide(inner) * share;
      return [solid("cornerRed", [mid - 0.05, mid + 0.05], [deck[1] - 0.14, deck[1] - 0.04], [0.01, 0.1]), solid("cornerDark", [mid - 0.2, mid + 0.2], [base + 0.04, deck[0] - 0.04], [0, 0.02]), solid("cornerPale", [mid + 0.1, mid + 0.18], [deck[0] + 0.12, deck[0] + 0.3], [0.01, 0.05])];
    })),
  ], from, to);
}

function columnPieces() {
  const { from, to, wide: long, menu, prizes } = S.column;
  const { at: [x, z], wide: w, y } = S.flag;
  return [
    ...onWall([solid("cornerNight", [0, long], [S.floor, S.ceiling], [-0.4, 0]), sign("menuGlow", [0.06, long - 0.06], menu, 0.01), sign("prizes", [0.06, long - 0.06], prizes, 0.01)], from, to),
    post("cornerSteel", 0.018, y[1] + 0.05, [x, 0, z], 6),
    post("cornerDark", 0.2, 0.06, [x, 0, z], 10),
    ...onWall([sign("flag", [0.02, w], y, 0.01), pane("cornerPale", [0.02, w], y, 0)], [x, z], [x + 0.9, z + 0.42]),
  ];
}

function eastPieces() {
  const { from, to, wide: long, panels, shop, awning, boards, legs, blades } = E;
  const high = awning.y;
  const edge = [awning.out - 0.12, awning.out - 0.06];
  return onWall([
    solid("cornerGrey", [0, long], [0, 0.06], [-2, 0.2]),
    ...panels.map(({ s, look }) => solid(look, s, [0.06, high], [-0.15, 0])),
    sign(shop.art, shop.s, [0.5, high], -0.7), solid("cornerSteel", shop.s, [0.06, 0.95], [-0.75, -0.2]),
    solid("rowEaveDark", [0, long], [high, S.roof + 0.05], [-0.4, 0.02]),
    ...boards.flatMap(boardPieces), ...eavePieces(awning), ...blades.flatMap(bladePieces),
    ...legs.map((s) => solid("rowYellow", [s - 0.03, s + 0.03], [0, awning.y - awning.drop], edge)),
    ...fine(() => legs.map((s, index) => solid("rowYellow", [s - 0.02, s + 0.02], [0.9 + index * 0.1, 0.94 + index * 0.1], [0, edge[0]]))),
  ], from, to);
}

function glassBand(long) {
  const { y, every, transom, sill } = T.band;
  const sashes = Math.max(1, Math.round(long / every));
  return [...windowIn({ s: [0, long], y, sashes, transom, frame: "rowTealBar", glass: ["cornerGlass", "cornerGlass", "cornerGlass", "cornerPale"], bar: 0.09 }, "rowTealBar"), solid("rowEaveDark", [-0.05, long + 0.05], [y[0] - sill, y[0]], [-0.1, 0.14]), solid("rowTealBar", [-0.02, long + 0.02], [y[1] - 0.05, y[1] + 0.12], [-0.02, 0.1])];
}

function caged(salt, s, y, t) {
  const box = grille({ s: [s[0] - 0.15, s[1] + 0.15], y: [y[0] - 0.25, y[1] + 0.2], out: 0.62, every: 0.4, look: "cornerAlu", flat: true });
  const cage = hash(salt, 3) < 0.7 ? [...box, ...fine(() => [solid("rowEave", [s[0] - 0.2, s[1] + 0.2], [y[1] + 0.2, y[1] + 0.24], [0, 0.72]), solid("cornerGrey", [s[0] - 0.15, s[1] + 0.15], [y[0] - 0.29, y[0] - 0.25], [0, 0.62])])] : [];
  const unit = hash(salt, 5) < T.coolers.share ? fine(() => cooler([s[1] + 0.25, y[0] - T.coolers.drop, 0.05], { plain: true })) : [];
  return [...cage, ...unit].map((item) => posed(item, { at: [0, 0, t] }));
}

function towerFace({ wide: long, ends, windows }, order) {
  const outer = [-ends[0] * T.over, long + ends[1] * T.over];
  const [third, ...uppers] = [T.third.y, ...T.uppers];
  const low = wallWith("rowLavender", [0, long], [T.band.y[1], T.ledge.y[0]], windows.map(({ s }) => ({ s, y: third })));
  const upper = wallWith("rowLavender", outer, [T.ledge.y[1], T.top], uppers.flatMap((y) => windows.map(({ s }) => ({ s, y }))));
  const panes = uppers.flatMap((y, floor) => windows.flatMap(({ s }, index) => windowIn({ s, y, sashes: 2, flat: true }, "rowLavender").map((item) => ({ item, floor, index }))).map(({ item }) => item));
  const hung = uppers.flatMap((y, floor) => windows.flatMap(({ s }, index) => caged(order * 41 + floor * 7 + index, s, y, T.over)));
  return [
    ...glassBand(long), ...low, ...windows.flatMap(({ s }) => windowIn({ s, y: third, sashes: 2, flat: true }, "rowLavender")),
    solid("cornerPale", [outer[0] - 0.02, outer[1] + 0.02], T.ledge.y, [-0.1, T.ledge.out]),
    ...[...upper, ...panes].map((item) => posed(item, { at: [0, 0, T.over] })), ...hung,
    solid("cornerPale", outer, [T.top, T.top + 0.12], [T.over - 0.25, T.over + 0.06]),
    ...fine(() => [solid("rowDuct", [0.35, 0.45], [T.band.y[1] + 0.2, T.ledge.y[0]], [0.02, 0.12])]),
  ];
}

function polePieces() {
  const { at: [x, z], radius, high, look, stripes, arms, braces, pins, cans, can, box } = P;
  const rows = Math.floor(stripes.high / stripes.step);
  const turns = Array.from({ length: 13 }, (_, index) => (index / 12) * Math.PI * 2);
  const ringAt = (y) => turns.map((turn) => [x + Math.cos(turn) * stripes.radius, y + (turn / Math.PI / 2) * stripes.step * 2, z + Math.sin(turn) * stripes.radius]);
  const bands = Array.from({ length: rows }, (_, row) => turns.slice(1).map((turn, index) => {
    const [low, up] = [ringAt(row * stripes.step - stripes.rise), ringAt((row + 1) * stripes.step - stripes.rise)];
    const facing = (turn + turns[index]) / 2;
    return grid(row % 2 ? "rowYellow" : "cornerNight", [[low[index], low[index + 1]], [up[index], up[index + 1]]], [[[0, 0], [1, 0]], [[0, 1], [1, 1]]], [Math.cos(facing), 0, Math.sin(facing)]);
  })).flat();
  return [
    post(look, radius, high, [x, 0, z], 12, radius * 0.72), ...bands,
    ...arms.map(({ y, reach }) => solid("cornerSteel", [x - 0.05, x + 0.05], [y, y + 0.1], [z + reach[0], z + reach[1]])),
    ...braces.map(({ y, reach }) => beam("cornerSteel", [x, y[0], z], [x, y[1], z + reach], [0.05, 0.05])),
    ...cans.map(({ reach, y }) => post("rowDuct", can.radius, can.high, [x + 0.3, y, z + reach], 10)),
    solid("cornerSteel", [x - box.size[0] / 2, x + box.size[0] / 2], box.y, [z - radius - box.size[1], z - radius]),
    ...fine(() => arms.filter((_, index) => index % 2 === 0).flatMap(({ y }) => pins.map((reach) => post("cornerBrown", 0.05, 0.2, [x, y + 0.1, z + reach], 7, 0.035)))),
  ];
}

function ropePieces({ from, to, sag, thick }) {
  const points = Array.from({ length: CLAW_WIRE_STEPS + 1 }, (_, index) => index / CLAW_WIRE_STEPS).map((share) => from.map((value, axis) => value + (to[axis] - value) * share - (axis === 1 ? Math.sin(share * Math.PI) * sag : 0)));
  return points.slice(1).map((point, index) => beam("cornerNight", points[index], point, [thick, thick]));
}

function thingPieces() {
  const { radius, y, look, rod } = G.disc;
  const { at: [cx, cz], size: [w, h, d], look: steel, foot } = G.cabinet;
  const plates = G.discs.flatMap(({ at: [x, z], yaw }) => [
    disc(look, radius, 0.03, [0, y, 0], 12), disc("cornerWhite", radius * 0.8, 0.034, [0, y, 0], 12), disc(look, radius * 0.72, 0.038, [0, y, 0], 12),
    ...[-1, 1].flatMap((side) => [beam(look, [side * 0.2, 0, 0.16], [side * 0.2, y, 0], [rod, rod]), beam(look, [side * 0.2, 0, -0.16], [side * 0.2, y, 0], [rod, rod])]),
  ].map((item) => posed(item, { yaw, at: [x, 0, z] })));
  return [
    ...plates,
    solid(steel, [cx - w / 2, cx + w / 2], [foot, h], [cz - d / 2, cz + d / 2]),
    solid("rowYellow", [cx - w / 2 - 0.03, cx + w / 2 + 0.03], [0, foot], [cz - d / 2 - 0.03, cz + d / 2 + 0.03]),
    ...Array.from({ length: 4 }, (_, index) => cx - w / 2 + 0.05 + index * 0.22).map((x) => solid("cornerNight", [x, x + 0.1], [0, foot], [cz + d / 2 + 0.03, cz + d / 2 + 0.036])),
  ];
}

export function clawShopPieces() {
  return [
    ...hallPieces(), ...S.machines.flatMap(machinePieces), ...columnPieces(), ...eastPieces(),
    ...T.faces.flatMap((face, order) => onWall(towerFace(face, order), face.from, face.to)),
    slab("cornerGrey", [-285.6, -274], [-128, -118.1], T.top - 0.3, 1),
    ...polePieces(), ...thingPieces(),
    ...(FINE ? [...CLAW_WIRES.flatMap(ropePieces), ...G.weeds.flatMap(([x, z], order) => tuftPieces([x, 0, z], G.weed, order + 40))] : []),
  ];
}
