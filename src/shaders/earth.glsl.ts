export const earthVertexShader = /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec2 vUv;

void main() {
  vUv = uv;
  vLocalPos = position;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPosition.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

export const earthFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uEra;       // 0.0: 2006-2015, 1.0: 2016-2026, 2.0: 2027-2046, 3.0: Namib Desert, 4.0: Ocean World
uniform float uSeed;
uniform float uSelected;  // 0.0 or 1.0 highlight boost
varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec2 vUv;

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(hash3(i + vec3(0, 0, 0)), hash3(i + vec3(1, 0, 0)), f.x),
      mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x),
      f.y
    ),
    mix(
      mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
      mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x),
      f.y
    ),
    f.z
  );
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise3(p);
    p *= 2.04;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  // Gargantua accretion light comes from the center (0,0,0) + soft top sun
  vec3 toCenter = normalize(-vWorldPos);
  vec3 L = normalize(mix(toCenter, vec3(0.4, 0.7, 0.5), 0.35));

  float ndotl = dot(N, L);
  float dayFactor = smoothstep(-0.18, 0.28, ndotl);
  float nightFactor = 1.0 - smoothstep(-0.25, 0.12, ndotl);

  vec3 samplePos = vLocalPos * 2.6 + vec3(uSeed * 3.1, uSeed * 1.7, uTime * 0.03);
  float continent = fbm3(samplePos);
  float detail = fbm3(samplePos * 3.2);
  float clouds = fbm3(vLocalPos * 3.8 + vec3(uTime * 0.06, 0.0, uSeed));

  vec3 oceanDeep = vec3(0.02, 0.13, 0.34);
  vec3 oceanShallow = vec3(0.04, 0.38, 0.62);
  vec3 landLow = vec3(0.09, 0.38, 0.18);
  vec3 landHigh = vec3(0.42, 0.36, 0.24);
  vec3 atmoColor = vec3(0.24, 0.68, 1.0);
  vec3 cityColor = vec3(1.0, 0.74, 0.32);

  if (uEra > 2.5 && uEra < 3.5) {
    // Wing II: Namib Desert Mars-Analog Planet
    oceanDeep = vec3(0.38, 0.16, 0.05);
    oceanShallow = vec3(0.68, 0.34, 0.10);
    landLow = vec3(0.82, 0.48, 0.16);
    landHigh = vec3(0.95, 0.72, 0.42);
    atmoColor = vec3(1.0, 0.62, 0.18);
    cityColor = vec3(1.0, 0.85, 0.35);
  } else if (uEra > 3.5) {
    // Wing III: Surfrider Bioluminescent Ocean World
    oceanDeep = vec3(0.01, 0.16, 0.28);
    oceanShallow = vec3(0.03, 0.58, 0.74);
    landLow = vec3(0.06, 0.65, 0.58);
    landHigh = vec3(0.20, 0.85, 0.78);
    atmoColor = vec3(0.08, 0.88, 0.96);
    cityColor = vec3(0.15, 0.95, 1.0);
    continent *= 0.68; // Mostly ocean!
  } else if (uEra > 1.5) {
    // Era 3 (2027-2046): Solarpunk Emerald & Quantum Biospheres
    landLow = vec3(0.06, 0.52, 0.34);
    landHigh = vec3(0.18, 0.68, 0.48);
    atmoColor = vec3(0.16, 0.92, 0.68);
    cityColor = vec3(0.25, 1.0, 0.78);
  } else if (uEra > 0.5) {
    // Era 2 (2016-2026): Connected Neural Grid Earth
    atmoColor = vec3(0.55, 0.45, 1.0);
    cityColor = vec3(0.85, 0.62, 1.0);
  }

  float landMask = smoothstep(0.47, 0.53, continent);
  // Polar ice caps (except desert world)
  float iceMask = (uEra > 2.5 && uEra < 3.5) ? 0.0 : smoothstep(0.76, 0.92, abs(vLocalPos.y));

  vec3 oceanCol = mix(oceanDeep, oceanShallow, smoothstep(0.32, 0.48, continent));
  vec3 landCol = mix(landLow, landHigh, detail);
  vec3 surfaceCol = mix(oceanCol, landCol, landMask);
  surfaceCol = mix(surfaceCol, vec3(0.92, 0.96, 1.0), iceMask);

  // Specular glint on oceans
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 28.0) * (1.0 - landMask) * dayFactor * 0.55;

  // Dynamic cloud layer
  float cloudMask = smoothstep(0.54, 0.76, clouds) * 0.55;
  vec3 litSurface = surfaceCol * (0.12 + 0.95 * dayFactor) + vec3(1.0, 0.96, 0.9) * spec;
  litSurface = mix(litSurface, vec3(0.96, 0.98, 1.0) * (0.2 + 0.85 * dayFactor), cloudMask);

  // Night-side city lights / telemetry grid
  float cityNoise = smoothstep(0.64, 0.78, noise3(vLocalPos * 22.0 + uSeed));
  vec3 nightLights = cityColor * cityNoise * landMask * nightFactor * (0.65 + 0.5 * uSelected);

  // Atmospheric Fresnel halo
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 rim = atmoColor * fresnel * (0.65 + 0.65 * dayFactor + 0.6 * uSelected);

  vec3 finalCol = litSurface + nightLights + rim;
  gl_FragColor = vec4(finalCol, 1.0);
}
`;
