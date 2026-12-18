import { SCENIC } from "./config.js";
import { createStick } from "./touchStick.js";

const DEG_TO_RAD = Math.PI / 180;
const PACE_KEYS = Object.freeze(["ShiftLeft", "ShiftRight"]);
const axis = (keyboard, plus, minus) => (keyboard.isHeld(plus) ? 1 : 0) - (keyboard.isHeld(minus) ? 1 : 0);
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

function watchMouse(stage, wanted, onRelease) {
  let moved = { x: 0, y: 0 };
  const locked = () => document.pointerLockElement === stage;
  stage.addEventListener("mousedown", () => {
    // Chrome 在按 Esc 解除鎖定後約一秒內再要求鎖定會被拒絕；這時按住拖曳一樣能轉視角
    if (wanted() && !locked()) stage.requestPointerLock()?.catch?.(() => {});
  });
  document.addEventListener("pointerlockchange", () => {
    if (!locked() && wanted()) onRelease();
  });
  window.addEventListener("mousemove", (event) => {
    if (!wanted() || !(locked() || (event.buttons & 1 && event.target === stage.querySelector("canvas")))) return;
    moved = { x: moved.x + event.movementX, y: moved.y + event.movementY };
  });
  return {
    take: () => {
      const taken = moved;
      moved = { x: 0, y: 0 };
      return taken;
    },
    letGo: () => {
      if (locked()) document.exitPointerLock();
    },
  };
}

export function createFreeInput(keyboard, { stage, moveStick, lookStick, paceButton, paceLabel }, wanted, onRelease) {
  const move = createStick(moveStick, SCENIC.stickDeadZone);
  const look = createStick(lookStick, SCENIC.stickDeadZone);
  const mouse = watchMouse(stage, wanted, onRelease);
  let running = false;
  let pitch = 0;

  const showPace = () => {
    const { label } = running ? SCENIC.run : SCENIC.walk;
    paceButton.textContent = label;
    paceLabel.textContent = label;
  };
  const togglePace = () => {
    running = !running;
    showPace();
  };
  paceButton.addEventListener("click", togglePace);
  showPace();

  function read(dt, live) {
    const shifted = PACE_KEYS.map((code) => keyboard.consume(code)).some(Boolean);
    const drag = mouse.take();
    if (!live) {
      mouse.letGo();
      return { forward: 0, strafe: 0, turnDeg: 0, pitch, pace: SCENIC.walk };
    }
    if (shifted) togglePace();
    const [stick, gaze] = [move(), look()];
    const turnDeg =
      (axis(keyboard, "ArrowLeft", "ArrowRight") * SCENIC.keyTurnDegPerSecond - gaze.x * SCENIC.stickTurnDegPerSecond) * dt -
      drag.x * SCENIC.mouseDegPerPixel;
    const pitchDeg =
      (axis(keyboard, "ArrowUp", "ArrowDown") * SCENIC.keyPitchDegPerSecond + gaze.y * SCENIC.stickPitchDegPerSecond) * dt -
      drag.y * SCENIC.mouseDegPerPixel;
    pitch = clamp(pitch + pitchDeg * DEG_TO_RAD, SCENIC.pitchLimitDeg * DEG_TO_RAD);
    return {
      forward: clamp(axis(keyboard, "KeyW", "KeyS") + stick.y, 1),
      strafe: clamp(axis(keyboard, "KeyD", "KeyA") + stick.x, 1),
      turnDeg,
      pitch,
      pace: running ? SCENIC.run : SCENIC.walk,
    };
  }

  return { read };
}
