import { useStore } from "../../store";

/**
 * Input lives in a plain mutable object that the rocket reads every frame.
 * No React state, no CustomEvents, no re-renders when you press a key.
 */
export const controls = {
  up: false,
  down: false,
  left: false,
  right: false,
  /** autopilot target altitude (null = manual flight) */
  target: null,
  /** becomes true after the first input – used to dismiss the hint */
  touched: false,
};

const KEYMAP = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
};

export function setControl(name, value) {
  controls[name] = value;
  if (value) {
    controls.touched = true;
    controls.target = null; // manual input always cancels autopilot
    window.dispatchEvent(new Event("controls-touched"));
  }
}

export const flyTo = (y) => {
  controls.target = y;
  controls.touched = true;
  window.dispatchEvent(new Event("controls-touched"));
};

export function installKeyboard() {
  const down = (e) => {
    if (e.repeat) return;
    if (KEYMAP[e.code]) {
      e.preventDefault();
      setControl(KEYMAP[e.code], true);
    } else if (e.code === "KeyH") {
      useStore.getState().toggleGravity();
    }
  };
  const up = (e) => {
    if (KEYMAP[e.code]) setControl(KEYMAP[e.code], false);
  };
  const blur = () => {
    controls.up = controls.down = controls.left = controls.right = false;
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  return () => {
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
  };
}
