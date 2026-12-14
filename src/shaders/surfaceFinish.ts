export type SurfaceFinishParameters = {
  intensity: number;
  viewAngle: number;
  lightResponse: number;
  maskThreshold: number;
};

export const DEFAULT_SURFACE_FINISH: SurfaceFinishParameters = {
  intensity: 1,
  viewAngle: 1,
  lightResponse: 1,
  maskThreshold: 0.02,
};

/** Shared angle- and light-aware optical response used by every surface finish shader. */
export const surfaceFinishOptics = /* glsl */ `
vec3 evaluateSurfaceFinish(vec3 N, vec3 V, vec3 L, vec2 uv, float time, float hueScale) {
  vec3 reflectedView = reflect(-V, N);
  vec3 reflectedLight = reflect(-L, N);
  float viewFresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 1.35);
  float lightCatch = pow(max(dot(reflectedLight, V), 0.0), 5.0);
  float viewPhase = dot(reflectedView.xy, vec2(.78, .62));
  float lightPhase = dot(reflectedLight.xy, vec2(.86, .51));
  float phase = viewPhase * .58 + lightPhase * .42 + dot(uv, vec2(.22, -.17)) + time * .025;
  float hue = phase * hueScale + viewFresnel * .16;
  vec3 spectrum = .5 + .5 * cos(6.28318 * (hue + vec3(0.0, .667, .333)));
  float glint = pow(max(lightCatch, 0.0), 2.0);
  return spectrum * (.34 + .38 * viewFresnel + .42 * glint);
}
`;

export const finishes = ['哑光', '亮膜', '镭射', '烫金'] as const;

export type Coating = {
  mask: string;
  values: [number, number, number, number];
};

// The same optical model is used on flat cards, the curved badge and the tilted art board.
// TextureLoader flips Y, so the front occupies the upper half of the mask atlas.
export const printOptics = /* glsl */ `
uniform vec4 uCoating;
uniform sampler2D uFoilMask;

vec3 applyCoating(vec3 base, vec3 N, vec3 V, vec3 L, vec2 uv, bool back) {
  vec2 setting = back ? uCoating.zw : uCoating.xy;
  vec2 atlasUv = vec2(uv.x, uv.y * .5 + (back ? 0. : .5));
  float area = texture2D(uFoilMask, atlasUv).a * setting.y;
  float fresnel = pow(1.0 - clamp(dot(N,V), 0., 1.), 2.);
  vec3 ray = reflect(-V, N);
  float strip = dot(ray.xy - L.xy * .56, vec2(.84,.54)) + dot(uv-.5, vec2(.58,.21));
  float band = exp(-strip * strip * 34.);
  float spec = pow(max(0., dot(ray,L)), 22.);
  float highlight = .38 * band + .48 * spec + .24 * fresnel;
  vec3 result;
  if (setting.x < .5) {
    result = base * (.88 + .09 * max(dot(N,L),0.)) + .012;
  } else if (setting.x < 1.5) {
    result = base + vec3(.92,.96,1.) * highlight;
  } else if (setting.x < 2.5) {
    vec3 spectrum = evaluateSurfaceFinish(N,V,L,uv,0.,2.3);
    result = base + (.42 + highlight) * spectrum * (1. - clamp(base,0.,1.) * .82) + highlight * .24;
  } else {
    float relief = dot(base, vec3(.2126,.7152,.0722));
    vec3 gold = vec3(1.,.55,.095) * (.25 + .46 * max(0.,dot(N,L)) + .43 * relief);
    result = .19 * base + .81 * gold + highlight * vec3(1.,.85,.46);
  }
  return mix(base, result, area);
}
`;
