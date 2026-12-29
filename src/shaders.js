export const vertex = /* glsl */ `
attribute vec3 p1, p2, p3, p4, p5;
attribute float seed;
uniform float uTime, uProgress, uIntro, uSize, uForce;
uniform vec3 uMouse;
uniform vec3 uOffset[6];
uniform float uScale[6];
varying float vLight;
varying float vAlpha;

mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

// Position of this point in shape i, in world units.
vec3 place(int i) {
  if (i == 0) {
    vec3 p = position * uScale[0];
    p.z += sin(p.x * 1.4 + uTime * 0.9) * 0.12;
    return p + uOffset[0];
  }
  if (i == 1) {
    vec3 p = p1;
    p.xz = rot(uTime * 0.35 + 0.6) * p.xz;
    p.yz = rot(-0.32) * p.yz;
    return p * uScale[1] + uOffset[1];
  }
  if (i == 2) {
    vec3 p = p2;
    p.xz = rot(uTime * 0.45) * p.xz;
    p.xy = rot(0.35) * p.xy;
    return p * uScale[2] + uOffset[2];
  }
  if (i == 3) {
    // The arm swings side to side rather than spinning.
    vec3 p = p3;
    p.xz = rot(sin(uTime * 0.4) * 0.75 + 0.35) * p.xz;
    p.yz = rot(-0.2) * p.yz;
    return p * uScale[3] + uOffset[3];
  }
  if (i == 4) {
    vec3 p = p4;
    p.xz = rot(sin(uTime * 0.35) * 0.4 - 0.45) * p.xz;
    p.yz = rot(-0.18) * p.yz;
    return p * uScale[4] + uOffset[4];
  }
  vec3 p = p5;
  p.xz = rot(uTime * 0.12) * p.xz;
  p.yz = rot(-0.85) * p.yz;
  p.xy = rot(0.25) * p.xy;
  return p * uScale[5] + uOffset[5];
}

vec3 swirl(vec3 p, float t) {
  return vec3(
    sin(p.y * 1.7 + t + seed * 6.3),
    cos(p.z * 1.9 + t * 1.1 + seed * 9.1),
    sin(p.x * 1.5 - t * 0.9 + seed * 4.7)
  );
}

void main() {
  float pr = clamp(uProgress, 0.0, 4.9999);
  int i = int(floor(pr));
  float f = fract(pr);
  // Points leave at different times, so shapes pour into each other.
  float t = smoothstep(seed * 0.45, seed * 0.45 + 0.55, f);

  vec3 a = place(i);
  vec3 p = mix(a, place(i + 1), t);
  p += swirl(p, uTime * 0.4) * sin(t * 3.14159) * 1.1;

  // Opening: gather from a wide cloud.
  float k = smoothstep(seed * 0.5, seed * 0.5 + 0.5, uIntro);
  vec3 far = swirl(p * 0.6, 0.0) * vec3(9.0, 5.0, 5.0) * (0.5 + seed);
  p = mix(far, p, k);

  // Cursor pushes points away and toward the viewer.
  vec2 d = p.xy - uMouse.xy;
  float push = exp(-dot(d, d) * 1.6) * uForce;
  p.xy += normalize(d + 0.0001) * push * (0.35 + seed * 0.9);
  p.z += push * (seed * 2.2 - 0.4);

  // Metal: two highlights slide across the form, on a mid-silver base.
  float band = sin(p.x * 0.9 + p.y * 1.3 + p.z * 1.6 - uTime * 0.8);
  float glint = pow(max(band, 0.0), 14.0);
  float soft = 0.5 + 0.5 * sin(p.x * 0.5 - p.y * 0.8 + p.z * 1.4 + uTime * 0.25);
  float spark = step(0.985, seed) * (0.5 + 0.5 * sin(uTime * 3.0 + seed * 900.0));
  vLight = 0.34 + soft * 0.34 + glint * 0.6 + spark * 0.6 + push * 0.35;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vAlpha = smoothstep(18.0, 6.0, -mv.z) * (0.35 + 0.65 * k);
  gl_PointSize = uSize * (0.6 + seed * 0.7 + spark * 1.6) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`

export const fragment = /* glsl */ `
varying float vLight;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.18, r) * vAlpha;
  if (a < 0.01) discard;
  // Cool graphite in shadow, clean silver, near-white at the highlight.
  vec3 c = mix(vec3(0.30, 0.33, 0.37), vec3(0.78, 0.81, 0.84), smoothstep(0.25, 0.75, vLight));
  c = mix(c, vec3(1.0), smoothstep(0.75, 1.25, vLight));
  gl_FragColor = vec4(c, a);
}`
