// Flow along +X → -X, pushed around a paraboloid magnetopause
export const windVert = /* glsl */ `
uniform float uTravel; uniform float uNose; uniform float uStreak;
attribute vec3 aSeed; attribute float aTail;
varying float vAlpha;
const float START = 6.0; const float LENGTH = 13.0; const float SOFT = 0.25;
void main() {
  float head = START - mod(aSeed.z * LENGTH + uTravel, LENGTH);
  float x = head + aTail * uStreak;
  float cavity = 2.0 * uNose * SOFT * log(1.0 + exp((uNose - x) / SOFT));
  float r = sqrt(aSeed.x * aSeed.x + cavity);
  vec4 mv = modelViewMatrix * vec4(x, r * cos(aSeed.y), r * sin(aSeed.y), 1.0);
  float ends = smoothstep(START, START - 2.0, head) * smoothstep(START - LENGTH, START - LENGTH + 4.0, head);
  vAlpha = (1.0 - aTail) * ends * smoothstep(0.3, 1.2, -mv.z);
  gl_Position = projectionMatrix * mv;
}`

export const windFrag = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  gl_FragColor = vec4(uColor, vAlpha);
  #include <colorspace_fragment>
}`
