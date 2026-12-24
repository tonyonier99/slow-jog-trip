const look = (tint, extra = {}) => Object.freeze({ tint, roughness: 0.85, metalness: 0, weather: null, ...extra });
const stucco = (tint, gain = 1.2) => look(tint, { texture: "white_stucco_02", meters: 2.6, gain });
const tile = (tint, gain = 1.5) => look(tint, { texture: "tw_small_tile", meters: 0.8, gain });

const tar = (tint) => look(tint, { roughness: 0.95, texture: "asphalt_02", meters: 3, gain: 1.25, flat: true });

export const ROW_LOOK = Object.freeze({
  rowLavender: tile(0xb9a3ad, 1.75),
  rowSand: tile(0xb8a98e, 1.6),
  rowPaver: tile(0x8c8880, 1.5),
  rowOrange: stucco(0xd97a1e, 1.3),
  rowOrangeDeep: stucco(0xb8621a, 1.2),
  rowCream: stucco(0xd9cdb0),
  rowWhite: stucco(0xdedcd4, 1.25),
  rowMauve: stucco(0xa89388),
  rowBrick: stucco(0x9a5a34, 1.1),
  rowAsphalt: tar(0x77777a),
  rowAsphaltOld: tar(0xa3a29e),
  ...Object.fromEntries(Object.entries({
    rowDuct: 0xb9c0c8, rowTealBar: 0x2d5b56, rowClaw: 0xe39a1c, rowNeon: 0x7ddc4a, rowPink: 0xc04c84, rowTarpBlue: 0x38689a, rowTarpDeep: 0x1d3a60,
    rowEave: 0x7c8488, rowEaveDark: 0x4e5254, rowYellow: 0xe0b020, rowGreenAwning: 0x3f8a4a, rowAwningRed: 0xa8402c, rowAqua: 0x9fc4c8, rowLeaf: 0x3c5524, rowLeafDark: 0x293f19, rowLid: 0x3d3f41, rowLeafPale: 0x6d8439, rowMint: 0xbfd6cf, rowTileDark: 0x6d696a, rowTilePale: 0xaeaaa3,
  }).map(([key, tint]) => [key, look(tint)])),
});
