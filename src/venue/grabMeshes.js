import * as THREE from "three";
import { GRAB_DRAW, GRAB_KINDS, GRAB_LOOKS } from "./grabConfig.js";

const HALF_TURN = Math.PI;
const solid = (color, roughness) => new THREE.MeshStandardMaterial({ color, roughness });

function shadowed(mesh) {
  mesh.castShadow = true;
  return mesh;
}

function ball({ radius }, look) {
  const group = new THREE.Group();
  const seam = solid(look.seamColor, look.roughness);
  group.add(shadowed(new THREE.Mesh(new THREE.SphereGeometry(radius, GRAB_DRAW.ballSides, GRAB_DRAW.ballRings), solid(look.color, look.roughness))));
  look.seams.forEach(([tip, turn]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * look.seamShare, 6, GRAB_DRAW.seamSides), seam);
    ring.rotation.set(tip, turn, 0);
    group.add(ring);
  });
  return group;
}

function stick({ radius }, look, index) {
  const tube = new THREE.CylinderGeometry(radius, radius, look.length, GRAB_DRAW.tubeSides).rotateZ(HALF_TURN / 2);
  return shadowed(new THREE.Mesh(tube, solid(look.colors[index % look.colors.length], look.roughness)));
}

function bottle({ radius }, look) {
  const group = new THREE.Group();
  const cap = look.height * look.capShare;
  group.add(shadowed(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, look.height - cap, GRAB_DRAW.tubeSides).translate(0, look.height / 2 - cap / 2 - radius, 0), solid(look.color, look.roughness))));
  group.add(new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, cap, GRAB_DRAW.tubeSides).translate(0, look.height - cap / 2 - radius, 0), solid(look.capColor, look.roughness)));
  return group;
}

const SHAPES = Object.freeze({ ball, stick, bottle });

export function meshFor(item, index) {
  const look = GRAB_LOOKS[item.kind];
  return SHAPES[look.shape](GRAB_KINDS[item.kind], look, index);
}

export const rolls = (item) => GRAB_LOOKS[item.kind].shape === "ball";
