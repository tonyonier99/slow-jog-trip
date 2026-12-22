// 規則見 docs/技術規範.md 第 9 節第 192 條「樹」「草坡」：體育館前、庭園東緣與學思湖北岸的樹（位置由 B74、B75、B76 反推，樹種推測）。
const f = Object.freeze;
const TAWNY = 0xffd592;
const OCHRE = 0xffd294;
const tree = (x, z, kit, scale, extra = {}) => f({ at: f([x, z]), kit, scale, free: true, ...extra });
const tawny = (x, z, scale, kit = "spread", leaf = TAWNY) => tree(x, z, kit, scale, { dim: 1, leaf, squash: 0.8 });

export const GYM_TREES = f([
  tawny(-79.5, -45.8, 1.1),
  tawny(-71.3, -47.8, 0.95, "canopy"),
  tawny(-64.8, -47.7, 1.5),
  tawny(-30.4, -48.3, 1.35, "canopy", OCHRE),
  tawny(-24.2, -48.2, 1.8),
  tawny(-93.5, -47.2, 1.15),
  tawny(-111.6, -72.6, 1.25, "spread", OCHRE),
  tawny(-109.6, -86.2, 0.95, "spread", OCHRE),
  tawny(-111.5, -60.4, 1.15),
]);

const SLOPE_Z = -84.9;
export const SLOPE_TREES = f([-191.5, -152, -140.5, -129].map((x, index) => tree(x, SLOPE_Z + (index % 2) * 0.35, "round", 0.85 + (index % 3) * 0.08, { squash: 1.2, dim: 0.85, leaf: 0xffeec8 })));

export const GARDEN_TREE_SKIP = f([f({ at: f([-119.8, -71.2]), radius: 1.5 }), f({ at: f([-127.2, -72.3]), radius: 1.5 }), f({ at: f([-78.7, -45.1]), radius: 1 })]);

const spot = (x, z) => f([x, z]);
export const GYM_LAWNS = f([f({ kind: "lawn", name: "體育館前草地", ring: f([spot(-79.5, -49.4), spot(-36.5, -49.4), spot(-36.5, -46.2), spot(-79.5, -46.2)]), bare: true })]);
