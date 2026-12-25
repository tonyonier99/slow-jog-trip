import * as THREE from "three";
import { withPaintWear } from "../city/groundWear.js";
import { plaqueMap } from "../city/landmarkText.js";
import { chainLinkMaterial } from "./chainLink.js";
import { BLOCK_GRID, GLOWING, GROUND_LOOK, ROOF_GLASS, SIGN_LETTERS } from "./campusGroundsConfig.js";
import { IRON_BARS } from "./campusBoundsConfig.js";
import { MOS_CAMPUS_GLASS, MOS_LIT } from "./mosSideLooks.js";
import { WALL_LOOK, WALL_MESH } from "./outerWallConfig.js";
import { WEST_LOOK } from "./westGateConfig.js";
import { cornerMaterials } from "./cornerMaterials.js";
import { EAST_LOOK, EAST_NET } from "./eastGateConfig.js";
import { eastBannerMaterial } from "./eastBanner.js";
import { NORTH_LOOK } from "./northSideConfig.js";
import { XIAN_LOOK, XIAN_MESHES } from "./xianRowConfig.js";
import { NORTH_SIGN, northSignMaterial } from "./northSigns.js";
import { southLaneMaterials } from "./southLane.js";
import { mosShopMaterials } from "./mosShopLooks.js";

const shown = ({ text, rtl }) => (rtl ? [...text].reverse().join("") : text);

function lettering(spec) {
  const [wide, tall] = spec.size;
  const aspect = spec.upright ? tall / wide : wide / tall;
  const ground = spec.ground ?? null;
  const map = plaqueMap({ text: shown(spec), ground, ink: spec.ink, upright: spec.upright, aspect, frame: false, font: spec.font, panels: Boolean(spec.panels), stroke: spec.stroke ?? 0, letterFill: spec.letterFill });
  return new THREE.MeshStandardMaterial({ map, alphaTest: ground === null ? 0.5 : 0, roughness: spec.roughness, metalness: spec.metalness });
}

function glowing({ tint, glowTint = tint, roughness, metalness = 0, glow, aimedGlow }) {
  return new THREE.MeshStandardMaterial({ color: tint, roughness, metalness, emissive: glowTint, emissiveIntensity: glow, userData: { aimedGlow } });
}

function roofGlass({ color, opacity, roughness, metalness }) {
  return new THREE.MeshStandardMaterial({ color, opacity, roughness, metalness, transparent: true, depthWrite: false, side: THREE.DoubleSide });
}

const northMaterials = () => [[NORTH_SIGN, northSignMaterial()], ...Object.entries(XIAN_MESHES).map(([key, mesh]) => [key, chainLinkMaterial(mesh.color, mesh, `campus-${key}`)])];

const ROAD_PAINT = Object.freeze(["westGreen", "westLine", "westLane"]);

export function groundMaterials(makeLook, corner = null) {
  const looks = Object.entries({ ...GROUND_LOOK, ...WALL_LOOK, ...WEST_LOOK, ...EAST_LOOK, ...NORTH_LOOK, ...(corner ? XIAN_LOOK : {}) }).map(([key, look]) => [key, ROAD_PAINT.includes(key) ? withPaintWear(makeLook(look)) : makeLook(look)]);
  return Object.fromEntries([
    ...looks,
    ...southLaneMaterials(makeLook),
    ...(corner ? cornerMaterials(makeLook, corner) : []),
    ...(corner ? northMaterials() : []),
    ...mosShopMaterials(makeLook),
    ["eastBanner", eastBannerMaterial()],
    ["eastNet", chainLinkMaterial(EAST_NET.color, EAST_NET, "campus-east-net")],
    ["lamp", glowing(GLOWING.lamp)],
    ["litGlass", glowing(GLOWING.litGlass)],
    ["mosLit", glowing(MOS_LIT)],
    ["roofGlass", roofGlass(ROOF_GLASS)],
    ["mosCampusGlass", roofGlass(MOS_CAMPUS_GLASS)],
    ["blockGrid", chainLinkMaterial(BLOCK_GRID.color, BLOCK_GRID, "campus-block-grid")],
    ["ironBars", chainLinkMaterial(IRON_BARS.color, IRON_BARS, "campus-iron-bars")],
    ["greyMesh", chainLinkMaterial(WALL_MESH.color, WALL_MESH, "campus-grey-mesh")],
    ...Object.entries(SIGN_LETTERS).map(([key, spec]) => [key, lettering(spec)]),
  ]);
}
