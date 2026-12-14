import * as THREE from "three";
import { LABELS } from "./cityConfig.js";
import { hash } from "./planMath.js";

const TURNED_WHEN_UPRIGHT = new Set(["ー", "〜", "－", "—", "-"]);
const QUAD = Object.freeze([0, 1, 2, 0, 2, 3]);
const QUAD_UV = Object.freeze([[0, 0], [1, 0], [1, 1], [0, 1]]);

function paintBack(context, colors, [x, y, width, height]) {
  context.fillStyle = colors.background;
  context.fillRect(x, y, width, height);
  if (!colors.framed) return;
  const line = Math.min(width, height) * LABELS.frame;
  context.strokeStyle = colors.text;
  context.lineWidth = line;
  context.strokeRect(x + line, y + line, width - line * 2, height - line * 2);
}

function drawFlat(context, text, [x, y, width, height], font) {
  context.font = `700 ${height * LABELS.glyph}px ${font}`;
  const scale = Math.min(1, (width * LABELS.fill) / context.measureText(text).width);
  context.font = `700 ${height * LABELS.glyph * scale}px ${font}`;
  context.fillText(text, x + width / 2, y + height / 2);
}

function drawUpright(context, text, [x, y, width, height], font) {
  const chars = [...text];
  const cell = (height * LABELS.fill) / chars.length;
  const top = y + (height * (1 - LABELS.fill)) / 2;
  context.font = `700 ${Math.min(width, cell) * LABELS.uprightGlyph}px ${font}`;
  chars.forEach((char, index) => {
    context.save();
    context.translate(x + width / 2, top + cell * (index + 0.5));
    if (TURNED_WHEN_UPRIGHT.has(char)) context.rotate(Math.PI / 2);
    context.fillText(char, 0, 0);
    context.restore();
  });
}

function shelf(layout, left, size) {
  const cells = [];
  return {
    cells,
    isFull: () => cells.length >= layout.columns * layout.rows,
    take() {
      const index = cells.length;
      const box = [left + (index % layout.columns) * layout.cell[0], Math.floor(index / layout.columns) * layout.cell[1], layout.cell[0], layout.cell[1]];
      const cell = { box, u0: box[0] / size[0], u1: (box[0] + box[2]) / size[0], v0: 1 - (box[1] + box[3]) / size[1], v1: 1 - box[1] / size[1] };
      cells.push(cell);
      return cell;
    },
  };
}

function createSurface() {
  const { flat, upright } = LABELS;
  const flatWidth = flat.columns * flat.cell[0];
  const size = [flatWidth + upright.columns * upright.cell[0], Math.max(flat.rows * flat.cell[1], upright.rows * upright.cell[1])];
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = size;
  const context = canvas.getContext("2d");
  context.textAlign = "center";
  context.textBaseline = "middle";
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = LABELS.anisotropy;
  return { context, map, shelves: { flat: shelf(flat, 0, size), upright: shelf(upright, flatWidth, size) } };
}

export function createLabelAtlas(locale) {
  const { context, map, shelves } = createSurface();
  const known = new Map();
  const material = new THREE.MeshStandardMaterial({ map, roughness: LABELS.roughness, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: LABELS.glow });

  function cellFor({ text, palette, upright, serif, seed }) {
    const words = text ?? locale.shops[Math.floor(hash(seed, LABELS.salt) * locale.shops.length)][upright ? "short" : "title"];
    const key = `${upright ? "u" : "f"}${serif ? "s" : "n"}|${palette}|${words}`;
    if (known.has(key)) return known.get(key);
    const kind = shelves[upright ? "upright" : "flat"];
    if (kind.isFull()) return kind.cells[Math.floor(hash(seed, LABELS.salt + 1) * kind.cells.length)];
    const cell = kind.take();
    const colors = LABELS.palettes[palette] ?? LABELS.palettes.paper;
    paintBack(context, colors, cell.box);
    context.fillStyle = colors.text;
    (upright ? drawUpright : drawFlat)(context, words, cell.box, serif ? LABELS.serif : locale.font);
    map.needsUpdate = true;
    known.set(key, cell);
    return cell;
  }

  return { material, cellFor };
}

export function createLabelSheet() {
  const positions = [];
  const uvs = [];
  return {
    quad(corners, cell) {
      QUAD.forEach((corner) => {
        positions.push(...corners[corner]);
        const [u, v] = QUAD_UV[corner];
        uvs.push(cell.u0 + (cell.u1 - cell.u0) * u, cell.v0 + (cell.v1 - cell.v0) * v);
      });
    },
    isEmpty: () => positions.length === 0,
    mesh(material) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, material);
    },
  };
}

export function labelWriter(sheet, atlas) {
  return ({ frame, s, y, t, text, palette = "paper", upright = false, serif = false, seed = 0, thick = 0 }) => {
    const cell = atlas.cellFor({ text, palette, upright, serif, seed });
    const at = (along, height, out) => [frame.origin[0] + frame.along[0] * along + frame.out[0] * out, height, frame.origin[1] + frame.along[1] * along + frame.out[1] * out];
    const turned = frame.along[0] * frame.out[1] - frame.along[1] * frame.out[0] < 0;
    if (!Array.isArray(t)) {
      const [left, right] = turned ? [s[1], s[0]] : s;
      sheet.quad([at(left, y[0], t), at(right, y[0], t), at(right, y[1], t), at(left, y[1], t)], cell);
      return;
    }
    const [ahead, behind] = [s + thick / 2 + LABELS.proud, s - thick / 2 - LABELS.proud];
    const [near, far] = turned ? t : [t[1], t[0]];
    sheet.quad([at(ahead, y[0], near), at(ahead, y[0], far), at(ahead, y[1], far), at(ahead, y[1], near)], cell);
    sheet.quad([at(behind, y[0], far), at(behind, y[0], near), at(behind, y[1], near), at(behind, y[1], far)], cell);
  };
}
