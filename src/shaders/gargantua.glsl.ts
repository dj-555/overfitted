export const gargantuaVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const gargantuaFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uWarpIntensity;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float r = length(uv);
  float angle = atan(uv.y, uv.x);

  // Event horizon shadow
  float horizon = 0.255;
  if (r < horizon) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  // Gravitational lensing & photon ring
  float photonRing = exp(-pow((r - horizon - 0.018) * 32.0, 2.0));
  float halo = exp(-pow((r - horizon - 0.08) * 6.5, 2.0)) * 0.45;

  // Swirl accretion disk projected with relativistic Doppler beaming
  float swirl = fbm(vec2(r * 10.0 - uTime * 0.4, angle * 3.0 + uTime * 0.8 + 1.8 / (r + 0.1)));
  float diskMask = smoothstep(0.26, 0.34, r) * (1.0 - smoothstep(0.55, 0.96, r));

  // Approaching side brighter & bluer-white, receding side deeper amber-crimson
  float doppler = 0.65 + 0.55 * (-uv.x / (r + 0.001));
  vec3 hotColor = vec3(1.0, 0.94, 0.82);
  vec3 warmColor = vec3(0.98, 0.56, 0.18);
  vec3 coolEdge = vec3(0.75, 0.22, 0.09);

  vec3 diskCol = mix(coolEdge, warmColor, clamp(swirl * doppler, 0.0, 1.0));
  diskCol = mix(diskCol, hotColor, pow(clamp(photonRing + swirl * 0.45 * doppler, 0.0, 1.0), 2.0));

  float alpha = clamp(diskMask * (0.35 + swirl * 0.8) + photonRing * 1.15 + halo, 0.0, 1.0);
  vec3 finalCol = diskCol * (diskMask * (0.8 + swirl) + halo) + hotColor * photonRing * 1.5;

  // Boost intensity during wormhole warp
  finalCol *= (1.0 + uWarpIntensity * 1.2);

  gl_FragColor = vec4(finalCol, alpha);
}
`;
