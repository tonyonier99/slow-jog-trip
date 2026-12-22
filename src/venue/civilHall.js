import { CIVIL_HALL } from "./civilHallConfig.js";
import { flowerCubes } from "./civilWalk.js";

// 規則見 docs/技術規範.md 第 9 節第 178 條「第二輪」（土木水利館樓前場地：字牌、可走面、擋邊、植栽）。
const H = CIVIL_HALL;
const NORTH = Math.PI;
const middle = ([a, b]) => (a + b) / 2;
const halves = ([a, b]) => Object.freeze([-(b - a) / 2, (b - a) / 2]);

const padOf = ({ x, z }, low, high, steps) => Object.freeze({ at: Object.freeze([middle(x), middle(z)]), yaw: 0, x: halves(x), z: halves(z), low, high, steps, lowSide: -1 });

export function civilGroundSite() {
  const { steps, floor, wing, high } = H.pads;
  return Object.freeze({
    view: H.view,
    plates: Object.freeze([Object.freeze({ key: "civilName", at: H.name.at, yaw: NORTH })]),
    stepPads: Object.freeze([padOf(steps, 0, high, steps.count), padOf(floor, high, high, 0), padOf(wing, high, high, 0)]),
    edgeStops: H.stops,
    solids: H.solids,
  });
}

// 花台綠籬自己一個場地：離遠了（bedView）就不畫。
export const civilBedSite = () => Object.freeze({ view: H.bedView, cubes: flowerCubes(), hedges: Object.freeze([...Object.values(H.hedges), H.terraceHedge]) });

export const civilTrees = () => H.trees;
