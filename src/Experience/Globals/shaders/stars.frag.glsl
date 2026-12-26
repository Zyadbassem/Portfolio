varying vec3 vColor;
varying float vBig;
varying float vTw;
varying float vFade;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float d = length(p);
  float core = smoothstep(0.2, 0.14, d);
  // big stars get a 4-point sparkle
  float cross = smoothstep(0.045, 0.0, min(abs(p.x), abs(p.y))) * smoothstep(0.5, 0.08, d);
  float a = max(core, cross * vBig) * vFade;
  if (a < 0.02) discard;
  gl_FragColor = vec4(vColor * (0.85 + 0.3 * vTw), a);
}
