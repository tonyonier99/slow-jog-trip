// 規則見 docs/技術規範.md 第 9 節第 188 條「樓前與步道」：綠籬、花缽花叢、擋邊、入口平台可走面（數字在 city/archLangConfig.js、archLangGroundsConfig.js）。
import { ARCH_LANG } from "../city/archLangConfig.js";
import { ARCH_LANG_GROUNDS as G } from "../city/archLangGroundsConfig.js";

const list = (items) => Object.freeze(items.map((item) => Object.freeze(item)));
const rect = ([x0, x1], [z0, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const mid = ([a, b]) => (a + b) / 2;
const half = ([a, b]) => Math.abs(b - a) / 2;
const reach = (range) => Object.freeze([-half(range), half(range)]);
const { gate, gateWalls, apron, slab, north } = ARCH_LANG;
const run = (line, box, lift = 0) => ({ line, box: { ...box, lift }, tint: G.hedge.tint, scale: 1, lift });

const flowers = () => {
  const { spots, flower: { width, height, length }, high } = G.pots;
  return spots.map(([x, z]) => run([[x, z - length / 2], [x, z + length / 2]], { width, height }, high));
};

const hedgeSolid = (box) => ([[x0, z0], [x1, z1]]) => {
  const out = box.width / 2;
  return x0 === x1 ? rect([x0 - out, x0 + out], [z0, z1]) : rect([x0, x1], [z0 - out, z0 + out]);
};

const disc = ({ at: [x, z], radius, sides }) => Array.from({ length: sides }, (_, index) => [x + Math.cos((index / sides) * Math.PI * 2) * radius, z + Math.sin((index / sides) * Math.PI * 2) * radius]);

function solids() {
  const front = slab.z[1];
  return [
    ...G.hedge.lines.map(hedgeSolid(G.hedge.box)),
    ...G.shrub.lines.map(hedgeSolid(G.shrub.box)),
    ...G.pots.spots.map(([x, z]) => rect([x - G.pots.size / 2, x + G.pots.size / 2], [z - G.pots.size / 2, z + G.pots.size / 2])),
    disc(G.ring),
    rect(gate.x, [gate.z[0], gate.z[0] + gate.post]), rect(gate.x, [gate.z[1] - gate.post, gate.z[1]]),
    ...gateWalls.map(({ x, z }) => rect(x, z)),
    ...apron.cheeks.map(({ x }) => rect(x, [front, front + apron.out])),
  ];
}

export function archLangSite() {
  const z = [slab.z[1], slab.z[1] + apron.out - 0.9];
  const { posts, out, post } = north.canopy;
  return Object.freeze({
    view: G.view,
    hedges: list([...G.hedge.lines.map((line) => run(line, G.hedge.box)), ...G.shrub.lines.map((line) => ({ ...run(line, G.shrub.box), cards: "hedge" })), ...flowers()]),
    solids: list(solids()),
    stops: list([...G.bollards.spots, ...G.palms.spots, ...posts.map((x) => [x, slab.z[0] - out + 0.5 + post / 2])]),
    stepPads: list([{ at: [mid(apron.x), mid(z)], yaw: 0, x: reach(apron.x), z: reach(z), low: apron.high, high: apron.high, steps: 0, lowSide: 1 }]),
    plates: list([{ key: "langName", at: [mid(ARCH_LANG.vault.plate.x), slab.z[1] + ARCH_LANG.vault.plate.out + 0.02], yaw: 0 }]),
  });
}
