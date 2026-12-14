import * as THREE from "three";
import { withGrime } from "./grime.js";
import { TEXTURES, WALL_VARIANTS } from "./streetConfig.js";

function textured(textures, name, tint = 0xffffff) {
  const material = new THREE.MeshStandardMaterial({ ...textures.set(TEXTURES[name].id), color: tint });
  material.userData.tile = TEXTURES[name].tile;
  return material;
}

const plain = (color, roughness, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const plainSet = (colors, roughness, metalness = 0) => colors.map((color) => plain(color, roughness, metalness));
const glowing = (color, emissive, emissiveIntensity) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive, emissiveIntensity });

const INDOOR_OCCLUSION_SHARE = 0.45;
const ASPHALT_TINT = 0xb4b4b4;
const GOODS_COLORS = Object.freeze([0x8f4a40, 0xb39a55, 0x4c6a85, 0x5d7a5f, 0xbdb8aa, 0x6e5240, 0xa5704a, 0x3b3f45]);
const CURTAIN_COLORS = Object.freeze([0xe9e2d0, 0xd6dbd2, 0xc9b79c, 0xdcd0d6]);
const CRATE_COLORS = Object.freeze([0xd8a318, 0xb8322a, 0x2d5fa3]);
const AWNING_COLORS = Object.freeze([0x35604a, 0x7a2630, 0x24365c, 0xb9a779]);
const CLOTH_COLORS = Object.freeze([0xf2f0ea, 0xdfe6ee, 0xbcc9d9, 0xe6c9c2, 0x39506b, 0xd8d2b8, 0x8a8f96]);
const BIKE_COLORS = Object.freeze([0x7d8a94, 0x26394f, 0x8f2f2a, 0xd9d6cc]);

export function createGroundMaterials(textures) {
  return {
    asphalt: withGrime(textured(textures, "asphalt", ASPHALT_TINT), "ground"),
    concrete: textured(textures, "concrete"),
  };
}

export function createMaterials(textures) {
  const glass = new THREE.MeshStandardMaterial({ color: 0x0e161b, roughness: 0.04, metalness: 0.9, transparent: true, opacity: 0.62, depthWrite: false });
  glass.userData.noBake = true;
  const indoor = (material) => {
    material.userData.occlusionShare = INDOOR_OCCLUSION_SHARE;
    return material;
  };
  return {
    ...createGroundMaterials(textures),
    cloths: plainSet(CLOTH_COLORS, 0.95),
    tank: plain(0xc9cdc8, 0.45, 0.35),
    planks: textured(textures, "planks"),
    roofTiles: textured(textures, "roofTiles"),
    shutters: [textured(textures, "shutter"), textured(textures, "rustyShutter"), textured(textures, "shutter", 0xc8d3d9)].map((m) => withGrime(m, "wall")),
    walls: WALL_VARIANTS.map(({ texture, tint }) => withGrime(textured(textures, texture, tint), "wall")),
    glass,
    interior: plain(0x14161a, 0.9),
    paper: glowing(0xe9e2d0, 0xffe2b0, 0.12),
    curtains: plainSet(CURTAIN_COLORS, 0.9),
    shopFloor: indoor(plain(0x4d4a45, 0.5)),
    shopWall: indoor(plain(0x6f6a60, 0.9)),
    shopShelf: indoor(plain(0x5c5246, 0.7)),
    shopLight: glowing(0xffffff, 0xfff4dc, 1.1),
    goods: plainSet(GOODS_COLORS, 0.6).map(indoor),
    plantModels: [],
    crates: plainSet(CRATE_COLORS, 0.5),
    awnings: plainSet(AWNING_COLORS, 0.9),
    bikeFrames: plainSet(BIKE_COLORS, 0.4, 0.6),
    rubber: plain(0x151515, 0.85),
    cone: plain(0xd9461f, 0.6),
    pipe: plain(0x9a9c98, 0.6),
    meter: plain(0xb5b8b4, 0.5, 0.3),
    frame: plain(0x8d9499, 0.4, 0.8),
    darkFrame: plain(0x2b2e31, 0.5, 0.6),
    applianceWhite: plain(0xe6e4dc, 0.55, 0.1),
    darkMetal: plain(0x25282b, 0.55, 0.7),
    wire: plain(0x111111, 0.7, 0.2),
    paintWhite: plain(0xe9e9e4, 0.75),
    paintGreen: plain(0x3f8f5a, 0.8),
    mirrorOrange: plain(0xe2651b, 0.5, 0.2),
    mirror: plain(0xdfe6ea, 0.03, 1),
    lanternRed: new THREE.MeshStandardMaterial({ color: 0xc22a1f, roughness: 0.6, emissive: 0xc22a1f, emissiveIntensity: 0.35 }),
    lampHead: new THREE.MeshStandardMaterial({ color: 0xf3f3ee, roughness: 0.3, emissive: 0xfff3d6, emissiveIntensity: 0.25 }),
  };
}
