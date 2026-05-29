export const packFragmentShader = /* glsl */ `
#include <common>

uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;

uniform float uTime;
uniform float uShine;          // overall gloss/shine multiplier
uniform float uRip;            // 0..1 rip progress along the crimp
uniform float uStripFraction;  // pack-space Y of the tear seam (0..1)
uniform vec3  uEdgeColor;
uniform float uAlpha;          // overall opacity (used to fade the torn strip)

varying vec2 vUv;
varying vec2 vPack;            // normalised pack-space (x, y)
varying float vFaceId;
varying vec3 vViewDir;
varying vec3 vWorldNormal;

vec3 applyLighting(vec3 baseColor, vec3 N, vec3 V) {
  vec3 keyDir  = normalize(vec3( 0.5,  0.7,  0.95));
  vec3 fillDir = normalize(vec3(-0.65, 0.3, -0.4));
  float ambient = 0.5;
  float key  = max(dot(N, keyDir),  0.0) * 0.7;
  float fill = max(dot(N, fillDir), 0.0) * 0.2;
  vec3 H = normalize(keyDir + V);
  float spec = pow(max(dot(N, H), 0.0), 60.0) * 0.6;
  return baseColor * (ambient + key + fill) + vec3(spec) * 0.9;
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(vViewDir);

  // Every face samples the cropped pack texture; transparent texels are cut so
  // the silhouette (rounded corners, wavy crimp) matches the PNG alpha.
  vec4 tex = (vFaceId > 0.5 && vFaceId < 1.5)
    ? texture2D(uBackTex, vUv)
    : texture2D(uFrontTex, vUv);
  if (tex.a < 0.5) discard;

  vec3 base = tex.rgb;
  if (vFaceId > 1.5) {
    // Edge / thickness: darkened tint of the adjacent art for a foil-side look.
    base = mix(base * 0.42, uEdgeColor, 0.5);
  }

  vec3 lit = applyLighting(base, N, V);

  // Cap-only surface treatments.
  if (vFaceId < 1.5) {
    float NdotV = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - NdotV, 2.2);
    vec3 shineCol = vec3(1.0, 0.98, 0.92);

    // Sweeping plastic/foil shine band.
    float sweep = sin((vPack.x * 1.25 + vPack.y * 0.5 - uTime * 0.22) * 6.28318);
    float shineBand = pow(max(sweep, 0.0), 6.0);
    lit += shineCol * shineBand * 0.10 * uShine;

    // Fresnel rim sheen.
    lit += shineCol * fresnel * 0.16 * uShine;

    // Fake crimp highlight at the very top + bottom of the wrapper.
    float topCrimp = smoothstep(0.95, 1.0, vPack.y);
    float botCrimp = smoothstep(0.05, 0.0, vPack.y);
    float crimp = max(topCrimp, botCrimp);
    float serr = 0.5 + 0.5 * sin(vPack.x * 130.0);
    lit += vec3(1.0) * crimp * (0.10 + 0.16 * serr) * (0.6 + 0.4 * uShine);

    // Tear line along the seam, revealed by rip progress.
    if (uRip > 0.001) {
      float seam = uStripFraction;
      float jag = 0.004 * sin(vPack.x * 90.0 + uTime * 2.0)
                + 0.002 * sin(vPack.x * 230.0);
      float distToSeam = abs(vPack.y - seam) + jag;
      float unzip = step(vPack.x, uRip + 0.02);
      float tear = smoothstep(0.014, 0.0, distToSeam) * unzip;
      lit = mix(lit, vec3(0.02, 0.02, 0.03), tear * 0.65);
      lit += vec3(1.0, 0.86, 0.45) * tear * 0.7;

      // Hot glint that travels with the swipe head.
      float head = smoothstep(0.05, 0.0, abs(vPack.x - uRip))
                 * smoothstep(0.03, 0.0, abs(vPack.y - seam));
      lit += vec3(1.0, 0.92, 0.6) * head * (0.8 + 0.6 * uRip);
    }
  }

  gl_FragColor = vec4(lit, uAlpha);
  #include <colorspace_fragment>
}
`;
