import{C as e,_ as t,b as n,f as r,g as i,p as a,r as o,s,t as c}from"./index-gFtUQhDY.js";import{B as l,D as u,F as d,H as f,L as p,N as m,P as h,Q as g,V as _,W as v,X as y,Y as b,Z as x,_ as S,a as C,at as w,c as T,et as E,g as D,i as O,it as k,k as A,ot as j,q as M,s as N,st as ee,tt as P,u as F,x as te,z as ne}from"./three.module-CB2VFLPL.js";import{a as re,c as ie,d as I,f as ae,i as oe,l as L,o as se,r as ce,u as R}from"./cardPresets-B3yxkbOa.js";import{t as le}from"./cardMotion-iCa3lrCQ.js";var z=e(n(),1),ue=e=>e;function de(e,t=ue){let n=z.useSyncExternalStore(e.subscribe,z.useCallback(()=>t(e.getState()),[e,t]),z.useCallback(()=>t(e.getInitialState()),[e,t]));return z.useDebugValue(n),n}var fe=e=>{let t=ae(e),n=e=>de(t,e);return Object.assign(n,t),n},pe=(e=>e?fe(e):fe),B=0,me=pe(e=>(D.onStart=(t,n,r)=>{e({active:!0,item:t,loaded:n,total:r,progress:(n-B)/(r-B)*100})},D.onLoad=()=>{e({active:!1})},D.onError=t=>e(e=>({errors:[...e.errors,t]})),D.onProgress=(t,n,r)=>{n===r&&(B=r),e({active:!0,item:t,loaded:n,total:r,progress:(n-B)/(r-B)*100||100})},{errors:[],active:!1,progress:0,item:``,loaded:0,total:0})),he={uniforms:{tDiffuse:{value:null},h:{value:1/512}},vertexShader:`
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
  `},ge={uniforms:{tDiffuse:{value:null},v:{value:1/512}},vertexShader:`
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
  `},V=e=>e===Object(e)&&!Array.isArray(e)&&typeof e!=`function`;function H(e,t){let n=I(e=>e.gl),r=R(P,V(e)?Object.values(e):e);return(0,z.useLayoutEffect)(()=>{t?.(r)},[t]),(0,z.useEffect)(()=>{if(`initTexture`in n){let e=[];Array.isArray(r)?e=r:r instanceof E?e=[r]:V(r)&&(e=Object.values(r)),e.forEach(e=>{e instanceof E&&n.initTexture(e)})}},[n,r]),(0,z.useMemo)(()=>{if(V(e)){let t={},n=0;for(let i in e)t[i]=r[n++];return t}else return r},[e,r])}H.preload=e=>R.preload(P,e),H.clear=e=>R.clear(P,e);var _e=parseInt(`184`.replace(/\D+/g,``)),ve=z.forwardRef(({scale:e=10,frames:t=1/0,opacity:n=1,width:r=1,height:i=1,blur:a=1,near:o=0,far:s=10,resolution:c=512,smooth:l=!0,color:u=`#000000`,depthWrite:m=!1,renderOrder:h,...g},_)=>{let v=z.useRef(null),y=I(e=>e.scene),x=I(e=>e.gl),S=z.useRef(null);r*=Array.isArray(e)?e[0]:e||1,i*=Array.isArray(e)?e[1]:e||1;let[C,w,T,E,D,O,k]=z.useMemo(()=>{let e=new ee(c,c),t=new ee(c,c);t.texture.generateMipmaps=e.texture.generateMipmaps=!1;let n=new f(r,i).rotateX(Math.PI/2),a=new d(n),o=new p;o.depthTest=o.depthWrite=!1,o.onBeforeCompile=e=>{e.uniforms={...e.uniforms,ucolor:{value:new F(u)}},e.fragmentShader=e.fragmentShader.replace(`void main() {`,`uniform vec3 ucolor;
           void main() {
          `),e.fragmentShader=e.fragmentShader.replace(`vec4( vec3( 1.0 - fragCoordZ ), opacity );`,`vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );`)};let s=new b(he),l=new b(ge);return l.depthTest=s.depthTest=!1,[e,n,o,a,s,l,t]},[c,r,i,e,u]),A=e=>{E.visible=!0,E.material=D,D.uniforms.tDiffuse.value=C.texture,D.uniforms.h.value=e*1/256,x.setRenderTarget(k),x.render(E,S.current),E.material=O,O.uniforms.tDiffuse.value=k.texture,O.uniforms.v.value=e*1/256,x.setRenderTarget(C),x.render(E,S.current),E.visible=!1},j=0,M,N;return L(()=>{S.current&&(t===1/0||j<t)&&(j++,M=y.background,N=y.overrideMaterial,v.current.visible=!1,y.background=null,y.overrideMaterial=T,x.setRenderTarget(C),x.render(y,S.current),A(a),l&&A(a*.4),x.setRenderTarget(null),v.current.visible=!0,y.overrideMaterial=N,y.background=M)}),z.useImperativeHandle(_,()=>v.current,[]),z.createElement(`group`,re({"rotation-x":Math.PI/2},g,{ref:v}),z.createElement(`mesh`,{renderOrder:h,geometry:w,scale:[1,-1,1],rotation:[-Math.PI/2,0,0]},z.createElement(`meshBasicMaterial`,{transparent:!0,map:C.texture,opacity:n,depthWrite:m})),z.createElement(`orthographicCamera`,{ref:S,args:[-r/2,r/2,i/2,-i/2,o,s]}))}),ye=class extends b{constructor(){super({uniforms:{time:{value:0},pixelRatio:{value:1}},vertexShader:`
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
          #include <${_e>=154?`colorspace_fragment`:`encodings_fragment`}>
        }
      `})}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}get pixelRatio(){return this.uniforms.pixelRatio.value}set pixelRatio(e){this.uniforms.pixelRatio.value=e}},be=e=>e&&e.constructor===Float32Array,xe=e=>[e.r,e.g,e.b],Se=e=>e instanceof k||e instanceof w||e instanceof j,Ce=e=>Array.isArray(e)?e:Se(e)?e.toArray():[e,e,e];function U(e,t,n){return z.useMemo(()=>{if(t!==void 0){if(be(t))return t;if(t instanceof F){let n=Array.from({length:e*3},()=>xe(t)).flat();return Float32Array.from(n)}else if(Se(t)||Array.isArray(t)){let n=Array.from({length:e*3},()=>Ce(t)).flat();return Float32Array.from(n)}return Float32Array.from({length:e},()=>t)}return Float32Array.from({length:e},n)},[t])}var we=z.forwardRef(({noise:e=1,count:t=100,speed:n=1,opacity:r=1,scale:i=1,size:a,color:o,children:s,...c},l)=>{z.useMemo(()=>ie({SparklesImplMaterial:ye}),[]);let u=z.useRef(null),d=I(e=>e.viewport.dpr),f=Ce(i),p=z.useMemo(()=>Float32Array.from(Array.from({length:t},()=>f.map(m.randFloatSpread)).flat()),[t,...f]),h=U(t,a,Math.random),g=U(t,r),_=U(t,n),v=U(t*3,e),y=U(o===void 0?t*3:t,be(o)?o:new F(o),()=>1);return L(e=>{u.current&&u.current.material&&(u.current.material.time=e.clock.elapsedTime)}),z.useImperativeHandle(l,()=>u.current,[]),z.createElement(`points`,re({key:`particle-${t}-${JSON.stringify(i)}`},c,{ref:u}),z.createElement(`bufferGeometry`,null,z.createElement(`bufferAttribute`,{attach:`attributes-position`,args:[p,3]}),z.createElement(`bufferAttribute`,{attach:`attributes-size`,args:[h,1]}),z.createElement(`bufferAttribute`,{attach:`attributes-opacity`,args:[g,1]}),z.createElement(`bufferAttribute`,{attach:`attributes-speed`,args:[_,1]}),z.createElement(`bufferAttribute`,{attach:`attributes-color`,args:[y,3]}),z.createElement(`bufferAttribute`,{attach:`attributes-noise`,args:[v,3]})),s||z.createElement(`sparklesImplMaterial`,{transparent:!0,pixelRatio:d,depthWrite:!1}))}),Te={1:{width:512,height:512,art:{x:133,y:94,width:244,height:183},title:{x:256,y:82,width:224,size:24},cost:{x:122,y:65,width:36,size:33},type:{x:256,y:278,width:49,size:16,color:`#514c4d`},body:{x:256,y:355,width:224,height:122,size:39,minSize:12,scale:.57,lineHeight:1.35}},2:{width:750,height:960,art:{x:120,y:139,width:510,height:386},title:{x:375,y:124,width:460,size:52},cost:{x:106,y:90,width:76,size:64},type:{x:375,y:519,width:95,size:32,color:`#413b38`},body:{x:375,y:695,width:460,height:246,size:40,minSize:12,scale:1,lineHeight:1.35}}};function Ee(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new C,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=De(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=De(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function De(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new O(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function Oe(e={}){let t=e.width??1,n=e.height??1.5,r=e.depth??.03,i=Math.min(e.cornerRadius??.06,Math.min(t,n)/2-1e-4),a=e.cornerSegments??10,o=ke(t,n,i),s=new x(o,a),c=s.toNonIndexed();s.dispose(),Ae(c,t,n),c.translate(0,0,r/2),W(c,0);let l=new x(o,a),u=l.toNonIndexed();l.dispose(),Ae(u,t,n),u.rotateY(Math.PI),u.translate(0,0,-r/2),W(u,1);let d=je(o,r,a);W(d,2);let f=Ee([c,u,d],!0);if(!f)throw Error(`roundedCardGeometry: failed to merge sub-geometries`);return c.dispose(),u.dispose(),d.dispose(),f.computeBoundingBox(),f.computeBoundingSphere(),f}function ke(e,t,n){let r=-e/2,i=e/2,a=-t/2,o=t/2,s=new y;return s.moveTo(r+n,a),s.lineTo(i-n,a),s.quadraticCurveTo(i,a,i,a+n),s.lineTo(i,o-n),s.quadraticCurveTo(i,o,i-n,o),s.lineTo(r+n,o),s.quadraticCurveTo(r,o,r,o-n),s.lineTo(r,a+n),s.quadraticCurveTo(r,a,r+n,a),s}function Ae(e,t,n){let r=e.getAttribute(`position`),i=e.getAttribute(`uv`);i||(i=new O(new Float32Array(r.count*2),2),e.setAttribute(`uv`,i));for(let e=0;e<r.count;e++){let a=r.getX(e),o=r.getY(e);i.setXY(e,(a+t/2)/t,(o+n/2)/n)}i.needsUpdate=!0}function W(e,t){let n=e.getAttribute(`position`).count,r=new Float32Array(n);r.fill(t),e.setAttribute(`aFaceId`,new O(r,1))}function je(e,t,n){let r=new S(e,{depth:t,bevelEnabled:!1,curveSegments:n,steps:1}),i=r.groups.find(e=>e.materialIndex===1);if(!i)throw r.dispose(),Error(`buildEdgeGeometry: no walls group found`);let a=new C;for(let e of[`position`,`normal`,`uv`]){let t=r.getAttribute(e);if(!t)continue;let n=t.itemSize,o=t.array.slice(i.start*n,(i.start+i.count)*n);a.setAttribute(e,new O(o,n))}return a.translate(0,0,-t/2),r.dispose(),a}function G(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Me(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function Ne(e){let t,n,r;e.length===2?(t=e===G||e===Me?e:Pe,n=e,r=e):(t=G,n=(t,n)=>G(e(t),n),r=(t,n)=>e(t)-n);function i(e,r,i=0,a=e.length){if(i<a){if(t(r,r)!==0)return a;do{let t=i+a>>>1;n(e[t],r)<0?i=t+1:a=t}while(i<a)}return i}function a(e,r,i=0,a=e.length){if(i<a){if(t(r,r)!==0)return a;do{let t=i+a>>>1;n(e[t],r)<=0?i=t+1:a=t}while(i<a)}return i}function o(e,t,n=0,a=e.length){let o=i(e,t,n,a-1);return o>n&&r(e[o-1],t)>-r(e[o],t)?o-1:o}return{left:i,center:o,right:a}}function Pe(){return 0}function Fe(e){return e===null?NaN:+e}var Ie=Ne(G);Ie.right,Ie.left,Ne(Fe).center;function Le(e,t){let n=0;if(t===void 0)for(let t of e)t!=null&&(t=+t)>=t&&++n;else{let r=-1;for(let i of e)(i=t(i,++r,e))!=null&&(i=+i)>=i&&++n}return n}function Re(e,t){let n,r;if(t===void 0)for(let t of e)t!=null&&(n===void 0?t>=t&&(n=r=t):(n>t&&(n=t),r<t&&(r=t)));else{let i=-1;for(let a of e)(a=t(a,++i,e))!=null&&(n===void 0?a>=a&&(n=r=a):(n>a&&(n=a),r<a&&(r=a)))}return[n,r]}Array.prototype.slice;var ze=Math.sqrt(50),Be=Math.sqrt(10),Ve=Math.sqrt(2);function K(e,t,n){let r=(t-e)/Math.max(0,n),i=Math.floor(Math.log10(r)),a=r/10**i,o=a>=ze?10:a>=Be?5:a>=Ve?2:1,s,c,l;return i<0?(l=10**-i/o,s=Math.round(e*l),c=Math.round(t*l),s/l<e&&++s,c/l>t&&--c,l=-l):(l=10**i*o,s=Math.round(e/l),c=Math.round(t/l),s*l<e&&++s,c*l>t&&--c),c<s&&.5<=n&&n<2?K(e,t,n*2):[s,c,l]}function He(e,t,n){if(t=+t,e=+e,n=+n,!(n>0))return[];if(e===t)return[e];let r=t<e,[i,a,o]=r?K(t,e,n):K(e,t,n);if(!(a>=i))return[];let s=a-i+1,c=Array(s);if(r)if(o<0)for(let e=0;e<s;++e)c[e]=(a-e)/-o;else for(let e=0;e<s;++e)c[e]=(a-e)*o;else if(o<0)for(let e=0;e<s;++e)c[e]=(i+e)/-o;else for(let e=0;e<s;++e)c[e]=(i+e)*o;return c}function Ue(e,t,n){return t=+t,e=+e,n=+n,K(e,t,n)[2]}function We(e,t,n){let r;for(;;){let i=Ue(e,t,n);if(i===r||i===0||!isFinite(i))return[e,t];if(i>0){let n=Math.ceil(e/i),r=Math.floor(t/i);e=(n-(n*i>e))*i,t=(r+(r*i<t))*i}else if(i<0){let n=-i,r=Math.ceil(e*n),a=Math.floor(t*n);e=(r-(r/n>e))/n,t=(a+(a/n<t))/n}r=i}}function Ge(e){return Math.max(1,Math.ceil(Math.log(Le(e))/Math.LN2)+1)}var Ke=Array.prototype.slice;function qe(e,t){return e-t}function Je(e){for(var t=0,n=e.length,r=e[n-1][1]*e[0][0]-e[n-1][0]*e[0][1];++t<n;)r+=e[t-1][1]*e[t][0]-e[t-1][0]*e[t][1];return r}var Ye=e=>()=>e;function Xe(e,t){for(var n=-1,r=t.length,i;++n<r;)if(i=Ze(e,t[n]))return i;return 0}function Ze(e,t){for(var n=t[0],r=t[1],i=-1,a=0,o=e.length,s=o-1;a<o;s=a++){var c=e[a],l=c[0],u=c[1],d=e[s],f=d[0],p=d[1];if(Qe(c,d,t))return 0;u>r!=p>r&&n<(f-l)*(r-u)/(p-u)+l&&(i=-i)}return i}function Qe(e,t,n){var r;return $e(e,t,n)&&et(e[r=+(e[0]===t[0])],n[r],t[r])}function $e(e,t,n){return(t[0]-e[0])*(n[1]-e[1])===(n[0]-e[0])*(t[1]-e[1])}function et(e,t,n){return e<=t&&t<=n||n<=t&&t<=e}function tt(){}var q=[[],[[[1,1.5],[.5,1]]],[[[1.5,1],[1,1.5]]],[[[1.5,1],[.5,1]]],[[[1,.5],[1.5,1]]],[[[1,1.5],[.5,1]],[[1,.5],[1.5,1]]],[[[1,.5],[1,1.5]]],[[[1,.5],[.5,1]]],[[[.5,1],[1,.5]]],[[[1,1.5],[1,.5]]],[[[.5,1],[1,.5]],[[1.5,1],[1,1.5]]],[[[1.5,1],[1,.5]]],[[[.5,1],[1.5,1]]],[[[1,1.5],[1.5,1]]],[[[.5,1],[1,1.5]]],[]];function nt(){var e=1,t=1,n=Ge,r=c;function i(e){var t=n(e);if(Array.isArray(t))t=t.slice().sort(qe);else{let n=Re(e,rt);for(t=He(...We(n[0],n[1],t),t);t[t.length-1]>=n[1];)t.pop();for(;t[1]<n[0];)t.shift()}return t.map(t=>a(e,t))}function a(e,t){let n=t==null?NaN:+t;if(isNaN(n))throw Error(`invalid value: ${t}`);var i=[],a=[];return o(e,n,function(t){r(t,e,n),Je(t)>0?i.push([t]):a.push(t)}),a.forEach(function(e){for(var t=0,n=i.length,r;t<n;++t)if(Xe((r=i[t])[0],e)!==-1){r.push(e);return}}),{type:`MultiPolygon`,value:t,coordinates:i}}function o(n,r,i){var a=[],o=[],c=l=-1,l,u,d=J(n[0],r),f,p;for(q[d<<1].forEach(m);++c<e-1;)u=d,d=J(n[c+1],r),q[u|d<<1].forEach(m);for(q[d<<0].forEach(m);++l<t-1;){for(c=-1,d=J(n[l*e+e],r),f=J(n[l*e],r),q[d<<1|f<<2].forEach(m);++c<e-1;)u=d,d=J(n[l*e+e+c+1],r),p=f,f=J(n[l*e+c+1],r),q[u|d<<1|f<<2|p<<3].forEach(m);q[d|f<<3].forEach(m)}for(c=-1,f=n[l*e]>=r,q[f<<2].forEach(m);++c<e-1;)p=f,f=J(n[l*e+c+1],r),q[f<<2|p<<3].forEach(m);q[f<<3].forEach(m);function m(e){var t=[e[0][0]+c,e[0][1]+l],n=[e[1][0]+c,e[1][1]+l],r=s(t),u=s(n),d,f;(d=o[r])?(f=a[u])?(delete o[d.end],delete a[f.start],d===f?(d.ring.push(n),i(d.ring)):a[d.start]=o[f.end]={start:d.start,end:f.end,ring:d.ring.concat(f.ring)}):(delete o[d.end],d.ring.push(n),o[d.end=u]=d):(d=a[u])?(f=o[r])?(delete a[d.start],delete o[f.end],d===f?(d.ring.push(n),i(d.ring)):a[f.start]=o[d.end]={start:f.start,end:d.end,ring:f.ring.concat(d.ring)}):(delete a[d.start],d.ring.unshift(t),a[d.start=r]=d):a[r]=o[u]={start:r,end:u,ring:[t,n]}}}function s(t){return t[0]*2+t[1]*(e+1)*4}function c(n,r,i){n.forEach(function(n){var a=n[0],o=n[1],s=a|0,c=o|0,l=Y(r[c*e+s]);a>0&&a<e&&s===a&&(n[0]=it(a,Y(r[c*e+s-1]),l,i)),o>0&&o<t&&c===o&&(n[1]=it(o,Y(r[(c-1)*e+s]),l,i))})}return i.contour=a,i.size=function(n){if(!arguments.length)return[e,t];var r=Math.floor(n[0]),a=Math.floor(n[1]);if(!(r>=0&&a>=0))throw Error(`invalid size`);return e=r,t=a,i},i.thresholds=function(e){return arguments.length?(n=typeof e==`function`?e:Ye(Array.isArray(e)?Ke.call(e):e),i):n},i.smooth=function(e){return arguments.length?(r=e?c:tt,i):r===c},i}function rt(e){return isFinite(e)?e:NaN}function J(e,t){return e==null?!1:+e>=t}function Y(e){return e==null||isNaN(e=+e)?-1/0:e}function it(e,t,n,r){let i=r-t,a=n-t,o=isFinite(i)||isFinite(a)?i/a:Math.sign(i)/Math.sign(a);return isNaN(o)?e:e+o-.5}function X(e,t,n,r){let i=e[t],a=e[n].clone().sub(i),o=a.lengthSq(),s=-1,c=.4**2,l=new k;for(let r=t+1;r<n;r++){l.subVectors(e[r],i);let t=o?Math.max(0,Math.min(1,l.dot(a)/o)):0,n=l.addScaledVector(a,-t).lengthSq();n>c&&(c=n,s=r)}s===-1?r.push(i):(X(e,t,s,r),X(e,s,n,r))}function at(e){let{width:t,height:n}=e.canvas,{data:r}=e.getImageData(0,0,t,n),i=Array(t*n);for(let e=0;e<i.length;e++)i[e]=r[e*4+3];let a=nt().size([t,n]).contour(i,127.5).coordinates;function o(e){let r=e.map(([e,t])=>new k(e,t)),i=[];return X(r,0,r.length-1,i),i.length<3||Math.abs(g.area(i))<3?[]:i.map(e=>e.set(e.x/t-.5,.5-e.y/n))}let s=[];for(let[e,...t]of a){let n=o(e);if(!n.length)continue;let r=new y(n);for(let e of t){let t=o(e);t.length&&r.holes.push(new ne(t))}s.push(r)}let c=Math.floor(t/2),l=Math.floor(n/2),u=0,d=t,f=0,p=n;for(;u<c&&i[l*t+u]<128;)u++;for(;d>c+1&&i[l*t+d-1]<128;)d--;for(;f<l&&i[f*t+c]<128;)f++;for(;p>l+1&&i[(p-1)*t+c]<128;)p--;return{shapes:s,left:u/t,top:f/n,w:(d-u)/t,h:(p-f)/n}}function ot(e,t,n,r){let i=new S(e.shapes,{depth:r,bevelEnabled:!1,steps:1}),{position:a,normal:o,uv:s}=i.attributes,c=new Float32Array(a.count);for(let t=0;t<a.count;t++){let n=o.getZ(t);c[t]=n>.5?0:n<-.5?1:2;let r=a.getX(t)+.5,i=.5-a.getY(t);c[t]===1?s.setXY(t,1-(r-e.left)/e.w,1-(i-e.top)/e.h):s.setXY(t,r,1-i)}return i.setAttribute(`aFaceId`,new O(c,1)),i.scale(t,n,1),i.translate(0,0,-r/2),i}var st=`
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
`,ct=`
${ce}
#include <common>

uniform sampler2D uFrontTex;
uniform sampler2D uBackTex;
uniform vec2 uBackUvScale;
uniform vec2 uCustomFaces;
uniform sampler2D uFoilMask;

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

    outCol = vec4(lit, baseTex.a);
  }

  outCol.rgb *= exp2(uExposure);
  gl_FragColor = outCol;
  #include <colorspace_fragment>
}
`,Z=1.5,Q=.001,lt=.07;function ut(e,t){let n=Math.min(Z,Z/e)*t;return{width:n*e,height:n}}function dt(e,t){return[Math.min(1,e/t),Math.min(1,t/e)]}var $=t();function ft({frontTex:e,backTex:t,backWidthScale:n=1,stretchBack:r=!1,foilMask:i,uniforms:a,cardSize:c,cornerRadius:l=lt,customFront:d=!1,customBack:f=!1,foilScale:p=1,speedScale:h=1,exposure:g=0,sparkles:_=!1}){let v=(0,z.useContext)(o),y=(0,z.useRef)(0),x=c?.width??1,S=c?.height??1.5;(0,z.useLayoutEffect)(()=>{for(let n of[e,t])n.colorSpace=M,n.anisotropy=8,n.generateMipmaps=!0,n.minFilter=A,n.magFilter=u,n.wrapS=T,n.wrapT=T,n.needsUpdate=!0;i.colorSpace=``,i.anisotropy=4,i.generateMipmaps=!0,i.minFilter=A,i.magFilter=u,i.wrapS=T,i.wrapT=T,i.needsUpdate=!0},[e,t,i]);let C=c?.outline,E=(0,z.useMemo)(()=>C?ot(C,x,S,Q):Oe({width:x,height:S,depth:Q,cornerRadius:Math.min(x,S)*l,cornerSegments:12}),[x,S,l,C]);(0,z.useEffect)(()=>()=>E.dispose(),[E]);let{rig:D}=s(),O=(0,z.useMemo)(()=>new b({vertexShader:st,fragmentShader:ct,uniforms:{uFrontTex:{value:e},uBackTex:{value:t},uBackUvScale:{value:new k(1,1)},uCustomFaces:{value:new k},uFoilMask:{value:i},uTime:{value:0},uRig:{value:0},uKey:{value:new w},uExposure:{value:0},uMode:{value:0},uHoloStrength:{value:0},uShimmerSpeed:{value:0},uRainbowScale:{value:0},uGlintStrength:{value:0},uSparkleStrength:{value:0},uEdgeColor:{value:new F(`#0d1736`)}},transparent:!1}),[]);return(0,z.useLayoutEffect)(()=>{O.uniforms.uRig.value=D.id,O.uniforms.uKey.value.fromArray(D.direction)},[O,D]),(0,z.useEffect)(()=>()=>O.dispose(),[O]),(0,z.useLayoutEffect)(()=>{O.uniforms.uFrontTex.value=e,O.uniforms.uBackTex.value=t,O.uniforms.uCustomFaces.value.set(Number(d),Number(f));let o=t.image,s=o instanceof HTMLImageElement?o.naturalWidth/o.naturalHeight:x/S,[c,l]=r?[1,1]:dt(x/S,s*n);O.uniforms.uBackUvScale.value.set(c*n,C?.92:l),O.uniforms.uFoilMask.value=i,O.uniforms.uExposure.value=g,O.uniforms.uMode.value=a.mode,O.uniforms.uHoloStrength.value=a.holoStrength*p,O.uniforms.uShimmerSpeed.value=a.shimmerSpeed*h,O.uniforms.uRainbowScale.value=a.rainbowScale,O.uniforms.uGlintStrength.value=a.glintStrength*p,O.needsUpdate=!0},[O,e,t,i,a,p,h,g,x,S,d,f,r,n,C]),L((e,t)=>{let n=e.clock.elapsedTime;O.uniforms.uTime.value=n,y.current=m.lerp(y.current,+!!_,1-Math.exp(-t*4)),O.uniforms.uSparkleStrength.value=y.current*.85*p}),(0,$.jsxs)($.Fragment,{children:[(0,$.jsx)(`mesh`,{ref:v,geometry:E,material:O,castShadow:!0,receiveShadow:!0}),_&&(0,$.jsx)(we,{count:56,scale:[x*1.3,S*1.27,.4],size:4.5,speed:.35,opacity:.75,color:`#ffe8b3`,position:[0,0,.0405]})]})}function pt({flipped:e,onRequestFlip:t,drag:n,preset:i,intensity:o,frontUrl:s,backUrl:c,backWidthScale:l,cardSize:u,cornerRadius:d,wallpaperIdleMotion:f}){let p=(0,z.useRef)(null),[m]=(0,z.useState)(()=>new le(e)),[g]=(0,z.useState)(()=>({clip:new h,frustum:new te})),[y]=(0,z.useState)(()=>({ray:new v,plane:new _(new w(0,0,1)),point:new w})),[b,x,S]=H(typeof s==`string`?[c,r.foilMask,s]:[c,r.foilMask]),C=typeof s==`string`?S:s;return L((t,r)=>{let i=p.current;if(!i)return;let a=n.isDragging.current,o=n.targetX.current,s=n.targetY.current;if(n.isHovering.current&&(y.ray.setFromCamera(n.pointer,t.camera),y.ray.ray.intersectPlane(y.plane,y.point))){let e=y.point.x*2/u.width,t=y.point.y*2/u.height;a=Math.abs(e)<=1&&Math.abs(t)<=1,o=-t*.29,s=e*.39}m.update(i,u.height,r,t.clock.elapsedTime,e,a,o,s,f!==!1),i.scale.setScalar(1),i.updateMatrix(),g.clip.multiplyMatrices(t.camera.projectionMatrix,t.camera.matrixWorldInverse).multiply(i.matrix),g.frustum.setFromProjectionMatrix(g.clip);let c=1;for(let e of g.frustum.planes){let t=e.normal,n=(Math.abs(t.x)*u.width+Math.abs(t.y)*u.height+Math.abs(t.z)*Q)/2;c=Math.min(c,(e.constant-.012)/n)}i.scale.setScalar(c)}),(0,$.jsx)(`group`,{ref:p,onDoubleClick:e=>{e.stopPropagation(),t()},children:(0,$.jsx)(ft,{frontTex:C,backTex:b,stretchBack:c===a,backWidthScale:l,cardSize:u,cornerRadius:d,customFront:typeof s!=`string`||s.startsWith(`data:`),customBack:c.startsWith(`data:`),foilMask:x,uniforms:i.uniforms,exposure:o.exposure,foilScale:o.foilScale,speedScale:o.speedScale,sparkles:i.sparkles})})}function mt(){return(0,$.jsxs)(`div`,{className:`exterior-backdrop`,"aria-hidden":`true`,children:[(0,$.jsx)(`div`,{className:`exterior-backdrop__ridge exterior-backdrop__ridge--far`}),(0,$.jsx)(`div`,{className:`exterior-backdrop__ridge exterior-backdrop__ridge--middle`}),(0,$.jsx)(`div`,{className:`exterior-backdrop__ridge exterior-backdrop__ridge--near`})]})}function ht(e,t){let n=document.createElement(`canvas`);n.width=1024,n.height=256;let r=n.getContext(`2d`);r.translate(512,128);let i=t?`#ffbd66`:`#9580ff`,a=t?`#fff2c3`:`#cbdaff`,o=e===`shadow`;r.save(),r.scale(1,o?.14:.25);let s=r.createRadialGradient(0,0,0,0,0,500);s.addColorStop(0,o?`#000000bc`:a+`cd`),s.addColorStop(.38,o?`#00000073`:i+`65`),s.addColorStop(1,o?`#00000000`:i+`00`),r.fillStyle=s,r.fillRect(-500,-500,1e3,1e3),r.restore(),r.strokeStyle=a,r.fillStyle=a,r.shadowColor=i,r.shadowBlur=10,r.lineWidth=3;function c(e,t,n=0){r.beginPath(),r.ellipse(0,0,e,t,n,0,Math.PI*2),r.stroke()}if(e===`rings`)c(415,76),r.globalAlpha=.5,c(355,59);else if(e===`orbit`){r.lineWidth=2;for(let e of[-.16,.16])c(416,58,e),r.beginPath(),r.arc(410,410*e,8,0,2*Math.PI),r.fill();for(let[e,t]of[[-315,-82],[-252,86],[116,-38]]){r.beginPath(),r.moveTo(e,t-19);for(let[n,i]of[[4,-4],[17,0],[4,4],[0,19],[-4,4],[-17,0],[-4,-4]])r.lineTo(e+n,t+i);r.fill()}}else if(e===`crest`){c(430,100),r.setLineDash([9,10]),c(466,112),r.setLineDash([]);for(let e of[0,Math.PI/4]){r.beginPath();for(let t=0;t<4;t++){let n=e+t*Math.PI/2;r.lineTo(430*Math.cos(n),100*Math.sin(n))}r.closePath(),r.stroke()}}let l=new N(n);return l.colorSpace=M,l}function gt({style:e,size:t,exterior:n}){let r=(0,z.useMemo)(()=>ht(e,n),[e,n]);(0,z.useEffect)(()=>()=>r.dispose(),[r]);let i=t.width*1.24;return(0,$.jsx)(`sprite`,{position:[0,-t.height/2-.1,0],scale:[i,Math.min(i*.22,.23),1],children:(0,$.jsx)(`spriteMaterial`,{map:r,transparent:!0,depthWrite:!1,toneMapped:!1})})}var _t=[[0,-1],[.96,-1],[1,-.86],[1,-.64],[.97,-.56],[.97,-.43],[.99,-.39],[.99,-.18],[.95,0],[0,0]].map(([e,t])=>new k(e,t));function vt({width:e,height:t}){let n=Math.max(e*.64,t*.34),r=Math.min(.14,n*.21),i=Math.max(.1,t*.11);return{radius:n,thickness:r,gap:i,drop:i+r}}function yt({size:e,exterior:t}){let{radius:n,thickness:r,gap:i}=vt(e),a=t?`#e3ae63`:`#ac9afa`;return(0,$.jsxs)(`group`,{position:[0,-e.height/2-i,0],children:[(0,$.jsxs)(`group`,{scale:[n,r,n*.68],children:[(0,$.jsxs)(`mesh`,{receiveShadow:!0,children:[(0,$.jsx)(`latheGeometry`,{args:[_t,96]}),(0,$.jsx)(`meshStandardMaterial`,{color:t?`#66534a`:`#404153`,roughness:.46,metalness:.32})]}),(0,$.jsxs)(`mesh`,{position:[0,-.49,0],children:[(0,$.jsx)(`cylinderGeometry`,{args:[.975,.975,.12,96,1,!0]}),(0,$.jsx)(`meshBasicMaterial`,{color:a})]}),(0,$.jsxs)(`mesh`,{rotation:[-Math.PI/2,0,0],position:[0,.005,0],children:[(0,$.jsx)(`ringGeometry`,{args:[.875,.89,96]}),(0,$.jsx)(`meshBasicMaterial`,{color:a})]})]}),(0,$.jsx)(ve,{position:[0,.002,0],width:n*1.65,height:n,opacity:.8,blur:2.5,far:e.height+i,resolution:256})]})}function bt({width:e,height:t,exterior:n,stand:r}){let i=I(e=>e.camera),a=I(e=>e.size);return(0,z.useLayoutEffect)(()=>{if(!(i instanceof l))return;let o=a.width/Math.max(a.height,1),s=m.degToRad(i.fov/2),c=vt({width:e,height:t}),u=r===`solid`,d=r&&r!==`none`&&!u,f=u?c.radius:0,p=u?c.drop:d?.22:0,h=Math.max(e*(d?.62:.5),f)+.12,g=(t+p)/2+.08,_=Math.max(g,h/Math.max(o,.01)),v=Math.max(3.2,_/Math.tan(s)+f*.75),y=(d?Math.min(t*.095,.14):0)-p/2-(u?c.gap*.25:0);i.position.set(0,y+(n?v*.16:u?v*.05:0),v),i.lookAt(0,y,0),i.updateMatrixWorld()},[i,a.width,a.height,e,t,n,r]),null}function xt({flipped:e,onRequestFlip:t,drag:n,preset:r,intensity:a,frontUrl:o,backUrl:s,backWidthScale:l,cardSize:u,cornerRadius:d,exterior:f,stand:p,wallpaperIdleMotion:m,loadingLabel:h}){let g=me(e=>e.active),{t:_}=i();return(0,$.jsxs)($.Fragment,{children:[f&&(0,$.jsx)(mt,{}),(0,$.jsxs)(se,{shadows:!0,gl:{antialias:!0,alpha:!0,powerPreference:`high-performance`},camera:{position:[0,0,3.2],fov:32,near:.1,far:50},children:[(0,$.jsx)(bt,{...u,exterior:f,stand:p}),(0,$.jsx)(`ambientLight`,{intensity:.48}),(0,$.jsx)(`directionalLight`,{position:[2.8,3.2,4],intensity:1.35,color:f?`#ffe0b8`:`#ffffff`}),(0,$.jsx)(`directionalLight`,{position:[-3,1.5,-2],intensity:.65,color:`#9bb6ff`}),(0,$.jsx)(we,{count:24,scale:[3.2,3.6,.4],size:2.4,speed:.18,opacity:.22,color:f?`#ffd29a`:`#bcd1ff`,position:[0,0,-.6]}),(0,$.jsxs)(z.Suspense,{fallback:null,children:[p===`solid`&&typeof o==`string`&&(0,$.jsx)(oe,{files:`/3djs/hdri/studio_small_03_1k.hdr`,environmentIntensity:.45}),(0,$.jsx)(pt,{flipped:e,onRequestFlip:t,drag:n,preset:r,intensity:a,frontUrl:o,backUrl:s,backWidthScale:l,cardSize:u,cornerRadius:d,wallpaperIdleMotion:m})]}),p===`solid`?(0,$.jsx)(yt,{size:u,exterior:f}):p===`none`?null:p?(0,$.jsx)(gt,{style:p,size:u,exterior:f}):(0,$.jsx)(ve,{position:[0,-.92,0],opacity:.72,scale:4,blur:2.6,far:1.6,resolution:1024,color:`#000000`})]}),(0,$.jsx)(c,{active:g||!!h,label:h??_(`正在加载卡牌`)})]})}function St({hostRef:e,mouseHover:t=!1,onTouchTap:n,sensitivity:r=.0055,maxX:i=.55,maxY:a=.7}){let o=(0,z.useRef)(0),s=(0,z.useRef)(0),c=(0,z.useRef)(!1),l=(0,z.useRef)(!1),u=(0,z.useRef)(new k);return(0,z.useEffect)(()=>{let d=e.current;if(!d)return;let f=null,p=0,h=0,g=!1,_=0,v=0,y=0,b=e=>{if(f!==null){g=!1;return}if(!(!e.isPrimary||e.button!==0||t&&e.pointerType===`mouse`)&&!(e.target instanceof Element&&e.target.closest(`button`))){g=!!n&&e.pointerType===`touch`,_=e.timeStamp,f=e.pointerId,l.current=!1,c.current=!0;try{d.setPointerCapture(e.pointerId)}catch{}p=e.clientX,h=e.clientY,v=o.current,y=s.current,d.style.cursor=`grabbing`}},x=e=>{if(t&&e.pointerType===`mouse`&&f===null){let t=d.getBoundingClientRect();if(!t.width||!t.height)return;let n=(e.clientX-t.left)/t.width*2-1,r=(e.clientY-t.top)/t.height*2-1;u.current.set(n,-r),l.current=!0;return}if(!c.current||e.pointerId!==f)return;let n=e.clientX-p,_=e.clientY-h;if(g){if(Math.hypot(n,_)<=10)return;g=!1}o.current=m.clamp(v+_*r,-i,i),s.current=m.clamp(y+n*r,-a,a)},S=e=>{if(e.pointerId!==f)return;let r=g&&e.type===`pointerup`&&e.timeStamp-_<=350&&Math.hypot(e.clientX-p,e.clientY-h)<=10;g=!1,c.current=!1,f=null;try{d.releasePointerCapture(e.pointerId)}catch{}d.style.cursor=t?``:`grab`,r&&n?.()},C=e=>{e.pointerType===`mouse`&&(l.current=!1)};d.style.cursor=t?``:`grab`;let w=()=>{l.current=!1};return window.addEventListener(`blur`,w),d.addEventListener(`pointerdown`,b),d.addEventListener(`pointermove`,x),d.addEventListener(`pointerleave`,C),d.addEventListener(`pointercancel`,C),d.addEventListener(`pointerup`,S),d.addEventListener(`pointercancel`,S),d.addEventListener(`lostpointercapture`,S),()=>{window.removeEventListener(`blur`,w),d.removeEventListener(`pointerdown`,b),d.removeEventListener(`pointermove`,x),d.removeEventListener(`pointerleave`,C),d.removeEventListener(`pointercancel`,C),d.removeEventListener(`pointerup`,S),d.removeEventListener(`pointercancel`,S),d.removeEventListener(`lostpointercapture`,S),c.current=!1,d.style.cursor=``,l.current=!1}},[e,t,n,r,i,a]),{targetX:o,targetY:s,isDragging:c,isHovering:l,pointer:u.current}}export{at as a,ut as i,xt as n,Te as o,Z as r,St as t};