import { hash } from "../city/planMath.js";
import { beam, box, metricGrid, posed } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { LANE_SITE } from "./laneSideConfig.js";

const LOW = QUALITY.id === "low";
const SALT = 937;
const mid = ([a, b]) => (a + b) / 2;
const size = ([a, b]) => b - a;
const lerp = ([a, b], share) => a + (b - a) * share;
const block = (material, x, y, z) => box(material, [size(x), size(y), size(z)], [mid(x), y[0], mid(z)]);

function shedPieces({ x, z, top, ridge, post, girt, rust, tarp, net }) {
  const xs = [x[0], mid(x), x[1]];
  const legs = xs.flatMap((at) => z.map((b) => block("siteSteel", [at - post / 2, at + post / 2], [0, top], [b - post / 2, b + post / 2])));
  const rafters = xs.flatMap((at) => [beam("siteSteel", [at, top, z[0] - 0.6], [at, ridge, mid(z)], [girt, girt * 1.6]), beam("siteSteel", [at, ridge, mid(z)], [at, top, z[1] + 0.6], [girt, girt * 1.6])]);
  const long = [z[0], z[1]].map((b) => beam("siteSteel", [x[0], top, b], [x[1], top, b], [girt, girt]));
  if (LOW) return [...legs, ...long];
  const rusty = [beam("siteRust", [x[1] - 4, top - 0.9, z[1] + 0.5], [x[1] + 3, top - 0.9, z[1] + 0.5], [rust, rust]), block("siteRust", [x[1] - 1, x[1] - 1 + rust], [0, top - 1], [z[1] + 0.4, z[1] + 0.4 + rust])];
  const screen = metricGrid("siteGreen", [net.y.map((y) => [x[0], y, net.z]), net.y.map((y) => [x[1], y, net.z])], [0, 0, 1]);
  return [...legs, ...rafters, ...long, ...rusty, screen, block("siteBlue", [x[0] + 1, x[1] - 1], tarp.y, [tarp.z - 0.05, tarp.z + 0.05])];
}

function scrapPieces({ x, z, count, long, thick }, salt) {
  return Array.from({ length: count }, (_, index) => {
    const [a, b, turn, reach] = [0, 1, 2, 3].map((step) => hash(index * 7 + step, salt));
    const [at, side, yaw, length] = [lerp(x, a), lerp(z, b), (turn - 0.5) * 1.6, lerp(long, reach)];
    const material = ["siteSteel", "siteWood", "cement", "siteRust"][index % 4];
    return posed(box(material, [length, thick, thick * 1.8], [0, 0, 0]), { yaw, tilt: (hash(index, salt + 1) - 0.5) * 0.1, at: [at, 0.1 + hash(index, salt + 2) * 0.5, side] });
  });
}

function timberPieces({ x, z, count, layers, thick }) {
  return Array.from({ length: count }, (_, index) => {
    const layer = index % layers;
    const at = lerp([z[0], z[1]], hash(index, SALT + 3));
    const shift = (hash(index, SALT + 4) - 0.5) * 1.2;
    return posed(box(index % 3 ? "houseWoodPale" : "houseWood", [size(x), thick, thick * 2.2], [0, 0, 0]), { yaw: (hash(index, SALT + 5) - 0.5) * 0.16, at: [mid(x) + shift, 0.05 + layer * thick * 1.6, at] });
  });
}

function railPieces([ax, az, bx, bz]) {
  const { high, bars, post, bar } = LANE_SITE.rail;
  const legs = [0, 0.5, 1].map((share) => box("siteWood", [post, high, post], [ax + (bx - ax) * share, 0, az + (bz - az) * share]));
  return [...legs, ...bars.map((y) => beam("siteWood", [ax, y, az], [bx, y, bz], [bar * 0.5, bar]))];
}

function diggerPieces({ at, yaw, track, gauge, cab, body, lift, boom, thick, bucket }) {
  const treads = [-1, 1].map((side) => box("diggerDark", track, [0, 0, side * gauge]));
  const arm = boom.slice(1).map(([x, y], index) => beam("diggerYellow", [boom[index][0], boom[index][1], 0], [x, y, 0], [thick, thick * (1.2 - index * 0.2)]));
  const [endX, endY] = boom.at(-1);
  const local = [
    ...treads, box("diggerDark", [1.4, lift - track[1], 1.4], [0, track[1], 0]), box("diggerYellow", body, [-0.5, lift, 0]),
    box("diggerDark", cab, [0.35, lift + 0.35, -0.6]), box("diggerYellow", [cab[0] + 0.1, 0.12, cab[2] + 0.1], [0.35, lift + 0.35 + cab[1], -0.6]),
    ...arm, box("diggerDark", bucket, [endX - 0.2, endY - bucket[1], 0]),
  ];
  return local.map((item) => posed(item, { yaw, at: [at[0], 0, at[1]] }));
}

export function laneSitePieces() {
  const { shed, scrap, timber, rails, digger } = LANE_SITE;
  const base = [...shedPieces(shed), ...diggerPieces(digger)];
  return LOW ? base : [...base, ...scrapPieces(scrap, SALT), ...timberPieces(timber), ...rails.flatMap(railPieces)];
}
