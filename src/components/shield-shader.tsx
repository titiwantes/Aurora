// Paraboloid magnetopause, same shape as the solar wind cavity
export const shieldVert = /* glsl */ `
uniform float uNose;
varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
void main() {
  vUv = uv;
  float r = uv.y * uNose * 2.5;
  float a = uv.x * 6.2831853;
  vec3 p = vec3(uNose - r * r / (2.0 * uNose), r * cos(a), r * sin(a));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNormal = normalMatrix * vec3(uNose, p.yz);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`

export const shieldFrag = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
float grid(float v) {
  return 1.0 - smoothstep(0.0, 1.5, abs(fract(v - 0.5) - 0.5) / fwidth(v));
}
void main() {
  float facing = abs(dot(normalize(vNormal), normalize(vView)));
  float rim = pow(1.0 - facing, 3.0);
  float lines = max(grid(vUv.x * 24.0) * smoothstep(0.0, 0.15, vUv.y), grid(vUv.y * 14.0));
  float fade = (1.0 - smoothstep(0.45, 1.0, vUv.y)) * smoothstep(0.3, 1.5, length(vView));
  gl_FragColor = vec4(uColor, (0.03 + 0.45 * rim + 0.13 * lines) * fade);
  #include <colorspace_fragment>
}`
