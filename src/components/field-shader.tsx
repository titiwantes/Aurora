export const fieldVert = /* glsl */ `
uniform float uNose; uniform vec3 uSun;
attribute float aAlong;
varying float vAlong; varying float vAlpha;
const float MARGIN = 0.95; const float STRETCH = 0.12;
void main() {
  float r = length(position);
  vec3 dir = position / r;
  float c = dot(dir, uSun);
  float room = MARGIN * 2.0 * uNose / max(c + sqrt(2.0 - c * c), 1e-3) - 1.0;
  vec3 p = dir * (1.0 + room * tanh((r - 1.0) / room));
  float tail = max(0.0, -dot(p, uSun));
  p -= uSun * STRETCH * tail * tail * smoothstep(1.0, 2.0, length(p));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vAlong = aAlong;
  vAlpha = smoothstep(0.5, 4.0, -mv.z) * (1.0 - smoothstep(3.0, 9.0, tail));
  gl_Position = projectionMatrix * mv;
}`

export const fieldFrag = /* glsl */ `
uniform vec3 uColor; uniform float uTime;
varying float vAlong; varying float vAlpha;
void main() {
  // Pulses run from south to north, like the field
  float pulse = smoothstep(0.8, 1.0, fract(vAlong * 2.0 - uTime));
  gl_FragColor = vec4(uColor, (0.22 + 0.4 * pulse) * vAlpha);
  #include <colorspace_fragment>
}`
