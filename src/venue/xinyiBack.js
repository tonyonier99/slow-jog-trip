import { libraryBackPieces } from "./xinyiBackLibrary.js";
import { towerPieces } from "./xinyiBackTower.js";
import { wingPieces } from "./xinyiBackWing.js";
import { yardPieces } from "./xinyiBackYard.js";

// 規則見 docs/技術規範.md 第 9 節第 226 條「民權八街校園側」。
export const xinyiBackPieces = () => [...towerPieces(), ...wingPieces(), ...libraryBackPieces(), ...yardPieces()];
