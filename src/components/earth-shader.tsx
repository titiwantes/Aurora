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
  vec3 col = mix(vec3(0.010, 0.016, 0.022), vec3(0.035, 0.085, 0.105), day);
  vec3 land = mix(vec3(0.022, 0.060, 0.042), vec3(0.075, 0.230, 0.130), day);
  col = mix(col, land, texture2D(uLand, vUv).r);
  float term = 1.0 - smoothstep(0.0, 0.006, abs(s));
  col += vec3(0.55, 0.30, 0.05) * term * 0.55;
  float rim = pow(1.0 - max(dot(p, normalize(vView)), 0.0), 3.0);
  col += vec3(0.05, 0.22, 0.24) * rim * (0.35 + 0.65 * day);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`
