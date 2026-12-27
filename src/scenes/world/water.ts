// The moving picture of a whole land: rippling water, leaves in the wind, breathing lights. One shader, one draw.
// The mask says where: red is water or lava, green is what sways, blue is what glows.

export const WATER_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uLand;
uniform sampler2D uMask;
uniform float uTime;
varying vec2 outTexCoord;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 uv = outTexCoord;
  vec4 m = texture2D(uMask, uv);
  vec2 p = uv * vec2(192.0, 120.0);
  float gust = noise(p * 0.09 - vec2(uTime * 0.5, 0.0));
  vec2 sway = vec2(sin(uTime * 1.9 + p.x * 0.7 + p.y * 0.4), 0.35 * sin(uTime * 1.4 + p.x * 0.5)) * m.g * (0.25 + gust) * 0.0011;
  vec2 wave = vec2(noise(p * vec2(0.6, 1.5) + vec2(uTime * 0.7, uTime * 0.3)) - 0.5, noise(p * vec2(0.5, 1.3) - vec2(uTime * 0.4, uTime * 0.5)) - 0.5) * m.r * vec2(0.0034, 0.0022);
  vec4 c = texture2D(uLand, uv + sway + wave);
  float hot = smoothstep(0.05, 0.3, c.r - c.b);
  // Glitter on water, and slow brighter veins in lava.
  float a = noise(p * vec2(0.9, 2.6) + vec2(uTime * 0.9, -uTime * 0.5)), b = noise(p * vec2(1.2, 3.1) - vec2(uTime * 0.7, uTime * 0.6));
  float glitter = smoothstep(0.78, 1.15, a * b * 1.9) * m.r * smoothstep(0.35, 0.8, noise(p * 0.11 + uTime * 0.05));
  c.rgb += glitter * mix(vec3(0.30, 0.36, 0.38), vec3(0.35, 0.20, 0.02), hot) * c.a;
  c.rgb *= 1.0 + m.g * (gust - 0.5) * 0.10;
  c.rgb += c.rgb * m.b * (0.16 + 0.16 * sin(uTime * 1.6 + p.x * 0.3)) ;
  gl_FragColor = c;
}`;
