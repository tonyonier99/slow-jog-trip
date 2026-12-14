import * as THREE from "three";

export const ATLAS = Object.freeze({ size: 2048, padding: 2, minChart: 2, minDensity: 0.25, maxDensity: 24, fitSteps: 12 });

const FACE_CORNERS = Object.freeze([[0, 1], [1, 1], [0, 0], [1, 0]]);
const VERTICES_PER_FACE = 4;
const faceSizes = (w, h, d) => [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];

function chartsOf(mesh) {
  const geometry = mesh.geometry;
  if (geometry.type === "BoxGeometry") {
    const { width, height, depth } = geometry.parameters;
    return faceSizes(width, height, depth).map((size, face) => ({ mesh, face, size }));
  }
  geometry.computeBoundingSphere();
  const span = geometry.boundingSphere.radius * 2 * Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z);
  return [{ mesh, face: null, size: [span, span] }];
}

function pack(charts, density) {
  const sized = charts
    .map((chart) => ({
      chart,
      width: Math.max(ATLAS.minChart, Math.ceil(chart.size[0] * density)),
      height: Math.max(ATLAS.minChart, Math.ceil(chart.size[1] * density)),
    }))
    .sort((a, b) => b.height - a.height);
  const placed = [];
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  for (const item of sized) {
    const outerWidth = item.width + ATLAS.padding * 2;
    const outerHeight = item.height + ATLAS.padding * 2;
    if (outerWidth > ATLAS.size) return null;
    if (x + outerWidth > ATLAS.size) {
      x = 0;
      y += rowHeight;
      rowHeight = 0;
    }
    if (y + outerHeight > ATLAS.size) return null;
    placed.push({ ...item, x: x + ATLAS.padding, y: y + ATLAS.padding });
    x += outerWidth;
    rowHeight = Math.max(rowHeight, outerHeight);
  }
  return placed;
}

function fit(charts, atlasId) {
  let best = pack(charts, ATLAS.minDensity);
  if (!best) throw new Error(`陰影貼圖「${atlasId}」放不下所有的面`);
  let low = ATLAS.minDensity;
  let high = ATLAS.maxDensity;
  for (let step = 0; step < ATLAS.fitSteps; step += 1) {
    const middle = (low + high) / 2;
    const attempt = pack(charts, middle);
    if (attempt) {
      best = attempt;
      low = middle;
    } else {
      high = middle;
    }
  }
  return best;
}

function writeChart(target, source, { chart, width, height, x, y }) {
  const place = (index, u, v) => {
    target[index * 2] = (x + u * width) / ATLAS.size;
    target[index * 2 + 1] = (y + v * height) / ATLAS.size;
  };
  if (chart.face === null) {
    for (let index = 0; index < source.count; index += 1) place(index, source.getX(index) % 1, source.getY(index) % 1);
    return;
  }
  FACE_CORNERS.forEach(([u, v], corner) => place(chart.face * VERTICES_PER_FACE + corner, u, v));
}

export function assignAtlasUvs(root, atlasId) {
  const meshes = [];
  root.traverse((node) => {
    if (node.isMesh) meshes.push(node);
  });
  const buffers = new Map(meshes.map((mesh) => [mesh, new Float32Array(mesh.geometry.attributes.position.count * 2)]));
  fit(meshes.flatMap(chartsOf), atlasId).forEach((placement) =>
    writeChart(buffers.get(placement.chart.mesh), placement.chart.mesh.geometry.attributes.uv, placement),
  );
  meshes.forEach((mesh) => mesh.geometry.setAttribute("uv1", new THREE.BufferAttribute(buffers.get(mesh), 2)));
}
