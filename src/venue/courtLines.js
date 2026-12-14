import { BASKETBALL, SURROUND_FLAT, TENNIS, VOLLEYBALL } from "./surroundConfig.js";
import { arc } from "./courtFrame.js";

const STEPS = SURROUND_FLAT.arcSteps;
const TURN = Math.PI * 2;
const HALF = Math.PI / 2;

const rectangle = (halfS, halfT) => [[-halfS, -halfT], [halfS, -halfT], [halfS, halfT], [-halfS, halfT], [-halfS, -halfT]];
const across = (s, halfT) => [[s, -halfT], [s, halfT]];
const mirror = (lines) => [...lines, ...lines.map((line) => line.map(([s, t]) => [-s, t]))];

function basketballEnd() {
  const [length, width] = BASKETBALL.size;
  const [halfS, halfT] = [length / 2, width / 2];
  const basket = halfS - BASKETBALL.basket;
  const freeLine = halfS - BASKETBALL.key.length;
  const keyHalf = BASKETBALL.key.width / 2;
  const { radius, side } = BASKETBALL.three;
  const wing = halfT - side;
  const meet = basket - Math.sqrt(radius * radius - wing * wing);
  const swing = Math.atan2(wing, meet - basket);
  return [
    [[halfS, -keyHalf], [freeLine, -keyHalf], [freeLine, keyHalf], [halfS, keyHalf]],
    arc([freeLine, 0], BASKETBALL.freeThrow, HALF, HALF * 3, STEPS),
    [[halfS, -wing], [meet, -wing]],
    [[halfS, wing], [meet, wing]],
    arc([basket, 0], radius, swing, TURN - swing, STEPS),
    arc([basket, 0], BASKETBALL.noCharge, HALF, HALF * 3, STEPS),
  ];
}

function basketball() {
  const [length, width] = BASKETBALL.size;
  return [rectangle(length / 2, width / 2), across(0, width / 2), arc([0, 0], BASKETBALL.centreCircle, 0, TURN, STEPS), ...mirror(basketballEnd())];
}

function tennis() {
  const [length, width] = TENNIS.size;
  const [halfS, halfT, singles] = [length / 2, width / 2, TENNIS.singles / 2];
  return [
    rectangle(halfS, halfT),
    [[-halfS, -singles], [halfS, -singles]],
    [[-halfS, singles], [halfS, singles]],
    across(-TENNIS.service, singles),
    across(TENNIS.service, singles),
    [[-TENNIS.service, 0], [TENNIS.service, 0]],
    ...mirror([[[halfS, 0], [halfS - TENNIS.centreMark, 0]]]),
  ];
}

function volleyball() {
  const [length, width] = VOLLEYBALL.size;
  return [rectangle(length / 2, width / 2), across(0, width / 2), across(-VOLLEYBALL.attack, width / 2), across(VOLLEYBALL.attack, width / 2)];
}

const LINES = Object.freeze({ basketball, tennis, volleyball });

export const courtLines = (sport) => LINES[sport]();
