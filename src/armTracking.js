import { followArms, initialArms, NOTHING_SEEN, seeBody, seeHand } from "./armPose.js";
import { HAND_SIDES, loadHands, readHand } from "./hands.js";

export const troubleWith = (error) => `手指偵測無法啟動（${error.message}），手臂仍會跟著你動，手指維持握拳`;

export function createArmTracking(report, { fingers }) {
  let arms = initialArms;
  let sight = NOTHING_SEEN;
  let hands = null;
  let loading = null;
  let waiting = null;
  let turn = 0;

  function prepare() {
    loading ??= loadHands().then(
      (loaded) => {
        hands = loaded;
      },
      (error) => report(troubleWith(error)),
    );
    return loading;
  }

  function nextSide(wanted) {
    const sides = HAND_SIDES.filter((side) => wanted[side]);
    if (sides.length === 0) return null;
    turn += 1;
    return sides[turn % sides.length];
  }

  function readWaiting(source, timeMs) {
    if (!waiting) return;
    const { side, points } = waiting;
    waiting = null;
    sight = seeHand(sight, arms, side, readHand(hands, source, points, side, timeMs));
  }

  function plan(seen, wanted, ready) {
    const side = seen && ready ? nextSide(wanted) : null;
    waiting = side ? { side, points: seen.points } : null;
  }

  function look(seen, source, timeMs, wanted) {
    if (fingers) prepare();
    readWaiting(source, timeMs);
    sight = seeBody(sight, seen, wanted);
    plan(seen, wanted, Boolean(hands));
  }

  function see(seen, wanted, hand, ready) {
    if (hand) sight = seeHand(sight, arms, hand.side, hand.world);
    sight = seeBody(sight, seen, wanted);
    plan(seen, wanted, ready);
  }

  function takeJob() {
    const job = waiting;
    waiting = null;
    return job;
  }

  return {
    prepare,
    look,
    see,
    takeJob,
    spare: readWaiting,
    follow(seconds) {
      arms = followArms(arms, sight, seconds);
      return arms;
    },
    rest() {
      arms = initialArms;
      sight = NOTHING_SEEN;
      waiting = null;
      return arms;
    },
  };
}
