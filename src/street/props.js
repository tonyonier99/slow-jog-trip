import * as THREE from "three";
import { box, cylinder } from "./mesh.js";
import { roadText } from "./signs.js";
import { STREET } from "./streetConfig.js";

const CROSS_ARM = Object.freeze({ size: [1.6, 0.1, 0.1], heights: [8.9, 8.2] });
const TRANSFORMER = Object.freeze({ radius: 0.28, height: 0.85, y: 7.2, offset: 0.4 });
const LAMP = Object.freeze({ armLength: 1.3, armThickness: 0.06, y: 6.2, head: [0.5, 0.1, 0.22] });
const WIRE = Object.freeze({ radius: 0.012, offsets: [-0.7, 0, 0.7], segments: 12 });
const MIRROR = Object.freeze({ poleRadius: 0.045, poleHeight: 2.9, radius: 0.4, rim: 0.04 });
const STOP_TEXT = Object.freeze({ width: 1.5, length: 4.2, lineThickness: 0.45 });
const MARK_LIFT = 0.006;
const MANHOLE = Object.freeze({ radius: 0.33, spacing: 23 });

export function utilityPole(mats, withLamp) {
  const group = new THREE.Group();
  group.add(cylinder(mats.concrete, STREET.poleRadius, STREET.poleHeight, [0, STREET.poleHeight / 2, 0]));
  CROSS_ARM.heights.forEach((y) => group.add(box(mats.darkMetal, CROSS_ARM.size, [0, y, 0])));
  group.add(cylinder(mats.frame, TRANSFORMER.radius, TRANSFORMER.height, [0, TRANSFORMER.y, TRANSFORMER.offset]));
  if (withLamp) {
    group.add(box(mats.frame, [LAMP.armLength, LAMP.armThickness, LAMP.armThickness], [LAMP.armLength / 2, LAMP.y, 0]));
    group.add(box(mats.lampHead, LAMP.head, [LAMP.armLength, LAMP.y - LAMP.head[1], 0]));
  }
  return group;
}

export function wiresBetween(mats, from, to) {
  const group = new THREE.Group();
  CROSS_ARM.heights.forEach((height) => {
    WIRE.offsets.forEach((offset) => {
      const start = new THREE.Vector3(from.x + offset, height + 0.08, from.z);
      const end = new THREE.Vector3(to.x + offset, height + 0.08, to.z);
      const middle = start.clone().lerp(end, 0.5).setY(height - STREET.wireSag);
      const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, WIRE.segments, WIRE.radius, 5), mats.wire));
    });
  });
  return group;
}

export function trafficMirror(mats) {
  const group = new THREE.Group();
  group.add(cylinder(mats.mirrorOrange, MIRROR.poleRadius, MIRROR.poleHeight, [0, MIRROR.poleHeight / 2, 0]));
  const rim = cylinder(mats.mirrorOrange, MIRROR.radius + MIRROR.rim, MIRROR.rim, [0, MIRROR.poleHeight, 0.02], 32);
  const glass = cylinder(mats.mirror, MIRROR.radius, MIRROR.rim, [0, MIRROR.poleHeight, 0.05], 32);
  [rim, glass].forEach((part) => {
    part.rotation.x = Math.PI / 2;
    group.add(part);
  });
  return group;
}

function flatMark(material, [width, length], [x, z]) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, length), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, MARK_LIFT, z);
  mesh.receiveShadow = true;
  return mesh;
}

export function roadMarkings(mats, locale) {
  const group = new THREE.Group();
  const half = STREET.roadWidth / 2;
  const centerZ = -STREET.length / 2;
  const lineX = half - STREET.edgeLineInset;
  [-1, 1].forEach((side) => group.add(flatMark(mats.paintWhite, [STREET.edgeLineWidth, STREET.length], [side * lineX, centerZ])));
  const stripX = -(lineX + STREET.edgeLineWidth / 2 + (half - lineX) / 2);
  group.add(flatMark(mats.paintGreen, [half - lineX - STREET.edgeLineWidth / 2, STREET.length], [stripX + STREET.edgeLineWidth / 2, centerZ]));

  const stop = roadText(locale.roadStop, STOP_TEXT.width, STOP_TEXT.length, locale.font);
  [-STREET.length + 9, -STREET.length / 2].forEach((z) => {
    group.add(flatMark(stop, [STOP_TEXT.width, STOP_TEXT.length], [0, z]));
    group.add(flatMark(mats.paintWhite, [lineX * 2, STOP_TEXT.lineThickness], [0, z - STOP_TEXT.length / 2 - 0.8]));
  });
  for (let z = -11; z > -STREET.length; z -= MANHOLE.spacing) {
    const cover = new THREE.Mesh(new THREE.CircleGeometry(MANHOLE.radius, 28), mats.frame);
    cover.rotation.x = -Math.PI / 2;
    cover.position.set(0.9, MARK_LIFT, z);
    cover.receiveShadow = true;
    group.add(cover);
  }
  return group;
}
