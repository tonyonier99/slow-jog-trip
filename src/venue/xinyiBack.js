import { cornerWingPieces } from "./cornerWing.js";
import { towerPieces } from "./xinyiBackTower.js";
import { wingPieces } from "./xinyiBackWing.js";
import { yardPieces } from "./xinyiBackYard.js";

export const xinyiBackPieces = () => [...towerPieces(), ...wingPieces(), ...cornerWingPieces(), ...yardPieces()];
