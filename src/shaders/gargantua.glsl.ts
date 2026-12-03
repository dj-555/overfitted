export const gargantuaVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/**
 * Coherent Interstellar-style Gargantua Accretion Halo & Relativistic Disk Shader.
 * Uses seamless 2D spiral domain-warping (zero atan UV seam, zero blocky squares)
 * and a unified warm golden-amber palette (#fff5d6 -> #fbbf24 -> #ea580c -> #431407).
 */
export const gargantuaFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uWarpIntensity;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float smoothNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); // Quintic smoothstep: zero grid lines!
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbmSeamless(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += amp * smoothNoise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  // Slight cosmic tilt like Interstellar's Gargantua
  float tilt = -0.22;
  mat2 tiltMat = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt));
  vec2 tuv = tiltMat * uv;

  float r = length(tuv);

  // Soft-feathered Event Horizon shadow
  float horizon = 0.245;
  float shadowMask = smoothstep(horizon - 0.004, horizon + 0.014, r);

  // Seamless spiral coordinates in Cartesian space (no atan jump!)
  float twist = 2.6 / (r + 0.16) + uTime * 0.42;
  mat2 spin = mat2(cos(twist), -sin(twist), sin(twist), cos(twist));
  vec2 spiralPos = spin * tuv * 4.2;

  float plasma = fbmSeamless(spiralPos);
  float fineStreaks = fbmSeamless(spiralPos * 2.4 - vec2(uTime * 0.3));
  float filament = mix(plasma, fineStreaks, 0.45);

  // 1) Coherent Golden Photon Ring + Gravitationally Lensed Upper/Lower Halo
  float photonCore = exp(-pow((r - horizon - 0.014) * 38.0, 2.0));
  float lensedHalo = exp(-pow((r - horizon - 0.055) * 9.5, 2.0)) * (0.45 + 0.65 * filament);

  // 2) Equatorial Relativistic Accretion Disk slicing across Gargantua
  float diskY = abs(tuv.y);
  float diskWidth = length(vec2(tuv.x * 0.82, tuv.y * 5.2));
  float eqBand = exp(-pow(diskY * 14.0, 1.65)) * smoothstep(0.14, 0.32, abs(tuv.x) + 0.18) * (1.0 - smoothstep(0.58, 0.92, abs(tuv.x)));
  eqBand *= (0.65 + 0.6 * filament);

  // Relativistic Doppler beaming (left approaching side hotter white-gold, right side rich amber-orange)
  float doppler = clamp(0.72 - tuv.x * 0.52, 0.38, 1.28);

  // Unified Coherent Golden-Orange Palette
  vec3 deepEmber   = vec3(0.42, 0.11, 0.02);
  vec3 richOrange  = vec3(0.92, 0.38, 0.05);
  vec3 warmGold    = vec3(1.00, 0.72, 0.22);
  vec3 whiteGold   = vec3(1.00, 0.95, 0.82);

  float energy = (lensedHalo + eqBand * 1.25 + photonCore * 1.35) * doppler;
  // Radial vignette so outer quad edge fades to 0.0 smoothly well before r=0.92
  float outerFade = 1.0 - smoothstep(0.56, 0.90, r);
  energy *= outerFade;

  vec3 col = mix(deepEmber, richOrange, smoothstep(0.05, 0.35, energy));
  col = mix(col, warmGold, smoothstep(0.30, 0.78, energy));
  col = mix(col, whiteGold, smoothstep(0.75, 1.35, energy));

  // Event horizon occludes background halo, except the front equatorial accretion band crossing in front!
  float frontCrossing = exp(-pow((tuv.y + 0.035) * 18.0, 2.0)) * smoothstep(0.0, 0.92, 1.0 - abs(tuv.x)) * (0.75 + 0.45 * filament);
  vec3 frontCol = mix(richOrange, warmGold, clamp(frontCrossing * doppler, 0.0, 1.0));
  frontCol = mix(frontCol, whiteGold, pow(clamp(frontCrossing * 0.85, 0.0, 1.0), 2.0));

  vec3 finalCol = col * shadowMask + frontCol * frontCrossing * (1.0 - shadowMask * 0.35);
  finalCol *= (1.0 + uWarpIntensity * 0.85);

  float alpha = clamp((energy * shadowMask + frontCrossing * 0.95 + (1.0 - shadowMask)) * outerFade, 0.0, 1.0);
  // Keep pure black core opaque inside horizon
  if (r < horizon) {
    alpha = 1.0;
  }

  gl_FragColor = vec4(finalCol, alpha);
}
`;
