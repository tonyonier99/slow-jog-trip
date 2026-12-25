import { beam, box, post } from "../city/landmarkParts.js";
import { QUALITY } from "../quality.js";
import { STREET_THINGS } from "./seventhConfig.js";
import { SEVENTH_POLE_SPOTS } from "./seventhStreetConfig.js";
import { seventhHomePieces } from "./seventhHomes.js";
import { seventhSchoolPieces } from "./seventhSchool.js";

const LOW = QUALITY.id === "low";

const rings = (count, radius, tall, [x, z], from, [odd, even]) => Array.from({ length: count }, (_, index) => post(index % 2 ? odd : even, radius, tall, [x, from + index * tall, z], 10));

function lampPieces({ at: [x, z], toward, striped }) {
  const { high, radius, arm, rise, head, stripes, stripe } = STREET_THINGS.lamp;
  const bend = [[0, 0], [0.35, 0.62], [0.7, 0.92], [1, 1]].map(([out, up]) => [x, high + rise * up, z + toward * arm * out]);
  const arms = bend.slice(1).map((to, index) => beam("lampGrey", bend[index], to, [0.08, 0.08]));
  const lamp = box("lampGrey", [head[2], head[1], head[0]], [x, high + rise - 0.06, z + toward * (arm + head[0] / 2)]);
  const base = [post("lampGrey", radius, high, [x, 0, z], 10, radius * 0.7), ...arms, lamp];
  return striped && !LOW ? [...base, ...rings(stripes, radius + 0.02, stripe, [x, z], 0.1, ["campusSash", "signalDark"]), ...signPieces([x, z])] : base;
}

function signPieces([x, z]) {
  const { mirror, plates } = STREET_THINGS;
  const [wide, tall] = plates.size;
  return [
    ...plates.y.map((y, index) => box("guideGreen", index ? [wide, tall, 0.04] : [0.04, tall, wide], [x, y, z])),
    beam("signalRed", [x, mirror.y, z - 0.36], [x, mirror.y, z - 0.42], [mirror.radius * 2, mirror.radius * 2]),
    beam("lampGrey", [x + 0.03, mirror.y, z - 0.36], [x + 0.03, mirror.y, z - 0.44], [mirror.radius * 1.7, mirror.radius * 1.7]),
  ];
}

function signalPieces() {
  const { at: [x, z], high, arm, level, head, sleeve } = STREET_THINGS.signal;
  const face = x - head[2] / 2 - 0.05;
  const across = z - arm + head[0] / 2;
  const lights = ["signalRed", "signalDark", "signalDark"].map((tone, index) => box(tone, [0.04, 0.24, 0.24], [face, level + 0.02, across - 0.33 + index * 0.33]));
  return [post("signalDark", 0.09, high, [x, 0, z], 10, 0.07), beam("signalDark", [x, level + 0.15, z], [x, level + 0.15, z - arm], [0.08, 0.08]), box("signalDark", [head[2], head[1], head[0]], [x, level - 0.04, across]), ...lights, ...rings(sleeve, 0.13, 0.22, [x, z], 0.25, ["chevronYellow", "chevronBlack"])];
}

function polePieces([x, z]) {
  const { radius, from, pitch, count } = STREET_THINGS.band;
  return rings(count, radius, pitch, [x, z], from, ["chevronYellow", "chevronBlack"]);
}

function streetPieces() {
  const { lamps, guy } = STREET_THINGS;
  const wire = LOW ? [] : [beam("chevronYellow", guy.from, guy.to, [guy.thick, guy.thick])];
  return [...lamps.flatMap(lampPieces), ...signalPieces(), ...(LOW ? [] : SEVENTH_POLE_SPOTS.banded.flatMap(polePieces)), ...wire];
}

export const seventhPieces = () => [...seventhSchoolPieces(), ...seventhHomePieces(), ...streetPieces()];
