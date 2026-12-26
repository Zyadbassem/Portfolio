uniform float uTime;
uniform float uScale;
uniform float uSize;
attribute float aScale;
attribute float aSpeed;
attribute vec3 aColor;
varying vec3 vColor;
varying float vTw;
void main() {
  vec3 p = position;
  p.x += sin(uTime * aSpeed) * 0.12;
  p.z += cos(uTime * aSpeed) * 0.12;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.6, uSize * aScale * uScale / -mv.z);
  vColor = aColor;
  vTw = 0.7 + 0.3 * sin(uTime * aSpeed * 4.0 + aScale * 30.0);
}
