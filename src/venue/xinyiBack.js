import { libraryBackPieces } from "./xinyiBackLibrary.js";
import { towerPieces } from "./xinyiBackTower.js";
import { wingPieces } from "./xinyiBackWing.js";
import { yardPieces } from "./xinyiBackYard.js";

export const xinyiBackPieces = () => [...towerPieces(), ...wingPieces(), ...libraryBackPieces(), ...yardPieces()];
