varying vec3 vColor;
varying float vTw;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.36, d);   // crisp "confetti" dots
  gl_FragColor = vec4(vColor * vTw, a);
}
