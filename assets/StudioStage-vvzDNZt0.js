import{at as e,c as t,ct as n,dt as r,h as i,it as a,j as o,m as s,ot as c,p as l,x as u}from"./index-spCRV25_.js";var d={name:`maximize-2`,size:24,node:[[`path`,{d:`M15 3h6v6`,key:`1q9fwt`}],[`path`,{d:`m21 3-7 7`,key:`1l2asr`}],[`path`,{d:`m3 21 7-7`,key:`tjx5ai`}],[`path`,{d:`M9 21H3v-6`,key:`wtvkvv`}]]};d.node;var f=u(d),p={name:`minimize-2`,size:24,node:[[`path`,{d:`m14 10 7-7`,key:`oa77jy`}],[`path`,{d:`M20 10h-6V4`,key:`mjg0md`}],[`path`,{d:`m3 21 7-7`,key:`tjx5ai`}],[`path`,{d:`M4 14h6v6`,key:`rmj7iw`}]]};p.node;var m=u(p),h={name:`minus`,size:24,node:[[`path`,{d:`M5 12h14`,key:`1ays0h`}]]};h.node;var g=u(h),_={name:`panel-right-open`,size:24,node:[[`rect`,{width:`18`,height:`18`,x:`3`,y:`3`,rx:`2`,key:`afitv7`}],[`path`,{d:`M15 3v18`,key:`14nvp0`}],[`path`,{d:`m10 15-3-3 3-3`,key:`1pgupc`}]]};_.node;var v=u(_),y={name:`panel-right-close`,size:24,node:[[`rect`,{width:`18`,height:`18`,x:`3`,y:`3`,rx:`2`,key:`afitv7`}],[`path`,{d:`M15 3v18`,key:`14nvp0`}],[`path`,{d:`m8 9 3 3-3 3`,key:`12hl5m`}]]};y.node;var b=u(y),x={name:`plus`,size:24,node:[[`path`,{d:`M5 12h14`,key:`1ays0h`}],[`path`,{d:`M12 5v14`,key:`s699le`}]]};x.node;var S=u(x),C={name:`rotate-ccw`,size:24,node:[[`path`,{d:`M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8`,key:`1357e3`}],[`path`,{d:`M3 3v5h5`,key:`1xhq8a`}]]};C.node;var w=u(C),T={name:`scan`,size:24,node:[[`path`,{d:`M3 7V5a2 2 0 0 1 2-2h2`,key:`aa7l1z`}],[`path`,{d:`M17 3h2a2 2 0 0 1 2 2v2`,key:`4qcy5o`}],[`path`,{d:`M21 17v2a2 2 0 0 1-2 2h-2`,key:`6vwrx8`}],[`path`,{d:`M7 21H5a2 2 0 0 1-2-2v-2`,key:`ioqczr`}]]};T.node;var E=u(T),D={name:`square-axis-dashed-vertical`,size:24,node:[[`path`,{d:`M12 14v2`,key:`8jcxud`}],[`path`,{d:`M12 20v2`,key:`1lh1kg`}],[`path`,{d:`M12 2v2`,key:`tus03m`}],[`path`,{d:`M12 8v2`,key:`1woqiv`}],[`path`,{d:`M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3`,key:`saxlbk`}],[`path`,{d:`M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3`,key:`l2me9w`}]],aliases:[`flip-horizontal`,`square-centerline-dashed-horizontal`]};D.node;var O=u(D),k={intensity:1,viewAngle:1,lightResponse:1,maskThreshold:.02},A=`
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
`,j=[`哑光`,`亮膜`,`镭射`,`烫金`],M=`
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
`,N=r(c(),1),P={none:`无底座`,shadow:`纯投影`,glow:`悬浮光晕`,rings:`双层光环`,orbit:`星轨`,crest:`几何纹章`,solid:`立体底座`},F=r(n(),1),I=e();function L({sidebar:e,title:n,children:r,stand:c,onStandChange:u,defaultZoom:d=90,flipped:p,onFlip:h}){let{t:_,locale:y}=a(),x=(0,F.useRef)(null),[C,T]=(0,F.useState)(d),[D,O]=(0,F.useState)(100),[k,A]=(0,F.useState)(!1),[j,M]=(0,F.useState)(!1),[L,z]=(0,F.useState)(!1),B=j||k?D:C,V=j||k?O:T;(0,F.useEffect)(()=>{let e=x.current;function t(){M(document.fullscreenElement===e)}return document.addEventListener(`fullscreenchange`,t),()=>document.removeEventListener(`fullscreenchange`,t)},[]);async function H(){let e=x.current;if(e){if(document.fullscreenElement===e){await document.exitFullscreen();return}O(100);try{await e.requestFullscreen()}catch{A(e=>!e)}}}(0,F.useEffect)(()=>{if(!k)return;let e=e=>{e.key===`Escape`&&!document.fullscreenElement&&A(!1)};return window.addEventListener(`keydown`,e),()=>window.removeEventListener(`keydown`,e)},[k]);function U(){if(j)return H();k||O(100),A(!k)}let W=(0,I.jsx)(t,{variant:`ghost`,size:`icon`,className:`preview-expand`,title:_(j?`退出全屏`:k?`退出预览`:`展开预览`),"aria-pressed":k||j,onClick:U,children:k||j?(0,I.jsx)(m,{}):(0,I.jsx)(f,{})}),G=(0,I.jsxs)(`div`,{className:`preview-tools`,role:`group`,"aria-label":_(`显示比例`),children:[(0,I.jsx)(t,{variant:`ghost`,size:`icon`,title:_(`缩小`),disabled:B<=50,onClick:()=>V(Math.max(50,B-10)),children:(0,I.jsx)(g,{})}),(0,I.jsxs)(`output`,{children:[B,`%`]}),(0,I.jsx)(t,{variant:`ghost`,size:`icon`,title:_(`放大`),disabled:B>=200,onClick:()=>V(Math.min(200,B+10)),children:(0,I.jsx)(S,{})}),(0,I.jsx)(t,{variant:`ghost`,size:`icon`,title:_(j?`退出全屏`:`全屏展示`),"aria-label":_(j?`退出全屏`:`全屏展示`),"aria-pressed":j,onClick:H,children:(0,I.jsx)(E,{})}),(0,I.jsx)(t,{variant:`ghost`,size:`icon`,title:_(`重置视图`),onClick:()=>V(j||k?100:d),children:(0,I.jsx)(w,{})}),!k&&!j&&W,u&&(0,I.jsxs)(o,{className:`stand-picker`,children:[(0,I.jsx)(`span`,{children:_(`底座`)}),(0,I.jsx)(l,{"aria-label":_(`底座`),value:c??`none`,onValueChange:e=>u(e),children:Object.entries(P).map(([e,t])=>(0,I.jsx)(s,{value:e,children:_(t)},e))})]})]});return(0,I.jsxs)(`div`,{ref:x,className:k?`preview-frame is-expanded`:`preview-frame`,children:[(0,I.jsx)(`div`,{className:`preview-content origin-center`,style:{scale:B/100},children:r}),(0,I.jsxs)(`div`,{className:`preview-caption`,children:[(0,I.jsx)(i,{size:18}),_(n)]}),(j||k)&&W,e&&(0,N.createPortal)(G,e),!j&&!k&&(0,I.jsx)(t,{variant:`ghost`,size:`icon`,type:`button`,className:`panel-toggle absolute top-2 right-2 z-10 size-8 cursor-pointer rounded border border-solid border-studio-line bg-studio-panel text-studio-muted hover:text-studio-accent max-[720px]:size-11`,"aria-label":y===`en`?`Parameter panel`:`参数面板`,"aria-expanded":!L,onClick:()=>z(e=>!e),children:L?(0,I.jsx)(v,{}):(0,I.jsx)(b,{})}),h&&(0,I.jsx)(R,{flipped:!!p,onFlip:h})]})}function R({flipped:e,onFlip:n}){let{t:r}=a(),[i,o]=(0,F.useState)(),s=(0,F.useRef)(null),c=(0,F.useRef)(!1),l=r(e?`显示正面`:`翻看背面`);return(0,I.jsx)(t,{variant:`ghost`,size:`icon`,type:`button`,className:`flip-toggle`,title:l,"aria-label":l,"aria-pressed":e,style:i&&{left:`clamp(30px, `+i.x+`%, 100% - 30px)`,top:`clamp(30px, `+i.y+`%, 100% - 30px)`},onPointerDown:e=>{if(!e.isPrimary||e.button!==0)return;let t=e.currentTarget.getBoundingClientRect();c.current=!1,s.current={id:e.pointerId,x:e.clientX,y:e.clientY,dx:t.left+t.width/2-e.clientX,dy:t.top+t.height/2-e.clientY},e.currentTarget.setPointerCapture(e.pointerId)},onPointerMove:e=>{let t=s.current;if(!t||t.id!==e.pointerId||!c.current&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<5)return;c.current=!0;let n=e.currentTarget.parentElement.getBoundingClientRect(),r=(e,t)=>100*Math.max(30,Math.min(t-30,e))/t;o({x:r(e.clientX+t.dx-n.left,n.width),y:r(e.clientY+t.dy-n.top,n.height)})},onLostPointerCapture:()=>{s.current=null},onClick:e=>{(!c.current||e.detail===0)&&n()},children:(0,I.jsx)(O,{})})}export{A as a,g as c,M as i,f as l,k as n,w as o,j as r,S as s,L as t};