import { NET } from "./netConfig.js";
import { decode, encodeBye, encodeState } from "./protocol.js";
import { emptyRoster, forgotten, heard, seenAt } from "./roster.js";

const MS_PER_SECOND = 1000;

export function createLink(transport, selfId, clock) {
  let roster = emptyRoster;
  let sentAtMs = -Infinity;
  let present = false;

  transport.listen((raw) => {
    const message = decode(raw);
    if (message) roster = heard(roster, message, clock(), selfId);
  });

  return {
    share(nowMs, state) {
      if (nowMs - sentAtMs < MS_PER_SECOND / NET.sendPerSecond) return;
      sentAtMs = nowMs;
      present = true;
      transport.send(encodeState({ ...state, id: selfId, sentMs: nowMs }));
    },
    leave() {
      if (!present) return;
      present = false;
      sentAtMs = -Infinity;
      transport.send(encodeBye(selfId));
    },
    others(nowMs) {
      roster = forgotten(roster, nowMs);
      return seenAt(roster, nowMs);
    },
  };
}
