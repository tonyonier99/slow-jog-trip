import * as THREE from "three";
import { SIGN_COLORS } from "../street/streetConfig.js";
import { CITY, SIGNS } from "./cityConfig.js";
import { generalHouse } from "./groundLayout.js";
import { MARKET_LOOK } from "./nightMarketPlan.js";
import { hash } from "./planMath.js";
import { createSignMaterial, createSignPanels } from "./signs/signPanels.js";
import { signSheet } from "./signs/signSheet.js";

const TURNED_WHEN_VERTICAL = new Set(["ー", "〜", "－", "・"]);
const QUAD_UV = Object.freeze([[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]);

function fitFont(context, text, maxWidth, size, font, weight) {
  context.font = `${weight} ${size}px ${font}`;
  const scale = Math.min(1, maxWidth / context.measureText(text).width);
  context.font = `${weight} ${size * scale}px ${font}`;
}

function drawBoard(context, shop, colors, [x, y, width, height], font) {
  context.fillStyle = colors.background;
  context.fillRect(x, y, width, height);
  context.fillStyle = colors.text;
  fitFont(context, shop.title, width * 0.9, height * 0.5, font, 700);
  context.fillText(shop.title, x + width / 2, y + height * 0.4);
  fitFont(context, shop.tagline, width * 0.9, height * 0.2, font, 500);
  context.fillText(shop.tagline, x + width / 2, y + height * 0.8);
}

function drawPillar(context, shop, colors, [x, y, width, height], font) {
  context.fillStyle = colors.background;
  context.fillRect(x, y, width, height);
  context.fillStyle = colors.text;
  const chars = [...shop.short];
  const cell = height / chars.length;
  context.font = `700 ${Math.min(width, cell) * 0.72}px ${font}`;
  chars.forEach((char, index) => {
    context.save();
    context.translate(x + width / 2, y + cell * (index + 0.5));
    if (TURNED_WHEN_VERTICAL.has(char)) context.rotate(Math.PI / 2);
    context.fillText(char, 0, 0);
    context.restore();
  });
}

function createAtlas(locale, layout, draw) {
  const count = locale.shops.length * SIGNS.colorsPerShop;
  const rows = Math.ceil(count / layout.columns);
  const canvas = document.createElement("canvas");
  canvas.width = layout.columns * layout.cell[0];
  canvas.height = rows * layout.cell[1];
  const context = canvas.getContext("2d");
  context.textAlign = "center";
  context.textBaseline = "middle";
  const cells = Array.from({ length: count }, (_, index) => {
    const [column, row] = [index % layout.columns, Math.floor(index / layout.columns)];
    const box = [column * layout.cell[0], row * layout.cell[1], layout.cell[0], layout.cell[1]];
    const shop = locale.shops[index % locale.shops.length];
    draw(context, shop, SIGN_COLORS[(index * 5 + Math.floor(index / locale.shops.length)) % SIGN_COLORS.length], box, locale.font);
    return { u0: box[0] / canvas.width, u1: (box[0] + box[2]) / canvas.width, v0: 1 - (box[1] + box[3]) / canvas.height, v1: 1 - box[1] / canvas.height };
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.55, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: SIGNS.glow });
  return { cells, material };
}

function createSheet() {
  const positions = [];
  const uvs = [];
  return {
    quad(corners, cell) {
      [0, 1, 2, 0, 2, 3].forEach((corner, index) => {
        positions.push(...corners[corner]);
        const [u, v] = QUAD_UV[index];
        uvs.push(cell.u0 + (cell.u1 - cell.u0) * u, cell.v0 + (cell.v1 - cell.v0) * v);
      });
    },
    mesh(material) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, material);
    },
  };
}

function boardCorners({ mid, normal, a, b, length }, width) {
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [cx, cz] = [mid[0] + normal[0] * SIGNS.standoff, mid[1] + normal[1] * SIGNS.standoff];
  const half = width / 2;
  const [low, high] = [SIGNS.boardBase, SIGNS.boardBase + SIGNS.boardHeight];
  return [[cx - dx * half, low, cz - dz * half], [cx + dx * half, low, cz + dz * half], [cx + dx * half, high, cz + dz * half], [cx - dx * half, high, cz - dz * half]];
}

function pillarCorners({ mid, normal, a, b, length }, levels, slide) {
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [bx, bz] = [mid[0] + dx * slide, mid[1] + dz * slide];
  const low = CITY.levelHeight + 0.4;
  const high = Math.min(low + SIGNS.pillarHeight, levels * CITY.levelHeight);
  const near = [bx + normal[0] * 0.1, bz + normal[1] * 0.1];
  const far = [bx + normal[0] * (0.1 + SIGNS.pillarWidth), bz + normal[1] * (0.1 + SIGNS.pillarWidth)];
  return [[near[0], low, near[1]], [far[0], low, far[1]], [far[0], high, far[1]], [near[0], high, near[1]]];
}

const FLAT = Object.freeze({ lit: 0.7 });
const covered = (building, edge) => generalHouse(building) || Boolean(MARKET_LOOK?.streets.includes(edge.street));

// 見 docs/技術規範.md 第 9 節第 201 條：有零件組的城市，一般房子與夜市街由各自的招牌負責，這裡只補剩下的店面。
function buildSheetSigns(buildings) {
  const { texture, cells } = signSheet();
  const panels = createSignPanels();
  buildings.filter((building) => building.district?.signs !== false && building.named?.signs !== false).forEach((building) => building.edges.forEach((edge, edgeIndex) => {
    if (!edge.shop || edge.length < SIGNS.minEdge || covered(building, edge)) return;
    const pick = (list, salt) => list[Math.floor(hash(building.index, salt + edgeIndex) * list.length)];
    const [p, q, r, t] = boardCorners(edge, Math.min(edge.length * 0.82, SIGNS.boardMaxWidth));
    panels.face([p, q, r, t], pick(cells.small, 20), FLAT);
    if (building.levels < SIGNS.pillarFromLevels || hash(building.index, 40 + edgeIndex) >= CITY.pillarShare) return;
    const corners = pillarCorners(edge, building.levels, (hash(building.index, 60 + edgeIndex) - 0.5) * edge.length * 0.6);
    panels.face(corners, pick(cells.blades, 80), FLAT);
    panels.face([corners[1], corners[0], corners[3], corners[2]], pick(cells.blades, 80), FLAT);
  }));
  const group = new THREE.Group();
  if (!panels.isEmpty()) group.add(panels.mesh(createSignMaterial(texture)));
  return group;
}

export function buildShopSigns(buildings, locale) {
  if (CITY.houseKit) return buildSheetSigns(buildings);
  const boards = createAtlas(locale, SIGNS.boardAtlas, drawBoard);
  const pillars = createAtlas(locale, SIGNS.pillarAtlas, drawPillar);
  const [boardSheet, pillarSheet] = [createSheet(), createSheet()];
  buildings.forEach((building) => {
    if (building.district?.signs === false || building.named?.signs === false) return;
    building.edges.forEach((edge, edgeIndex) => {
      if (!edge.shop || edge.length < SIGNS.minEdge) return;
      const pick = Math.floor(hash(building.index, 20 + edgeIndex) * boards.cells.length);
      boardSheet.quad(boardCorners(edge, Math.min(edge.length * 0.82, SIGNS.boardMaxWidth)), boards.cells[pick]);
      if (building.levels < SIGNS.pillarFromLevels || hash(building.index, 40 + edgeIndex) >= CITY.pillarShare) return;
      const corners = pillarCorners(edge, building.levels, (hash(building.index, 60 + edgeIndex) - 0.5) * edge.length * 0.6);
      const cell = pillars.cells[Math.floor(hash(building.index, 80 + edgeIndex) * pillars.cells.length)];
      pillarSheet.quad(corners, cell);
      pillarSheet.quad([corners[1], corners[0], corners[3], corners[2]], cell);
    });
  });
  const group = new THREE.Group();
  group.add(boardSheet.mesh(boards.material), pillarSheet.mesh(pillars.material));
  return group;
}
