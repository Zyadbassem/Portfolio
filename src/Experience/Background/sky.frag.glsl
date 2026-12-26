// Painted sky: the palette follows the rocket's altitude.
uniform float uY;      // camera altitude (world units)
uniform float uTime;
uniform float uSpan;   // world-height covered by the plane
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec3 palette(float y) {
  vec3 c = vec3(1.00, 0.70, 0.52);                                   // sunset peach (launch pad)
  c = mix(c, vec3(1.00, 0.52, 0.70), smoothstep(  0.0,  10.0, y));   // pink
  c = mix(c, vec3(0.50, 0.38, 1.00), smoothstep( 10.0,  26.0, y));   // violet  (projects)
  c = mix(c, vec3(0.24, 0.22, 0.80), smoothstep( 26.0,  52.0, y));   // royal blue
  c = mix(c, vec3(0.10, 0.33, 0.62), smoothstep( 56.0,  74.0, y));   // teal-blue (skills / battle)
  c = mix(c, vec3(0.36, 0.16, 0.62), smoothstep( 90.0, 108.0, y));   // purple   (about)
  c = mix(c, vec3(0.07, 0.03, 0.18), smoothstep(122.0, 146.0, y));   // black-hole night
  c = mix(c, vec3(0.16, 0.07, 0.36), smoothstep(158.0, 176.0, y));   // alien contact glow
  return c;
}

void main() {
  float y = uY + (vUv.y - 0.5) * uSpan;
  vec3 col = palette(y);

  // slow, soft cloud-like blotches so the sky is never a flat gradient
  vec2 p = vec2(vUv.x * 3.2, y * 0.07) + vec2(uTime * 0.01, 0.0);
  float n = noise(p) * 0.65 + noise(p * 2.3 + 7.0) * 0.35;
  col += (n - 0.5) * 0.12;

  // comic-book halftone, strongest toward the bottom of the screen
  vec2 g = fract(gl_FragCoord.xy / 9.0) - 0.5;
  float dots = smoothstep(0.30, 0.22, length(g));
  col += dots * 0.035 * (1.0 - vUv.y);

  gl_FragColor = vec4(col, 1.0);
}
