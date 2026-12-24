const f = Object.freeze;

export const SIDE_GATES = f({
  meilun: f([]),
});

export const SIDE_GATE_STOPS = f({ pier: 0.7, wing: 0.35, wingShares: f([0, 0.33, 0.66, 1]), planterShares: f([0, 0.25, 0.5, 0.75, 1]), planterPad: 0.2 });

export const SIDE_GATE_LOOK =f({ wall: "white", plaque: "plaqueDark", column: "white", planter: "wallGrey", soil: "soil", pole: "white" });
