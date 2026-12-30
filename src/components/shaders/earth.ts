export const earthVert = /* glsl */ `
varying vec3 vPos; varying vec3 vView; varying vec2 vUv;
void main() {
  vUv = uv;
  vPos = normalize(position);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vView = normalize(-(mv.xyz)) ;
  vView = normalize(inverse(mat3(modelViewMatrix)) * vView);
  gl_Position = projectionMatrix * mv;
}`

export const earthFrag = /* glsl */ `
uniform vec3 uSun; uniform sampler2D uLand;
varying vec3 vPos; varying vec3 vView; varying vec2 vUv;
void main() {
  vec3 p = normalize(vPos);
  float s = dot(p, uSun);
  float day = smoothstep(-0.10, 0.12, s);
  vec3 col = mix(vec3(0.004, 0.008, 0.024), vec3(0.012, 0.055, 0.150), day);
  vec3 land = mix(vec3(0.022, 0.032, 0.075), vec3(0.130, 0.210, 0.360), day);
  col = mix(col, land, texture2D(uLand, vUv).r);
  float rim = pow(1.0 - max(dot(p, normalize(vView)), 0.0), 3.0);
  col += vec3(0.09, 0.28, 0.75) * rim * (0.35 + 0.65 * day);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

export const haloFrag = /* glsl */ `
uniform vec3 uSun;
varying vec3 vPos; varying vec3 vView; varying vec2 vUv;
void main() {
  vec3 p = normalize(vPos);
  float edge = max(-dot(p, normalize(vView)), 0.0);
  float lit = 0.25 + 0.75 * smoothstep(-0.3, 0.4, dot(p, uSun));
  gl_FragColor = vec4(vec3(0.12, 0.38, 1.0), pow(edge, 3.0) * 4.0 * lit);
  #include <colorspace_fragment>
}`
