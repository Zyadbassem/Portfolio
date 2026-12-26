import * as THREE from "three";

export const damp = THREE.MathUtils.damp;

/** Small damped spring – gives the squash & stretch / "boing" feel. */
export const makeSpring = (x = 0) => ({ x, v: 0 });

export function stepSpring(s, target, dt, stiffness = 170, damping = 11) {
  // clamp dt so a tab-switch hiccup can't blow the spring up
  const h = Math.min(dt, 1 / 30);
  s.v += (-stiffness * (s.x - target) - damping * s.v) * h;
  s.x += s.v * h;
  return s.x;
}
