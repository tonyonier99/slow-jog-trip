import * as THREE from "three";
import { CITY } from "./cityConfig.js";
import { openRing } from "./planMath.js";
import { promenadeSpot } from "./promenadePlan.js";
import { FIELD_LINES, PLAZA } from "./qijiaochuanLook.js";
import { PROMENADE } from "./qijiaochuanBanks.js";
import { GRASS_MASK as M } from "./riverGrassConfig.js";
import { profileOf } from "./roadProfile.js";
import { surveyWater } from "./waterPlan.js";

const INK = Object.freeze({ grass: "#fff", bare: "#000" });
const FULL_TURN = Math.PI * 2;

function shapeOf(points, width, filled) {
  const xs = points.map(([x]) => x);
  const zs = points.map(([, z]) => z);
  const pad = width / 2;
  return Object.freeze({ points, width, filled, box: [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad] });
}

const patch = (ring, margin) => shapeOf(openRing(ring), margin * 2, true);
const band = (line, width) => shapeOf(line, width, false);

function roadBands(plan) {
  return plan.roads.flatMap((road) => {
    const profile = profileOf(road);
    return profile ? [band(road.line, profile.carriage + (profile.sidewalk + M.roadMargin) * 2)] : [];
  });
}

function waterShapes(plan) {
  const { pools, streams, half } = surveyWater(plan);
  return [...pools.map(({ ring }) => patch(ring, M.bankMargin)), ...streams.map(({ a, b }) => band([a, b], (half + M.bankMargin) * 2))];
}

function walkShapes(promenade) {
  return (promenade?.pieces ?? []).filter((piece) => piece.walk).map(({ frame, length, walkTo }) => {
    const [t0, t1] = [-M.walkBack, walkTo + PROMENADE.curb.width];
    return patch([promenadeSpot(frame, 0, t0), promenadeSpot(frame, length, t0), promenadeSpot(frame, length, t1), promenadeSpot(frame, 0, t1)], 0);
  });
}

const widthOf = ({ bands }) => Math.max(...bands.map(([, outer]) => outer)) - Math.min(...bands.map(([inner]) => inner));

function siteShapes() {
  const { centre, radius, rim, pieces } = PLAZA;
  const reach = radius + rim + M.plazaMargin;
  const disc = Array.from({ length: pieces }, (_, index) => [centre[0] + Math.cos((index / pieces) * FULL_TURN) * reach, centre[1] + Math.sin((index / pieces) * FULL_TURN) * reach]);
  const lines = [[FIELD_LINES.ditches, FIELD_LINES.ditch], [FIELD_LINES.tracks, FIELD_LINES.track]].flatMap(([list, look]) => list.map(({ line }) => band(line, widthOf(look))));
  return CITY.huilan ? [shapeOf(disc, 0, true), ...lines] : lines;
}

export function bareShapes(plan, promenade = null) {
  const areas = plan.areas.filter(({ kind, ring }) => M.bare.includes(kind) && openRing(ring).length > 2).map(({ ring }) => patch(ring, 0));
  const houses = plan.buildings.map(({ ring }) => patch(ring, M.houseMargin));
  const rails = (plan.rails ?? []).filter(({ line }) => line).map(({ line }) => band(line, M.railHalf * 2));
  return Object.freeze([...areas, ...houses, ...rails, ...roadBands(plan), ...waterShapes(plan), ...walkShapes(promenade)]);
}

export const siteBare = () => Object.freeze(siteShapes());

const meets = ([x0, z0, x1, z1], [x, z], half) => x1 >= x - half && x0 <= x + half && z1 >= z - half && z0 <= z + half;

function trace(context, { points, width, filled }) {
  context.beginPath();
  points.forEach(([x, z], index) => (index === 0 ? context.moveTo(x, z) : context.lineTo(x, z)));
  if (filled) {
    context.closePath();
    context.fill();
  }
  if (width === 0) return;
  context.lineWidth = width;
  context.stroke();
}

export function createGrassMask(side) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [M.pixels, M.pixels];
  const context = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  Object.assign(texture, { flipY: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.NoColorSpace });
  const scale = M.pixels / side;
  function paint(centre, shapes) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = INK.grass;
    context.fillRect(0, 0, M.pixels, M.pixels);
    context.setTransform(scale, 0, 0, scale, M.pixels / 2 - centre[0] * scale, M.pixels / 2 - centre[1] * scale);
    [context.fillStyle, context.strokeStyle, context.lineJoin] = [INK.bare, INK.bare, "round"];
    shapes.filter(({ box }) => meets(box, centre, side / 2)).forEach((shape) => trace(context, shape));
    texture.needsUpdate = true;
  }
  return Object.freeze({ texture, paint });
}
