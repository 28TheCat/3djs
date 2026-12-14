import{a as e,i as t}from"./StudioStage-vvzDNZt0.js";import{at as n,ct as r,dt as i,f as a}from"./index-spCRV25_.js";import{N as o,at as s,ot as c,q as l,u}from"./three.module-jocCt_z6.js";import{c as d,i as f,u as p}from"./PreviewCanvas-BY8wLFMK.js";var m=i(r(),1),h=`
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
`,g=`
  ${e}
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
`,_=`
  ${e}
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
`,v=`
  ${e}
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
`,y=n(),b=`
  ${e}
  ${t}
  varying vec2 filmUv;
  varying vec3 eyeNormal;
  varying vec3 eyePosition;
  uniform sampler2D artwork;
  uniform vec4 crop;
  uniform bool reverse;
  uniform bool isBoard;
  uniform vec3 keyDirection;
  uniform vec3 keyColor;
  uniform vec3 boardNormal;
  void main(){
    vec2 uv = filmUv * crop.xy + crop.zw;
    vec3 normal = isBoard ? boardNormal : normalize(eyeNormal);
    vec3 view = isBoard ? vec3(0.,0.,1.) : normalize(-eyePosition);
    vec3 light = normalize(keyDirection);
    vec3 base = texture2D(artwork,uv).rgb;
    vec3 lit = base * (.59 + .51 * max(0.,dot(normal,light))) * mix(vec3(1.),keyColor,.24);
    gl_FragColor = vec4(applyCoating(lit,normal,view,light,uv,reverse),1.);
    #include <colorspace_fragment>
  }
`;function x({coating:e,texture:t,reverse:n=!1,pose:r}){let{rig:i}=a(),l=f(e.mask),g=p(e=>e.invalidate),_=(0,m.useMemo)(()=>({uCoating:{value:new c(...e.values)},uFoilMask:{value:l},artwork:{value:t},crop:{value:new c},reverse:{value:n},isBoard:{value:!!r},boardNormal:{value:new s(0,0,1)},keyDirection:{value:new s(...i.direction)},keyColor:{value:new u(i.key)}}),[e,l,t,n,r,i]);return(0,m.useLayoutEffect)(()=>{if(g(),r)return r.current.invalidate=g,()=>{r.current.invalidate=()=>{}}},[g,r,_]),d(()=>{let{repeat:e,offset:n}=t;if(_.crop.value.set(e.x,e.y,n.x,n.y),r){let e=o.degToRad(r.current.x),t=o.degToRad(r.current.y);_.boardNormal.value.set(Math.sin(t),Math.sin(e)*Math.cos(t),Math.cos(e)*Math.cos(t))}}),(0,y.jsx)(`shaderMaterial`,{vertexShader:h,fragmentShader:b,uniforms:_})}function S({src:e,...t}){let n=f(e),r=p(e=>e.viewport);return(0,m.useLayoutEffect)(()=>{n.colorSpace=l,n.needsUpdate=!0},[n]),(0,y.jsxs)(`mesh`,{scale:[r.width,r.height,1],children:[(0,y.jsx)(`planeGeometry`,{}),(0,y.jsx)(x,{...t,texture:n})]})}export{h as a,g as i,x as n,v as o,_ as r,S as t};