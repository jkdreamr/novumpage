/**
 * Liquid-glass field (WebGL2 / GLSL ES 3.00).
 *
 * A slow, domain-warped fluid field in a restrained cool palette (deep
 * charcoal-blue → steel → cool silver, one quiet ember) with silver "veins"
 * of flow, and a soft drifting liquid-glass lens that gently magnifies,
 * refracts (with chromatic dispersion) and lights the field beneath it. No
 * hard-edged geometry — it stays elegant and legible on a dark ground, and
 * lets the real frosted-glass DOM panels read as the physical material. One
 * `uSection` uniform shifts the flow and lens across the five chapters so the
 * system evolves rather than resetting.
 */

export const VERT = /* glsl */ `#version 300 es
// Fullscreen triangle from gl_VertexID — no vertex buffers required.
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

export const FRAG = /* glsl */ `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2  uResolution;
uniform float uTime;
uniform vec2  uPointer;   // eased pointer, -1..1
uniform float uSection;   // 0..4 continuous chapter position
uniform float uReveal;    // 0..1 intro fade
uniform float uLight;     // 0 dark .. 1 light ground (studio)

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1, 0));
  float c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; }
  return s;
}

vec3 palette(float t) {
  vec3 deep   = vec3(0.045, 0.056, 0.078);
  vec3 steel  = vec3(0.145, 0.195, 0.270);
  vec3 silver = vec3(0.64, 0.70, 0.79);
  vec3 ember  = vec3(0.92, 0.55, 0.32);
  vec3 col = mix(deep, steel, smoothstep(0.08, 0.60, t));
  col = mix(col, silver, smoothstep(0.66, 1.0, t) * 0.9);
  col += ember * smoothstep(0.88, 1.0, t) * 0.08;
  col = mix(col, vec3(0.87, 0.86, 0.83), uLight * 0.84);
  return col;
}

// Flowing field with soft silver veins of movement.
vec3 field(vec2 uv) {
  float t = uTime * 0.04 + uSection * 0.15;
  vec2 p = uv * 1.4;
  vec2 w = vec2(fbm(p + t + uPointer * 0.1), fbm(p + vec2(3.1, 1.7) - t));
  float f = fbm(p + w * 1.8 + t);
  vec3 col = palette(f);
  // ridged veins catch a little silver light
  float veins = 1.0 - abs(2.0 * fbm(p * 1.25 + w - t * 0.6) - 1.0);
  col += vec3(0.55, 0.62, 0.72) * pow(veins, 3.2) * 0.12;
  col *= 0.98 - 0.34 * length(uv);         // gentle vignette
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec3 col = field(uv);

  // ── Drifting liquid-glass lens ─────────────────────────────────
  vec2 c = vec2(0.0, 0.03) + uPointer * 0.14
    + vec2(sin(uTime * 0.09) * 0.07, cos(uTime * 0.13) * 0.05);   // gentle drift
  vec2 d = uv - c;
  float r = length(d);
  float R = 0.66 - 0.05 * smoothstep(3.1, 4.0, uSection);   // recedes slightly at Team
  float lens = smoothstep(R, R * 0.15, r);                  // soft, no hard edge
  vec2 dir = d / max(r, 1e-4);

  // gentle chromatic magnification of the field within the lens
  float disp = lens * 0.14;
  vec3 refr = vec3(
    field(uv - dir * disp * 1.06).r,
    field(uv - dir * disp).g,
    field(uv - dir * disp * 0.94).b
  );
  col = mix(col, refr, lens * 0.9);

  // luminous body + cool interior tint (a clear, restrained presence)
  col += lens * lens * mix(vec3(0.13, 0.17, 0.26), vec3(0.26, 0.24, 0.22), uLight) * 0.82;

  // soft specular sheen, offset toward the key light
  float hi = smoothstep(0.44, 0.02, length(d - vec2(-0.15, 0.19)));
  col += hi * lens * vec3(0.8, 0.85, 0.96) * 0.42;
  float hi2 = smoothstep(0.16, 0.0, length(d - vec2(0.2, -0.15)));
  col += hi2 * lens * vec3(0.9, 0.85, 0.78) * 0.18;

  // soft fresnel-like boundary where the lens meets the field
  float ring = smoothstep(0.12, 0.0, abs(r - R * 0.84));
  col += ring * mix(vec3(0.4, 0.5, 0.7), vec3(0.7, 0.66, 0.6), uLight) * 0.12;

  col *= uReveal;
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;  // dither
  fragColor = vec4(col, 1.0);
}
`;
