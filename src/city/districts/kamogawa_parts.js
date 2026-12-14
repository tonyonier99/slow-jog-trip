import * as THREE from "three";

const colorsOf = (list) => Object.freeze(list.map((hex) => new THREE.Color(hex)));

export const KYOTO = Object.freeze({
  bengara: new THREE.Color(0x6e2a1c),
  darkWood: new THREE.Color(0x35261b),
  wood: new THREE.Color(0x5b4130),
  bamboo: new THREE.Color(0xa88e5c),
  bambooDark: new THREE.Color(0x6f5a38),
  plaster: new THREE.Color(0xe6dcc6),
  interior: new THREE.Color(0x261c15),
  sudare: new THREE.Color(0xb9a171),
  paper: new THREE.Color(0xf2e4bf),
  lantern: new THREE.Color(0xc2382a),
  deck: new THREE.Color(0x86664a),
  post: new THREE.Color(0x3f3024),
  cushion: new THREE.Color(0x8c2f2a),
  canopy: new THREE.Color(0x8c877f),
  canopyEdge: new THREE.Color(0x5d5a55),
  column: new THREE.Color(0x6d6862),
  glass: new THREE.Color(0x2b3236),
  ink: new THREE.Color(0x1c1714),
  gold: new THREE.Color(0xc4a14a),
  paleNoren: 2,
  paleSign: 1,
  noren: colorsOf([0x1f2c48, 0x6a1e23, 0xe8e1cf, 0x34443a, 0x5a3a27, 0x2a2a2c]),
  signs: colorsOf([0x3a2a20, 0xeee7d6, 0x26324a, 0x5c4a3a, 0x7a2a22]),
  fascia: colorsOf([0x1b1b1d, 0xefe6d0, 0x1c2742, 0xf7f5f0]),
});

export const LABEL_OF = Object.freeze({
  noren: Object.freeze(["indigo", "red", "paper", "green", "wood", "black"]),
  signs: Object.freeze(["wood", "paper", "navy", "wood", "bordeaux"]),
  fascia: Object.freeze(["black", "cream", "navy", "white"]),
});
