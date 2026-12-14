import{a as e,i as t}from"./StudioStage-vvzDNZt0.js";import{$ as n,M as r,N as i,Q as a,W as o,Y as s,Z as c,a as l,at as u,ct as d,dt as f,f as p,it as m,nt as h,r as g,rt as _,t as v,tt as y}from"./index-spCRV25_.js";import{B as b,D as x,F as S,H as C,L as w,N as T,P as E,Q as D,V as O,W as ee,X as k,Y as A,Z as j,_ as M,a as te,at as N,c as P,g as F,i as I,it as L,k as ne,ot as re,q as ie,s as ae,st as oe,u as R,x as se,z as ce}from"./three.module-jocCt_z6.js";import{c as z,d as le,i as ue,r as de,s as fe,t as pe,u as B}from"./PreviewCanvas-BY8wLFMK.js";import{i as me,r as he}from"./cardPresets-qdxs1L_J.js";var V=f(d(),1),ge=e=>e;function _e(e,t=ge){let n=V.useSyncExternalStore(e.subscribe,V.useCallback(()=>t(e.getState()),[e,t]),V.useCallback(()=>t(e.getInitialState()),[e,t]));return V.useDebugValue(n),n}var ve=e=>{let t=le(e),n=e=>_e(t,e);return Object.assign(n,t),n},ye=(e=>e?ve(e):ve),H=0,be=ye(e=>(F.onStart=(t,n,r)=>{e({active:!0,item:t,loaded:n,total:r,progress:(n-H)/(r-H)*100})},F.onLoad=()=>{e({active:!1})},F.onError=t=>e(e=>({errors:[...e.errors,t]})),F.onProgress=(t,n,r)=>{n===r&&(H=r),e({active:!0,item:t,loaded:n,total:r,progress:(n-H)/(r-H)*100||100})},{errors:[],active:!1,progress:0,item:``,loaded:0,total:0})),xe={uniforms:{tDiffuse:{value:null},h:{value:1/512}},vertexShader:`
      varying vec2 vUv;

      void main() {

        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

      }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float h;

    varying vec2 vUv;

    void main() {

    	vec4 sum = vec4( 0.0 );

    	sum += texture2D( tDiffuse, vec2( vUv.x - 4.0 * h, vUv.y ) ) * 0.051;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 3.0 * h, vUv.y ) ) * 0.0918;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 2.0 * h, vUv.y ) ) * 0.12245;
    	sum += texture2D( tDiffuse, vec2( vUv.x - 1.0 * h, vUv.y ) ) * 0.1531;
    	sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 1.0 * h, vUv.y ) ) * 0.1531;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 2.0 * h, vUv.y ) ) * 0.12245;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 3.0 * h, vUv.y ) ) * 0.0918;
    	sum += texture2D( tDiffuse, vec2( vUv.x + 4.0 * h, vUv.y ) ) * 0.051;

    	gl_FragColor = sum;

    }
  `},Se={uniforms:{tDiffuse:{value:null},v:{value:1/512}},vertexShader:`
    varying vec2 vUv;

    void main() {

      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

    }
  `,fragmentShader:`

  uniform sampler2D tDiffuse;
  uniform float v;

  varying vec2 vUv;

  void main() {

    vec4 sum = vec4( 0.0 );

    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 4.0 * v ) ) * 0.051;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 3.0 * v ) ) * 0.0918;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 2.0 * v ) ) * 0.12245;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y - 1.0 * v ) ) * 0.1531;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y ) ) * 0.1633;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 1.0 * v ) ) * 0.1531;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 2.0 * v ) ) * 0.12245;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 3.0 * v ) ) * 0.0918;
    sum += texture2D( tDiffuse, vec2( vUv.x, vUv.y + 4.0 * v ) ) * 0.051;

    gl_FragColor = sum;

  }
  `},Ce=parseInt(`184`.replace(/\D+/g,``)),we=V.forwardRef(({scale:e=10,frames:t=1/0,opacity:n=1,width:r=1,height:i=1,blur:a=1,near:o=0,far:s=10,resolution:c=512,smooth:l=!0,color:u=`#000000`,depthWrite:d=!1,renderOrder:f,...p},m)=>{let h=V.useRef(null),g=B(e=>e.scene),_=B(e=>e.gl),v=V.useRef(null);r*=Array.isArray(e)?e[0]:e||1,i*=Array.isArray(e)?e[1]:e||1;let[y,b,x,T,E,D,O]=V.useMemo(()=>{let e=new oe(c,c),t=new oe(c,c);t.texture.generateMipmaps=e.texture.generateMipmaps=!1;let n=new C(r,i).rotateX(Math.PI/2),a=new S(n),o=new w;o.depthTest=o.depthWrite=!1,o.onBeforeCompile=e=>{e.uniforms={...e.uniforms,ucolor:{value:new R(u)}},e.fragmentShader=e.fragmentShader.replace(`void main() {`,`uniform vec3 ucolor;
           void main() {
          `),e.fragmentShader=e.fragmentShader.replace(`vec4( vec3( 1.0 - fragCoordZ ), opacity );`,`vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );`)};let s=new A(xe),l=new A(Se);return l.depthTest=s.depthTest=!1,[e,n,o,a,s,l,t]},[c,r,i,e,u]),ee=e=>{T.visible=!0,T.material=E,E.uniforms.tDiffuse.value=y.texture,E.uniforms.h.value=e*1/256,_.setRenderTarget(O),_.render(T,v.current),T.material=D,D.uniforms.tDiffuse.value=O.texture,D.uniforms.v.value=e*1/256,_.setRenderTarget(y),_.render(T,v.current),T.visible=!1},k=0,j,M;return z(()=>{v.current&&(t===1/0||k<t)&&(k++,j=g.background,M=g.overrideMaterial,h.current.visible=!1,g.background=null,g.overrideMaterial=x,_.setRenderTarget(y),_.render(g,v.current),ee(a),l&&ee(a*.4),_.setRenderTarget(null),h.current.visible=!0,g.overrideMaterial=M,g.background=j)}),V.useImperativeHandle(m,()=>h.current,[]),V.createElement(`group`,me({"rotation-x":Math.PI/2},p,{ref:h}),V.createElement(`mesh`,{renderOrder:f,geometry:b,scale:[1,-1,1],rotation:[-Math.PI/2,0,0]},V.createElement(`meshBasicMaterial`,{transparent:!0,map:y.texture,opacity:n,depthWrite:d})),V.createElement(`orthographicCamera`,{ref:v,args:[-r/2,r/2,i/2,-i/2,o,s]}))}),Te=class extends A{constructor(){super({uniforms:{time:{value:0},pixelRatio:{value:1}},vertexShader:`
        uniform float pixelRatio;
        uniform float time;
        attribute float size;  
        attribute float speed;  
        attribute float opacity;
        attribute vec3 noise;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
          vec4 modelPosition = modelMatrix * vec4(position, 1.0);
          modelPosition.y += sin(time * speed + modelPosition.x * noise.x * 100.0) * 0.2;
          modelPosition.z += cos(time * speed + modelPosition.x * noise.y * 100.0) * 0.2;
          modelPosition.x += cos(time * speed + modelPosition.x * noise.z * 100.0) * 0.2;
          vec4 viewPosition = viewMatrix * modelPosition;
          vec4 projectionPostion = projectionMatrix * viewPosition;
          gl_Position = projectionPostion;
          gl_PointSize = size * 25. * pixelRatio;
          gl_PointSize *= (1.0 / - viewPosition.z);
          vColor = color;
          vOpacity = opacity;
        }
      `,fragmentShader:`
        varying vec3 vColor;
        varying float vOpacity;
        void main() {
          float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
          float strength = 0.05 / distanceToCenter - 0.1;
          gl_FragColor = vec4(vColor, strength * vOpacity);
          #include <tonemapping_fragment>
          #include <${Ce>=154?`colorspace_fragment`:`encodings_fragment`}>
        }
      `})}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}get pixelRatio(){return this.uniforms.pixelRatio.value}set pixelRatio(e){this.uniforms.pixelRatio.value=e}},Ee=e=>e&&e.constructor===Float32Array,De=e=>[e.r,e.g,e.b],Oe=e=>e instanceof L||e instanceof N||e instanceof re,ke=e=>Array.isArray(e)?e:Oe(e)?e.toArray():[e,e,e];function U(e,t,n){return V.useMemo(()=>{if(t!==void 0){if(Ee(t))return t;if(t instanceof R){let n=Array.from({length:e*3},()=>De(t)).flat();return Float32Array.from(n)}else if(Oe(t)||Array.isArray(t)){let n=Array.from({length:e*3},()=>ke(t)).flat();return Float32Array.from(n)}return Float32Array.from({length:e},()=>t)}return Float32Array.from({length:e},n)},[t])}var Ae=V.forwardRef(({noise:e=1,count:t=100,speed:n=1,opacity:r=1,scale:i=1,size:a,color:o,children:s,...c},l)=>{V.useMemo(()=>fe({SparklesImplMaterial:Te}),[]);let u=V.useRef(null),d=B(e=>e.viewport.dpr),f=ke(i),p=V.useMemo(()=>Float32Array.from(Array.from({length:t},()=>f.map(T.randFloatSpread)).flat()),[t,...f]),m=U(t,a,Math.random),h=U(t,r),g=U(t,n),_=U(t*3,e),v=U(o===void 0?t*3:t,Ee(o)?o:new R(o),()=>1);return z(e=>{u.current&&u.current.material&&(u.current.material.time=e.clock.elapsedTime)}),V.useImperativeHandle(l,()=>u.current,[]),V.createElement(`points`,me({key:`particle-${t}-${JSON.stringify(i)}`},c,{ref:u}),V.createElement(`bufferGeometry`,null,V.createElement(`bufferAttribute`,{attach:`attributes-position`,args:[p,3]}),V.createElement(`bufferAttribute`,{attach:`attributes-size`,args:[m,1]}),V.createElement(`bufferAttribute`,{attach:`attributes-opacity`,args:[h,1]}),V.createElement(`bufferAttribute`,{attach:`attributes-speed`,args:[g,1]}),V.createElement(`bufferAttribute`,{attach:`attributes-color`,args:[v,3]}),V.createElement(`bufferAttribute`,{attach:`attributes-noise`,args:[_,3]})),s||V.createElement(`sparklesImplMaterial`,{transparent:!0,pixelRatio:d,depthWrite:!1}))});function je(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new te,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Me(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Me(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Me(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new I(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function Ne(e={}){let t=e.width??1,n=e.height??1.5,r=e.depth??.03,i=Math.min(e.cornerRadius??.06,Math.min(t,n)/2-1e-4),a=e.cornerSegments??10,o=Pe(t,n,i),s=new j(o,a),c=s.toNonIndexed();s.dispose(),Fe(c,t,n),c.translate(0,0,r/2),W(c,0);let l=new j(o,a),u=l.toNonIndexed();l.dispose(),Fe(u,t,n),u.rotateY(Math.PI),u.translate(0,0,-r/2),W(u,1);let d=Ie(o,r,a);W(d,2);let f=je([c,u,d],!0);if(!f)throw Error(`roundedCardGeometry: failed to merge sub-geometries`);return c.dispose(),u.dispose(),d.dispose(),f.computeBoundingBox(),f.computeBoundingSphere(),f}function Pe(e,t,n){let r=-e/2,i=e/2,a=-t/2,o=t/2,s=new k;return s.moveTo(r+n,a),s.lineTo(i-n,a),s.quadraticCurveTo(i,a,i,a+n),s.lineTo(i,o-n),s.quadraticCurveTo(i,o,i-n,o),s.lineTo(r+n,o),s.quadraticCurveTo(r,o,r,o-n),s.lineTo(r,a+n),s.quadraticCurveTo(r,a,r+n,a),s}function Fe(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`uv`);i||(i=new I(new Float32Array(r.count*2),2),e.setAttribute(`uv`,i));for(let e=0;e<r.count;e++){let a=r.getX(e),o=r.getY(e);i.setXY(e,(a+t/2)/t,(o+n/2)/n)}i.needsUpdate=!0}function W(e,t){let n=e.getAttribute(`position`).count,r=new Float32Array(n);r.fill(t),e.setAttribute(`aFaceId`,new I(r,1))}function Ie(e,t,n){let r=new M(e,{depth:t,bevelEnabled:!1,curveSegments:n,steps:1}),i=r.groups.find(e=>e.materialIndex===1);if(!i)throw r.dispose(),Error(`buildEdgeGeometry: no walls group found`);let a=new te;for(let e of[`position`,`normal`,`uv`]){let t=r.getAttribute(e);if(!t)continue;let n=t.itemSize,o=t.array.slice(i.start*n,(i.start+i.count)*n);a.setAttribute(e,new I(o,n))}return a.translate(0,0,-t/2),r.dispose(),a}function G(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Le(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function Re(e){let t,n,r;e.length===2?(t=e===G||e===Le?e:ze,n=e,r=e):(t=G,n=(t,n)=>G(e(t),n),r=(t,n)=>e(t)-n);function i(e,r,i=0,a=e.length){if(i<a){if(t(r,r)!==0)return a;do{let t=i+a>>>1;n(e[t],r)<0?i=t+1:a=t}while(i<a)}return i}function a(e,r,i=0,a=e.length){if(i<a){if(t(r,r)!==0)return a;do{let t=i+a>>>1;n(e[t],r)<=0?i=t+1:a=t}while(i<a)}return i}function o(e,t,n=0,a=e.length){let o=i(e,t,n,a-1);return o>n&&r(e[o-1],t)>-r(e[o],t)?o-1:o}return{left:i,center:o,right:a}}function ze(){return 0}function Be(e){return e===null?NaN:+e}var Ve=Re(G);Ve.right,Ve.left,Re(Be).center;function He(e,t){let n=0;if(t===void 0)for(let t of e)t!=null&&(t=+t)>=t&&++n;else{let r=-1;for(let i of e)(i=t(i,++r,e))!=null&&(i=+i)>=i&&++n}return n}function Ue(e,t){let n,r;if(t===void 0)for(let t of e)t!=null&&(n===void 0?t>=t&&(n=r=t):(n>t&&(n=t),r<t&&(r=t)));else{let i=-1;for(let a of e)(a=t(a,++i,e))!=null&&(n===void 0?a>=a&&(n=r=a):(n>a&&(n=a),r<a&&(r=a)))}return[n,r]}Array.prototype.slice;var We=Math.sqrt(50),Ge=Math.sqrt(10),Ke=Math.sqrt(2);function K(e,t,n){let r=(t-e)/Math.max(0,n),i=Math.floor(Math.log10(r)),a=r/10**i,o=a>=We?10:a>=Ge?5:a>=Ke?2:1,s,c,l;return i<0?(l=10**-i/o,s=Math.round(e*l),c=Math.round(t*l),s/l<e&&++s,c/l>t&&--c,l=-l):(l=10**i*o,s=Math.round(e/l),c=Math.round(t/l),s*l<e&&++s,c*l>t&&--c),c<s&&.5<=n&&n<2?K(e,t,n*2):[s,c,l]}function qe(e,t,n){if(t=+t,e=+e,n=+n,!(n>0))return[];if(e===t)return[e];let r=t<e,[i,a,o]=r?K(t,e,n):K(e,t,n);if(!(a>=i))return[];let s=a-i+1,c=Array(s);if(r)if(o<0)for(let e=0;e<s;++e)c[e]=(a-e)/-o;else for(let e=0;e<s;++e)c[e]=(a-e)*o;else if(o<0)for(let e=0;e<s;++e)c[e]=(i+e)/-o;else for(let e=0;e<s;++e)c[e]=(i+e)*o;return c}function Je(e,t,n){return t=+t,e=+e,n=+n,K(e,t,n)[2]}function Ye(e,t,n){let r;for(;;){let i=Je(e,t,n);if(i===r||i===0||!isFinite(i))return[e,t];if(i>0){let n=Math.ceil(e/i),r=Math.floor(t/i);e=(n-(n*i>e))*i,t=(r+(r*i<t))*i}else if(i<0){let n=-i,r=Math.ceil(e*n),a=Math.floor(t*n);e=(r-(r/n>e))/n,t=(a+(a/n<t))/n}r=i}}function Xe(e){return Math.max(1,Math.ceil(Math.log(He(e))/Math.LN2)+1)}var Ze=Array.prototype.slice;function Qe(e,t){return e-t}function $e(e){for(var t=0,n=e.length,r=e[n-1][1]*e[0][0]-e[n-1][0]*e[0][1];++t<n;)r+=e[t-1][1]*e[t][0]-e[t-1][0]*e[t][1];return r}var et=e=>()=>e;function tt(e,t){for(var n=-1,r=t.length,i;++n<r;)if(i=nt(e,t[n]))return i;return 0}function nt(e,t){for(var n=t[0],r=t[1],i=-1,a=0,o=e.length,s=o-1;a<o;s=a++){var c=e[a],l=c[0],u=c[1],d=e[s],f=d[0],p=d[1];if(rt(c,d,t))return 0;u>r!=p>r&&n<(f-l)*(r-u)/(p-u)+l&&(i=-i)}return i}function rt(e,t,n){var r;return it(e,t,n)&&at(e[r=+(e[0]===t[0])],n[r],t[r])}function it(e,t,n){return(t[0]-e[0])*(n[1]-e[1])===(n[0]-e[0])*(t[1]-e[1])}function at(e,t,n){return e<=t&&t<=n||n<=t&&t<=e}function ot(){}var q=[[],[[[1,1.5],[.5,1]]],[[[1.5,1],[1,1.5]]],[[[1.5,1],[.5,1]]],[[[1,.5],[1.5,1]]],[[[1,1.5],[.5,1]],[[1,.5],[1.5,1]]],[[[1,.5],[1,1.5]]],[[[1,.5],[.5,1]]],[[[.5,1],[1,.5]]],[[[1,1.5],[1,.5]]],[[[.5,1],[1,.5]],[[1.5,1],[1,1.5]]],[[[1.5,1],[1,.5]]],[[[.5,1],[1.5,1]]],[[[1,1.5],[1.5,1]]],[[[.5,1],[1,1.5]]],[]];function st(){var e=1,t=1,n=Xe,r=c;function i(e){var t=n(e);if(Array.isArray(t))t=t.slice().sort(Qe);else{let n=Ue(e,ct);for(t=qe(...Ye(n[0],n[1],t),t);t[t.length-1]>=n[1];)t.pop();for(;t[1]<n[0];)t.shift()}return t.map(t=>a(e,t))}function a(e,t){let n=t==null?NaN:+t;if(isNaN(n))throw Error(`invalid value: ${t}`);var i=[],a=[];return o(e,n,function(t){r(t,e,n),$e(t)>0?i.push([t]):a.push(t)}),a.forEach(function(e){for(var t=0,n=i.length,r;t<n;++t)if(tt((r=i[t])[0],e)!==-1){r.push(e);return}}),{type:`MultiPolygon`,value:t,coordinates:i}}function o(n,r,i){var a=[],o=[],c=l=-1,l,u,d=J(n[0],r),f,p;for(q[d<<1].forEach(m);++c<e-1;)u=d,d=J(n[c+1],r),q[u|d<<1].forEach(m);for(q[d<<0].forEach(m);++l<t-1;){for(c=-1,d=J(n[l*e+e],r),f=J(n[l*e],r),q[d<<1|f<<2].forEach(m);++c<e-1;)u=d,d=J(n[l*e+e+c+1],r),p=f,f=J(n[l*e+c+1],r),q[u|d<<1|f<<2|p<<3].forEach(m);q[d|f<<3].forEach(m)}for(c=-1,f=n[l*e]>=r,q[f<<2].forEach(m);++c<e-1;)p=f,f=J(n[l*e+c+1],r),q[f<<2|p<<3].forEach(m);q[f<<3].forEach(m);function m(e){var t=[e[0][0]+c,e[0][1]+l],n=[e[1][0]+c,e[1][1]+l],r=s(t),u=s(n),d,f;(d=o[r])?(f=a[u])?(delete o[d.end],delete a[f.start],d===f?(d.ring.push(n),i(d.ring)):a[d.start]=o[f.end]={start:d.start,end:f.end,ring:d.ring.concat(f.ring)}):(delete o[d.end],d.ring.push(n),o[d.end=u]=d):(d=a[u])?(f=o[r])?(delete a[d.start],delete o[f.end],d===f?(d.ring.push(n),i(d.ring)):a[f.start]=o[d.end]={start:f.start,end:d.end,ring:f.ring.concat(d.ring)}):(delete a[d.start],d.ring.unshift(t),a[d.start=r]=d):a[r]=o[u]={start:r,end:u,ring:[t,n]}}}function s(t){return t[0]*2+t[1]*(e+1)*4}function c(n,r,i){n.forEach(function(n){var a=n[0],o=n[1],s=a|0,c=o|0,l=Y(r[c*e+s]);a>0&&a<e&&s===a&&(n[0]=lt(a,Y(r[c*e+s-1]),l,i)),o>0&&o<t&&c===o&&(n[1]=lt(o,Y(r[(c-1)*e+s]),l,i))})}return i.contour=a,i.size=function(n){if(!arguments.length)return[e,t];var r=Math.floor(n[0]),a=Math.floor(n[1]);if(!(r>=0&&a>=0))throw Error(`invalid size`);return e=r,t=a,i},i.thresholds=function(e){return arguments.length?(n=typeof e==`function`?e:et(Array.isArray(e)?Ze.call(e):e),i):n},i.smooth=function(e){return arguments.length?(r=e?c:ot,i):r===c},i}function ct(e){return isFinite(e)?e:NaN}function J(e,t){return e==null?!1:+e>=t}function Y(e){return e==null||isNaN(e=+e)?-1/0:e}function lt(e,t,n,r){let i=r-t,a=n-t,o=isFinite(i)||isFinite(a)?i/a:Math.sign(i)/Math.sign(a);return isNaN(o)?e:e+o-.5}function X(e,t,n,r){let i=e[t],a=e[n].clone().sub(i),o=a.lengthSq(),s=-1,c=.4**2,l=new L;for(let r=t+1;r<n;r++){l.subVectors(e[r],i);let t=o?Math.max(0,Math.min(1,l.dot(a)/o)):0,n=l.addScaledVector(a,-t).lengthSq();n>c&&(c=n,s=r)}s===-1?r.push(i):(X(e,t,s,r),X(e,s,n,r))}function ut(e){let{width:t,height:n}=e.canvas,{data:r}=e.getImageData(0,0,t,n),i=Array(t*n);for(let e=0;e<i.length;e++)i[e]=r[e*4+3];let a=st().size([t,n]).contour(i,127.5).coordinates;function o(e){let r=e.map(([e,t])=>new L(e,t)),i=[];return X(r,0,r.length-1,i),i.length<3||Math.abs(D.area(i))<3?[]:i.map(e=>e.set(e.x/t-.5,.5-e.y/n))}let s=[];for(let[e,...t]of a){let n=o(e);if(!n.length)continue;let r=new k(n);for(let e of t){let t=o(e);t.length&&r.holes.push(new ce(t))}s.push(r)}let c=Math.floor(t/2),l=Math.floor(n/2),u=0,d=t,f=0,p=n;for(;u<c&&i[l*t+u]<128;)u++;for(;d>c+1&&i[l*t+d-1]<128;)d--;for(;f<l&&i[f*t+c]<128;)f++;for(;p>l+1&&i[(p-1)*t+c]<128;)p--;return{shapes:s,left:u/t,top:f/n,w:(d-u)/t,h:(p-f)/n}}function dt(e,t,n,r){let i=new M(e.shapes,{depth:r,bevelEnabled:!1,steps:1}),{position:a,normal:o,uv:s}=i.attributes,c=new Float32Array(a.count);for(let t=0;t<a.count;t++){let n=o.getZ(t);c[t]=n>.5?0:n<-.5?1:2;let r=a.getX(t)+.5,i=.5-a.getY(t);c[t]===1?s.setXY(t,1-(r-e.left)/e.w,1-(i-e.top)/e.h):s.setXY(t,r,1-i)}return i.setAttribute(`aFaceId`,new I(c,1)),i.scale(t,n,1),i.translate(0,0,-r/2),i}var ft=`
attribute float aFaceId;

varying vec2 vUv;
varying float vFaceId;
varying vec3 vViewDir;
varying vec3 vWorldNormal;

void main() {
  vUv = uv;
  vFaceId = aFaceId;

  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vViewDir = cameraPosition - worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`,pt=`
${e}
#include <common>

uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;
uniform vec2 uBackUvScale;
uniform vec2 uCustomFaces;
${t}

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
`,mt=1.5,ht=.001,gt=.07;function _t(e,t){let n=Math.min(mt,mt/e)*t;return{width:n*e,height:n}}function vt(e,t){return[Math.min(1,e/t),Math.min(1,t/e)]}var Z=u();function yt({frontTex:e,backTex:t,backWidthScale:n=1,stretchBack:r=!1,foilMask:i,uniforms:a,cardSize:o,cornerRadius:s=gt,customFront:c=!1,customBack:l=!1,foilScale:u=1,speedScale:d=1,exposure:f=0,sparkles:m=!1}){let h=(0,V.useContext)(g),_=(0,V.useRef)(0),v=o?.width??1,y=o?.height??1.5;(0,V.useLayoutEffect)(()=>{for(let n of[e,t])n.colorSpace=ie,n.anisotropy=8,n.generateMipmaps=!0,n.minFilter=ne,n.magFilter=x,n.wrapS=P,n.wrapT=P,n.needsUpdate=!0;i.colorSpace=``,i.anisotropy=4,i.generateMipmaps=!0,i.minFilter=ne,i.magFilter=x,i.wrapS=P,i.wrapT=P,i.needsUpdate=!0},[e,t,i]);let b=o?.outline,S=o?.depth?v*o.depth:ht,C=(0,V.useMemo)(()=>b?dt(b,v,y,S):Ne({width:v,height:y,depth:S,cornerRadius:Math.min(v,y)*s,cornerSegments:12}),[v,y,S,s,b]);(0,V.useEffect)(()=>()=>C.dispose(),[C]);let{rig:w}=p(),E=(0,V.useMemo)(()=>new A({vertexShader:ft,fragmentShader:pt,uniforms:{uFrontTex:{value:e},uBackTex:{value:t},uBackUvScale:{value:new L(1,1)},uCustomFaces:{value:new L},uFoilMask:{value:i},uCoating:{value:new re(-1,0,-1,0)},uTime:{value:0},uRig:{value:0},uKey:{value:new N},uExposure:{value:0},uMode:{value:0},uHoloStrength:{value:0},uShimmerSpeed:{value:0},uRainbowScale:{value:0},uGlintStrength:{value:0},uSparkleStrength:{value:0},uEdgeColor:{value:new R(`#0d1736`)}},transparent:!1}),[]);return(0,V.useLayoutEffect)(()=>{E.uniforms.uRig.value=w.id,E.uniforms.uKey.value.fromArray(w.direction)},[E,w]),(0,V.useEffect)(()=>()=>E.dispose(),[E]),(0,V.useLayoutEffect)(()=>{E.uniforms.uFrontTex.value=e,E.uniforms.uBackTex.value=t,E.uniforms.uCustomFaces.value.set(Number(c),Number(l));let s=t.image,p=s instanceof HTMLImageElement?s.naturalWidth/s.naturalHeight:v/y,[m,h]=r?[1,1]:vt(v/y,p*n);E.uniforms.uBackUvScale.value.set(m*n,b?.92:h),E.uniforms.uFoilMask.value=i,E.uniforms.uCoating.value.fromArray(a.coating?.values??[-1,0,-1,0]),E.uniforms.uEdgeColor.value.set(o?.edge??`#0d1736`),E.uniforms.uExposure.value=f,E.uniforms.uMode.value=a.mode,E.uniforms.uHoloStrength.value=a.holoStrength*u,E.uniforms.uShimmerSpeed.value=a.shimmerSpeed*d,E.uniforms.uRainbowScale.value=a.rainbowScale,E.uniforms.uGlintStrength.value=a.glintStrength*u,E.needsUpdate=!0},[E,e,t,i,a,u,d,f,v,y,c,l,r,n,b,o?.edge]),z((e,t)=>{let n=e.clock.elapsedTime;E.uniforms.uTime.value=n,_.current=T.lerp(_.current,+!!m,1-Math.exp(-t*4)),E.uniforms.uSparkleStrength.value=_.current*.85*u}),(0,Z.jsxs)(Z.Fragment,{children:[(0,Z.jsx)(`mesh`,{ref:h,geometry:C,material:E,castShadow:!0,receiveShadow:!0}),m&&(0,Z.jsx)(Ae,{count:56,scale:[v*1.3,y*1.27,.4],size:4.5,speed:.35,opacity:.75,color:`#ffe8b3`,position:[0,0,.0405]})]})}function bt({onReady:e,flipped:t,onRequestFlip:n,drag:a,preset:o,intensity:s,frontUrl:c,backUrl:u,backWidthScale:d,cardSize:f,cornerRadius:p,wallpaperIdleMotion:m}){let h=(0,V.useRef)(null),[g]=(0,V.useState)(()=>new de(t)),_=l(),v=m===void 0?_:{..._,float:m,spin:!1,speed:1,amount:1},[y]=(0,V.useState)(()=>({clip:new E,frustum:new se})),[b]=(0,V.useState)(()=>({ray:new ee,plane:new O(new N(0,0,1)),point:new N})),x=o.uniforms.coating?.mask??r.foilMask,[S,C,w]=ue(typeof c==`string`?[u,x,c]:[u,x]),T=typeof c==`string`?w:c;return(0,V.useEffect)(()=>{if(!e)return;let t=requestAnimationFrame(e);return()=>cancelAnimationFrame(t)},[e,T,S]),z((e,n)=>{let r=h.current;if(!r)return;let i=a.isDragging.current,o=a.targetX.current,s=a.targetY.current;if(a.isHovering.current&&(b.ray.setFromCamera(a.pointer,e.camera),b.ray.ray.intersectPlane(b.plane,b.point))){let e=b.point.x*2/f.width,t=b.point.y*2/f.height;i=Math.abs(e)<=1&&Math.abs(t)<=1,o=-t*.29,s=e*.39}g.step(n,t,i,o,s,a.isHovering.current,v),g.apply(r,f.height),r.scale.setScalar(1),r.updateMatrix(),y.clip.multiplyMatrices(e.camera.projectionMatrix,e.camera.matrixWorldInverse).multiply(r.matrix),y.frustum.setFromProjectionMatrix(y.clip);let c=1;for(let e of y.frustum.planes){let t=e.normal,n=(Math.abs(t.x)*f.width+Math.abs(t.y)*f.height+Math.abs(t.z)*ht)/2;c=Math.min(c,(e.constant-.012)/n)}r.scale.setScalar(c)}),(0,Z.jsx)(`group`,{ref:h,onDoubleClick:e=>{e.stopPropagation(),n()},children:(0,Z.jsx)(yt,{frontTex:T,backTex:S,stretchBack:u===i,backWidthScale:d,cardSize:f,cornerRadius:p,customFront:typeof c!=`string`||c.startsWith(`data:`),customBack:u.startsWith(`data:`),foilMask:C,uniforms:o.uniforms,exposure:s.exposure,foilScale:s.foilScale,speedScale:s.speedScale,sparkles:o.sparkles})})}function xt(){return(0,Z.jsxs)(`div`,{className:`exterior-backdrop`,"aria-hidden":`true`,children:[(0,Z.jsx)(`div`,{className:`exterior-backdrop__ridge exterior-backdrop__ridge--far`}),(0,Z.jsx)(`div`,{className:`exterior-backdrop__ridge exterior-backdrop__ridge--middle`}),(0,Z.jsx)(`div`,{className:`exterior-backdrop__ridge exterior-backdrop__ridge--near`})]})}function St(e,t){let n=document.createElement(`canvas`);n.width=1024,n.height=256;let r=n.getContext(`2d`);r.translate(512,128);let i=t?`#ffbd66`:`#9580ff`,a=t?`#fff2c3`:`#cbdaff`,o=e===`shadow`;r.save(),r.scale(1,o?.14:.25);let s=r.createRadialGradient(0,0,0,0,0,500);s.addColorStop(0,o?`#000000bc`:a+`cd`),s.addColorStop(.38,o?`#00000073`:i+`65`),s.addColorStop(1,o?`#00000000`:i+`00`),r.fillStyle=s,r.fillRect(-500,-500,1e3,1e3),r.restore(),r.strokeStyle=a,r.fillStyle=a,r.shadowColor=i,r.shadowBlur=10,r.lineWidth=3;function c(e,t,n=0){r.beginPath(),r.ellipse(0,0,e,t,n,0,Math.PI*2),r.stroke()}if(e===`rings`)c(415,76),r.globalAlpha=.5,c(355,59);else if(e===`orbit`){r.lineWidth=2;for(let e of[-.16,.16])c(416,58,e),r.beginPath(),r.arc(410,410*e,8,0,2*Math.PI),r.fill();for(let[e,t]of[[-315,-82],[-252,86],[116,-38]]){r.beginPath(),r.moveTo(e,t-19);for(let[n,i]of[[4,-4],[17,0],[4,4],[0,19],[-4,4],[-17,0],[-4,-4]])r.lineTo(e+n,t+i);r.fill()}}else if(e===`crest`){c(430,100),r.setLineDash([9,10]),c(466,112),r.setLineDash([]);for(let e of[0,Math.PI/4]){r.beginPath();for(let t=0;t<4;t++){let n=e+t*Math.PI/2;r.lineTo(430*Math.cos(n),100*Math.sin(n))}r.closePath(),r.stroke()}}let l=new ae(n);return l.colorSpace=ie,l}function Ct({style:e,size:t,exterior:n}){let r=(0,V.useMemo)(()=>St(e,n),[e,n]);(0,V.useEffect)(()=>()=>r.dispose(),[r]);let i=t.width*1.24;return(0,Z.jsx)(`sprite`,{position:[0,-t.height/2-.1,0],scale:[i,Math.min(i*.22,.23),1],children:(0,Z.jsx)(`spriteMaterial`,{map:r,transparent:!0,depthWrite:!1,toneMapped:!1})})}var wt=[[0,-1],[.96,-1],[1,-.86],[1,-.64],[.97,-.56],[.97,-.43],[.99,-.39],[.99,-.18],[.95,0],[0,0]].map(([e,t])=>new L(e,t));function Tt({width:e,height:t}){let n=Math.max(e*.64,t*.34),r=Math.min(.14,n*.21),i=Math.max(.1,t*.11);return{radius:n,thickness:r,gap:i,drop:i+r}}function Et({size:e,exterior:t}){let{radius:n,thickness:r,gap:i}=Tt(e),a=t?`#e3ae63`:`#ac9afa`;return(0,Z.jsxs)(`group`,{position:[0,-e.height/2-i,0],children:[(0,Z.jsxs)(`group`,{scale:[n,r,n*.68],children:[(0,Z.jsxs)(`mesh`,{receiveShadow:!0,children:[(0,Z.jsx)(`latheGeometry`,{args:[wt,96]}),(0,Z.jsx)(`meshStandardMaterial`,{color:t?`#66534a`:`#404153`,roughness:.46,metalness:.32})]}),(0,Z.jsxs)(`mesh`,{position:[0,-.49,0],children:[(0,Z.jsx)(`cylinderGeometry`,{args:[.975,.975,.12,96,1,!0]}),(0,Z.jsx)(`meshBasicMaterial`,{color:a})]}),(0,Z.jsxs)(`mesh`,{rotation:[-Math.PI/2,0,0],position:[0,.005,0],children:[(0,Z.jsx)(`ringGeometry`,{args:[.875,.89,96]}),(0,Z.jsx)(`meshBasicMaterial`,{color:a})]})]}),(0,Z.jsx)(we,{position:[0,.002,0],width:n*1.65,height:n,opacity:.8,blur:2.5,far:e.height+i,resolution:256})]})}function Dt({width:e,height:t,exterior:n,stand:r}){let i=B(e=>e.camera),a=B(e=>e.size);return(0,V.useLayoutEffect)(()=>{if(!(i instanceof b))return;let o=a.width/Math.max(a.height,1),s=T.degToRad(i.fov/2),c=Tt({width:e,height:t}),l=r===`solid`,u=r&&r!==`none`&&!l,d=l?c.radius:0,f=l?c.drop:u?.22:0,p=Math.max(e*(u?.62:.5),d)+.12,m=t/2+f+.08,h=Math.max(m,p/Math.max(o,.01)),g=Math.max(3.2,h/Math.tan(s)+d*.75);i.position.set(0,n?g*.16:l?g*.05:0,g),i.lookAt(0,0,0),i.updateMatrixWorld()},[i,a.width,a.height,e,t,n,r]),null}function Ot({onReady:e,flipped:t,onRequestFlip:n,drag:r,preset:i,intensity:a,frontUrl:o,backUrl:s,backWidthScale:c,cardSize:l,cornerRadius:u,exterior:d,stand:f,wallpaperIdleMotion:p,loadingLabel:h}){let g=be(e=>e.active),{t:_}=m();return(0,Z.jsxs)(Z.Fragment,{children:[d&&(0,Z.jsx)(xt,{}),(0,Z.jsxs)(pe,{shadows:!0,gl:{antialias:!0,alpha:!0,powerPreference:`high-performance`},camera:{position:[0,0,3.2],fov:32,near:.1,far:50},children:[(0,Z.jsx)(Dt,{...l,exterior:d,stand:f}),(0,Z.jsx)(`ambientLight`,{intensity:.48}),(0,Z.jsx)(`directionalLight`,{position:[2.8,3.2,4],intensity:1.35,color:d?`#ffe0b8`:`#ffffff`}),(0,Z.jsx)(`directionalLight`,{position:[-3,1.5,-2],intensity:.65,color:`#9bb6ff`}),(0,Z.jsx)(Ae,{count:24,scale:[3.2,3.6,.4],size:2.4,speed:.18,opacity:.22,color:d?`#ffd29a`:`#bcd1ff`,position:[0,0,-.6]}),(0,Z.jsxs)(V.Suspense,{fallback:null,children:[f===`solid`&&typeof o==`string`&&(0,Z.jsx)(he,{files:`/3djs/hdri/studio_small_03_1k.hdr`,environmentIntensity:.45}),(0,Z.jsx)(bt,{onReady:e,flipped:t,onRequestFlip:n,drag:r,preset:i,intensity:a,frontUrl:o,backUrl:s,backWidthScale:c,cardSize:l,cornerRadius:u,wallpaperIdleMotion:p})]}),f===`solid`?(0,Z.jsx)(Et,{size:l,exterior:d}):f===`none`?null:f?(0,Z.jsx)(Ct,{style:f,size:l,exterior:d}):(0,Z.jsx)(we,{position:[0,-.92,0],opacity:.72,scale:4,blur:2.6,far:1.6,resolution:1024,color:`#000000`})]}),(0,Z.jsx)(v,{active:g||!!h,label:h??_(`正在加载卡牌`)})]})}var kt=Object.defineProperty,Q=(e,t)=>kt(e,`name`,{value:t,configurable:!0}),At=`Collapsible`,[jt,Mt]=h(At),[Nt,Pt]=jt(At),Ft=V.forwardRef(Q(function(e,t){let{__scopeCollapsible:n,open:r,defaultOpen:i,disabled:o,onOpenChange:l,...u}=e,[d,f]=s({prop:r,defaultProp:i??!1,onChange:l,caller:At});return(0,Z.jsx)(Nt,{scope:n,disabled:o,contentId:a(),open:d,onOpenToggle:V.useCallback(()=>f(e=>!e),[f]),children:(0,Z.jsx)(c.div,{"data-state":$(d),"data-disabled":o?``:void 0,...u,ref:t})})},`Collapsible`)),It=`CollapsibleTrigger`,Lt=V.forwardRef(Q(function(e,t){let{__scopeCollapsible:n,...r}=e,i=Pt(It,n);return(0,Z.jsx)(c.button,{type:`button`,"aria-controls":i.open?i.contentId:void 0,"aria-expanded":i.open||!1,"data-state":$(i.open),"data-disabled":i.disabled?``:void 0,disabled:i.disabled,...r,ref:t,onClick:_(e.onClick,i.onOpenToggle)})},`CollapsibleTrigger`)),Rt=`CollapsibleContent`,zt=V.forwardRef(Q(function(e,t){let{forceMount:n,...r}=e,i=Pt(Rt,e.__scopeCollapsible);return(0,Z.jsx)(o,{present:n||i.open,children:({present:e})=>(0,Z.jsx)(Bt,{...r,ref:t,present:e})})},`CollapsibleContent`)),Bt=V.forwardRef(Q(function(e,t){let{__scopeCollapsible:r,present:i,children:a,...o}=e,s=Pt(Rt,r),[l,u]=V.useState(i),d=V.useRef(null),f=y(t,d),p=V.useRef(0),m=p.current,h=V.useRef(0),g=h.current,_=s.open||l,v=V.useRef(_),b=V.useRef(void 0);return V.useEffect(()=>{let e=requestAnimationFrame(()=>v.current=!1);return()=>cancelAnimationFrame(e)},[]),n(()=>{let e=d.current;if(e){b.current=b.current||{transitionDuration:e.style.transitionDuration,animationName:e.style.animationName},e.style.transitionDuration=`0s`,e.style.animationName=`none`;let t=e.getBoundingClientRect();p.current=t.height,h.current=t.width,v.current||(e.style.transitionDuration=b.current.transitionDuration,e.style.animationName=b.current.animationName),u(i)}},[s.open,i]),(0,Z.jsx)(c.div,{"data-state":$(s.open),"data-disabled":s.disabled?``:void 0,id:s.contentId,hidden:!_,...o,ref:f,style:{"--radix-collapsible-content-height":m?`${m}px`:void 0,"--radix-collapsible-content-width":g?`${g}px`:void 0,...e.style},children:_&&a})},`CollapsibleContentImpl`));function $(e){return e?`open`:`closed`}Q($,`getState`);var Vt=Ft,Ht=Lt,Ut=zt;function Wt({hostRef:e,mouseHover:t=!1,onTouchTap:n,sensitivity:r=.0055,maxX:i=.55,maxY:a=.7}){let o=(0,V.useRef)(0),s=(0,V.useRef)(0),c=(0,V.useRef)(!1),l=(0,V.useRef)(!1),u=(0,V.useRef)(new L);return(0,V.useEffect)(()=>{let d=e.current;if(!d)return;let f=null,p=0,m=0,h=!1,g=0,_=0,v=0,y=e=>{if(f!==null){h=!1;return}if(!(!e.isPrimary||e.button!==0||t&&e.pointerType===`mouse`)&&!(e.target instanceof Element&&e.target.closest(`button`))){h=!!n&&e.pointerType===`touch`,g=e.timeStamp,f=e.pointerId,l.current=!1,c.current=!0;try{d.setPointerCapture(e.pointerId)}catch{}p=e.clientX,m=e.clientY,_=o.current,v=s.current,d.style.cursor=`grabbing`}},b=e=>{if(t&&e.pointerType===`mouse`&&f===null){let t=d.getBoundingClientRect();if(!t.width||!t.height)return;let n=(e.clientX-t.left)/t.width*2-1,r=(e.clientY-t.top)/t.height*2-1;u.current.set(n,-r),l.current=!0;return}if(!c.current||e.pointerId!==f)return;let n=e.clientX-p,g=e.clientY-m;if(h){if(Math.hypot(n,g)<=10)return;h=!1}o.current=T.clamp(_+g*r,-i,i),s.current=T.clamp(v+n*r,-a,a)},x=e=>{if(e.pointerId!==f)return;let r=h&&e.type===`pointerup`&&e.timeStamp-g<=350&&Math.hypot(e.clientX-p,e.clientY-m)<=10;h=!1,c.current=!1,f=null;try{d.releasePointerCapture(e.pointerId)}catch{}d.style.cursor=t?``:`grab`,r&&n?.()},S=e=>{e.pointerType===`mouse`&&(l.current=!1)};d.style.cursor=t?``:`grab`;let C=()=>{l.current=!1};return window.addEventListener(`blur`,C),d.addEventListener(`pointerdown`,y),d.addEventListener(`pointermove`,b),d.addEventListener(`pointerleave`,S),d.addEventListener(`pointercancel`,S),d.addEventListener(`pointerup`,x),d.addEventListener(`pointercancel`,x),d.addEventListener(`lostpointercapture`,x),()=>{window.removeEventListener(`blur`,C),d.removeEventListener(`pointerdown`,y),d.removeEventListener(`pointermove`,b),d.removeEventListener(`pointerleave`,S),d.removeEventListener(`pointercancel`,S),d.removeEventListener(`pointerup`,x),d.removeEventListener(`pointercancel`,x),d.removeEventListener(`lostpointercapture`,x),c.current=!1,d.style.cursor=``,l.current=!1}},[e,t,n,r,i,a]),{targetX:o,targetY:s,isDragging:c,isHovering:l,pointer:u.current}}export{Ot as a,ut as c,Ht as i,Vt as n,mt as o,Ut as r,_t as s,Wt as t};