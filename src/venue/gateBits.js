import { box, disc, post } from "../city/landmarkParts.js";
import { FRAME_GATE, KIOSK, MIRROR } from "./campusBoundsConfig.js";

// 規則見 docs/技術規範.md 第 9 節第 80 條（東門紅瓦小警衛亭、文華路白色方框門架、西北角凸面鏡）。
export function kioskPieces() {
  const { radius, sides, base, glass, band, roof, wall, glassLook, cap } = KIOSK;
  const top = base + glass + band;
  return [
    post(wall, radius, base, [0, 0, 0], sides),
    post(glassLook, radius - 0.04, glass, [0, base, 0], sides),
    post(wall, radius, band, [0, base + glass, 0], sides),
    post(wall, radius + roof.out, cap, [0, top, 0], sides),
    post(roof.look, radius + roof.out, roof.rise, [0, top + cap, 0], sides, 0.06),
  ];
}

export function framePieces() {
  const { width, height, post: [thick, deep], beam, look, wing } = FRAME_GATE;
  const side = (sign) => box(look, [thick, height, deep], [sign * (width / 2 + thick / 2), 0, 0]);
  const wingWall = (sign) => box(wing.look, [wing.length, wing.height, wing.thick], [sign * (width / 2 + thick + wing.length / 2), 0, 0]);
  return [side(-1), side(1), box(look, [width + thick * 2, beam, deep], [0, height, 0]), wingWall(-1), wingWall(1)];
}

export function mirrorPieces() {
  const { pole, height, radius, rim, poleLook, rimLook, faceLook } = MIRROR;
  return [post(poleLook, pole, height, [0, 0, 0], 8), disc(rimLook, radius + rim, 0.06, [0, height, 0.06], 20), disc(faceLook, radius, 0.08, [0, height, 0.1], 20)];
}

export function frameStops({ at, yaw }) {
  const { width, post: [thick], wing } = FRAME_GATE;
  const [cos, sin] = [Math.cos(yaw), Math.sin(yaw)];
  const stop = (x, radius) => ({ x: at[0] + x * cos, z: at[1] - x * sin, radius });
  const count = Math.ceil(wing.length / wing.thick / 2);
  const wingStops = (sign) => Array.from({ length: count + 1 }, (_, index) => stop(sign * (width / 2 + thick + (wing.length * index) / count), wing.thick));
  return [-1, 1].flatMap((sign) => [stop(sign * (width / 2 + thick / 2), thick * 0.8), ...wingStops(sign)]);
}

export const kioskStops = ({ at }) => [{ x: at[0], z: at[1], radius: KIOSK.radius + 0.1 }];

export const mirrorStops = ({ at }) => [{ x: at[0], z: at[1], radius: MIRROR.pole + 0.15 }];
