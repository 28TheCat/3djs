import { surfaceFinishOptics, printOptics } from './surfaceFinish';

export const cardFragmentShader = /* glsl */ `
${surfaceFinishOptics}
#include <common>

uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;
uniform vec2 uBackUvScale;
uniform vec2 uCustomFaces;
${printOptics}

uniform float uRig;
uniform vec3 uKey;
uniform float uTime;
uniform float uExposure;
uniform float uMode;          // 0=Normal,1=Holo,2=MaskedHolo,3=Ultimate,4=Stars,5=Gold,6=Tide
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
  vec3 keyDir = normalize(uKey);
  vec3 lit = vec3(0.);
  if (uRig > .5) {
    // Project the light field in camera space so it stays upright on a flip.
    vec2 p = -V.xy / max(.1, V.z) * 4.0;
    vec2 ray = reflect(-V, N).xy;
    float diffuse = max(dot(N, keyDir), 0.);
    float rim = 1. - clamp(dot(N, V), 0., 1.);
    float specular = pow(max(dot(reflect(-keyDir, N), V), 0.), 16.);
    if (uRig < 1.5) {
      // Broad rectangular diffuser.
      vec2 q = abs(ray + vec2(.22, -.2));
      float box = (1. - smoothstep(.06, .32, q.x)) * (1. - smoothstep(.22, .65, q.y));
      lit = baseColor * (.88 + .28 * diffuse) + vec3(.045 * box + .008);
    } else if (uRig < 2.5) {
      float beam = smoothstep(-.65, .6, dot(p, vec2(-.85,.52)) - ray.x * .25);
      vec3 amber = vec3(1., .54, .18);
      lit = baseColor * (vec3(.65,.59,.73) + amber * (.38 + diffuse) * beam)
           + amber * (.09 * beam * beam + .17 * specular);
    } else if (uRig < 3.5) {
      float edge = smoothstep(.18, .78, p.x + p.y * .32 + ray.x * .22);
      vec3 ice = vec3(.29,.68,1.);
      lit = baseColor * (vec3(.46,.60,.87) + ice * (diffuse + edge))
           + ice * (.17 * edge + .24 * rim + .1 * specular);
    } else if (uRig < 4.5) {
      float x = p.x + ray.x * .32;
      vec3 split = mix(vec3(1.,.06,.38), vec3(.02,.82,1.), smoothstep(-.35,.35,x));
      float side = smoothstep(.04,.76,abs(x));
      lit = baseColor * (.67 + split * (.35 + .72 * side))
           + split * (.15 * side + .14 * rim + .08 * specular);
    } else {
      vec2 delta = p - vec2(.0,.24) + ray * .28;
      float spot = 1. - smoothstep(.16, 1.05, length(delta));
      lit = baseColor * (vec3(.32,.34,.42) + vec3(1.,.92,.72) * spot * (.72 + .52 * diffuse))
           + vec3(1.,.87,.62) * (.032 * spot + .18 * specular);
    }
  } else {
    vec3 fillDir = normalize(vec3(-0.7,   0.35, -0.45));
    float ambient = 0.46;
    float key  = max(dot(N, keyDir),  0.0) * 0.78;
    float fill = max(dot(N, fillDir), 0.0) * 0.22;
    vec3 H = normalize(keyDir + V);
    float spec = pow(max(dot(N, H), 0.0), 90.0) * 0.40;
    lit = baseColor * (ambient + key + fill) + vec3(spec);
  }
  return lit;
}

// Keep the grains fixed on the print while their reflections follow the eye.
vec3 printFinish(vec2 uv, vec2 tilt, float t) {
  vec2 p = uv * vec2(1.0, 1.4);
  float sweep = dot(p, vec2(4.6, 2.3)) + dot(tilt, vec2(4.0, -2.5)) - t * 1.1;
  float light = .5 + .5 * cos(sweep);
  vec3 shine = vec3(0.0);
  if (uMode < 4.5) {
    vec2 grid = p * 13.0;
    vec2 cell = floor(grid);
    float seed = hash21(cell);
    vec2 q = abs(fract(grid) - .5 + .38 * (vec2(seed, hash21(cell + 7.0)) - .5));
    float pulse = pow(.5 + .5 * sin(seed * 47.0 + t * 2.3 + sweep * .6), 6.0);
    float rays = exp(-12.0 * length(q) - 130.0 * q.x * q.y);
    float star = step(.61, seed) * pulse * (4.0 * rays + .24 * exp(-7.0 * length(q)));
    float dust = pow(hash21(floor(p * 160.0)), 26.0);
    vec3 tint = mix(vec3(.10,.58,1.), vec3(.68,.21,1.), .5 + .5*sin(sweep + p.y*5.));
    shine = tint * (.046 + .48 * dust) * light * light + vec3(.86,.94,1.) * star;
  } else if (uMode < 5.5) {
    vec2 g = mat2(.8,.6,-.6,.8) * p * 78.0;
    vec2 cell = floor(g);
    float grain = hash21(cell + step(fract(g).x, fract(g).y) * 13.0);
    float flash = pow(.5 + .5*cos(sweep + (grain-.5)*2.1), 12.0);
    float leaf = smoothstep(.55,.95,grain) * flash;
    shine = vec3(1.,.48,.065) * (.13 * pow(light, 5.) + .69 * leaf)
         + vec3(1.,.89,.49) * pow(leaf, 4.);
  } else {
    vec2 w = p * 13.0 + tilt * 2.0;
    w += 1.23 * sin(w.yx * .83 + vec2(t,-t) * .63);
    float wave = sin(w.x + t*.42) + cos(w.y - t*.53) + .64*sin(w.x+w.y+t*.35);
    float crest = exp(-8.0 * abs(wave));
    shine = mix(vec3(.01,.26,.98), vec3(.11,1.,.78), light)
         * (.045 + .34 * crest) * (.25 + .75 * light);
  }
  return shine;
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
      ? texture2D(uBackTex, (clamp(vUv, 0.0, 1.0) - 0.5) * uBackUvScale + 0.5)
      : texture2D(uFrontTex, vUv);
    vec3 lit = applyLighting(baseTex.rgb, N, V);

    if (uCoating.x >= 0.) {
      lit = applyCoating(lit, N, V, normalize(uKey), vUv, isBack);
    } else {
    // Reflected studio strip moves with the card, even when animation speed is zero.
    vec2 ray = reflect(-V, N).xy;
    float strip = dot(ray, vec2(.86, .51)) + dot(vUv - .5, vec2(.48, .32)) - .21;
    float reflection = exp(-strip * strip * 48.);
    float fresnelEdge = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0);
    if (uMode > 3.5 && (!isBack || isCustom)) {
      vec3 shine = printFinish(vUv, reflect(-V, N).xy, uTime * uShimmerSpeed);
      lit += shine * uHoloStrength * (1.0 - clamp(lit, 0.0, 1.0));
    } else if (uRig < .5 && (!isBack || isCustom)) {
      lit += vec3(0.72, 0.82, 1.0) * reflection * (0.035 + fresnelEdge * 0.12);
    }

    if (uMode > 0.5 && uMode < 3.5 && (!isBack || isCustom)) {
      float NdotV = clamp(dot(N, V), 0.0, 1.0);
      float fresnel = pow(1.0 - NdotV, 1.55);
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

      float filmTime = uTime * uShimmerSpeed;
      vec3 holo = evaluateSurfaceFinish(N, V, normalize(uKey), vUv, filmTime, uRainbowScale);

      float intensity = uHoloStrength * (0.5 + 0.5 * fresnel) * mask;
      // Use a softened additive that doesn't fully wash the artwork.
      lit = mix(lit, lit * (vec3(.78) + holo * .62), clamp(intensity * .72, 0.0, .78));

      // ---- Two crossed glint bands sweeping in opposite directions ----
      float band1Phase = (vUv.x * 1.7 + vUv.y * 0.55 + dot(ray, vec2(.84, .38)) - filmTime * .28) * 6.28318;
      float band1 = pow(max(sin(band1Phase), 0.0), 28.0);
      float band2Phase = (vUv.x * -0.95 + vUv.y * 1.05 + dot(ray, vec2(-.54, .73)) + filmTime * .19 + 1.7) * 6.28318;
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

    }

    }
    outCol = vec4(lit, baseTex.a);
  }

  outCol.rgb *= exp2(uExposure);
  gl_FragColor = outCol;
  #include <colorspace_fragment>
}
`;
