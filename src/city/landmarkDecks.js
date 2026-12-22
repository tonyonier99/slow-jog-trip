// 規則見 docs/技術規範.md 第 9 節第 174 條「第四輪」：忠烈祠台基、正面石階、側階可以走上去。不引入 three。
import { PALACE_HALL as P } from "./landmarkPalaceConfig.js";
import { palacePlatform } from "./landmarkPalaceFootprint.js";

const worldOf = ({ center, yaw }) => ([x, z]) => [center[0] + Math.cos(yaw) * x + Math.sin(yaw) * z, center[1] - Math.sin(yaw) * x + Math.cos(yaw) * z];
const localOf = ({ center, yaw }, x, z) => {
  const [dx, dz] = [x - center[0], z - center[1]];
  return [Math.cos(yaw) * dx - Math.sin(yaw) * dz, Math.sin(yaw) * dx + Math.cos(yaw) * dz];
};

export const walkable = (spec) => spec.kind === "palace" && Boolean(P.walk);

export function pinRing(fit) {
  const [x0, z0, x1, z1] = P.walk.pin;
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(worldOf(fit));
}

const flightHeight = ({ steps, run }, floor, out) => (out < 0 || out > steps * run ? null : (floor * (steps - Math.floor(Math.min(out / run, steps - 1)))) / (steps + 1));

function heightIn(fit, x, z) {
  const [lx, lz] = localOf(fit, x, z);
  const [hx, hz] = palacePlatform(fit);
  const { stairs, side } = P.mound;
  const floor = P.platform.height;
  if (Math.abs(lx) <= hx && Math.abs(lz) <= hz) return floor;
  if (lz > hz && Math.abs(lx - (stairs.at ?? 0)) <= stairs.width / 2) return flightHeight(stairs, floor, lz - hz);
  if (side && side.sign * lx > hx && Math.abs(lz - side.at) <= side.width / 2) return flightHeight(side, floor, side.sign * lx - hx);
  return null;
}

export const landmarkDecks = (found, levels) =>
  found.flatMap(({ spec, box }, index) => {
    if (!walkable(spec)) return [];
    return [(x, z) => {
      const height = heightIn(box, x, z);
      return height === null ? null : levels[index] + height;
    }];
  });
