import { drumPieces } from "./gymDrum.js";
import { GYM_CORE } from "./gymHallConfig.js";
import { northPieces } from "./gymNorth.js";
import { roofHeight, roofPieces } from "./gymRoof.js";
import { southPieces } from "./gymSouth.js";
import { ribbon, slab } from "./gymSkin.js";
import { stairPieces } from "./gymStair.js";
import { westPieces } from "./gymWest.js";

// 規則見 docs/技術規範.md 第 9 節第 192 條「體育館」。
const corePieces = () => [slab("tan", GYM_CORE.x, [0, GYM_CORE.low], [GYM_CORE.z[0] + 0.1, GYM_CORE.z[1] - 0.1]), ribbon("pale", [[GYM_CORE.x[1], GYM_CORE.z[1]], [GYM_CORE.x[1], GYM_CORE.z[0]]], [GYM_CORE.low, roofHeight(GYM_CORE.x[1])])];

export const gymPieces = () => [...corePieces(), ...roofPieces(), ...southPieces(), ...northPieces(), ...westPieces(), ...drumPieces(), ...stairPieces()];
