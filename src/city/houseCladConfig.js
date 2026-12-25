const spec = (fields) => Object.freeze(fields);
const list = (...items) => Object.freeze(items);

const SMALL = spec({ size: list(0.095, 0.045), shift: 0, joint: 0.004 });
const RUN = spec({ size: list(0.227, 0.06), shift: 0.5, joint: 0.006 });
const SQUARE = spec({ size: list(0.1, 0.1), shift: 0, joint: 0.004 });
const PLASTER = spec({ size: list(0, 0), shift: 0, joint: 0 });
const TIN = spec({ size: list(-0.19, 0), shift: 0.22, joint: 0 });

const front = (cut, share, body, accent, style, uneven) => spec({ ...cut, share, body, accent, style, uneven });

export const HOUSE_CLAD = spec({
  wall: "white_stucco_02",
  fronts: list(
    front(SMALL, 3, 0xf0eee7, 0x8ea6bd, 1, 0.05),
    front(SMALL, 3, 0xefece3, 0xc99484, 2, 0.05),
    front(RUN, 5, 0xdccfb7, 0xa57c62, 1, 0.16),
    front(RUN, 3, 0xcbc9c2, 0x85898b, 2, 0.12),
    front(SMALL, 2, 0xe8d3ca, 0xf1eee7, 2, 0.06),
    front(SMALL, 2.5, 0xcbd8de, 0xf1efe9, 3, 0.05),
    front(SQUARE, 2, 0xf3f2ed, 0xd9d6cc, 0, 0.04),
    front(RUN, 2.5, 0xa9775f, 0xe6dccb, 2, 0.2),
    front(RUN, 3, 0xe9e0cd, 0xb9a88d, 0, 0.12),
    front(SMALL, 1, 0xd3dccb, 0xf1efe9, 1, 0.05),
    front(PLASTER, 2, 0xe6e2d8, 0xc9c4b8, 2, 0),
    spec({ id: "dorm", ...front(RUN, 0, 0xd8d5ca, 0xb3b0a8, 2, 0.1) }),
    spec({ id: "tin", ...front(TIN, 0, 0xcfd2cf, 0x9aa09f, 0, 0.1) }),
    spec({ id: "homeRun", ...front(RUN, 0, 0xb08a6a, 0xcfc4ae, 2, 0.18) }),
    spec({ id: "homeSmall", ...front(SMALL, 0, 0xdccfc0, 0x9fb0a6, 1, 0.07) }),
    spec({ id: "whiteBlue", ...front(SMALL, 0, 0xf1f0ea, 0x5f86b4, 1, 0.04) }),
    spec({ id: "homePlaster", ...front(PLASTER, 0, 0xcdc3ae, 0xb9b2a2, 0, 0) }),
  ),
  tinTones: list(0xd0d2ce, 0xb9c3c0, 0x8fa39a, 0xa9b7c2, 0xc9c1b0),
  recess: 0.38,
  relief: 0.25,
  sides: spec({ same: 0.35, tones: list(0xbdb9ae, 0xaeaaa0, 0xd8d4c9, 0xc7c2b5, 0xe2ded4) }),
  renewed: 0.22,
  column: 0.42,
  band: spec({ low: 0.05, high: 0.9 }),
  jointTone: 0x8f8b82,
  jointMix: 0.6,
  plaster: spec({ calm: 0.82, rough: 0.92 }),
  flat: 0.75,
  tinSheen: spec({ rough: 0.55, slope: 0.5 }),
  soil: spec({ share: 0.5, mean: 0.42 }),
  keep: spec({ share: 0.75, cap: 0.6 }),
  salts: spec({ tin: 907, front: 911, side: 917, sideTone: 919 }),
});
