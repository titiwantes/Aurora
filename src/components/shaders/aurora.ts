export const auroraVert = /* glsl */ `
varying vec2 vUv; varying vec3 vPos;
void main() {
  vUv = uv;
  vPos = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

export const auroraFrag = /* glsl */ `
precision highp sampler3D;
uniform sampler2D uGrid; uniform sampler3D uNoise; uniform vec3 uColor; uniform vec3 uTopColor; uniform float uTime; uniform float uLevel;
varying vec2 vUv; varying vec3 vPos;
float noise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x);
  return texture(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 32.0).r;
}
void main() {
  float chance = texture2D(uGrid, vec2(vUv.x - 0.5 + 0.5 / 360.0, (degrees(asin(clamp(vPos.y, -1.0, 1.0))) + 90.5) / 181.0)).r * 2.55;
  if (chance < 0.015) discard;
  float warp = noise(vPos * 7.0 + uTime * 0.05) * 5.0;
  float bands = 1.0 - abs(2.0 * noise(vPos * 16.0 + warp + uTime * 0.08) - 1.0);
  float rays = noise(vec3(vPos.xz * 90.0, uTime * 0.4));
  float curtain = mix(0.22, 1.0, pow(bands, 2.5)) * mix(1.0, 0.45 + rays, uLevel);
  float glow = (1.0 - exp(-chance * 5.0)) * smoothstep(0.015, 0.06, chance);
  gl_FragColor = vec4(mix(uTopColor, uColor, smoothstep(0.15, 0.6, bands - 0.25 * uLevel)), glow * curtain * (1.0 - 0.6 * uLevel) * 0.28);
  #include <colorspace_fragment>
}`

// Falls along dipole field lines: r = sin²θ / sin²θ₀
export const rainVert = /* glsl */ `
uniform float uTime; uniform vec3 uPole;
attribute float aPhase; attribute float aTail;
varying float vAlpha;
const float GROUND = 1.01; const float STREAK = 0.07;
void main() {
  vec3 pole = uPole * sign(dot(position, uPole));
  float c = dot(position, pole);
  float s2 = max(1.0 - c * c, 0.0001);
  float top = min(1.9, 0.9 / s2);
  float fall = fract(aPhase + uTime);
  float r = mix(top, GROUND, fall) + aTail * STREAK;
  float sinT = sqrt(min(s2 * r, 1.0));
  vec3 side = normalize(position - pole * c);
  vec3 p = r * (pole * sqrt(1.0 - sinT * sinT) + side * sinT);
  vAlpha = (1.0 - aTail) * smoothstep(0.0, 0.35, fall) * 0.8;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`

export const rainFrag = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  gl_FragColor = vec4(uColor, vAlpha);
  #include <colorspace_fragment>
}`
