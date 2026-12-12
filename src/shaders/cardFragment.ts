import { surfaceFinishOptics } from './surfaceFinish';

export const cardFragmentShader = /* glsl */ `
${surfaceFinishOptics}
#include <common>

uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;
uniform vec2 uBackUvScale;
uniform vec2 uCustomFaces;
uniform sampler2D uFoilMask;

uniform float uTime;
uniform float uMode;          // 0=Normal,1=Holo,2=MaskedHolo,3=Ultimate
uniform float uHoloStrength;
uniform float uShimmerSpeed;
uniform float uRainbowScale;
uniform float uGlintStrength;
uniform float uSparkleStrength;
uniform vec3  uEdgeColor;

varying vec2 vUv;
varying float vFaceId;
varying vec3 vViewDir;
varying vec3 vWorldNormal;

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

// Cheap stable hash for procedural sparkles.
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 applyLighting(vec3 baseColor, vec3 N, vec3 V) {
  vec3 keyDir  = normalize(vec3( 0.55,  0.65,  0.9));
  vec3 fillDir = normalize(vec3(-0.7,   0.35, -0.45));
  float ambient = 0.46;
  float key  = max(dot(N, keyDir),  0.0) * 0.78;
  float fill = max(dot(N, fillDir), 0.0) * 0.22;
  vec3 H = normalize(keyDir + V);
  float spec = pow(max(dot(N, H), 0.0), 90.0) * 0.40;
  return baseColor * (ambient + key + fill) + vec3(spec);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(vViewDir);
  vec4 outCol;

  if (vFaceId > 1.5) {
    // ---- Edge ----
    outCol = vec4(applyLighting(uEdgeColor, N, V), 1.0);
  } else {
    bool isBack = vFaceId > 0.5;
    bool isCustom = (isBack ? uCustomFaces.y : uCustomFaces.x) > 0.5;
    vec4 baseTex = isBack
      ? texture2D(uBackTex, (vUv - 0.5) * uBackUvScale + 0.5)
      : texture2D(uFrontTex, vUv);
    vec3 lit = applyLighting(baseTex.rgb, N, V);

    // A broad studio reflection drifts across the card as it moves.
    float reflectionLine = vUv.x * 0.85 + vUv.y * 0.5;
    float reflectionSweep = sin((reflectionLine - uTime * 0.12) * 6.28318);
    float reflection = pow(max(reflectionSweep, 0.0), 18.0);
    float fresnelEdge = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);
    if (!isBack || isCustom) {
      lit += vec3(0.72, 0.82, 1.0) * reflection * (0.035 + fresnelEdge * 0.12);
    }

    if (uMode > 0.5 && (!isBack || isCustom)) {
      float NdotV = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - NdotV, 1.55);
      // Tangent-space view direction approximation (we don't have real
      // tangents but a screen-space derivative-based delta works well enough
      // to drive a directional shimmer that stays anchored to the surface).
      vec2 viewLat = vec2(V.x, V.y) * 0.5 + 0.5;

      // ---- Mask (with subtle dual-sample animated flow) ----
      vec2 maskUv = vUv;
      // Subtle parallax shift on the mask only (Ultimate).
      if (uMode > 2.5) {
        maskUv += vec2(V.x, V.y) * 0.014;
      }
      float maskA = texture2D(uFoilMask, maskUv).r;
      // Dual-sample with a tiny radial wobble simulates the foil pattern
      // breathing without requiring a tileable mask.
      vec2 wobble = vec2(
        sin(uTime * 0.55 + vUv.y * 5.0) * 0.005,
        cos(uTime * 0.42 + vUv.x * 4.0) * 0.005
      );
      float maskB = texture2D(uFoilMask, maskUv + wobble).r;
      float maskSample = max(maskA, maskB) * 0.6 + 0.4 * maskA;
      if (isCustom) {
        float stripe = sin((maskUv.x + maskUv.y * 0.7) * 19.0);
        maskSample = smoothstep(0.2, 0.85, stripe);
      }
      // For Holo (uMode==1) the mask is full-card; otherwise use sample.
      float mask = mix(1.0, maskSample, step(1.5, uMode));

      // ---- Hue: dominated by view angle so colour shifts when you tilt ----
      float angleHue   = (1.0 - NdotV) * uRainbowScale * 0.22;
      float patternHue = vUv.y * 0.50 + vUv.x * 0.22;
      float flowHue    = uShimmerSpeed * uTime;
      float hue = fract(flowHue + angleHue + patternHue);
      vec3 holo = evaluateSurfaceFinish(N, V, normalize(vec3(.55, .65, .9)), vUv, uTime, uRainbowScale);

      float intensity = uHoloStrength * (0.5 + 0.5 * fresnel) * mask;
      // Use a softened additive that doesn't fully wash the artwork.
      lit = mix(lit, lit * (vec3(.78) + holo * .62), clamp(intensity * .72, 0.0, .78));

      // ---- Two crossed glint bands sweeping in opposite directions ----
      float band1Phase = (vUv.x * 1.7 + vUv.y * 0.55 - uTime * 0.65) * 6.28318;
      float band1 = pow(max(sin(band1Phase), 0.0), 28.0);
      float band2Phase = (vUv.x * -0.95 + vUv.y * 1.05 + uTime * 0.42 + 1.7) * 6.28318;
      float band2 = pow(max(sin(band2Phase), 0.0), 22.0) * 0.55;
      float glintMask = mask * (0.4 + 0.6 * fresnel);
      float glint = (band1 + band2) * uGlintStrength * glintMask;
      // Glint colour leans slightly into the current holo hue so it doesn't
      // look like a generic white streak on top of a rainbow card.
      vec3 glintColor = mix(vec3(1.0), holo, 0.35);
      lit += glintColor * glint;

      // ---- Procedural micro-sparkles (Ultimate) ----
      if (uSparkleStrength > 0.0) {
        vec2 cell = floor(vUv * 46.0);
        float t = floor(uTime * 7.0);
        float n = hash21(cell + t * 0.137);
        float blink = step(0.984, n);
        float subPos = hash21(cell + 17.7);
        vec2 cellUv = fract(vUv * 46.0);
        float spot = smoothstep(
          0.18, 0.0,
          distance(cellUv, vec2(0.4 + 0.2 * subPos, 0.6 - 0.2 * subPos))
        );
        lit += vec3(1.0, 0.96, 0.85) * blink * spot * uSparkleStrength
             * (0.55 + 0.45 * mask);
      }

      // Reference viewLat so the compiler keeps it (used for future tangent
      // shimmer; harmless no-op for now).
      lit += vec3(0.0) * viewLat.x;
    }

    outCol = vec4(lit, baseTex.a);
  }

  gl_FragColor = outCol;
  #include <colorspace_fragment>
}
`;
