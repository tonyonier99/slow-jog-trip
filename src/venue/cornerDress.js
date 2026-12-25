import { dressWall } from "../city/houseParts/wallDress.js";
import { BACK_DRESS, EAST_DRESS, FRONT_DRESS, ROOF_DRESS, SIDE_DRESS } from "./cornerDressConfig.js";
import { CORNER_RING } from "./cornerShopConfig.js";

const { west, bend, east, north, back } = CORNER_RING;

export const cornerDress = () => [
  dressWall([west, bend], FRONT_DRESS),
  dressWall([bend, east], SIDE_DRESS),
  dressWall([east, north], EAST_DRESS),
  dressWall([north, back], BACK_DRESS),
  { spots: ROOF_DRESS.map((spot) => ({ size: [1, 1, 1], ...spot })), panes: [], marks: [] },
];
