import{t as e}from"./StudioStage-BcRM5Bfk.js";import{t}from"./upload-D4GXWKBU.js";import{C as n,_ as r,a as i,b as a,g as o,s,t as c}from"./index-gFtUQhDY.js";import{r as l,t as u}from"./CropGuide-DhndY74C.js";import{t as d}from"./imageIO-BqWcKNN0.js";import{D as f,H as p,K as m,N as h,T as g,U as _,at as v,et as y,it as b,k as x,ot as S,p as C,q as w,y as T}from"./three.module-CB2VFLPL.js";import{a as E,d as D,i as O,l as k,o as A,r as j,s as M}from"./cardPresets-B3yxkbOa.js";import{t as N}from"./SurfaceFinishControls-Mb1BtOro.js";var P=n(a()),F=P.forwardRef(({light:e,args:t,map:n,toneMapped:r=!1,color:i=`white`,form:a=`rect`,intensity:o=1,scale:s=1,target:c=[0,0,0],children:l,...u},d)=>{let f=P.useRef(null);return P.useImperativeHandle(d,()=>f.current,[]),P.useLayoutEffect(()=>{!l&&!u.material&&(M(f.current.material,{color:i}),f.current.material.color.multiplyScalar(o))},[i,o,l,u.material]),P.useLayoutEffect(()=>{u.rotation||f.current.quaternion.identity(),c&&!u.rotation&&(typeof c==`boolean`?f.current.lookAt(0,0,0):f.current.lookAt(Array.isArray(c)?new v(...c):c))},[c,u.rotation]),s=Array.isArray(s)&&s.length===2?[s[0],s[1],1]:s,P.createElement(`mesh`,E({ref:f,scale:s},u),a===`circle`?P.createElement(`ringGeometry`,{args:t||[0,.5,64]}):a===`ring`?P.createElement(`ringGeometry`,{args:t||[.25,.5,64]}):a===`rect`||a===`plane`?P.createElement(`planeGeometry`,{args:t||[1,1]}):a===`box`?P.createElement(`boxGeometry`,{args:t||[1,1,1]}):P.createElement(a,{args:t}),l||P.createElement(`meshBasicMaterial`,{toneMapped:r,map:n,side:2}),e&&P.createElement(`pointLight`,E({castShadow:!0},e)))}),I=`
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
`,L=`
  ${j}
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
`,R=`
  ${j}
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
`,z=`
  ${j}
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
`,B=r();function V(e=!1){let t=new Uint8Array(256*256*4),n=73421;for(let r=0;r<256*256;r++){n=n*1664525+1013904223>>>0;let i=e?198+(n>>>26)*.75:122+(n>>>24)%13,a=r*4;t[a]=i,t[a+1]=i,t[a+2]=i,t[a+3]=255}let r=new C(t,256,256,_);return r.wrapS=m,r.wrapT=m,r.repeat.setScalar(e?3.25:5),r.magFilter=f,r.minFilter=x,r.generateMipmaps=!0,r.needsUpdate=!0,r}function H(){let e=[[0,.044,1],[.75,.044,1],[.782,.044,.97],[.793,.046,.81],[.804,.052,.68],[.817,.064,.66],[.893,.119,.83],[.906,.127,.95],[.922,.131,1],[.935,.13,1],[.947,.124,.94],[.955,.113,.76],[.959,.098,.42],[.961,.086,.19],[.964,.082,.12]],t=new g(e.map(([e,t])=>new b(e,-t)),256),{position:n,uv:r}=t.attributes,i=[];for(let t=0;t<n.count;t++){r.setXY(t,n.getX(t)/2+.5,n.getZ(t)/2+.5);let a=e[t%e.length][2];i.push(a,a,a)}return t.setAttribute(`color`,new T(i,3)),t}function U(){let e=[[.964,.082,.866],[.966,.09,.873],[.97,.096,.88],[.976,.098,.886],[.984,.096,.893],[.992,.088,.903],[.998,.075,.915],[1,.058,.929],[1,-.045,1]],t=new g(e.map(([e,t])=>new b(e,-t)),256),{position:n,uv:r}=t.attributes;for(let t=0;t<n.count;t++){let[i,,a]=e[t%e.length],o=a/(2*i);r.setXY(t,.5+n.getX(t)*o,.5-n.getZ(t)*o)}return t}function W(){let e=new p(2,2,96,96),t=e.attributes.position,n=e.attributes.uv;for(let e=0;e<t.count;e++){let r=t.getX(e),i=t.getY(e),a=r*Math.sqrt(1-i*i/2),o=i*Math.sqrt(1-r*r/2),s=a*a+o*o;t.setXYZ(e,a,o,.045+.105*Math.sqrt(Math.max(0,1-s))),n.setXY(e,(a+1)/2,(o+1)/2)}return e.computeVertexNormals(),e}function G({artwork:e,mask:t,foil:n,strength:r,matte:i,back:a,zoom:o,offset:s,aim:c}){let l=(0,P.useRef)(null),u=(0,P.useMemo)(W,[]),d=(0,P.useMemo)(V,[]),f=(0,P.useMemo)(H,[]),p=(0,P.useMemo)(U,[]);(0,P.useEffect)(()=>()=>p.dispose(),[p]);let m=(0,P.useMemo)(()=>V(!0),[]);(0,P.useEffect)(()=>()=>f.dispose(),[f]),(0,P.useEffect)(()=>()=>m.dispose(),[m]);let g=(0,P.useMemo)(()=>({grain:{value:+(n===`glitter`)},intensity:{value:r}}),[n,r]),_=(0,P.useMemo)(()=>{if(!e)return null;let t=new y(e);return t.colorSpace=w,t.needsUpdate=!0,t},[e]);if((0,P.useEffect)(()=>()=>_?.dispose(),[_]),(0,P.useEffect)(()=>()=>u.dispose(),[u]),(0,P.useEffect)(()=>()=>d.dispose(),[d]),_&&e){let t=Math.min(e.width,e.height)/o;_.repeat.set(t/e.width,t/e.height),_.offset.set((1-_.repeat.x)*s[0],(1-_.repeat.y)*(1-s[1]))}let v=(0,P.useMemo)(()=>({stampMask:{value:t},customMask:{value:!!t},intensity:{value:r},crop:{value:new S(1,1,0,0)}}),[t]);_&&v.crop.value.set(_.repeat.x,_.repeat.y,_.offset.x,_.offset.y);let b=D(e=>e.invalidate);return(0,P.useEffect)(()=>{b()},[b,a,e,t,n,r,i,o,s]),k((e,t)=>{if(!l.current)return;let n=l.current.rotation,r=Math.min(t,.05),i=c.current[1]*.42,o=(a?Math.PI:0)+c.current[0]*.52;n.x=h.damp(n.x,i,8,r),n.y=h.damp(n.y,o,8,r),Math.abs(n.x-i)+Math.abs(n.y-o)>1e-4?b():n.set(i,o,0)}),(0,B.jsxs)(`group`,{ref:l,children:[(0,B.jsx)(`mesh`,{geometry:u,children:(0,B.jsx)(`meshPhysicalMaterial`,{map:_,roughness:i?.84:.36,roughnessMap:i?d:void 0,bumpMap:i?d:void 0,bumpScale:i?.0012:0,clearcoat:i?.06:1,clearcoatRoughness:i?.72:.075})}),n!==`none`&&(0,B.jsx)(`mesh`,{geometry:u,"position-z":6e-4,children:(0,B.jsx)(`shaderMaterial`,{vertexShader:I,fragmentShader:{aurora:R,stamp:z,stars:L,glitter:L}[n],uniforms:n===`stamp`?v:g,transparent:!0,depthWrite:!1},n)}),(0,B.jsx)(`mesh`,{geometry:p,rotation:[Math.PI/2,0,0],children:(0,B.jsx)(`meshPhysicalMaterial`,{map:_,roughness:i?.84:.42,clearcoat:i?.06:.6})}),(0,B.jsx)(`mesh`,{geometry:f,rotation:[Math.PI/2,0,0],children:(0,B.jsx)(`meshStandardMaterial`,{vertexColors:!0,color:`#e2e1db`,metalness:.83,roughness:.56,map:m,roughnessMap:m,bumpMap:m,bumpScale:47e-5})})]})}function K(){let{rig:n}=s(),{t:r}=o(),a=`/3djs/shikishi/pink-heart.png`,[f,p]=(0,P.useState)(null),[m,h]=(0,P.useState)(),[g,_]=(0,P.useState)(null),[v,b]=(0,P.useState)(!0),[x,S]=(0,P.useState)(``),[C,w]=(0,P.useState)(new URLSearchParams(location.search).get(`finish`)===`stamp`?`stamp`:`aurora`),[T,E]=(0,P.useState)(!1),[D,k]=(0,P.useState)(!1),[j,M]=(0,P.useState)(1),[I,L]=(0,P.useState)(1),[R,z]=(0,P.useState)([.5,.5]),V=l(),[H,U]=(0,P.useState)(null),[W,K]=(0,P.useState)(null),[q,J]=(0,P.useState)(``);(0,P.useEffect)(()=>{if(K(null),J(``),!H)return;let e=!0,t;return d(H).then(n=>{e&&(t=new y(n),t.needsUpdate=!0,K(t))}).catch(()=>{e&&J(`蒙版读取失败，当前使用双线边框`)}),()=>{e=!1,t?.dispose()}},[H]);let Y=C===`stamp`,X=(0,P.useRef)([0,0]),Z=(0,P.useRef)(()=>{});(0,P.useEffect)(()=>{let e=!0;return b(!0),S(``),(m?d(m):d(a).catch(()=>e?d(`/3djs/shikishi/deepwater.webp`):null)).then(t=>{if(!e||!t)return;let n=!m&&t.src.endsWith(a);_(t),L(n?1.32:1),z(n?[0,0]:[.5,.5]),k(!1)}).catch(()=>{e&&S(`图片读取失败，请重新选择`)}).finally(()=>{e&&b(!1)}),()=>{e=!1}},[m,a]);let Q=()=>k(e=>!e);return(0,B.jsxs)(`main`,{className:`studio-layout`,children:[(0,B.jsx)(e,{sidebar:f,flipped:D,onFlip:g?Q:void 0,title:`吧唧预览`,children:(0,B.jsxs)(`div`,{className:`badge-stage studio-stage`,onPointerEnter:V.dismiss,onPointerLeave:()=>{X.current=[0,0],Z.current()},onPointerMove:e=>{let t=e.currentTarget.getBoundingClientRect();X.current=[2*(e.clientX-t.left)/t.width-1,2*(e.clientY-t.top)/t.height-1],Z.current()},children:[(0,B.jsxs)(A,{frameloop:`demand`,onCreated:({invalidate:e})=>{Z.current=e},camera:{position:[0,0,3.7],fov:39},children:[(0,B.jsx)(`ambientLight`,{intensity:[.8,1.2,.55,.35,.4,.25][n.id]}),(0,B.jsx)(`directionalLight`,{color:n.key,position:n.id?[...n.direction]:[2,4,5],intensity:n.id?2.4:1.6}),n.id!==0&&(0,B.jsx)(`directionalLight`,{color:n.fill,position:[-n.direction[0],-.4,.5],intensity:n.id===4?2.4:.8}),(0,B.jsxs)(O,{resolution:128,children:[(0,B.jsx)(F,{color:n.key,position:[-2,2,4],scale:[1,5,1],intensity:4}),(0,B.jsx)(F,{color:n.id?n.fill:`#ffffff`,position:[2,-1,-4],scale:[3,5,1],intensity:3,rotation:[0,Math.PI,0]})]}),g&&(0,B.jsx)(G,{artwork:g,mask:W,foil:C,strength:j,matte:T||Y,back:D,zoom:I,offset:R,aim:X})]}),!g&&x&&(0,B.jsx)(`span`,{role:`alert`,style:{position:`absolute`},children:r(x)}),(0,B.jsx)(c,{active:v,label:r(`正在加载图案`)}),(0,B.jsx)(c,{active:!v&&Y&&!!H&&!W&&!q,label:r(`正在加载蒙版`)}),g&&V.visible&&(0,B.jsx)(u,{image:g,circle:!0,settings:{aspect:1,zoom:I,x:R[0]*100,y:R[1]*100}})]})}),(0,B.jsxs)(`section`,{className:`badge-panel studio-panel`,children:[(0,B.jsx)(`h1`,{children:r(`吧唧工坊`)}),(0,B.jsx)(`p`,{children:r(`圆形马口铁徽章`)}),(0,B.jsx)(`div`,{className:`stage-controls`,ref:p}),(0,B.jsx)(i,{}),(0,B.jsxs)(`label`,{className:`badge-upload`,children:[(0,B.jsx)(t,{}),r(`更换图案`),(0,B.jsx)(`input`,{type:`file`,accept:`image/*`,onChange:e=>{let t=e.target.files?.[0];t&&h(t),e.target.value=``}})]}),g&&x&&(0,B.jsx)(`span`,{role:`alert`,children:r(x)}),(0,B.jsxs)(`label`,{children:[r(`底材覆膜`),(0,B.jsxs)(`select`,{disabled:Y,value:T||Y?`matte`:`gloss`,onChange:e=>E(e.target.value===`matte`),children:[(0,B.jsx)(`option`,{value:`gloss`,children:r(`亮膜`)}),(0,B.jsx)(`option`,{value:`matte`,children:r(`哑膜`)})]})]}),(0,B.jsx)(N,{kind:`badge`,finish:C,onFinishChange:e=>w(e),strength:j,onStrengthChange:M}),Y&&(0,B.jsxs)(`div`,{className:`badge-mask`,children:[(0,B.jsxs)(`label`,{className:`badge-upload`,children:[r(W?`更换烫箔蒙版`:`上传烫箔蒙版`),(0,B.jsx)(`input`,{type:`file`,accept:`image/*`,onChange:e=>{let t=e.target.files?.[0];t&&U(t),e.target.value=``}})]}),(0,B.jsx)(`p`,{children:r(`默认双线边框。上传与底图对齐的蒙版，白色烫箔，黑色或透明处保留哑面。`)}),q&&(0,B.jsx)(`span`,{role:`alert`,children:r(q)}),H&&(0,B.jsx)(`button`,{onClick:()=>U(null),children:r(`恢复双线边框`)})]}),(0,B.jsxs)(`div`,{className:`badge-placement`,...V.controls,children:[(0,B.jsx)(`h2`,{children:r(`图案调整`)}),(0,B.jsxs)(`label`,{children:[r(`图案缩放`),(0,B.jsx)(`input`,{type:`range`,min:`1`,max:`3`,step:`.01`,value:I,onChange:e=>L(+e.target.value)})]}),[r(`水平位置`),r(`垂直位置`)].map((e,t)=>(0,B.jsxs)(`label`,{children:[e,(0,B.jsx)(`input`,{type:`range`,min:`0`,max:`1`,step:`.01`,value:R[t],onChange:e=>z(R.map((n,r)=>r===t?+e.target.value:n))})]},e))]}),(0,B.jsx)(`button`,{className:`controls__btn--primary`,onClick:Q,children:r(D?`查看正面`:`翻看背面`)})]})]})}export{K as default};