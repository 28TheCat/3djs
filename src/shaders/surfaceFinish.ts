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
