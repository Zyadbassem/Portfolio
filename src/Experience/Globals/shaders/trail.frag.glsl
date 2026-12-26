varying float vT;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  vec3 hot  = vec3(1.0, 0.86, 0.25);
  vec3 mid  = vec3(1.0, 0.45, 0.10);
  vec3 cool = vec3(0.88, 0.16, 0.30);
  vec3 col = mix(mix(hot, mid, smoothstep(0.0, 0.4, vT)), cool, smoothstep(0.4, 1.0, vT));
  gl_FragColor = vec4(col, smoothstep(0.5, 0.42, d));
}
