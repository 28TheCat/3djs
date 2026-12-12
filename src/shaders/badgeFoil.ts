import { surfaceFinishOptics } from './surfaceFinish';

export const foilVertex = /* glsl */ `
  varying vec2 filmUv;
  varying vec3 eyeNormal;
  varying vec3 eyePosition;
  void main() {
    filmUv = uv;
    eyeNormal = normalMatrix * normal;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    eyePosition = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const foilFragment = /* glsl */ `
  ${surfaceFinishOptics}
  uniform float grain;
  varying vec2 filmUv;
  varying vec3 eyeNormal;
  varying vec3 eyePosition;

  float hash(vec2 cell) {
    vec3 p = fract(vec3(cell.xyx) * vec3(.1031, .1030, .0973));
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec2 grid = filmUv * mix(13.0, 68.0, grain);
    vec2 cell = floor(grid);
    float seed = hash(cell);
    vec2 jitter = vec2(seed, hash(cell + 11.0)) - .5;
    vec2 p = fract(grid) - .5 - jitter * .34;
    float angle = atan(p.y, p.x) + seed * 6.28318;
    // Fold the five points into one sector and intersect the ray with its edge.
    float sector = abs(mod(angle + .628319, 1.256637) - .628319);
    float radius = .235 * .2245 / (.2245 * cos(sector) + .691 * sin(sector));
    float edge = length(p) - radius * mix(.72, 1.25, seed);
    if (grain > .5) {
      vec2 flake = length(p) * vec2(cos(angle), sin(angle));
      edge = abs(flake.x) + .62 * abs(flake.y) - mix(.10, .21, seed);
    }
    float aa = max(.006, fwidth(edge));
    float motif = 1.0 - smoothstep(-aa, aa, edge);

    vec3 ray = reflect(normalize(eyePosition), normalize(eyeNormal));
    float sweep = dot(ray.xy, vec2(.91, .41)) + .16;
    float glint = exp(-pow((sweep + (seed - .5) * mix(.16, .64, grain)) * 3.9, 2.0));
    float hue = filmUv.x * .52 + filmUv.y * .3 + ray.x * .78 + seed * .26;
    vec3 spectrum = evaluateSurfaceFinish(normalize(eyeNormal), normalize(-eyePosition), normalize(vec3(.42, .76, .5)), filmUv, 0.0, 1.0) * 1.6;
    gl_FragColor = vec4(spectrum * 1.6, motif * (.065 + .85 * glint));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const auroraFragment = /* glsl */ `
  ${surfaceFinishOptics}
  varying vec2 filmUv;
  varying vec3 eyeNormal;
  varying vec3 eyePosition;

  void main() {
    vec3 reflection = reflect(normalize(eyePosition), normalize(eyeNormal));
    // Broad, curved reflections travel over the print as the badge tilts.
    float bend = sin(filmUv.y * 5.0 + reflection.y * 1.4) * .15;
    float across = dot(reflection.xy, vec2(.88, .47)) + bend;
    float ribbon = exp(-8.0 * across * across);
    float phase = across * .85 + reflection.y * .42 + filmUv.y * .20;
    vec3 colour = evaluateSurfaceFinish(normalize(eyeNormal), normalize(-eyePosition), normalize(vec3(.42, .76, .5)), filmUv, 0.0, 1.0);
    float shoulder = exp(-36.0 * (across - .36) * (across - .36));
    gl_FragColor = vec4(colour * 1.35, .035 + .42 * ribbon + .16 * shoulder);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const stampFragment = /* glsl */ `
  ${surfaceFinishOptics}
  uniform sampler2D stampMask;
  uniform bool customMask;
  uniform vec4 crop;
  varying vec2 filmUv;
  varying vec3 eyeNormal;
  varying vec3 eyePosition;

  float border(vec2 p) {
    float radius = length(p);
    float aa = max(fwidth(radius), .0005);
    float distanceToRing = min(abs(radius - .912) - .009, abs(radius - .946) - .003);
    return 1.0 - smoothstep(-aa, aa, distanceToRing);
  }

  void main() {
    float coverage = border(filmUv * 2.0 - 1.0);
    if (customMask) {
      vec4 ink = texture2D(stampMask, filmUv * crop.xy + crop.zw);
      coverage = dot(ink.rgb, vec3(.2126, .7152, .0722)) * ink.a;
    }
    vec3 reflection = reflect(normalize(eyePosition), normalize(eyeNormal));
    float incidence = dot(reflection.xy, vec2(.86, .51));
    float phase = incidence * 1.45 + dot(filmUv, vec2(.38, -.21));
    vec3 hue = evaluateSurfaceFinish(normalize(eyeNormal), normalize(-eyePosition), normalize(vec3(.42, .76, .5)), filmUv, 0.0, 1.0);
    float flash = pow(.5 + .5 * cos(phase * 6.28318), 6.0);
    vec3 foilColor = vec3(.16, .17, .19) + hue * (.52 + .7 * flash) + vec3(.72 * flash);
    gl_FragColor = vec4(foilColor, coverage * min(.78, .30 + .48 * flash));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
