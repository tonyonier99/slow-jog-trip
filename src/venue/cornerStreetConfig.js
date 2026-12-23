// 西門北側街角人行道上的東西。見 docs/技術規範.md 第 9 節第 225 條「街角小物」。
const at = (x, z) => Object.freeze([x, z]);
const list = (...items) => Object.freeze(items.map((item) => (typeof item === "object" ? Object.freeze(item) : item)));
const spec = (fields) => Object.freeze(fields);

export const WALK_LEVEL = 0.068;

export const BIKE = spec({
  at: at(-291.95, 225.75), yaw: 0.35, lean: 0.12, wheel: 0.33, tyre: 0.022, base: 1.06, sides: 18,
  // 車架：座標是車身平面上的 [前後, 高]。
  frame: list([[-0.53, 0.33], [-0.08, 0.32]], [[-0.08, 0.32], [-0.2, 0.86]], [[-0.53, 0.33], [-0.18, 0.72]], [[-0.18, 0.74], [0.38, 0.8]], [[-0.08, 0.32], [0.38, 0.7]], [[0.36, 0.95], [0.53, 0.33]]),
  tube: 0.032, seat: list(-0.22, 0.88), bar: list(0.36, 1.0, 0.5), basket: list(0.56, 0.72, 0.3, 0.24, 0.36),
});

export const CONES = list(at(-297.1, 222.5));
export const CONE = spec({ foot: 0.38, high: 0.68, radius: 0.15 });

// 空心塑膠磚：兩層疊著，深藍與米白。
export const BLOCKS = spec({
  from: at(-296.2, 222.0), size: list(0.4, 0.17, 0.2),
  rows: list(list("cornerCream", "cornerCream", "cornerNavy", "cornerCream", "cornerNavy"), list(null, "cornerCream", "cornerNavy", "cornerNavy", null)),
  hole: list(0.08, 0.1),
});

export const RAIL = spec({ from: at(-284.75, 219.55), to: at(-283.35, 219.25), high: 0.85, tube: 0.05 });

export const STREET_LAMP = spec({
  at: at(-283.05, 219.35), radius: 0.075, high: 4.0, sides: 10,
  arm: list([0, 4.0, 0], [0.08, 4.55, 0.02], [0.35, 4.9, 0.05], [0.8, 5.0, 0.1]), thick: 0.07,
  head: spec({ from: 0.75, to: 1.75, y: 4.94, size: list(0.12, 0.26) }),
  signal: spec({ y: 2.35, size: list(0.3, 0.72, 0.3) }),
});

export const SIGN_STAND = spec({ at: at(-289.75, 224.6), high: 3.0, radius: 0.035, plate: spec({ y: 2.0, radius: 0.28 }) });

export const COVERS = spec({ round: list([-287.1, 223.7, 0.36]), grates: list([-287.3, 221.95, 1.35, 0.3, 0.3]) });

const dot = ([x, z], r) => Object.freeze([at(x - r, z - r), at(x + r, z - r), at(x + r, z + r), at(x - r, z + r)]);
export const CORNER_STREET_SOLIDS = list(dot([-291.95, 225.75], 0.35), dot(STREET_LAMP.at, 0.2), dot(SIGN_STAND.at, 0.12), dot([-295.4, 222.0], 0.45));
