const gathered = (dressed) => Object.freeze(Object.fromEntries(["spots", "marks", "panes"].map((key) => [key, dressed.flatMap((item) => item[key])])));

export function createDressStore() {
  const cells = new Map();
  return Object.freeze({
    cells,
    set(key, dressed) {
      if (dressed.length > 0) cells.set(key, gathered(dressed));
    },
    delete: (key) => cells.delete(key),
  });
}
