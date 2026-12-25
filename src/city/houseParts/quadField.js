import * as THREE from "three";

const CORNERS = Object.freeze([[0, 0], [1, 0], [1, 1], [0, 1]]);
const INDEX = Object.freeze([0, 1, 2, 0, 2, 3]);
const SPARE = 1.5;
const LEAST = 1024;
const KINDS = Object.freeze({
  position: Object.freeze({ Type: Float32Array, size: 3, full: 1 }),
  normal: Object.freeze({ Type: Int8Array, size: 4, full: 127 }),
  uv: Object.freeze({ Type: Uint16Array, size: 2, full: 65535 }),
  color: Object.freeze({ Type: Uint8Array, size: 4, full: 255 }),
});
const NAMES = Object.keys(KINDS);

export function quadBlock(items, make) {
  const arrays = Object.fromEntries(NAMES.map((name) => [name, new KINDS[name].Type(items.length * 4 * KINDS[name].size)]));
  items.forEach((item, index) => CORNERS.forEach((corner, turn) => NAMES.forEach((name) => {
    const { size, full } = KINDS[name];
    const values = make[name](item, corner);
    arrays[name].set(full === 1 ? values : values.map((value) => Math.round(value * full)), (index * 4 + turn) * size);
  })));
  return Object.freeze({ count: items.length, arrays });
}

function roomFor(count) {
  const geometry = new THREE.BufferGeometry();
  NAMES.forEach((name) => {
    const { Type, size, full } = KINDS[name];
    geometry.setAttribute(name, new THREE.BufferAttribute(new Type(count * 4 * size), size, full !== 1).setUsage(THREE.DynamicDrawUsage));
  });
  geometry.setIndex(new THREE.BufferAttribute(Uint32Array.from({ length: count * 6 }, (_, at) => Math.floor(at / 6) * 4 + INDEX[at % 6]), 1));
  return geometry;
}

export function createQuadField(material, name) {
  const mesh = Object.assign(new THREE.Mesh(roomFor(LEAST), material), { receiveShadow: true, frustumCulled: false, name });
  mesh.geometry.setDrawRange(0, 0);
  const holds = () => mesh.geometry.getAttribute("position").count / 4;
  function grow(total) {
    mesh.geometry.dispose();
    mesh.geometry = roomFor(Math.ceil(total * SPARE));
  }
  return Object.freeze({
    mesh,
    show(blocks) {
      const total = blocks.reduce((sum, { count }) => sum + count, 0);
      if (total > holds()) grow(total);
      NAMES.forEach((key) => {
        const attribute = mesh.geometry.getAttribute(key);
        blocks.reduce((at, { arrays }) => {
          attribute.array.set(arrays[key], at);
          return at + arrays[key].length;
        }, 0);
        attribute.needsUpdate = true;
      });
      mesh.geometry.setDrawRange(0, total * 6);
    },
  });
}
