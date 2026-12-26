uniform float uTime;
uniform float uScale;
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
varying vec3 vColor;
varying float vBig;
varying float vTw;
varying float vFade;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float tw = 0.75 + 0.25 * sin(uTime * 1.6 + aPhase);
  gl_PointSize = aSize * tw * uScale / -mv.z;
  vColor = aColor;
  vBig = step(0.16, aSize);
  vTw = tw;
  vFade = smoothstep(8.0, 30.0, position.y);
}
