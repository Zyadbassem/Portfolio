// Meteorite flame wake. Each particle is "born" at the meteorite and then stays put in the
// world while the meteorite flies on, so the trail is a real wake, and it shrinks smoothly
// to zero size (no sudden pop-out). All on the GPU.
uniform float uTime;
uniform float uScale;
uniform float uLife;
uniform vec3 uVel;
attribute vec4 aRand;
varying float vT;
void main() {
  float t = fract(uTime / uLife * (0.85 + aRand.x * 0.3) + aRand.y);
  float age = t * uLife;
  vec3 spread = (vec3(aRand.z, aRand.w, aRand.x * aRand.y) - 0.5) * (0.35 + t * 1.1);
  vec3 p = -uVel * age + spread * vec3(1.0, 1.0, 0.3);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = pow(1.0 - t, 0.75) * (0.34 + aRand.x * 0.2) * uScale / -mv.z;
  vT = t;
}
