import { beam, box, post } from "../city/landmarkParts.js";
import { RENYAN_LANE as L } from "./renyanFrontConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 175 條「第三輪：北面車道」：紅色路緣線、圍網底下的矮緣石、花台的米黃壓邊、球場高燈柱。
const strip = ({ line: [a, b], look, wide, high, lift = 0 }) => beam(look, [a[0], lift + high / 2, a[1]], [b[0], lift + high / 2, b[1]], [wide, high]);

function lampPost([x, z]) {
  const { height, radius, sides, look, arm, head } = L.pole;
  return [
    post(look, radius[0], height, [x, 0, z], sides, radius[1]),
    box(look, [arm, 0.08, 0.08], [x, height - 0.1, z]),
    ...[-1, 1].map((side) => box(look, head, [x + (side * arm) / 2, height - 0.1, z])),
  ];
}

export const lanePieces = () => [...L.strips.map(strip), ...L.poles.flatMap(lampPost)];

export const laneStops = () => L.poles.map(([x, z]) => ({ x, z, radius: L.pole.stop }));
