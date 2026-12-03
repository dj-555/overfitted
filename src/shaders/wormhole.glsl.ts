export const wormholeVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const wormholeFragmentShader = /* glsl */ `
uniform float uTime;
uniform vec3 uAccentColor;
varying vec2 vUv;

void main() {
  float r = length(vUv);
  float angle = atan(vUv.y, vUv.x);

  float streak = sin(angle * 24.0 + uTime * 6.0) * 0.5 + 0.5;
  float tunnel = fract(1.4 / (r + 0.08) - uTime * 2.8);
  float intensity = smoothstep(0.1, 0.95, r) * (0.4 + 0.6 * streak) * smoothstep(0.2, 0.9, tunnel);

  vec3 col = mix(vec3(0.05, 0.12, 0.25), uAccentColor, intensity) + vec3(1.0) * pow(intensity, 3.0);
  float alpha = clamp(intensity * 0.92, 0.0, 0.96);

  gl_FragColor = vec4(col, alpha);
}
`;
