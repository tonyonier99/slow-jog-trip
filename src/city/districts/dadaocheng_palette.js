import * as THREE from "three";

const tone = (hex) => new THREE.Color(hex);
const tones = (list) => Object.freeze(list.map(tone));

export const ROOF_TILES = Object.freeze({ texture: "clay_roof_tiles_02", tint: tone(0xb0623c), shaded: tone(0x84492d) });

export const PALETTE = Object.freeze({
  wash: tone(0xb5afa3),
  washDark: tone(0x8f897e),
  cream: tone(0xd2c8b2),
  stucco: tone(0xd9ccb2),
  brick: tone(0x9a4b34),
  darkWood: tone(0x45291c),
  wood: tone(0x76503a),
  plaque: tone(0x1d1916),
  gold: tone(0xcfa646),
  lantern: tone(0xc4261d),
  glass: tone(0x2a3134),
  sash: tone(0xd9d4c6),
  shadow: tone(0x3a3430),
  washWhite: tone(0xbdb6a9),
  terrazzo: tone(0xa9a49a),
  burlap: tone(0xb39a6c),
  bamboo: tone(0xc2a468),
  crate: tone(0x8a6440),
  jar: tone(0x6f7a72),
  lid: tone(0xa8322a),
  signBoards: tones([0x1d1916, 0xa3241c, 0xece4d2, 0x23364f]),
  signInk: tones([0xcfa646, 0xf2e6c8, 0x1d1916, 0xf2e6c8]),
  dried: tones([0xa3241c, 0xc23a26, 0x5e3a22, 0x7a4a26, 0xd9a93a, 0xe8dcb5, 0xd0703a, 0x2e2a22]),
  interior: tone(0x2b231e),
  roofTile: tone(0x8e4c39),
  roofTileDark: tone(0x6a3729),
  glaze: tone(0x4c8a6c),
  modern: tone(0xe7e2d6),
  modernTrim: tone(0xc9c3b4),
  tinWalls: tones([0xd6d8d6, 0xbfc5c8, 0x9fb2c0, 0xd9d2c3]),
  tinRoofs: tones([0x3e6d96, 0x8b5b3d, 0x5f7f6a, 0x8f9496, 0x4b6a8c]),
  tank: tone(0xc7cbcf),
  tankBlue: tone(0x2f5d9a),
  steel: tone(0x5c6166),
  aluminium: tone(0x5a6066),
  canopies: tones([0xb8bcbf, 0x6f9a7c, 0x5b7fa2, 0xa9a08e]),
  bands: tones([0xd7d0c3, 0xa79d8d, 0x8b8f8c, 0xc2b8a6]),
  goods: tones([0x6b3f24, 0xa8322a, 0xd2a64a, 0xe0d6bc, 0x3a3027, 0x8c6a3c, 0xc47a3a]),
  basket: tone(0xa88454),
});
