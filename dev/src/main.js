'use strict';
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,FONT='"Dela Gothic One","M PLUS Rounded 1c",sans-serif';
let mode='menu',view='home',paused=false,touched=false,tapShoot=false;
let cfg={slots:[{c:0,r:'you'},{c:1,r:'cpu'},{c:7,r:'off'},{c:10,r:'off'},{c:3,r:'off'},{c:4,r:'off'},{c:5,r:'off'},{c:6,r:'off'}],stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1,team:0,stm:1,mode:0,mute:false,lock:true,kd:0,pn:0,gq:0,qa:0,vb:70,vs:70,fill:0,pub:1,name:'ぴよ'+Math.floor(R(10,99))};
try{const s=JSON.parse(localStorage.getItem('fugupiyoDX'));if(s&&s.slots&&(s.slots.length===4||s.slots.length===8)){if(s.slots.length===4)s.slots.push(...cfg.slots.slice(4)); /* 4匹までだったころの保存 */if(s.kb)Object.assign(cfg,s);else Object.assign(cfg,{slots:s.slots,mute:s.mute,name:s.name});cfg.stage=cfg.stage===1?1:0}}catch(e){}
if(cfg.pf){cfg.pn=[0,4,8][cfg.pf]||0}delete cfg.pf; // 前の「足りない分をCPUで」の保存を、人数になおす
// 保存がこわれていても、かならず始まるように、選べる値だけを通す
for(const[k,L,d]of[['rule',[0,1],0],['stock',[1,2,3,4,5],3],['time',[1,2,3,5],2],['rate',[0,1],1],['kb',[.8,1,1.25],1],['uc',[0,1],1],['lv',[0,1,2],1],['pn',[0,1,2,3,4,5,6,7,8],0]])if(!L.includes(cfg[k]))cfg[k]=d;
if(typeof cfg.name!=='string'||!cfg.name)cfg.name='ぴよ'+Math.floor(R(10,99));cfg.slots=cfg.slots.map((s,i)=>s&&typeof s==='object'?s:{c:-1,r:i?'cpu':'you'});
cfg.qa=0;cfg.stm=[1,2,3].includes(cfg.stm)?cfg.stm:1;cfg.vp=[3,5,7,10].includes(cfg.vp)?cfg.vp:5;cfg.mode=[0,1,2,3,4].includes(cfg.mode)?cfg.mode:0;cfg.team=[0,1,2,3].includes(cfg.team)?cfg.team:0;
for(const k of['vb','vs'])cfg[k]=typeof cfg[k]==='number'&&cfg[k]>=0&&cfg[k]<=100?cfg[k]:70;
cfg.fill=Number.isInteger(cfg.fill)&&cfg.fill>0&&cfg.fill<9?cfg.fill:0;cfg.pub=cfg.pub===0?0:1;cfg.slots.forEach((s,i)=>{s.c=Number.isInteger(s.c)&&s.c>=-1&&s.c<CH.length?s.c:-1;s.r=i?(s.r==='off'?'off':'cpu'):(s.r==='cpu'?'cpu':'you')});
const rnd=c=>c<0?Math.floor(Math.random()*CH.length):c;
const rules=()=>({stage:cfg.stage,rule:cfg.rule,stock:cfg.stock,time:cfg.time,rate:cfg.rate,kb:cfg.kb,uc:cfg.uc,lv:cfg.lv,team:cfg.team,stm:cfg.stm,vp:cfg.vp,mode:cfg.mode});
const save=()=>{try{localStorage.setItem('fugupiyoDX',JSON.stringify(cfg))}catch(e){}};
// ---------- 3D ----------
const gl=$('gl'),ov=$('ov'),cx=ov.getContext('2d');let rd;
try{rd=new THREE.WebGLRenderer({canvas:gl,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){document.body.classList.add('no3d');$('menu').hidden=true;$('title').querySelector('h1').textContent='3Dを表示できません';const p=document.createElement('p');p.textContent='このゲームは3Dの表示が必要です。ChromeやSafariなどのブラウザを新しくして、開き直してください。LINEやXの中で開いたときは、「ブラウザで開く」を選んでください。パソコンでは、ブラウザの設定で「グラフィック アクセラレーション（ハードウェア アクセラレーション）」をオンにすると直ることがあります。';$('title').append(p);throw e}
rd.outputEncoding=THREE.sRGBEncoding;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFShadowMap;
const cam=new THREE.PerspectiveCamera(32,1,50,14000);
function lights(s,shadow){s.add(new THREE.HemisphereLight('#ffffff','#9fc4d8',.78));const d=new THREE.DirectionalLight('#fff3d8',1.05);d.position.set(-420,1100,820);if(shadow){d.castShadow=true;d.shadow.mapSize.set(1536,1536);Object.assign(d.shadow.camera,{left:-1150,right:1150,top:900,bottom:-600,near:100,far:3200});d.shadow.bias=-.0006;d.shadow.normalBias=1.5}s.add(d)}
// 顔アイコン
const FACE=CH.map((_,i)=>i);{const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1,10,900);lights(s);const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.outputEncoding=THREE.sRGBEncoding;pr.setSize(256,256,false);c.position.set(0,34,196);c.lookAt(0,5,0);CH.forEach((_,i)=>{const g=animal(i);g.rotation.y=.5;const q=TALL[i]||0;if(q>18){g.scale.setScalar(.84);g.position.y=-7}s.add(g);pr.render(s,c);FACE[i]=new Image();FACE[i].src=pr.domElement.toDataURL();s.remove(g)});pr.dispose();pr.forceContextLoss()}
// 大きく見せるときの顔(対戦カードと結果画面)。試合が始まるときに、出るキャラの分だけ作る
const BIGF=new Map(),bigOf=c=>{const m=BIGF.get(c);return m&&m.complete&&m.naturalWidth?m:FACE[c]};
// 足場を通りぬけるうんち(ホラガイ、モグラ)は、足場の中にいる間も見えるように、少し手前にあることにして描く(前は、かくれて消えたように見えた)
const FRONT=new WeakMap(),front=g=>g.traverse(o=>{const m=o.material;if(!m||m.isShaderMaterial)return;let f=FRONT.get(m);if(!f){f=m.clone();const b=m.onBeforeCompile;f.onBeforeCompile=(h,r)=>{b.call(m,h,r);h.vertexShader=h.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z-=.025*gl_Position.w;')};f.customProgramCacheKey=()=>'front'+b;FRONT.set(m,f)}o.material=f});
function bigMake(L){L=[...new Set(L)].filter(c=>!BIGF.has(c));if(!L.length)return;try{const s=new THREE.Scene(),cm=new THREE.PerspectiveCamera(24,1,10,900);lights(s);const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.outputEncoding=THREE.sRGBEncoding;pr.setSize(560,560,false);cm.position.set(0,34,196);cm.lookAt(0,5,0);
  for(const c of L){const g=animal(c);g.rotation.y=.5;if((TALL[c]||0)>18){g.scale.setScalar(.84);g.position.y=-7}s.add(g);pr.render(s,cm);const m=new Image();m.src=pr.domElement.toDataURL();BIGF.set(c,m);s.remove(g);g.traverse(o=>{if(o.geometry&&!KEEP.has(o.geometry))o.geometry.dispose()})}pr.dispose();pr.forceContextLoss()}catch(e){}
 while(BIGF.size>24)BIGF.delete(BIGF.keys().next().value)}
// ---------- タイトルの絵 ----------  本物の3Dモデルを、ポーズをつけて1枚の絵に描く。集合絵の後ろの動物は、開くたびにかわる(castOf)
// デカいキャラは、絵の中でも本当にデカく出す(ユーザーの希望)。数字は、ふつうのキャラの何倍か
const ARTB={'アルゼンチノサウルス':2.5,'メガロドン':1.75,'クジラ':1.6,'アーケロン':1.5,'サルコスクス':1.45,'マンモス':1.45,'ゾウ':1.4,'きょうりゅう':1.35,'セイウチ':1.35,'キリン':1.25,'カバ':1.25,'サイ':1.25,'ゴリラ':1.15,'くま':1.15};
// 集合絵の後ろの動物: 全員の中からくじ引き。ロゴの右には、半分の確率で、とてもデカいキャラが1匹だけドーンと立つ(ほかのときは2匹)
function castOf(no){const P=CH.map((_,i)=>i).filter(i=>!no.includes(i)).sort(()=>Math.random()-.5),big=c=>ARTB[CH[c].n]||1,T_=P.filter(c=>big(c)>=1.4),L=[];const take=c=>{P.splice(P.indexOf(c),1);return c};
 if(T_.length&&Math.random()<.5){const c=take(T_[0]);L.push({c,t:1});if(big(c)<2)L.push({c:take(P.find(c=>big(c)<1.2)),x:262,top:287,q:1.75,z:-80,a:-.5,b:-.25,g:-.35})}else{const S=P.filter(c=>big(c)<1.2);L.push({c:take(S[0]),x:250,top:287,q:1.75,z:-80,a:-.5,b:-.25,g:-.35},{c:take(S[1]),x:283,top:146,q:1.85,z:-60,a:-.6,b:-.1,g:-.25})}
 // [x, 頭のてっぺんの高さの上限, 大きさ, z, 向き, かたむき]。頭は、ロゴの下にちょうど入る
 for(const[x,top,q,z,a,g]of[[-292,34,2,-90,1,.25],[-196,38,2.1,-170,.6,.12],[-84,42,2.2,-210,.3,-.06],[18,46,2.2,-190,0,.08],[122,62,2.2,-210,-.3,-.1],[226,46,2.1,-140,-.6,-.2],[-300,-72,2,-60,1,.15],[300,-64,2,-60,-.9,-.2]])if(!(L[0].t&&big(L[0].c)<2&&x>100&&x<250))L.push({c:take(P[0]),x,top,q,z,a,b:-.08,g});return L}
// 1つの絵: L は [キャラ, x, y, z, 大きさ, 左右の向き, 前後のかたむき, 横のかたむき] か、castOf の {c, x, top, …}。'u' は飛んでいくうんち
function artShots(J){const out=[];try{const s=new THREE.Scene();s.add(new THREE.HemisphereLight('#ffffff','#b9a9a4',.8));const d=new THREE.DirectionalLight('#fff6e4',1.15);d.position.set(-300,620,700);s.add(d);
  const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.outputEncoding=THREE.sRGBEncoding;
  for(const{w,h,L,fov=30,at=[0,0]}of J){pr.setSize(w,h,false);const c=new THREE.PerspectiveCamera(fov,w/h,10,4000),D=300/Math.tan(fov*Math.PI/360);c.position.set(at[0],at[1]+40,D);c.lookAt(at[0],at[1],0);const gs=[];
   for(const e of L){let o;if(Array.isArray(e)){const[k,x,y,z,q,a=0,b=0,g=0]=e;o=k==='u'?poo('#f08a1d'):animal(k);o.scale.setScalar(k==='u'?q*30:q);o.position.set(x,y,z);o.rotation.set(b,a,g,'ZXY')}
    else{const k=ARTB[CH[e.c].n]||1,bx=new THREE.Box3();o=animal(e.c);const fit=(q,a,b,g)=>{o.scale.setScalar(q);o.rotation.set(b,a,g,'ZXY');o.position.set(0,0,0);o.updateMatrixWorld(true);bx.makeEmpty();o.traverse(m=>{if(m.isMesh&&m.visible)bx.expandByObject(m)})}; // 体の大きさを測って、頭のてっぺんを決めた高さに合わせる
     if(e.t){const Z_=-430,d=(D-Z_)/D;if(k>2){fit(1,-.5,-.04,-.05);fit(400/(bx.max.y-bx.min.y)*d,-.5,-.04,-.05);o.position.set(262*d,264*d-bx.max.y,Z_)} // 首の長いのは、ロゴの右の上まで
      else{const q=2.5*k;fit(q*d,-.45,-.06,-.06);o.position.set(224*d,(122-27*q)*d,Z_)}} // 丸いのは、「よ」の下から顔をドーンと出す(前の2匹は出さない)
     else{fit(e.q*(1+(k-1)*.75),e.a,e.b,e.g);const d=(D-e.z)/D;o.position.set(e.x*d,e.top*d-bx.max.y,e.z)}}
    s.add(o);gs.push(o)}
   pr.render(s,c);const m=new Image();m.alt='';m.src=pr.domElement.toDataURL();out.push(m);for(const o of gs){s.remove(o);o.traverse(e=>{if(e.geometry&&!KEEP.has(e.geometry))e.geometry.dispose()})}}
  pr.dispose();pr.forceContextLoss()}catch(e){}return out}
// 登場: カウントダウンの間に、1匹ずつポンと出てくる(0=まだ出ていない、1=出た)
const entOf=i=>{if(mode!=='play'||calm||W.cd<=50)return 1;const x=(124-W.cd-i*5)/10;return x<=0?0:x>=1?1:1+2.7*(x-1)**3+1.7*(x-1)**2};
const sc=new THREE.Scene();lights(sc,true);const HL=sc.children.find(o=>o.isHemisphereLight),DL=sc.children.find(o=>o.isDirectionalLight);sc.add(DL.target);
// ---------- 背景 ----------  終点=宇宙、戦場=夕焼けの空
// 背景から浮かせるための、うしろの光
const HG=new THREE.PlaneGeometry(1,1),HM_={},halo=(p,c,s,o)=>{const k=c+o,m=new THREE.Mesh(HG,HM_[k]||(HM_[k]=new THREE.MeshBasicMaterial({map:glowT,color:lin(c),transparent:true,opacity:o,depthWrite:false,fog:false})));m.scale.set(s,s,1);m.position.z=-34;p.add(m);return m};
const lin=c=>new THREE.Color(c).convertSRGBToLinear();
const grad=st=>tex(16,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);st.forEach(([p,c])=>q.addColorStop(p,c));g.fillStyle=q;g.fillRect(0,0,w,h)});
const glowT=tex(256,256,(g)=>{const q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.5)');q.addColorStop(.6,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256)});
const glow=(p,c,x,y,z,w,h,o=1,rz=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:glowT,color:lin(c),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(x,y,z);m.rotation.z=rz;p.add(m);return m};
let rs=7;const RN=(a,b)=>{rs=(rs*16807)%2147483647;return a+(b-a)*rs/2147483647};
// 空の絵: 試合の始めに1回だけ、画面と同じ細かさで描いて使い回す(ぼけず、毎フレームの重さもない)。mode 0=宇宙(星雲/惑星の夜明け) 1=空(夕焼け/夜/朝/昼)
const SKY=(()=>{const rt=new THREE.WebGLRenderTarget(16,9,{depthBuffer:false,stencilBuffer:false});rt.texture.encoding=THREE.sRGBEncoding;const sc2=new THREE.Scene(),c2=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const U={T:{value:0},A:{value:1.78},W:{value:new THREE.Vector4(1,0,0,0)}},V_='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',N_=`precision highp float;varying vec2 v;uniform float T,A;uniform vec4 W;
 float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 vec3 dz(vec3 c){float l=dot(c,vec3(.3,.6,.1));return mix(vec3(l),c,.86)+(h(gl_FragCoord.xy)-.5)/170.;}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
 const F=[N_+`void main(){vec2 p=(v-.5)*vec2(A,1.);vec3 c=vec3(.025,.015,.07);float r=length(p),a=atan(p.y,p.x);
  if(W.x>.01){vec2 q=p-vec2(-.12,.1);q=mat2(.86,.5,-.5,.86)*q;q.y*=1.9;float d=length(q),sp=atan(q.y,q.x)+log(d+.02)*2.6-T*.05;float arm=pow(.5+.5*cos(sp*2.),1.6);float f=fbm(q*4.+T*.012),g=fbm(p*2.2-vec2(T*.008,3.));
   vec3 k=mix(vec3(.10,.07,.42),vec3(.62,.12,.62),smoothstep(.35,.75,g))*(.35+g*.9);k+=vec3(.95,.45,.85)*arm*f*exp(-d*2.6)*1.15;k+=vec3(.35,.6,1.)*arm*exp(-abs(d-.42)*5.)*f*.7;k+=vec3(1.,.86,.66)*exp(-d*9.)*.8;k*=.55+.6*fbm(p*3.+7.);c+=k*W.x*.5;}
  if(W.z>.01){vec2 o=vec2(.1,-1.3);float d=length(p-o)-1.36;vec3 k=vec3(.03,.05,.16)+vec3(.12,.1,.32)*fbm(p*2.5+T*.01);float sun=exp(-length((p-vec2(.3,.06))*vec2(.8,1.7))*4.2);
   k+=vec3(.2,.5,1.)*exp(-max(d,0.)*7.)*.75;k+=vec3(1.,.55,.2)*exp(-max(d,0.)*16.)*(.3+sun*.8);k+=vec3(1.,.82,.55)*sun*.45;if(d<0.){float l=fbm((p-o)*9.);k=vec3(.02,.05,.12)+vec3(.05,.16,.3)*l+vec3(1.,.6,.25)*exp(d*26.)*(.4+sun);}c+=k*W.z;}
  c*=1.-.35*r*r;gl_FragColor=vec4(dz(c),1.);}`,
 N_+`vec3 S(vec3 t,vec3 m,vec3 b,float y){return mix(mix(b,m,smoothstep(.22,.5,y)),t,smoothstep(.46,1.,y));}
 void main(){vec2 p=(v-.5)*vec2(A,1.);float y=v.y;vec3 c=S(vec3(.15,.24,.55),vec3(.88,.45,.52),vec3(1.,.76,.48),y)*W.x+S(vec3(.02,.03,.13),vec3(.10,.13,.38),vec3(.27,.23,.52),y)*W.y+S(vec3(.22,.38,.75),vec3(.95,.62,.68),vec3(1.,.87,.66),y)*W.z+S(vec3(.12,.38,.85),vec3(.42,.70,.97),vec3(.84,.94,1.),y)*W.w;
  vec2 q=vec2(p.x*1.5+T*.012,(y-.3)*3.4);float f=fbm(q*vec2(1.1,2.2)+fbm(q*1.7+T*.01)*.9),k=smoothstep(.48,.8,f)*smoothstep(.36,.62,y);float e=smoothstep(.48,.8,fbm((q+vec2(.05,.12))*vec2(1.1,2.2)+fbm(q*1.7+T*.01)*.9));
  vec3 lit=vec3(1.,.72,.55)*W.x+vec3(.24,.28,.55)*W.y+vec3(1.,.86,.82)*W.z+vec3(1.)*W.w,sh=vec3(.52,.3,.5)*W.x+vec3(.07,.08,.24)*W.y+vec3(.72,.55,.72)*W.z+vec3(.72,.82,.95)*W.w;c=mix(c,mix(lit,sh,e),k*.8);
  if(W.y>.01){vec2 u0=vec2(v.x*A,v.y)*150.,g=floor(u0);float s=step(.988,h(g+3.))*smoothstep(.22,.06,length(fract(u0)-.5))*(.3+.7*h(g+9.));c+=vec3(.8,.88,1.)*s*(1.-k)*smoothstep(.4,.7,y)*W.y;float b=fbm(vec2(p.x*2.2+T*.03,1.)),u=y-.66-b*.18;c+=mix(vec3(.1,.9,.6),vec3(.5,.3,1.),clamp(u*5.,0.,1.))*exp(-abs(u)*9.)*(.35+.65*n(vec2(p.x*22.+T*.4,2.)))*.2*W.y;}
  gl_FragColor=vec4(dz(c),1.);}`].map(f=>new THREE.ShaderMaterial({uniforms:U,vertexShader:V_,fragmentShader:f,depthTest:false,depthWrite:false})),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),F[0]);q.frustumCulled=false;sc2.add(q);let key='';
 return{tex:rt.texture,reset(){key=''},draw(m,w){const k=rd.getPixelRatio(),X=Math.min(2560,Math.round(VW*k)),Y=Math.round(X*VH/Math.max(1,VW)),q2=[m,w,X,Y].join();if(key===q2)return;key=q2;rt.setSize(X,Y);q.material=F[m];U.T.value=20;U.A.value=X/Math.max(1,Y);U.W.value.set(...w);rd.setRenderTarget(rt);rd.render(sc2,c2);rd.setRenderTarget(null)}}})();
let sky=[1,0,0,0]; // この試合の景色
const ENV=[()=>{ // 宇宙
  const g=new THREE.Group(),N=520,p=new Float32Array(N*3),c=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=RN(-6500,6500);p[i*3+1]=RN(-3200,3800);p[i*3+2]=RN(-7600,-3500);const k=RN(.35,1),h=RN(0,1);c[i*3]=k*(h>.8?1:.75);c[i*3+1]=k*.85;c[i*3+2]=k}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(p,3));bg.setAttribute('color',new THREE.BufferAttribute(c,3));const stars=new THREE.Points(bg,new THREE.PointsMaterial({size:2.2,sizeAttenuation:false,vertexColors:true,map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));g.add(stars);
  const pl=new THREE.Group();pl.position.set(1950,860,-4900);const pt=tex(512,256,(q,w,h)=>{const C=['#f7b267','#f4845f','#c8553d','#ffd6a0','#8e3b46'];for(let y=0;y<h;y+=4){q.fillStyle=C[Math.floor(Math.abs(Math.sin(y*.045)*2.2+Math.sin(y*.13)*2))%5];q.globalAlpha=.85;q.fillRect(0,y,w,5)}q.globalAlpha=.25;for(let i=0;i<60;i++){q.fillStyle=C[i%5];q.beginPath();q.ellipse(RN(0,w),RN(0,h),RN(10,60),RN(2,7),0,0,7);q.fill()}});
  const ball_=new THREE.Mesh(new THREE.SphereGeometry(560,48,32),new THREE.MeshStandardMaterial({map:pt,color:'#83789a',roughness:1,fog:false}));pl.add(ball_);const rg=new THREE.Mesh(new THREE.RingGeometry(720,1130,90),new THREE.MeshBasicMaterial({map:tex(256,256,(q)=>{for(let i=0;i<128;i++){const v=.25+.55*Math.abs(Math.sin(i*.31)*Math.cos(i*.12));q.strokeStyle=`rgba(255,226,190,${v})`;q.lineWidth=1.2;q.beginPath();q.arc(128,128,i,0,7);q.stroke()}}),transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:false,opacity:.42}));rg.rotation.x=1.25;rg.rotation.y=.35;pl.add(rg);glow(pl,'#ff9a55',0,0,-300,2100,2100,.18);g.add(pl);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(170,28,20),new THREE.MeshStandardMaterial({color:'#8fb4e8',roughness:1,fog:false}));moon.position.set(-1750,820,-4000);g.add(moon);glow(moon,'#6fa8ff',0,0,-200,800,800,.5);
  const n=12,st=new THREE.InstancedMesh(new THREE.BoxGeometry(5,5,1),new THREE.MeshBasicMaterial({color:'#9fd8ff',transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),n),S=[...Array(n)].map(()=>{const a=RN(0,6.283),d=RN(900,3000);return[Math.cos(a)*d,Math.sin(a)*d*.75,RN(0,1),RN(.6,1.5)]}),M=new THREE.Matrix4();st.frustumCulled=false;g.add(st);
  g.userData={bg:SKY.tex,fog:'#1a1040',hemi:['#dfe6ff','#5a4a9c',.86],sun:['#fff4e6',.98],up:t=>{const w=sky;SKY.draw(0,w);pl.visible=moon.visible=w[0]>0;
   S.forEach((q,i)=>{const z=-7000+((q[2]*6200+t*q[3]*9)%6200);M.makeScale(1,1,150*q[3]);M.setPosition(q[0],q[1],z);st.setMatrixAt(i,M)});st.instanceMatrix.needsUpdate=true;ball_.rotation.y=t*.0009;stars.rotation.z=t*.00004}};return g},
 ()=>{ // 夕焼けの空
  const g=new THREE.Group();const sun=glow(g,'#ffcf7a',-900,60,-7600,3600,3600,1),sunC=glow(g,'#ffffff',-900,60,-7550,700,700,.7),CL=lin('#d9c2c4');
  const rays=[];for(let i=0;i<7;i++)rays.push(glow(g,'#ffb36a',-900+Math.cos(i*.9)*1200,60+Math.sin(i*.9)*1200,-7500,3800,130,.28,i*.9));
  const hills=[];for(const[z,c,h,n,y]of[[-7000,'#8a5a8e',900,13,-760],[-5900,'#5e3f78',760,11,-800],[-4900,'#3d2d61',520,10,-820]]){const sh=new THREE.Shape();sh.moveTo(-7000,-900);for(let i=0;i<=n*2;i++)sh.lineTo(-7000+i*14000/(n*2),i%2?h*RN(.55,1.15):h*RN(.08,.42));sh.lineTo(7000,-900);const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:lin(c),fog:false}));m.position.set(0,y,z);g.add(m);hills.push([m.material,lin(c)])}
  const isl=[];const rock=new THREE.MeshStandardMaterial({color:lin('#7a6178'),roughness:1,flatShading:true}),grass=new THREE.MeshStandardMaterial({color:lin('#6d9a4e'),roughness:1}),stone=new THREE.MeshStandardMaterial({color:lin('#e8d6c0'),roughness:.9});
  for(const[x,y,z,s]of[[-1250,330,-2100,1],[1180,130,-1900,.85],[650,760,-3000,.8],[-2100,-60,-3000,1.3],[2200,620,-3300,1.2]]){const q=new THREE.Group();q.position.set(x,y,z);q.scale.setScalar(s);const a=new THREE.Mesh(new THREE.ConeGeometry(250,420,9),rock);a.rotation.x=Math.PI;a.position.y=-215;q.add(a);const b=new THREE.Mesh(new THREE.CylinderGeometry(258,246,34,9),grass);q.add(b);
   for(let i=0;i<5;i++){const h=RN(90,240),c=new THREE.Mesh(new THREE.CylinderGeometry(19,21,h,10),stone);c.position.set(-150+i*75,17+h/2,RN(-60,60));q.add(c);if(h>170){const t=new THREE.Mesh(new THREE.BoxGeometry(56,16,56),stone);t.position.set(c.position.x,17+h+8,c.position.z);q.add(t)}}const l=new THREE.Mesh(new THREE.BoxGeometry(190,24,52),stone);l.position.set(40,RN(200,240),0);l.rotation.z=.1;q.add(l);q.updateMatrixWorld(true);const mg=merge(q,[]);q.clear();for(const k of mg)q.add(new THREE.Mesh(k.g,k.m));q.userData={y,p:RN(0,6)};isl.push(q);g.add(q)}
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshLambertMaterial({color:lin('#ffe9dc'),emissive:lin('#c9707a'),emissiveIntensity:.5,fog:false}),240),m=new THREE.Matrix4();let k=0;for(let i=0;i<48;i++){const low=i<36,x=RN(-5200,5200),y=low?RN(-780,-560):RN(500,1500),z=low?RN(-5200,-900):RN(-5600,-3600),s=low?RN(170,330):RN(70,130);for(let j=0;j<5;j++){m.makeScale(s*(1.15-.18*Math.abs(j-2)),s*(.62-.1*Math.abs(j-2)),s*.75);m.setPosition(x+(j-2)*s*.95,y+(j%2?s*.16:0),z);im.setMatrixAt(k++,m)}}const cl=new THREE.Group();cl.add(im);im.frustumCulled=false;g.add(cl);
  const birds=[];for(let i=0;i<7;i++){const b=new THREE.Group();both(q=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(34,7),new THREE.MeshBasicMaterial({color:'#2d2140',side:THREE.DoubleSide,fog:false}));w.position.x=q*15;b.add(w)});b.userData={i};birds.push(b);g.add(b)}
  const moonB=glow(g,'#dfe8ff',1500,1300,-7400,900,900,0),HC=[['#fff0e4','#b07a9c'],['#c9d4ff','#5a5fa8'],['#fff0ea','#c49ab4'],['#ffffff','#a8bcd0']].map(a=>a.map(c=>new THREE.Color(c))),TN=['#ffffff','#5b67a8','#ffe6ea','#bcd6f2'].map(c=>new THREE.Color(c)),tc=new THREE.Color(),mixC=(o,L,w)=>{o.setRGB(0,0,0);for(let i=0;i<4;i++){o.r+=L[i].r*w[i];o.g+=L[i].g*w[i];o.b+=L[i].b*w[i]}return o};
  g.userData={bg:SKY.tex,fog:'#e8a49a',hemi:['#fff0e4','#b07a9c',.84],sun:['#ffe3bd',1.08],up:t=>{const w=sky;SKY.draw(1,w);mixC(HL.color,HC.map(q=>q[0]),w);mixC(HL.groundColor,HC.map(q=>q[1]),w);mixC(tc,TN,w);for(const[m,c]of hills)m.color.copy(c).multiply(tc);im.material.color.copy(CL).multiply(tc);im.material.emissiveIntensity=.34*(w[0]+w[2]*.7+w[3]*.35)+.1;moonB.material.opacity=w[1]*.95;const sv=w[0]+w[2]*.8+w[3]*.35;isl.forEach(q=>q.position.y=q.userData.y+Math.sin(t*.008+q.userData.p)*24);cl.position.x=Math.sin(t*.0006)*500;sun.material.opacity=(.62+Math.sin(t*.02)*.06)*sv;sunC.material.opacity=.7*sv;rays.forEach((q,i)=>q.material.opacity=(.07+.03*Math.sin(t*.012+i*1.7))*sv);birds.forEach((b,i)=>{b.position.set(((t*2.2+i*90)%5200)-2600+(i%2)*60,520+Math.sin(t*.01+i)*40-Math.abs(i-3)*34,-2600);b.children[0].rotation.y=Math.sin(t*.2+i)*.8;b.children[1].rotation.y=-Math.sin(t*.2+i)*.8})}};return g}];
const EV_={};let env=null;function setEnv(i){for(const k in EV_)EV_[k].visible=false;if(!EV_[i]){EV_[i]=ENV[i]();sc.add(EV_[i])}env=EV_[i];env.visible=true;const u=env.userData;sc.background=u.bg;sc.fog=i?new THREE.Fog(['#c98a92','#2a2f66','#d8a9b4','#a9c8e8'][sky.indexOf(1)],1700,5600):new THREE.Fog(u.fog,3800,11000);HL.color.set(u.hemi[0]);HL.groundColor.set(u.hemi[1]);HL.intensity=u.hemi[2];DL.color.set(u.sun[0]);DL.intensity=u.sun[1]}
const FR={};function frame(){ // 場外の枠と赤い線(ステージごとに大きさが違う)
 const id=B.l+','+B.t;if(FR[id])return FR[id];const f=new THREE.Group(),bar=(x,y,w,h)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w>h?w+9:9,w>h?9:h+9,9),new THREE.MeshBasicMaterial({color:new THREE.Color('#f0142d').convertSRGBToLinear(),fog:false}));m.position.set(x,-y,0);f.add(m)},W_=B.r-B.l,H_=B.b-B.t,cy=(B.t+B.b)/2;
 bar(0,B.t,W_,1);bar(0,B.b,W_,1);bar(B.l,cy,1,H_);bar(B.r,cy,1,H_);
 return FR[id]=f}
const fxM=new THREE.MeshStandardMaterial({roughness:.6}),dots=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8),fxM,400),boxes=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.5,1.5),fxM,400);for(const m of[dots,boxes]){m.frustumCulled=false;m.setColorAt(0,new THREE.Color('#fff'));m.castShadow=false;sc.add(m)}
const FC={},fcol=c=>FC[c]||(FC[c]=new THREE.Color(c).convertSRGBToLinear());
const RINGG=new THREE.TorusGeometry(1,.07,8,30);const starG=(()=>{const s=new THREE.Shape(),n=13;for(let i=0;i<n*2;i++){const a=i/n*Math.PI,r=i%2?.34:.72+.28*Math.abs(Math.sin(i*2.7));s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new THREE.ShapeGeometry(s)})(),beamG=(()=>{const s=new THREE.Shape();s.moveTo(0,-.5);s.lineTo(1,0);s.lineTo(0,.5);return new THREE.ShapeGeometry(s)})();
// ---------- 特技の見た目 ----------
const zones=new Map(),SEE=(c,o)=>mat(c,{transparent:true,opacity:o,depthWrite:false});
const bit=(p,geo,m,x,y,z,sx,sy=sx,sz=sx)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);p.add(q);return q};
function zoneMesh(z){const g=new THREE.Group();if(z.k===4)for(let i=0;i<20;i++){const a=i*2.4,d=Math.sqrt((i+.5)/20)*(FART.r-30);bit(g,SPS,SEE(['#b9c832','#d8d44a','#8fae2e'][i%3],.34),Math.cos(a)*d,Math.sin(a)*d,Math.sin(i*1.7)*30-20,34+i%4*5)}
 else if(z.k===1)for(let i=0;i<13;i++)bit(g,SPS,SEE(i%2?'#ecc98f':'#cf9f60',.55),Math.sin(i*2.4)*(15-i*.5),7+i*7.4,Math.cos(i*3)*12,18-i*.5);
 else if(z.k===5||z.k===6){const d=z.k===5?1:-1,m=SEE('#9fb4d6',.92),n=SEE('#e8f0ff',.92),q=new THREE.Group();q.rotation.y=d>0?0:Math.PI;bit(q,SPS,m,0,0,0,30,17,14);bit(q,SPS,m,27,12,0,15,14,13);bit(q,SPS,n,40,8,0,9,6.5,7);bit(q,SPS,mat(INK),47,10,0,2.6);for(const k of[-1,1]){bit(q,CONE,m,23,28,k*7,5,13,4);bit(q,SPS,mat('#fff27a'),33,15,k*9,2.6);const a=bit(q,SPS,m,16,-16,k*8,5,14,5),b=bit(q,SPS,m,-18,-16,k*8,5,14,5);a.userData.w=k;b.userData.w=-k}bit(q,SPS,n,-36,8,0,15,7,7).rotation.z=-.4;g.add(q);g.userData.wolf=q} // オオカミの仲間
 else if(z.k===7){const c=COL[z.o],m=mat(c,{roughness:.4}),n=mat('#ffd9cc');const br=(x,y,x2,y2,r,zz)=>{const q=bit(g,CYL,m,(x+x2)/2,(y+y2)/2,zz,r,Math.hypot(x2-x,y2-y),r);q.rotation.z=Math.atan2(x-x2,y2-y);bit(g,SPS,m,x2,y2,zz,r*1.2);bit(g,SPS,n,x2,y2+r*.8,zz+r*.5,r*.55)};br(0,0,0,38,6,0);br(0,14,-17,34,4.4,3);br(0,18,17,42,4.4,-3);br(-9,24,-24,46,3,3);br(9,30,24,30,3,-3);br(0,30,7,54,3.6,0);bit(g,SPS,mat('#c9b18d'),0,2,0,17,6,13)} // サンゴ
 else if(z.k===2)for(let i=0;i<11;i++){const a=i*2.4,d=8+i*3;bit(g,SPS,SEE(['#d884ff','#ffe45c','#ff8fd0'][i%3],.85),Math.cos(a)*d,Math.sin(a)*d,Math.sin(i)*14,3.6)}
 else{const m=mat('#ffffff',{roughness:.8});bit(g,SPS,m,0,0,0,4,15,1.6).rotation.z=.5;bit(g,SPS,mat('#ffd9ee'),0,0,1.4,1,15.5,1).rotation.z=.5}return g}
// キャラにつく小物。毎フレーム wear で出し入れする
function gear(f,g){const e={},s=f.s,grp=n=>{const q=new THREE.Group();q.visible=false;g.add(q);return e[n]=q};
 {const q=e.rev=new THREE.Group(),c=COL[f.i];q.visible=false;bit(q,CYL,mat(c,{emissive:lin(c),emissiveIntensity:.5,roughness:.3}),0,0,0,46,5,27);bit(q,CYL,mat('#ffffff',{emissive:lin('#ffffff'),emissiveIntensity:.65}),0,3.2,0,36,1.2,20);const h=halo(q,c,1,.85);h.scale.set(210,64,1);h.position.set(0,-5,-30);dyn.add(q)}
 {const q=grp('cheese'),m=mat('#ffd23a');const c=bit(q,CYL,m,17,27,20,17,9,17);c.rotation.set(1.2,.2,-.3);for(const[x,y]of[[11,30],[21,22],[19,33],[12,21]])bit(q,SPS,mat('#d08a10'),x,y,26,3)}
 {const q=grp('fl');for(let i=0;i<5;i++)bit(q,SPS,mat('#ffffff'),0,0,0,3,9,1.5)}
 {const q=grp('rv');for(let i=0;i<6;i++)bit(q,SPS,mat(i%2?'#d884ff':'#ffe45c'),0,0,0,4)}
 {const q=grp('bb');['#ff5a5a','#ffffff','#4aa8ff'].forEach((c,i)=>{const t=new THREE.Mesh(RINGG,mat(c));t.scale.setScalar(30);t.rotation.y=i*1.05;q.add(t)})}
 {const q=grp('tb');q.add(poo('#7a4a22'));bit(q,CYL,mat('#ffd23a'),0,.05,1.02,.62,.16,.62).rotation.x=1.571;bit(q,CYL,mat('#ffffff'),0,.05,1.1,.5,.16,.5).rotation.x=1.571;const h=bit(q,CYL,mat(INK),0,.2,1.22,.06,.34,.06);q.userData.h=h;bit(q,CYL,mat(INK),.12,.05,1.22,.06,.24,.06).rotation.z=1.571}
 {const q=grp('inkd');for(let i=0;i<7;i++){const[x,y,z]=at(-.9+i*.3,.1+Math.sin(i*2)*.5,26);bit(q,SPS,mat('#1b1526',{roughness:.2}),x,y,z,5+i%3*2,6+i%2*3,3)}}
 {const q=grp('stk');for(let i=0;i<2;i++){const k=poo('#ffffff');k.scale.setScalar(13);k.position.set(i?-17:15,i?-6:12,22);k.rotation.z=i?.6:-.5;q.add(k)}}
 if(s.mikan){const q=grp('mikan');for(let i=0;i<2;i++){const k=poo(COL[f.i]);k.scale.setScalar(11-i*2);k.position.set(i?1:0,46+i*14,2);q.add(k)}}
 if(s.prc){const q=grp('prc');bit(q,SPH,SEE('#ffffff',.38),0,0,0,1)}
 if(s.refl){const q=grp('refl');bit(q,SPH,SEE('#ffd75a',.34),0,0,0,1);bit(q,SPS,SEE('#ffffff',.8),-.5,.55,.6,.14)}
 if(s.nap){const q=grp('nap');bit(q,SPH,SEE('#9fdcff',.6),0,0,0,1);bit(q,SPS,SEE('#ffffff',.9),-.35,.4,.75,.2)}
 if(s.armor){const q=grp('armor'),m=mat('#e9b440',{roughness:.3});for(const[x,y,z,a]of[[0,20,-12,14],[-20,8,2,13],[20,8,2,13],[0,0,-24,17],[-15,-14,8,11],[15,-14,8,11],[0,27,6,9]]){bit(q,SPS,m,x,y,z,a,a*.86,a*.8);bit(q,SPS,mat('#fff3c4'),x*1.32,y*1.3,z*1.3+2,2.4)}}
 if(s.sick){const q=grp('sick'),t=new THREE.Mesh(new THREE.TorusGeometry(62,7,6,26,2.3),SEE('#efffc8',.85));t.scale.set(1,1,.35);t.rotation.z=-1.15;const u=new THREE.Mesh(new THREE.TorusGeometry(48,9,6,26,2),SEE('#a6f04a',.5));u.scale.set(1,1,.3);u.rotation.z=-1;q.add(t,u)}
 if(s.tail){const q=grp('tail'),m=mat('#8fa06a');for(let i=0;i<11;i++)bit(q,SPS,m,24+i*14.5/2.5*1.02+i*3,0,Math.sin(i*.5)*3,8.4-i*.62)}
 if(s.tusk){const q=grp('tusk');for(const k of[-1,1]){const h=halo(q,'#8fe9ff',34,.75);h.position.set(k*10,-27,37)}}
 if(s.shell){const q=grp('shell');bit(q,SPH,mat('#3f8a45',{roughness:.4}),0,2,0,34,29,34);for(let i=0;i<9;i++){const[x,y,z]=at(i*.8,i%2?.55:-.05,33);bit(q,SPS,mat('#8fce6a'),x,y*.86+2,z,7,6,4)}bit(q,SPH,mat('#f0dca0'),0,-8,0,35.5,7,35.5)}
 if(s.hold){const q=grp('hold');q.add(poo(COL[f.i]))}
 if(s.mini){e.ants=[-1,1].map(k=>{const q=new THREE.Group(),m=mat('#5a2f28'),n=mat('#3f1f1a');bit(q,SPS,m,0,2,4,11);bit(q,SPS,n,0,0,-8,7.5);for(const j of[-1,1]){bit(q,SPS,mat('#fff'),j*4,4,13,3);bit(q,SPS,mat(INK),j*4,4,15,1.7);bit(q,SPS,n,j*4,14,6,1,5,1);bit(q,SPS,mat('#ffb35c'),j*4,19,6,1.8);bit(q,SPS,n,j*6,-9,4,3,2.4,4)}q.userData.k=k;dyn.add(q);return q})}
 {const q=e.nds=grp('nds');for(let i=0;i<3;i++){const k=new THREE.Group();bit(k,CYL,mat('#f4ead2'),0,16,0,1.7,34,1.7);bit(k,CYL,mat('#5a3d2b'),0,30,0,2,9,2);k.rotation.z=[-.7,.15,.95][i];k.position.set([12,-3,-14][i],8,16);q.add(k)}}
 if(s.chick){e.kids=[0,1,2].map(()=>{const q=new THREE.Group();bit(q,SPS,mat('#c69a63'),0,-3,0,9);bit(q,SPS,mat('#c69a63'),0,5,2,6.5);bit(q,SPS,mat('#fff0d0'),0,-4,5,5.5);bit(q,SPS,mat('#ff9c1a'),0,4,8.5,2.4,1.4,3);for(const k of[-1,1])bit(q,SPS,mat(INK),k*2.6,7,7,1.2);dyn.add(q);return q});e.tr=[]}
 if(s.duck){e.kids=[0,1,2].map(()=>{const q=new THREE.Group();bit(q,SPS,mat('#ffe04a'),0,0,0,11);bit(q,SPS,mat('#ffe04a'),0,10,2,7.5);bit(q,SPS,mat('#ff9c1a'),0,9,10,3,1.6,4);for(const k of[-1,1])bit(q,SPS,mat(INK),k*3,12,8,1.3);dyn.add(q);return q});e.tr=[]}return e}
// カメレオン: 体をすけさせる。ほかのキャラと材料を分け合っているので、すける材料を別に作って入れかえる
const GHM=new Map();function ghost(m,on){if(!!m.userData.gh===on)return;m.userData.gh=on;m.traverse(o=>{if(!o.isMesh)return;if(o.userData.ol){o.visible=!on;return}if(on){o.userData.m0=o.material;const f=k=>{let q=GHM.get(k);if(!q){q=k.clone();q.transparent=true;q.opacity=(k.transparent?k.opacity:1)*.13;q.depthWrite=false;GHM.set(k,q)}return q};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)}else if(o.userData.m0)o.material=o.userData.m0})}
function wear(f,g,on){const e=g.userData.ex,t=W.t;
 // 復活の台: 降りてくる間と、乗っている間は足の下についていく。はなれたら、その場で消える
 {const q=e.rev;if(!f.out&&!f.dead&&(f.frz>0||f.pf>0)){e.rt=t;e.rx=f.x;e.ry=f.y+rad(f)+5}const a=e.rt==null?99:t-e.rt;if(q.visible=!f.dead&&a<14){const k=1-a/14;q.position.set(e.rx,-e.ry,0);q.scale.set(.3+.7*k,1,.3+.7*k)}}
 if(e.kids){const T=e.tr;if(on){const l=T[0];if(!l||Math.hypot(l[0]-f.x,l[1]-f.y)>400)T.length=0;if(!l||Math.hypot(l[0]-f.x,l[1]-f.y)>5||!T.length){T.unshift([f.x,f.y]);if(T.length>40)T.pop()}}
  e.kids.forEach((q,i)=>{q.visible=on&&i<f.n;if(!q.visible)return;const p=T[Math.min(T.length-1,(i+1)*6)]||[f.x,f.y],k=(i+1)*23+12,far=Math.hypot(p[0]-f.x,p[1]-f.y)>k*.8;const x=far?p[0]:f.x-f.face*k,y=far?p[1]:f.y;q.userData.x=(q.userData.x??x)+(x-(q.userData.x??x))*.25;q.userData.y=(q.userData.y??y)+(y-(q.userData.y??y))*.25;q.position.set(q.userData.x,-q.userData.y-(f.on?14:0)+Math.abs(Math.sin(t*.2+i))*4,12);q.rotation.y=f.face*.8})}
 if(e.ants)e.ants.forEach((q,i)=>{q.visible=on;if(!on){q.userData.x=undefined;return}const u=q.userData,x=f.x+u.k*MINI[0],y=f.y+MINI[1];if(u.x===undefined||Math.hypot(x-u.x,y-u.y)>220){u.x=x;u.y=y}u.x+=(x-u.x)*.45;u.y+=(y-u.y)*.45;q.position.set(u.x,-u.y+Math.abs(Math.sin(t*.2+i*1.5))*3,10);q.rotation.y=f.face*.7})
 if(!on)return;const orb=(q,r,y,sp,tilt)=>q.children.forEach((m,i)=>{const a=t*sp+i*6.283/q.children.length;m.position.set(Math.cos(a)*r,y+Math.sin(a*2)*4,Math.sin(a)*r);m.rotation.z=tilt?a:0});
 if(e.nds.visible=f.nd>0)e.nds.children.forEach((k,i)=>k.visible=i<f.nd);e.cheese.visible=f.ch>0;e.cheese.rotation.z=f.rot;if(e.fl.visible=f.fl>0)orb(e.fl,36,8,.05,1);if(e.rv.visible=f.rv>0)orb(e.rv,34,24,-.14);if(e.bb.visible=f.bb>0)e.bb.rotation.y=t*.08;e.inkd.visible=f.ink>0;if(e.tb.visible=f.tb>0){e.tb.scale.setScalar(15+Math.max(0,Math.sin(t*(f.tb<60?.9:.35)))*3);e.tb.position.set(0,-6,33)}
 if(e.stk.visible=f.stk>0)e.stk.children.forEach((k,i)=>{k.visible=i<f.stk;k.children[0].material=mat(COL[f.so],{roughness:.32,emissive:COL[f.so],emissiveIntensity:.28})});if(e.mikan){e.mikan.visible=f.n>0;e.mikan.children.forEach((k,i)=>k.visible=i<f.n);e.mikan.rotation.z=0}
 if(e.prc){e.prc.visible=f.bi>0;e.prc.scale.setScalar(39)}
 if(e.refl){e.refl.visible=f.rf>0;e.refl.scale.setScalar(42+Math.sin(t*.2)*1.5)}
 if(e.nap){const q=f.slp/NAP,z=5+q*25+Math.sin(t*.07)*(1+q*2);e.nap.visible=f.slp>12;e.nap.scale.setScalar(z);e.nap.position.set(f.face*(12+z*.8),2+z*.5,26)}
 if(e.sick){const v=f.sl>0;e.sick.visible=v;if(v){const a=Math.atan2(-f.vy,f.vx),k=1-f.sl/12;e.sick.rotation.z=a+(.9-k*1.8);e.sick.position.set(Math.cos(a)*30,Math.sin(a)*30,16)}}if(e.tail){const v=f.sl>0;e.tail.visible=v;if(v){e.tail.rotation.set(.35,(1-f.sl/16)*7.2*f.face,0);e.tail.scale.setScalar(f.sz)}}if(e.tusk){e.tusk.visible=f.n>0&&!!f.on;e.tusk.scale.setScalar(f.sz)}
 if(e.armor)e.armor.visible=f.n>0;if(e.shell){const u=g.userData.m;e.shell.visible=!!f.sh;u.scale.multiplyScalar(f.sh?.8:1)}
 if(e.hold){const h=f.hold>1?(f.hold-1)/60:0;e.hold.visible=h>0;const z=12+h*36+(h>=1?Math.sin(t*.6)*3:0);e.hold.scale.setScalar(z);e.hold.position.set(f.face*(26+z*.75),-6+z*.35,14);e.hold.rotation.z=f.rot}}
let built=null,actors=[],solids=[],poos=new Map(),extra=new Map();const dyn=new THREE.Group();sc.add(dyn);
// 使い回す部品(SPHなど)以外は、試合ごとに片づける
const KEEP=new Set([SPH,CONE,CYL,POO,HG,starG,beamG,SPS,SPT,SPM,RINGG]),SHARED=new Set();
function sweep(){for(const t of ONCE.splice(0))t.dispose();for(const top of dyn.children)if(!SHARED.has(top))top.traverse(o=>{if(o.geometry&&!KEEP.has(o.geometry)&&!o.geometry.userData.keep)o.geometry.dispose()})}
// 自分の色のふちどり: 体を少しふくらませた形の裏側だけを、体のうしろに描く。太さは画面の上でそろえる(OLW)。内側が自分の色、外側が細い白
const OLW={value:1},OLM={},olMat=(c,w,z)=>{const k=c+w;return OLM[k]||(OLM[k]=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{c:{value:lin(c)},w:{value:w},z:{value:z},s:OLW},
 vertexShader:'uniform float w,z,s;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xy+=n.xy/max(length(n.xy),.35)*w*s;gl_Position=projectionMatrix*p;p.z-=z;vec4 q=projectionMatrix*p;gl_Position.z=q.z/q.w*gl_Position.w;}',
 fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}))};
function olGeo(l){if(l.ol)return l.ol;const P=[],I=[],K=new Map(),N=[],ks=[];for(const{g}of l){const b=P.length/3,p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);const k=[p[i],p[i+1],p[i+2]].map(v=>Math.round(v*20)).join();ks.push(k);const s=K.get(k)||[0,0,0];s[0]+=n[i];s[1]+=n[i+1];s[2]+=n[i+2];K.set(k,s)}for(const i of g.index.array)I.push(b+i)}
 for(const k of ks){const s=K.get(k),d=Math.hypot(...s)||1;N.push(s[0]/d,s[1]/d,s[2]/d)}
 const g=l.ol=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);g.userData.keep=true;return g}
function outline(m,c,col){const b=BAKE[c],add=(p,l)=>{if(l.length)for(const[k,w,z]of[[col,4.2,40],['#ffffff',5.8,52]]){const q=new THREE.Mesh(olGeo(l),olMat(k,w,z));q.userData.ol=true;q.frustumCulled=false;p.add(q)}};add(m,b.body);m.userData.arms.forEach((a,i)=>add(a,b.arms[i].l))}
// チーム戦では、うんちにもチームの色のふちどりをつける
function pooLine(g,i){const b=g.children[0];for(const[c,w,z]of[[COL[i],3.4,24],['#ffffff',4.8,34]]){const q=new THREE.Mesh(b.geometry,olMat(c,w,z));q.frustumCulled=false;g.add(q)}}
function rebuild(){built=W;{const v=window.__sky??(mode==='play'?Math.floor(Math.random()*(G.stage?4:2)):0);sky=G.stage?[0,1,2,3].map(i=>+(i===v)):[+(v===0),0,+(v===1),0]}sweep();dyn.clear();poos.clear();extra.clear();setEnv(G.stage);solids=W.sol.map(s=>{const g=solidMesh(s);dyn.add(g);return g});modeScene();zones.clear();actors=W.fs.map(f=>{const g=new THREE.Group(),m=animal(f.c);g.add(m);g.userData.ex=gear(f,g);outline(m,f.c,COL[f.i]);dyn.add(g);g.userData.m=m;return g});warm()}
// 試合の途中で初めて出る絵(星・うんち・破片)を、始まる前にいちど描いて用意しておく。途中で引っかからないように
let warmN=0,warmG=null;const fxMat=o=>new THREE.MeshBasicMaterial({color:'#fff',transparent:true,fog:false,depthWrite:false,side:THREE.DoubleSide,...o}),fxKeep=fxMat(),fxAdd=fxMat({blending:THREE.AdditiveBlending}),fxAddT=fxMat({blending:THREE.AdditiveBlending,map:glowT});
function warm(){warmN=3;warmG=new THREE.Group();const add=o=>{o.traverse(q=>q.frustumCulled=false);o.scale.setScalar(.001);warmG.add(o)};add(new THREE.Mesh(starG,fxKeep));add(new THREE.Mesh(beamG,fxKeep));add(new THREE.Mesh(HG,fxAddT));for(const f of W.fs){const p=poo(COL[f.i]);add(p)}actors.forEach((g,i)=>{const a=animal(W.fs[i].c);a.userData.shut.visible=true;add(a)});dyn.add(warmG)}
// 画質: 自動のときは、重いと感じたら少しずつ軽くする(解像度を下げる→影をなくす)
const QT=[[2,1,1],[1.5,1,1],[1.5,1,0],[1.25,.85,0]];let qn=0,qs=0,ql=0,qb=0,qw=60,qStop=false;const qTier=()=>cfg.gq===1?0:cfg.gq===2?3:clamp(cfg.qa|0,0,3);
function qSet(t){cfg.qa=t;VW=0;qn=qs=ql=0;qw=60;save()}
function qWatch(d){if(cfg.gq||qStop||mode!=='play'||paused||document.hidden||W.cd>0||d>1200){qn=qs=ql=0;return}if(qw>0){qw-=Math.max(1,d/17);return}qn++;qs+=d;if(d>21)ql++;if(qn<100&&qs<2500)return;const av=qs/qn,t=qTier();
 if(qb&&av>qb*.93&&t===3){qStop=true;qSet(1);return} // いちばん軽くしても変わらないなら、原因は画質ではないので戻す
 if((ql>qn*.22||av>19.5)&&t<3){qb=qb||av;qSet(t+1);return}qn=qs=ql=0}
const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpE=new THREE.Euler(),tmpP=new THREE.Vector3(),tmpS=new THREE.Vector3();
let VW=1,VH=1,HM=40,tgB=-1;
const topM=(w,h)=>w<620&&h>w?56:0; // スマホの縦: 「音量」「ポーズ」にかぶらないように、上の表示を下げる
// 大きくふっとんで場外へ出そうなとき、客席が「おおっ」とどよめく
let crit=null,slow=0,tw=-1;
function drama(){if(mode!=='play'||paused||tw===W.t)return;tw=W.t;const al=W.fs.filter(f=>!f.dead);
 if(G.rule&&!W.over&&W.cd<50&&W.tl>0&&W.tl<=300&&W.tl%60===0)SND.cnt(); // 時間制: 残り5秒をかぞえる
 for(const f of W.fs){if(f.dead||f.out){f.cs=0;continue}const v=Math.hypot(f.vx,f.vy),n=f.stun;
  if(!calm&&W.cd>50&&W.cd===124-W.fs.indexOf(f)*5){burst(f.x,f.y,12,'#ffffff',6,{g:0,r:1.3});burst(f.x,f.y,8,COL[f.i],7);SND.pop()} // 登場
  // ％が100をこえると、体から湯気が出る
  if(!calm&&G.rate&&f.rate>=100&&(W.t+f.i*5)%9===0&&W.fx.length<300)W.fx.push({k:'dot',x:f.x+R(-16,16)*f.sz,y:f.y-rad(f)*.5,z:R(6,22),vx:R(-.25,.25),vy:-R(.9,1.5),vz:0,r:R(5,9),col:'#ffffff',l:.75,d:.03,g:-.012});
  // ふっとんでいるあいだの煙
  if(n>0&&v>7&&!f.hs&&W.fx.length<300){W.fx.push({k:'dot',x:f.x-f.vx*.8+R(-7,7),y:f.y-f.vy*.8+R(-7,7),z:R(-26,-10),vx:f.vx*.06,vy:f.vy*.06-.3,vz:0,r:R(9,15),col:W.t%3?'#ffffff':COL[f.i],l:1,d:.034,g:0});}
  // 場外まで飛ぶ一撃。最後の1人なら、決定打として大きく見せる
  if(n>(f.cs||0)+8&&!W.over&&willBurst(f,0)){const last=!G.rule&&al.length===2&&f.stock<=1;crit={x:f.x,y:f.y,t:W.t,last,i:f.i};if(last&&!NET.room&&!calm)slow=30}f.cs=n}}
function crowdWatch(){if(mode!=='play'||W.over||paused)return;for(const f of W.fs){const n=f.stun>0&&!f.out&&!f.dead?f.stun:0;if(n>(f.cw||0)+8&&willBurst(f,0))SND.oh();f.cw=n}}
function render(){const un=G.mode&&W&&!W.demo?rpSwap():null;try{render_()}finally{if(un)un()}} // リプレイ中は、覚えておいた場面に入れかえて描く
function render_(){if(!innerWidth||!innerHeight)return; /* 大きさを変えている間や最小化で、幅か高さが0になる一瞬。描くと計算がこわれる */if(mode==='menu'&&!$('sel').hidden)return;crowdWatch();drama();const w=innerWidth,h=innerHeight,Q=QT[qTier()],pd=devicePixelRatio||1,dpr=Math.min(Q[0],pd);if(VW!==w||VH!==h||ov.width!==Math.round(w*dpr)){VW=w;VH=h;DL.castShadow=!!Q[2];rd.setPixelRatio(dpr*Q[1]);rd.setSize(w,h);ov.style.height=h+'px';cam.aspect=w/h;ov.width=Math.round(w*dpr);ov.height=Math.round(h*dpr)}
 if(built!==W)rebuild();
 // カメラ
 const mn=mode==='menu',wide=w>860,top=0,bot=mn?(wide?h*.98:h*.5):h-HM,uh=Math.max(70,bot-top),oy=top+uh/2,vw=mn&&wide?w*.56:w;
 let x0=-300,x1=300,y0=-150,y1=90;if(mode==='menu'){x0=-460;x1=460}for(const f of W.fs)if(!f.dead&&!f.out){x0=Math.min(x0,f.x-150);x1=Math.max(x1,f.x+150);y0=Math.min(y0,f.y-135);y1=Math.max(y1,f.y+90+Math.max(0,B.b+22-f.y-90)*clamp((f.y-60)/110,0,1))}
 if(G.mode&&mode==='play')[x0,x1,y0,y1]=modeView(x0,x1,y0,y1);
 const CL=[B.l+CAM[0],B.r-CAM[0],B.t+CAM[1]-(G.mode===1&&mode==='play'?115:0)/* レース: 高く飛んでも、上の地図にかくれないように */,B.b-CAM[2]];x0=clamp(x0,CL[0],CL[1]-300);x1=clamp(x1,CL[0]+300,CL[1]);y0=clamp(y0,CL[2],CL[3]-200);y1=clamp(y1,CL[2]+200,CL[3]); // スマブラと同じ: カメラはこの中しか見せない。外に出たキャラは見えなくなり(まるいマドで出す)、場外の線でやられる
 const ck=crit&&crit.last&&W.t-crit.t<16?crit:null,win=mode==='play'&&W.over>14&&W.order&&W.order[0]&&!W.order[0].dead&&!W.order[0].out?W.order[0]:null,fo=ck||win;if(fo&&!calm){const q=ck?170:230;x0=fo.x-q*1.5;x1=fo.x+q*1.5;y0=fo.y-q;y1=fo.y+q*.8}
 const c=W.cam,zm=ck?2.5:1.7,ts=(mode==='play'&&W.cd>50&&W.cd<=128&&!calm?1+.4*(W.cd-50)/78:1)*clamp(Math.min(vw/(x1-x0),uh/(y1-y0)),Math.min(zm,vw/(CL[1]-CL[0]),G.mode===3&&mode==='play'?uh/(y1-y0):9)/* バトロワ: 横長の画面でも、枠の上下が全部入るまで引く */,zm),e=W.camInit?ck?.3:.08:1;W.camInit=true;c.s+=(ts-c.s)*e;{const hw=vw/c.s/2,hh=uh/c.s/2,tx=hw*2>=CL[1]-CL[0]?(CL[0]+CL[1])/2:clamp((x0+x1)/2,CL[0]+hw,CL[1]-hw),ty=hh*2>=CL[3]-CL[2]?(CL[2]+CL[3])/2:clamp((y0+y1)/2,CL[2]+hh,CL[3]-hh);c.x+=(tx-c.x)*e;c.y+=(ty-c.y)*e}
 let sx=0,sy=0;if(W.shake>.3&&!paused){if(!calm){sx=R(-1,1)*W.shake*.7;sy=R(-1,1)*W.shake*.7}W.shake*=.88}
 const px=mn&&wide?-(w*.21)/c.s:0,D=h/c.s/2/Math.tan(cam.fov*Math.PI/360),ly=-(c.y+(h/2-oy)/c.s)+sy,el=.085;cam.position.set(c.x+sx+px,ly+D*Math.sin(el),D*Math.cos(el));cam.lookAt(c.x+sx+px,ly,0);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 OLW.value=Math.max(1,.75/c.s);{const X=G.mode===1?c.x:0;env.position.x=X*.93;DL.position.x=X-420;DL.target.position.x=X}env.userData.up(W.t);if(G.mode)modeDraw();
 W.sol.forEach((s,i)=>solids[i].position.set(s.x,-s.y,0));
 W.fs.forEach((f,i)=>{const g=actors[i],m=g.userData.m,u=m.userData,en=entOf(i);g.visible=en>0&&!f.dead&&!f.out&&!(f.inv&&W.t%10<4&&!svOn());g.scale.setScalar(en||1);if(!g.visible){wear(f,g,en>0&&!f.dead&&!f.out);return}const j=f.hs>0&&!calm?(f.hs%2?1:-1)*(1+f.hs*.55):0;g.position.set(f.x+j,-f.y,0);g.rotation.z=-f.rot;const q=f.sq;m.scale.set(1+q*.13,1-q*.17,1+q*.13).multiplyScalar(f.sz);m.rotation.y+=(f.face*.72-m.rotation.y)*.2;
  const hurt=f.stun>0||f.br>0||f.cool>f.s.cd-6;u.eyes.visible=!hurt;u.shut.visible=hurt;for(const a of u.arms||[])a.rotation.z=a.userData.k*(f.on?.05+Math.sin(W.t*.1)*.06:.75+Math.sin(W.t*.7)*.6);if(f.s.glide){if(!u.wing){const w=u.wing=new THREE.Group();ball(w,'#f0b67c',0,1,0,52,17,4);ball(w,'#c9733a',0,3,-3,55,19,3);m.add(w)}u.wing.visible=!f.on&&!f.stun&&f.vy>.3} /* リス: すべって飛ぶときの膜 */if(f.s.cling===2)ghost(g,f.cl>0);wear(f,g,true)});
 {const live=new Set();for(const z of W.zn){live.add(z.id);let g=zones.get(z.id);if(!g){g=zoneMesh(z);dyn.add(g);zones.set(z.id,g)}g.position.set(z.x,-z.y,0);const q=Math.min(1,z.l/30);g.scale.set(1,z.k===1?q:1,1);g.visible=z.l>25||z.l%6<4;if(g.userData.wolf)g.userData.wolf.children.forEach(o=>{if(o.userData.w){o.rotation.z=Math.sin(W.t*.55+(o.userData.w>0?0:3.1))*.8}});if(z.k===4){g.scale.setScalar(Math.min(1,.35+(FART.life-z.l)*.06,z.l/18)*(1+Math.sin(W.t*.12)*.03));g.rotation.z=W.t*.006;g.visible=true}if(z.k===2)g.rotation.z=W.t*.02;if(z.k===3)g.rotation.z=Math.sin(z.l*.07)*.7}for(const[k,g]of zones)if(!live.has(k)){dyn.remove(g);zones.delete(k)}}
 const live=new Set();for(const p of W.ps){live.add(p.id);let g=poos.get(p.id);if(g&&g.userData.o!==p.o){dyn.remove(g);g=null}if(!g){const au=W.fs.find(f=>f.i===p.o),gold=au&&au.s.alt&&p.r>au.s.pr*1.2;const zb=au&&au.s.alt;g=poo(zb?gold?'#3b3448':'#ffffff':pooC(p.o));g.userData.o=p.o; // シマウマ: 黒と白
  if(au&&au.s.shotg){g.clear();bit(g,SPH,mat('#a9741f',{roughness:.18}),0,0,0,1)}if(au&&au.s.rain){bit(g,CYL,mat('#fff3c4'),0,-1.9,0,.13,2.7,.13);for(const a of[0,1.571]){const q=bit(g,SPS,mat('#ffffff'),0,-3,0,.62,.5,.07);q.rotation.y=a}}const cl=W.fs.find(f=>f.i===p.o);if(cl&&cl.s.clear)g.visible=false;else if(W.tm)pooLine(g,p.o);else halo(g,gold?'#ffe27a':au&&au.s.shotg?COL[p.o]:'#ffffff',3.7,.75).position.z=-1.1;if(au&&au.s.ghost)front(g);dyn.add(g);poos.set(p.id,g)}g.position.set(p.x,-p.y,0);const z=p.r*Math.min(1,.45+p.age*.09);const ry=W.fs.find(f=>f.i===p.o);if(ry&&ry.s.ray)g.scale.set(z*.8,z*2.6,z*.8);else g.scale.setScalar(z);if(ry&&ry.s.dango&&p.r===ry.s.pr){const w=Math.max(0,(p.age-120)/60);g.scale.setScalar(z*(1+w*.3+Math.sin(p.age*(.12+w*.5))*(.04+w*.09)));g.rotation.set(0,p.a,0);continue}if(p.st===1){g.scale.set(z*.9,z*.5,z*.9);g.rotation.set(0,p.a,0);continue}if(p.st===3){g.scale.set(z*1.5,z*.9,z*1.5);g.rotation.set(0,p.a,0);continue}if(ry&&ry.s.shotg){const v=Math.hypot(p.vx,p.vy);g.scale.set(p.r*.75,p.r*(.8+v*.09),p.r*.75);g.rotation.set(0,0,Math.atan2(-p.vy,p.vx)-Math.PI/2);continue}if(ry&&ry.s.drl&&(!p.st||p.st===6)){g.scale.set(z*.8,z*1.9,z*.8);g.rotation.set(0,W.t*.7,Math.atan2(-p.vy,p.vx)-Math.PI/2,'ZXY');continue}if(p.st===5){g.scale.set(p.r*1.15,p.r*2,p.r*1.15);g.rotation.set(0,p.a*1.6,0);continue}if(p.st===4){g.scale.setScalar(p.r);g.rotation.set(0,p.a*.5,Math.sin(p.a)*.15);continue}if(p.st===2){g.rotation.set(0,0,-p.a*3);continue}g.rotation.set(0,p.a,Math.atan2(-p.vy,p.vx)-Math.PI/2+Math.sin(p.a*2)*.12,'ZXY')}
 for(const[k,g]of poos)if(!live.has(k)){dyn.remove(g);poos.delete(k)}
 let a=0,b=0;const seen=new Set();for(const p of W.fx){if(p.k==='dot'||p.k==='box'){const I=p.k==='dot'?dots:boxes,n=p.k==='dot'?a++:b++;if(n>=400)continue;const r=p.r*(p.k==='dot'?Math.min(1,p.l*1.6):Math.min(1,p.l*3));tmpM.compose(tmpP.set(p.x,-p.y,p.z),tmpQ.setFromEuler(tmpE.set(p.l*9+p.r,p.l*7,p.r)),tmpS.set(r,r,r));I.setMatrixAt(n,tmpM);I.setColorAt(n,fcol(p.col))}
  else if(p.k==='scr')continue;else if(p.k!=='txt'){seen.add(p);let g=extra.get(p);if(!g&&(p.k==='spark'||p.k==='pillar'||p.k==='fly')){g=new THREE.Group();const add=(geo,c,o={})=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:lin(c),transparent:true,fog:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,...o}));g.add(m);return m};if(p.k==='spark'){for(let i=0;i<4;i++){const m=add(HG,i<2?'#ffffff':p.col,{map:glowT});m.scale.set(i<2?1:1.5,i<2?.07:.2,1);m.rotation.z=i%2*1.571}}else if(p.k==='pillar'){for(const[c,w]of[[p.col,1],['#ffffff',.42]]){const m=add(HG,c,{map:glowT});m.position.x=.42;m.scale.set(1,w,1)}}else{const a=actors[W.fs.findIndex(f=>f.i===p.i)];if(a){const m=a.userData.m.clone();m.scale.setScalar(1);m.userData={};g.add(m);g.userData.fly=m}const t=add(HG,'#fff2b0',{map:glowT}),u=add(HG,'#fff2b0',{map:glowT});t.scale.set(1500,95,1);u.scale.set(95,1500,1);g.userData.tw=[t,u]}g.userData.add=1;extra.set(p,g);dyn.add(g)}
   if(!g){g=new THREE.Group();const pt=(col,s,z)=>{const m=new THREE.Mesh(p.k==='star'?starG:beamG,new THREE.MeshBasicMaterial({color:col,transparent:true,fog:false,depthWrite:false,side:THREE.DoubleSide}));m.scale.set(s,s,1);m.position.z=z;g.add(m)};if(p.k==='star'){pt(p.col,1,0);pt('#fff7b0',.7,.01);pt('#ffffff',.42,.02)}else if(p.k==='bar'){const m=mat(p.col);bit(g,CYL,m,0,0,0,p.w,1,p.w);bit(g,SPS,m,0,0,0,p.h);g.userData.bar=1}else{const L=[['#ffffff',1,.5,0],[p.col,.8,.26,.13],['#ffe14a',.85,.22,-.12],['#ffffff',.55,.16,.3],[p.col,.5,.18,-.3],['#ffe14a',.38,.2,.5],['#ffffff',.36,.16,-.52]];L.forEach(([c,l,w,a],i)=>{pt(c,1,i);const m=g.children[i];m.scale.set(l,w,1);m.rotation.z=a})}extra.set(p,g);dyn.add(g)}
   if(p.k==='bar'){const q=Math.sin(Math.min(1,p.l)*Math.PI),x=(p.x2-p.x)*q,y=-(p.y2-p.y)*q,l=Math.hypot(x,y)||1;g.position.set(p.x,-p.y,6);g.children[0].position.set(x/2,y/2,0);g.children[0].scale.y=l;g.children[0].rotation.z=Math.atan2(y,x)-Math.PI/2;g.children[1].position.set(x,y,0);continue}
   
   if(p.k==='spark'){g.position.set(p.x,-p.y,30);g.rotation.z=p.rot;const q=p.r*(.6+p.l*.6);g.scale.set(q,q*(.3+p.l),1);for(const m of g.children)m.material.opacity=Math.min(1,p.l*1.5);continue}
   if(p.k==='pillar'){g.position.set(p.x,-p.y,-40);g.rotation.z=-p.a;const q=Math.sin(Math.min(1,(1-p.l)*5+.2)*1.571);g.scale.set(2300*q,(230+Math.sin(W.t*.9)*26)*Math.min(1,p.l*1.7),1);for(const m of g.children)m.material.opacity=Math.min(.8,p.l*1.4);continue}
   if(p.k==='fly'){const q=1-p.l,u=Math.min(1,q/FLYT),m=g.userData.fly;const e=1-(1-u)**3,z=-150-u*u*4600,Dz=cam.position.z-z,H=Math.tan(cam.fov*Math.PI/360)*Dz,sd=p.x>cam.position.x?-1:1;g.position.set(p.x+(cam.position.x+sd*H*cam.aspect*(.12+.3*u)-p.x)*e,-p.y+(cam.position.y-.085*Dz+H*(.3+.2*u)+p.y)*e,z);g.scale.setScalar(2.3);if(m){m.visible=q<FLYT;m.rotation.set(u*16,u*9,u*21)}for(const t of g.userData.tw)t.visible=false;tmpP.copy(g.position).project(cam);p.sx=(tmpP.x+1)/2;p.sy=(1-tmpP.y)/2;if(q>=FLYT&&!p.tw){p.tw=1;if(!W.demo&&mode==='play')SND.star()}continue}
   g.position.set(p.x,-p.y,-28);const o=Math.min(1,p.l*1.8);for(const m of g.children)m.material.opacity=o;if(p.k==='star'){g.rotation.z=p.rot;g.scale.setScalar(p.r*(1.15-p.l*.35))}else{g.rotation.z=-p.a;g.scale.set(1000*(1.1-p.l*.4),1000*(.25+p.l*.5),1)}}}
 for(const[p,g]of extra)if(!seen.has(p)){dyn.remove(g);if(!g.userData.bar)for(const m of g.children)if(m.material)m.material.dispose();extra.delete(p)}
 if(warmN){if(--warmN){if(!a){dots.setMatrixAt(0,tmpM.makeScale(0,0,0));dots.setColorAt(0,fcol('#ffffff'));a=1}if(!b){boxes.setMatrixAt(0,tmpM.makeScale(0,0,0));boxes.setColorAt(0,fcol('#ffffff'));b=1}}else dyn.remove(warmG)}
 dots.count=Math.min(400,a);boxes.count=Math.min(400,b);for(const m of[dots,boxes]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 rd.render(sc,cam);overlay(w,h,dpr)}
const V=new THREE.Vector3(),toS=(x,y)=>{V.set(x,-y,0).project(cam);return[(V.x+1)/2*VW,(1-V.y)/2*VH]};
function toW(px,py){V.set(px/VW*2-1,1-py/VH*2,.5).unproject(cam);const o=cam.position,t=-o.z/(V.z-o.z);return[o.x+(V.x-o.x)*t,-(o.y+(V.y-o.y)*t)]}
function text(s,x,y,sz,fill,ln=6,al='center'){cx.font=`400 ${sz}px ${FONT}`;cx.textAlign=al;cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=ln;cx.strokeStyle='#14234b';cx.strokeText(s,x,y);cx.fillStyle=fill;cx.fillText(s,x,y)}
const small=(s,x,y,sz,al='left')=>{cx.font=`800 ${sz}px "M PLUS Rounded 1c",sans-serif`;cx.textAlign=al;cx.textBaseline='middle';cx.fillStyle='#fff';cx.fillText(s,x,y)};
const me_=f=>tag(f); // 1P, 2P…。オンラインは名前
function tag(f){return f.nm?f.nm:f.hu>=0?(f.hu+1)+'P':'CPU'}
const rateCol=v=>{const P=[[0,255,255,255],[20,255,250,205],[45,255,232,90],[75,255,176,32],[100,255,112,40],[125,250,58,48],[150,255,30,80]];let i=0;while(i<P.length-2&&v>P[i+1][0])i++;const t=clamp((v-P[i][0])/(P[i+1][0]-P[i][0]),0,1);return'rgb('+[1,2,3].map(k=>Math.round(P[i][k]+(P[i+1][k]-P[i][k])*t)).join()+')'};
// ％プレート: 左に顔(頭が板からとび出す)、右にななめの大きな数字、下に名前、上に残機
function quad(a,b,c,d,fill){cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.lineTo(...c);cx.lineTo(...d);cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}}
const lgr=(x0,y0,x1,y1,...st)=>{const g=cx.createLinearGradient(x0,y0,x1,y1);st.forEach((c,i)=>g.addColorStop(i/(st.length-1),c));return g};
function plate(f,x,y,z){f.pp=f.rate>(f.pr??0)+.05?Math.min(1,.45+(f.rate-f.pr)*.06):Math.max(0,(f.pp||0)-.07);f.pr=f.out?0:f.rate; // ％がふえた瞬間、数字がはねる
 const im=FACE[f.c],hit=f.hitT>18,ok=f.uc<=0,C=COL[f.i],q=calm?0:Math.max(0,f.hitT-14)*.32,jx=R(-1,1)*q,jy=R(-1,1)*q;cx.save();cx.translate(x,y);cx.scale(z,z);cx.globalAlpha=f.dead?.5:1;
 // 板。右へ行くほどうすくして、ステージをかくさない
 quad([24,14],[224,14],[206,86],[6,86],hit?lgr(20,0,224,0,'#7a1230f5','#c0203cb0'):lgr(20,0,224,0,'#070b1cf5','#0b1230d8','#0b123078'));
 if(G.rate&&!f.dead&&!f.out&&f.rate>=100)quad([24,14],[224,14],[206,86],[6,86],lgr(70,86,70,14,'#ff1e4699','#ff1e4600'));
 quad([100,64],[212,64],[206.5,86],[94.5,86],lgr(94,0,212,0,C,C+'30'));quad([8,83],[207,83],[206,87],[7,87],lgr(8,0,207,0,'#ffffff','#ffffff20'));
 // 顔
 quad([20,14],[102,14],[84,86],[2,86],C);quad([20,14],[102,14],[84,86],[2,86],lgr(20,14,70,86,'#ffffff70','#ffffff00','#00000060'));
 cx.save();cx.beginPath();cx.moveTo(-14,-30);cx.lineTo(112,-30);cx.lineTo(102,14);cx.lineTo(84,86);cx.lineTo(2,86);cx.closePath();cx.clip();if(im.complete)cx.drawImage(im,-7+jx,-21+jy,116,116);cx.restore();
 quad([102,14],[106,14],[88,86],[84,86],'#fff');
 // 名前
 cx.font='800 15px "M PLUS Rounded 1c",sans-serif';cx.textAlign='left';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=4;cx.strokeStyle='#070b1c';{const s=f.nm&&NET.room?f.nm:f.hu>=0?me_(f):f.s.n;cx.strokeText(s,104,74,98);cx.fillStyle='#fff';cx.fillText(s,104,74,98)}
 // 数字
 if(f.dead)text('アウト',156,40,28,'#c9cfdb',6);else{const v=f.out?0:f.rate,a=Math.floor(v),d=Math.floor(v*10+.01)%10,c=G.mode===1?['#ffd400','#e4ebfa','#f0a35a'][rankOf(f)-1]||'#ffffff':f.pp>.62?'#fff':G.rate?rateCol(v):'#fff',sz=(a>99?45:57)*(1+(f.pp||0)*.42);
  cx.save();cx.translate(172+jx,42+jy);cx.transform(1,0,-.2,1,0,0);const g=lgr(0,-26,0,24,'#ffffff',c,c==='rgb(255,255,255)'||c==='#fff'?'#b9c6e6':c);
  for(const[s,X,Y,S,L,al]of G.mode===3?[[f.ko,-4,0,54,10,'right'],['匹',0,9,24,7,'left']]:ballG()&&f.out?[[Math.ceil(f.out/60),-4,0,50,10,'right'],['秒',0,9,22,7,'left']]:G.mode===1?[[rankOf(f),-4,0,57,10,'right'],['位',0,9,25,7,'left']]:[[a,0,0,sz,10,'right'],['.'+d,-1,11,24,7,'left'],['%',20,11,20,6,'left']]){cx.font=`400 ${S}px ${FONT}`;cx.textAlign=al;cx.lineWidth=L;cx.strokeStyle='#050816';cx.strokeText(s,X,Y);cx.fillStyle=g;cx.fillText(s,X,Y)}cx.restore()}
 // 残機
 if(G.mode)text(modeTag(f),122,0,28,'#ffd400',7);else if(G.rule)text((f.ko-f.fall>0?'+':'')+(f.ko-f.fall),190,0,26,'#fff',7);else if(!f.dead){const many=f.stock>5;for(let k=0;k<(many?1:f.stock);k++)if(im.complete){const X=120+k*22;cx.beginPath();cx.arc(X,-1,10.5,0,6.3);cx.fillStyle=C;cx.fill();cx.lineWidth=2;cx.strokeStyle='#fff';cx.stroke();cx.drawImage(im,X-12,-13.5,24,24)}if(many)text('×'+f.stock,136,0,20,'#fff',5,'left')}
 // ウンキャンのたまりぐあい
 if(G.uc&&!f.dead){const X=8,Y=72,p=1-clamp(f.uc/ucT(f),0,1);cx.beginPath();cx.arc(X,Y,17,0,6.3);cx.fillStyle=ok?'#fff6c9':'#2b3553';cx.fill();cx.lineWidth=6;cx.strokeStyle='#070b1c';cx.stroke();cx.beginPath();cx.arc(X,Y,17,-1.571,-1.571+(ok?1:p)*6.283);cx.lineWidth=3.5;cx.strokeStyle=ok?'#ffd21f':'#fff';cx.stroke();pooI(X,Y+1,9.5,ok?'#ffb700':'#8a94b0');if(f.hu>=0&&!ok&&ucT(f)>60)text(Math.ceil(f.uc/60),X,Y,19,'#fff',5)}
 cx.restore()}
// パネルの下の、特技の説明(2行まで)
const PDL=new Map();function plateD(f,x,y,w){const k=f.c+'/'+Math.round(w),ft=z=>cx.font=`800 ${z}px "M PLUS Rounded 1c",sans-serif`;cx.textAlign='left';cx.textBaseline='middle';let L=PDL.get(k);
 if(!L){let z=12.5;do{z-=.5;ft(z);L=[''];for(const c of f.s.d){const l=L.length-1;if(cx.measureText(L[l]+c).width>w-10&&!'、。）'.includes(c))L.push(c);else L[l]+=c}}while(L.length>2&&z>8);L.z=z;PDL.set(k,L)}ft(L.z);
 cx.fillStyle='#070b1ccc';cx.fillRect(x-4,y,w,37);cx.fillStyle='#fff';L.forEach((s,i)=>cx.fillText(s,x+1,y+(L.length>1?11:18)+i*15,w-8))}
function pooI(x,y,r,c){cx.save();cx.translate(x,y);cx.scale(r,r);cx.fillStyle=c;cx.strokeStyle='#14234b';cx.lineWidth=.28;cx.lineJoin='round';for(const[a,b,w,h]of[[0,.55,1,.42],[0,.02,.7,.38]]){cx.beginPath();cx.ellipse(a,b,w,h,0,0,6.3);cx.fill();cx.stroke()}cx.beginPath();cx.moveTo(-.44,-.28);cx.quadraticCurveTo(-.2,-.62,.16,-1.1);cx.quadraticCurveTo(.3,-.6,.44,-.28);cx.closePath();cx.fill();cx.stroke();cx.restore()}
function starI(x,y,r){cx.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.571,q=i%2?r*.45:r;cx[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.fillStyle='#ffe14a';cx.strokeStyle='#14234b';cx.lineWidth=2;cx.stroke();cx.fill()}
// 斜めの帯つきの大きな文字
// 試合前の対戦カード: 全員のわくが、上下から交互にとびこんでくる
function versus(w,h,t){const L=W.fs,n=L.length,rows=n>4?2:1,per=Math.ceil(n/rows),ease=q=>1-(1-clamp(q,0,1))**4,out=ease((t-66)/11);cx.save();cx.globalAlpha=1-out;cx.fillStyle='#0b0d18';cx.fillRect(0,0,w,h);cx.globalAlpha=1;
 L.forEach((f,i)=>{const row=i/per|0,c=row<rows-1?per:n-per*(rows-1),cw=w/c,rh=h/rows,k=Math.min(h*.09/rows,cw*.22),x=i%per*cw,y=row*rh,dy=((i%2?1:-1)*(1-ease((t-i*3)/16))+(i%2?1:-1)*out)*h*1.1,im=bigOf(f.c),sz=Math.min(cw*1.02,rh*.86);
  cx.save();cx.translate(0,dy);const a=i%per?0:-k*2,b=i%per===c-1?k*2:0;quad([x+k+a,y],[x+cw+k+b,y],[x+cw-k+b,y+rh],[x-k+a,y+rh],COL[f.i]);cx.save();cx.clip();cx.fillStyle='#ffffff1f';for(let j=-6;j<30;j++)quad([x+j*46+rh*.4,y],[x+j*46+16+rh*.4,y],[x+j*46+16-rh*.1,y+rh],[x+j*46-rh*.1,y+rh],'#ffffff18');
  const g=cx.createLinearGradient(0,y+rh*.45,0,y+rh);g.addColorStop(0,'#0b0d1800');g.addColorStop(1,'#0b0d18e6');cx.fillStyle=g;cx.fillRect(x-k-60,y,cw+k*2+120,rh);if(im.complete)cx.drawImage(im,x+cw/2-sz/2-(1-ease(t/40))*30,y+rh*.46-sz/2,sz,sz);cx.restore();
  quad([x+k+a,y],[x+cw+k+b,y],[x+cw-k+b,y+rh],[x-k+a,y+rh]);cx.lineWidth=5;cx.strokeStyle='#fff';cx.stroke();const fs=Math.min(cw*.17,rh*.15,74);const e0=x-k*.68,vL=Math.max(0,e0),vW=Math.min(w,e0+cw+(i%per===c-1?k*2:0))-vL;/* 名前を置く、わくの見えている幅(左はしのわくは、ななめに切れる) */cx.save();cx.translate(vL+vW/2,y+rh*.84);cx.transform(1,-.07,-.18,1,0,0);text(f.s.n,0,0,Math.min(fs,vW*.9/f.s.n.length),'#fff',fs*.22);text(f.nm&&NET.room?f.nm:f.hu>=0?me_(f):'CPU',0,-fs*.92,fs*.44,COL[f.i],fs*.16);cx.restore();cx.restore()});
 if(n===2){const q=ease((t-14)/9);cx.globalAlpha=q*(1-out);slam('VS',w/2,h*.46,Math.min(w,h)*.3,'#ffd400',1+(1-q)*2.5)}cx.globalAlpha=1;cx.restore()}
// 決着の瞬間: 白い光と、まわりから集まる線
// 決定的な一撃: 当たった所から、まわりが暗くなって光の亀裂が走る
function critFx(w,h){if(!crit||calm)return;const t=W.t-crit.t,L=crit.last?20:9;if(t<0||t>=L)return;const q=1-t/L,[x,y]=toS(crit.x,crit.y),D=Math.hypot(w,h),g=cx.createRadialGradient(x,y,D*.05,x,y,D*.55);g.addColorStop(0,'#0b0d1800');g.addColorStop(1,crit.last?'#0b0d18f0':'#0b0d1890');cx.globalAlpha=Math.min(1,q*1.8);cx.fillStyle=g;cx.fillRect(0,0,w,h);
 const n=crit.last?11:6;for(const[c,lw]of[[COL[crit.i],crit.last?11:7],['#ffffff',crit.last?4.5:3]]){cx.strokeStyle=c;cx.lineWidth=lw*q+.5;cx.lineJoin='miter';for(let i=0;i<n;i++){let a=i*6.283/n+crit.x*.01,r=D*.05;cx.beginPath();for(let k=0;k<6;k++){const e=a+((i*31+k*17)%9-4)*.045*(k?1:0);cx[k?'lineTo':'moveTo'](x+Math.cos(e)*r,y+Math.sin(e)*r);r+=D*(crit.last?.085:.036)*(1+((i*7+k*5)%5)*.13)}cx.stroke()}}cx.globalAlpha=1}
// 上に飛ばされたとき、たまに画面にぶつかってずり落ちる
// 上に飛んでいって、空のむこうで「キラーン」と光る星(飛んでいくキャラは render の fly)
const FLYT=.6;function starKO(w,h){for(const p of W.fx)if(p.k==='fly'&&p.sx!==undefined){const q=1-p.l;if(q<FLYT)continue;const t=(q-FLYT)/(1-FLYT),a=Math.sin(Math.min(1,t*1.1)**.6*Math.PI),S=Math.min(w,h)*.2*(.3+a),x=p.sx*w,y=p.sy*h;if(a<=0)continue;cx.save();cx.translate(x,y);cx.globalCompositeOperation='lighter';
  const g=cx.createRadialGradient(0,0,0,0,0,S*.8);g.addColorStop(0,`rgba(255,252,220,${a})`);g.addColorStop(.22,`rgba(255,238,150,${a*.5})`);g.addColorStop(1,'rgba(255,238,150,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,S*.8,0,6.3);cx.fill();
  cx.rotate(t*1.1);cx.globalAlpha=Math.min(1,a*1.5);cx.fillStyle='#fff';for(const[L,T,o]of[[1,.06,0],[.42,.05,.785]]){cx.beginPath();for(let i=0;i<8;i++){const r=S*(i%2?T:L),b=i*.7854+o;cx.lineTo(Math.cos(b)*r,Math.sin(b)*r)}cx.closePath();cx.fill()}cx.restore()}}
function screenKO(w,h){for(const p of W.fx)if(p.k==='scr'){const im=FACE[p.c],q=1-p.l;if(q>=.58&&!p.bd){p.bd=1;const[wx,wy]=toW(w*(.5+(p.x/B.r)*.26),h+10);koFx(clamp(wx,B.l,B.r),Math.min(wy,B.b-8),p.i)} // 画面に当たって、ずり落ちたら、下から「バーン」
  if(!im.complete||q>.62)continue;const u=Math.min(1,q/.09);if(u>=1&&!p.sd){p.sd=1;if(!W.demo&&mode==='play')SND.bonk()}const S=Math.min(w,h)*.42*(.25+.75*u),x=w*(.5+(p.x/B.r)*.26),y=h*.36+Math.max(0,q-.22)**2*h*4.4;if(q<.4&&u>=1){cx.globalAlpha=1-q/.4;cx.strokeStyle='#fff';cx.lineWidth=3;for(let i=0;i<9;i++){const a=i*.698+.2;cx.beginPath();cx.moveTo(x+Math.cos(a)*S*.46,h*.36+Math.sin(a)*S*.46);cx.lineTo(x+Math.cos(a+.12)*S*.66,h*.36+Math.sin(a+.12)*S*.66);cx.lineTo(x+Math.cos(a-.04)*S*.84,h*.36+Math.sin(a-.04)*S*.84);cx.stroke()}}cx.globalAlpha=Math.min(1,(.62-q)*8);cx.save();cx.translate(x,y);cx.rotate(.22);cx.scale(1.1,.94);cx.drawImage(im,-S/2,-S/2,S,S);cx.restore();cx.globalAlpha=1}}
function finish(w,h,t){if(t>34)return;const q=t/34,X=w/2,Y=h*.36,D=Math.hypot(w,h);cx.save();cx.translate(X,Y);for(let i=0;i<46;i++){const a=i*2.39996,r0=D*(.16+.3*q+(i*37%11)*.012),b=.012+(i*53%7)*.004;cx.globalAlpha=(1-q)*.85;cx.fillStyle=i%5?'#fff':'#ffd400';cx.beginPath();cx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);cx.lineTo(Math.cos(a-b)*D,Math.sin(a-b)*D);cx.lineTo(Math.cos(a+b)*D,Math.sin(a+b)*D);cx.fill()}cx.restore();if(t<9){cx.globalAlpha=(1-t/9)*.85;cx.fillStyle='#fff';cx.fillRect(0,0,w,h)}cx.globalAlpha=1}
function slam(s,x,y,sz,col,k=1,band){cx.save();cx.translate(x,y);if(band){cx.save();cx.transform(1,-.07,0,1,0,0);cx.fillStyle='#0b0d18e6';cx.fillRect(-x-20,-sz*.72,VW+40,sz*1.44);cx.fillStyle=band;cx.fillRect(-x-20,-sz*.72,VW+40,sz*.09);cx.fillRect(-x-20,sz*.63,VW+40,sz*.09);cx.restore()}cx.transform(k,-.07*k,-.18*k,k,0,0);text(s,0,0,sz,col,sz*.2);cx.restore()}
// いかのスミ: n 個まで、だんだん大きいのがふえて画面をうめていく(すけない)
let inkV=0;const BLOT=[[.5,.36,.12],[.24,.3,.17],[.76,.3,.2],[.33,.66,.22],[.68,.64,.24],[.08,.62,.26],[.93,.62,.27],[.5,.12,.29]];
function inkBlot(w,h,n){const u=Math.min(w,h);cx.globalAlpha=1;cx.fillStyle='#120d1c';BLOT.forEach(([x,y,r],i)=>{const o=clamp(n-i,0,1);if(!o)return;const X=x*w,Y=y*h,Q=r*u*o;cx.beginPath();for(let k=0;k<=72;k++){const a=k/72*6.283,q=Q*(1+.13*Math.sin(a*5+i)+.08*Math.sin(a*9+i*2));cx[k?'lineTo':'moveTo'](X+Math.cos(a)*q*1.25,Y+Math.sin(a)*q)}cx.fill();for(let k=0;k<3;k++){cx.beginPath();cx.arc(X+Math.cos(i+k*2.1)*Q*1.6,Y+Math.sin(i+k*2.1)*Q*1.3,Q*.13,0,6.3);cx.fill()}})}
// 画面の外に出たキャラを、はしっこのまるいマドに出す(スマブラのルーペ)
function offs(w,h){if(RP.on)return;const bot=h-HM,m=34;for(const f of W.fs){if(f.dead||f.out||f.frz>0||G.mode===1&&!(f.hu>=0))continue;const[x,y]=toS(f.x,f.y);if(x>-10&&x<w+10&&y>-10&&y<bot+10)continue;const X=clamp(x,m+6,w-m-6),Y=clamp(y,m+6,bot-m-6),im=FACE[f.c],a=Math.atan2(y-Y,x-X);cx.save();cx.translate(X,Y);cx.fillStyle=COL[f.i];cx.beginPath();cx.moveTo(Math.cos(a)*(m+13),Math.sin(a)*(m+13));cx.lineTo(Math.cos(a+.5)*m,Math.sin(a+.5)*m);cx.lineTo(Math.cos(a-.5)*m,Math.sin(a-.5)*m);cx.closePath();cx.fill();cx.beginPath();cx.arc(0,0,m,0,6.3);cx.fillStyle='rgba(255,255,255,.92)';cx.fill();cx.lineWidth=5;cx.strokeStyle=COL[f.i];cx.stroke();if(im&&im.complete){cx.beginPath();cx.arc(0,0,m-3,0,6.3);cx.clip();cx.drawImage(im,-m,-m,m*2,m*2)}cx.restore()}}
// 「何秒に1回」のキャラの、次に使えるまでの時間。[残りフレーム, もとのフレーム]。使えるときは残り0、出さないときは null
function cdOf(f){const s=f.s;if(s.hunt||s.bite)return[f.tk||0,HUNT];if(s.fart)return[FART.every-f.lt%FART.every,FART.every];if(s.duck)return f.n<3?[DUCKT-(f.dk||0),DUCKT]:null;if(s.heal)return f.hl>0?[f.hl,180]:null;return null}
function cdI(f,x,y,k){const c=cdOf(f);if(!c)return;const[t,m]=c,r=15*k;cx.save();cx.translate(x,y);cx.beginPath();cx.arc(0,0,r+3*k,0,6.3);cx.fillStyle='#14234b';cx.fill();
 if(t<=0){const q=1+Math.sin(W.t*.18)*.08;cx.beginPath();cx.arc(0,0,r*q,0,6.3);cx.fillStyle='#ff5a2a';cx.fill();starI(0,0,9*k*q)}
 else{cx.beginPath();cx.arc(0,0,r,0,6.3);cx.fillStyle='#46527a';cx.fill();cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,r,-1.571,-1.571+6.283*(1-t/m));cx.closePath();cx.fillStyle='#ff9a3a';cx.fill();text(Math.ceil(t/60),0,1*k,17*k,'#fff',5*k)}cx.restore()}
function overlay(w,h,dpr){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);const s=W.cam.s;
 for(const p of W.fx)if(p.k==='txt'){const[x,y]=toS(p.x,p.y);cx.globalAlpha=clamp(p.l*2,0,1);text(p.s,x,y,clamp(36*s,20,46),p.col,8)}cx.globalAlpha=1;
 for(const f of W.fs){if(f.dead||f.out||f.s.cling===2&&f.cl>0||!entOf(W.fs.indexOf(f)))continue;const[x,yy]=toS(f.x,f.y-(RAD+(TALL[f.c]||12))*f.sz),k=clamp(s*1.1,.8,1.35),y=yy-8*k,n=Math.floor(f.g+.001);
  const bw=46*k;cx.fillStyle='#14234b';cx.fillRect(x-bw/2-2,y-5*k,bw+4,9*k);cx.fillStyle=n<1?'#ff5a4a':'#fff';cx.fillRect(x-bw/2,y-3*k,bw*(f.g>=f.s.gm?1:f.g-n),5*k);text(n,x,y-26*k,38*k,f.stun>0?'#aeb6c6':'#fff',10*k);if(f.uc<=0)pooI(x+27*k,y-25*k,11*k,'#ffd21f');cdI(f,x-(n>9?46:36)*k,y-25*k,k);
  if(f.rv>0)text(`混乱！ ${(f.rv/60).toFixed(1)}秒`,x,Math.max(22,y-(f.hu>=0?80:56)*k),24*k,'#f09bff',8*k); // チョウの粉(ユーザーの希望で、頭の上に出す)
  if(f.di>0){const n=Math.floor(f.di/60),u=f.di%60,z=(30+Math.max(0,u-38)*1.6)*k,X=x+50*k,Y=y+24*k,P=[[],[0],[-1,1],[-1,0,1],[-2,-1,1,2],[-2,-1,0,1,2],[-2,-1,1,2,-3,3]][n]; // サイコロの目
   cx.fillStyle='#fff';cx.strokeStyle='#14234b';cx.lineWidth=3.5*k;cx.beginPath();cx.rect(X-z/2,Y-z/2,z,z);cx.stroke();cx.fill();cx.fillStyle=n===1?'#e0283c':'#1c1626';const D={'0':[0,0],'-1':[-1,1],'1':[1,-1],'-2':[-1,-1],'2':[1,1],'-3':[-1,0],'3':[1,0]};for(const q of P){cx.beginPath();cx.arc(X+D[q][0]*z*.26,Y+D[q][1]*z*.26,z*(n===1?.17:.095),0,6.3);cx.fill()}}
  if(f.tb>0){const u=(f.tb%60)/60;text(Math.ceil(f.tb/60),x+44*k,y+26*k,(34+u*18)*k,f.tb<=60?'#ff4a3a':'#ffd21f',9*k)} // 時計ばくだんの残り秒数
  if(f.stun>0){for(let j=0;j<4;j++){const q=W.t*.13+j*1.571;cx.globalAlpha=Math.sin(q)>0?1:.45;starI(x+Math.cos(q)*30*k,y+15*k+Math.sin(q)*7*k,7*k)}cx.globalAlpha=1;}
  if(mode==='play'&&f.hu>=0&&!(f.rv>0)){const t=y-54*k+Math.sin(W.t*.12)*3*k;cx.fillStyle=COL[f.i];cx.strokeStyle='#fff';cx.lineWidth=3;cx.lineJoin='round';cx.beginPath();cx.moveTo(x-13*k,t-14*k);cx.lineTo(x+13*k,t-14*k);cx.lineTo(x,t+4*k);cx.closePath();cx.stroke();cx.fill();text(me_(f),x,t-25*k,19*k,'#fff',6*k)}else if(mode==='play'&&!(f.rv>0))text(tag(f),x,y-54*k,15*k,COL[f.i],5*k);
  if(mode==='play'&&(W.party?PT.s[f.hu]&&(PT.s[f.hu].x||PT.s[f.hu].y):f.hu===0&&(mouse.on||KY.on&&(KY.x||KY.y)))&&!paused&&!W.over){const K_=W.party?PT.s[f.hu]:KY,mo=W.party?K_.km&&K_.src==='m'&&mouse.on:mouse.on,[a,b]=toS(f.x,f.y),kl=Math.hypot(K_.x,K_.y)||1,dx=mo?mouse.x-a:K_.x/kl*(46*s+96),dy=mo?mouse.y-b:K_.y/kl*(46*s+96),d=Math.hypot(dx,dy);if(d>46*s+18){const u=dx/d,v=dy/d,r0=40*s+6,r1=Math.min(d-10,r0+110);for(const[lw,c]of[[8,'#14234b'],[4,'#fff']]){cx.strokeStyle=c;cx.lineWidth=lw;cx.lineCap='round';cx.setLineDash([1,12]);cx.beginPath();cx.moveTo(a+u*r0,b+v*r0);cx.lineTo(a+u*r1,b+v*r1);cx.stroke()}cx.setLineDash([]);cx.save();cx.translate(a+u*r1,b+v*r1);cx.rotate(Math.atan2(v,u));cx.fillStyle='#fff';cx.strokeStyle='#14234b';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(15,0);cx.lineTo(-3,-9);cx.lineTo(-3,9);cx.closePath();cx.fill();cx.stroke();cx.restore()}}}
 if(mode!=='play')return;
 offs(w,h);
 if(W.flash&&!calm){const q=1-(W.t-W.flash.t)/16;if(q>0&&q<=1){cx.globalAlpha=q*.34;cx.fillStyle=W.flash.c;cx.fillRect(0,0,w,h);cx.globalAlpha=1}}
 critFx(w,h);starKO(w,h);screenKO(w,h);
 if(W.party)ptInk(s);else{const f=W.fs.find(f=>f.hu===0);const v=f&&!f.out&&!f.dead?f.ink:0;inkV=Math.abs(v-inkV)<.02?v:inkV+(v-inkV)*(v>inkV?.3:.08);if(inkV>0)inkBlot(w,h,inkV)}
 const n=W.fs.length,rows=Math.ceil(n/Math.max(4,Math.floor(w/(h<520?80:130))))/* スマホの横は、コートがかくれないように1段 */,per=Math.ceil(n/rows),cw=Math.min(290,(w-10)/per),z=clamp(cw/232,.36,1.22),rh=112*z,dh=rows===1&&z>=.9?36:0,pl=G.mode!==3/* バトロワは％も残機もないので、下の板を出さない(ユーザーの希望) */;HM=pl?rows*rh*.72+dh:8;{const q=Math.round(8+dh+86*z+(rows-1)*rh+30*z);if(tgB!==q){tgB=q;$('tg').style.bottom=Math.max(h<520?0:118,q)+'px'}}const mt=topM(w,h);
 if(pl)W.fs.forEach((f,i)=>{const row=Math.floor(i/per),inRow=row<rows-1?per:n-per*(rows-1);const X=w/2+cw*(i%per-inRow/2)+(cw-216*z)/2;plate(f,X,h-8-dh-86*z-(rows-1-row)*rh,z);if(dh&&!f.dead)plateD(f,X,h-dh-3,cw-10)});
 if(!G.mode&&!G.rule&&!W.over&&W.t>=LATE()&&W.t<LATE()+200)text('ここから、だんだんふっとびやすくなる！',w/2,70+mt*.6,Math.min(24,w/21),'#ffd400',7);
 if(G.mode)modeHud(w,h);else if(G.rule&&!W.over){const q=Math.ceil(W.tl/60);text(Math.floor(q/60)+':'+String(q%60).padStart(2,'0'),w/2,34+mt,q<=10?48:38,q<=10?'#ff5a4a':'#fff',8)}
 const m=Math.min(96,w/7.4);if(G.rule&&!W.over&&W.cd<50&&W.tl>0&&W.tl<=300){const q=1-(W.tl%60||60)/60;cx.globalAlpha=.75*Math.min(1,(1-q)*3);slam(Math.ceil(W.tl/60),w/2,h*.36,m*2.3,'#fff',1+Math.max(0,.25-q)*2);cx.globalAlpha=1}if(W.over)finish(w,h,W.over);$('tg').style.visibility=W.cd>128||RP.on?'hidden':'';if(W.cd>128)versus(w,h,206-W.cd);else if(W.cd>50){const q=((W.cd-50)%26)/26;cx.globalAlpha=Math.min(1,(1-q)*5);slam(Math.ceil((W.cd-50)/26),w/2,h*.36,m*2.1,'#fff',1+Math.max(0,q-.7)*5);cx.globalAlpha=1}else if(W.cd>0)slam('GO!',w/2,h*.36,m*2,'#ffd400',1+Math.max(0,W.cd-42)*.12,'#e60019');if(W.over)slam(G.mode?['','レース終了！','試合終了！','決着！','試合終了！'][G.mode]:G.rule&&W.tl===0?'タイムアップ！':'そこまで！',w/2,h*.36,m*1.5,'#fff',1+Math.max(0,8-W.over)*.2,'#e60019')}
// ---------- 入力 ----------
// キーボード: 矢印で向き、スペースで💩。向きは cfg.kd=0 なら「飛ぶ向き」、1 なら「うんちの向き」
const KY={on:false,at:-1e9,x:0,y:0,t:0,n:0};
const key={},buf=[0,0],mouse={on:false,x:0,y:0,q:null,hold:0,n:0};
const MAP=[['KeyA','KeyD','KeyW','KeyS',['KeyF','Space']],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',['Enter','Slash','NumpadEnter']]];
addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('sndD').hidden){sndOpen(false);return}if(e.code==='Escape'&&mode!=='play'&&!e.isComposing){const d=padScope();if(d&&CLOSE[d.id]){$(CLOSE[d.id]).click();return}}if(mode!=='play'||!$('sndD').hidden)return;if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat&&!(e.code==='Escape'&&performance.now()-lostAt<250))pause(!paused);return}if(paused||!$('resD').hidden||e.ctrlKey||e.metaKey)return;const m=MAP.findIndex(k=>k.flat().includes(e.code));if(m<0)return;e.preventDefault();const p=W.humans>1&&!W.party?m:0;if(!e.repeat&&MAP[m][4].includes(e.code)){buf[p]=10;KY.n=0;skipVs()}if(!p){KY.on=true;KY.at=performance.now();if(mouse.on){mouse.on=false;curUI()}}if(!e.repeat||!MAP[m][4].includes(e.code))key[e.code]=1});
// スペース連打のまま結果やポーズの画面が出たとき、ボタンを勝手に押さないようにする
let dlgAt=-1e9,dlgKey=-1e9,dlgOk=false;for(const n of['keydown','keyup'])addEventListener(n,e=>{if((e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter')&&mode==='play'&&(!$('resD').hidden||!$('pzD').hidden)){const n=performance.now();if(e.type==='keydown'){if(!e.repeat){dlgOk=n-dlgAt>900&&n-dlgKey>350}dlgKey=n}if(!dlgOk||e.repeat)e.preventDefault()}},true);
const keyOff=()=>{for(const k in key)key[k]=0;KY.n=KY.x=KY.y=KY.t=0};addEventListener('blur',keyOff);addEventListener('keyup',e=>{key[e.code]=0});addEventListener('contextmenu',e=>{if(mode==='play')e.preventDefault()});
addEventListener('blur',()=>{for(const k in key)key[k]=0;if(mode==='play'&&!W.over&&!NET.room)pause(true)});
// マウス固定: 試合中はブラウザにマウスを預けて、専用のカーソル(#cur)を動かす。画面の外には出ない。Escで外れてメニューが開く
let locked=false,lockNo=false,lostAt=-1e9,inGl=false;
const canLock=()=>!W.party&&cfg.lock&&!lockNo&&!touched&&mode==='play'&&W.humans&&!paused&&!W.over&&['pzD','sndD','resD'].every(i=>$(i).hidden)&&!!gl.requestPointerLock;
function lockTry(again=true){if(locked||!canLock())return;const ng=e=>{if(e&&e.name==='SecurityError'){lockNo=true;return}if(again)setTimeout(()=>{if(navigator.userActivation&&navigator.userActivation.isActive)lockTry(false)},1300)};try{const p=gl.requestPointerLock();if(p&&p.catch)p.catch(ng)}catch(e){ng(e)}}
// 3Dが途中で切れたとき(スマホで裏に回したあとなど): 見えない間はポーズ。もどったら、1回だけ描いて使い回している空を描き直す
gl.addEventListener('webglcontextlost',()=>{if(mode==='play'&&!paused&&!W.over&&!NET.room)pause(true)});gl.addEventListener('webglcontextrestored',()=>SKY.reset());
const lockEnd=()=>{if(document.pointerLockElement)document.exitPointerLock()};
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===gl;if(locked){lockAt=performance.now();if(!canLock())lockEnd();else if(mouse.x||mouse.y)mouse.on=true;else{mouse.x=innerWidth/2;mouse.y=innerHeight/2} /* まだマウスを使っていない人(キーボード、コントローラー)には、照準を出さない */}else if(was){lostAt=performance.now();mouse.hold=0;if(canLock())pause(true)}curUI()});
function curUI(){const c=$('cur'),on=mode==='play'&&W.humans&&(!W.party||!!kmP())&&mouse.on&&!paused&&(locked||inGl)&&['pzD','sndD','resD'].every(i=>$(i).hidden);c.hidden=!on;if(on)c.style.transform=`translate(${mouse.x}px,${mouse.y}px)`}
let lockAt=0;const mpos=e=>{if(locked){if(performance.now()-lockAt<60||Math.abs(e.movementX)>innerWidth*.45||Math.abs(e.movementY)>innerHeight*.6)return; // 固定した直後などに出る、とびすぎた値は捨てる
 mouse.x=clamp(mouse.x+e.movementX,2,innerWidth-3);mouse.y=clamp(mouse.y+e.movementY,2,innerHeight-3)}else{mouse.x=e.clientX;mouse.y=e.clientY}};
addEventListener('pointermove',e=>{if(e.pointerType==='touch'){if(e.target===gl)mpos(e);return}mpos(e);inGl=locked||e.target===gl;if(inGl&&!(performance.now()-KY.at<800&&Math.abs(e.movementX)+Math.abs(e.movementY)<5)){mouse.on=true;KY.on=false}curUI()});document.addEventListener('pointerleave',()=>{if(!locked){inGl=false;curUI()}});
const skipVs=()=>{if(rpT()>12&&!NET.room&&W.gt>1)W.gt=1;if(W.cd>140&&!NET.room)W.cd=140}; // 対戦カードは、押せばとばせる
gl.addEventListener('pointerdown',e=>{if(mode!=='play'||paused)return;audio();skipVs();const t=e.pointerType==='touch';if(t)mouse.on=false;else{mouse.on=inGl=true;KY.on=false}
 if(locked){const b=document.elementsFromPoint(mouse.x,mouse.y).find(n=>n.tagName==='BUTTON');if(b){b.click();return}}else{mouse.x=e.clientX;mouse.y=e.clientY;if(!t)lockTry()}curUI();if(t||e.button===0||e.button===2)mouse.q={s:(t?tapShoot:e.button===2)?1:-1,x:mouse.x,y:mouse.y,t:10};mouse.hold=mouse.q?mouse.q.s:0;mouse.n=0});
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>{mouse.hold=0});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touched=true},true);
function clearInput(i,hold){if(W&&W.party){const p=PT.s[i];if(p){p.q=null;if(hold)p.hold=0}return}buf[i]=0;if(!i)mouse.q=PAD.q=null;if(hold){if(!i)mouse.hold=PAD.hold=0;KY.n=KY.t=0;for(const k of MAP)for(const c of k[4])key[c]=0}} // hold: 押しっぱなしもやめさせる(押し直すまで撃たない)
// ためうんち(ゴリラ): うんちのボタンを押しているあいだ大きくなり、はなすと出る
function holdShot(f){if(f.stun>0){f.hold=0;return null}const kd=MAP.some(k=>k[4].some(c=>key[c]));
 if(PAD.q&&PAD.q.s<0){f.hq=PAD.q.s;PAD.q=null;f.hold=f.hold||1;f.hr=0;f.hk=2}else if(mouse.q&&mouse.q.s<0){f.hq=mouse.q.s;mouse.q=null;f.hold=f.hold||1;f.hr=f.hk=0}else if(buf[0]){buf[0]=0;f.hold=f.hold||1;f.hr=0;f.hk=1}
 if(!f.hold)return null;if(f.hk===2?PAD.hold===f.hq:f.hk?kd:mouse.hold===f.hq){f.hold=Math.min(61,f.hold+1);f.hr=0;return Z}
 if(f.cool||f.g<f.s.cost){if(++f.hr>20)f.hold=0;return Z} // まだ撃てないときは、少しだけ待つ
 const ch=(f.hold-1)/60;let ax,ay;if(f.hk){const q=f.hk===2?f.hq:cfg.kd?1:-1,x=KY.x,y=KY.y;ax=x*q;ay=x||y?y*q:1}else{const[wx,wy]=toW(mouse.x,mouse.y);ax=wx-f.x;ay=wy-f.y;if(Math.hypot(ax,ay)<14){ax=0;ay=1}else{ax*=f.hq;ay*=f.hq}}return{fire:true,ax,ay,ch}}
// コントローラー: スティックか十字キーで向き。A・X・R で「そっちへ飛ぶ」、B・Y・L で「そっちへ撃つ」。長押しで連射。＋でポーズ
// ニンテンドーのコントローラーは A/B と X/Y の場所が逆なので、書いてある文字に合わせる(nin)
// メニューでは、スティックで選んで A で決定、B でもどる、＋で始める
const PAD={x:0,y:0,q:null,hold:0,n:0,was:{},nav:0,el:null,scope:null,at:0,box:null};
const padFly=[0,2,5,7],padShot=[1,3,4,6],CLOSE={sndD:'sndX',ruleD:'ruleX',howD:'howX',nmD:'nmX',pzD:'resume'};
const seen_=e=>!e.disabled&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
function padMark(e){if(PAD.el&&PAD.el!==e)PAD.el.classList.remove('padon');PAD.el=e;if(!e)return;e.classList.add('padon');PAD.box=e.getBoundingClientRect();if(e.id!=='howX')e.scrollIntoView({block:'nearest'});
 if(e.classList.contains('tile')&&hov!==+e.dataset.c){hov=+e.dataset.c;selPrev()}else if(!e.classList.contains('tile')&&hov!==null&&!$('sel').hidden){hov=null;selPrev()}}
function padScope(){const d=[...document.querySelectorAll('.dlg')].filter(e=>!e.hidden).pop();return d||(mode==='play'?null:$('sel').hidden?$('menu'):$('sel'))}
function padNav(sc,dx,dy){const L=[...sc.querySelectorAll('button,input[type=range],.panel.pick')].filter(seen_);if(!L.length)return;const b=PAD.box;
 if(!PAD.el||!PAD.el.isConnected||!sc.contains(PAD.el)||!seen_(PAD.el)){if(PAD.scope!==sc||!b){padMark(sc.id==='sel'?sc.querySelector('.tile.on')||L[0]:L.find(e=>e.classList.contains('sun')||e.className==='mode')||L[0]);return}
  let m=null,md=1e9;for(const e of L){const q=e.getBoundingClientRect(),d=Math.hypot(q.left+q.width/2-b.left-b.width/2,q.top+q.height/2-b.top-b.height/2);if(d<md){md=d;m=e}}padMark(m);if(!dx&&!dy)return} // 画面が作り直されたら、同じ場所のボタンを選び直す
 if(!dx&&!dy)return;const e0=PAD.el;if(e0.type==='range'&&dx){e0.value=+e0.value+dx*5;e0.dispatchEvent(new Event('input'));e0.dispatchEvent(new Event('change'));return}
 const a=e0.getBoundingClientRect();let m=null,md=1e9;for(const e of L){if(e===e0)continue;const q=e.getBoundingClientRect();let go,side;
  if(dx){go=dx>0?q.left-a.right:a.left-q.right;side=Math.max(0,q.top-a.bottom,a.top-q.bottom);if((q.left+q.width/2-a.left-a.width/2)*dx<=2)continue;if(side>0)side+=60}
  else{go=dy>0?q.top-a.bottom:a.top-q.bottom;side=Math.max(0,q.left-a.right,a.left-q.right);if((q.top+q.height/2-a.top-a.height/2)*dy<=2)continue}
  const c=dx?Math.abs(q.top+q.height/2-a.top-a.height/2):Math.abs(q.left+q.width/2-a.left-a.width/2),d=Math.max(0,go)+side*3+c*.35;if(d<md){md=d;m=e}}
 if(dy>0&&e0.classList.contains('tile')&&m&&!m.classList.contains('tile')){const X=q=>{const r=q.getBoundingClientRect();return Math.abs(r.left+r.width/2-a.left-a.width/2)},q=[...sc.querySelectorAll('.panel.pick')].sort((p,q)=>X(p)-X(q))[0];if(q)m=q} // キャラの一覧の下は、いちばん近いわく
 if(m){padMark(m);SND.hov()}else if(dy&&sc.classList.contains('dlg'))sc.scrollBy(0,dy*130)} // 行き先のボタンがなければ、長い説明を上下に動かす
// ゲームキューブのコントローラーを、接続タップ(PCモード)でつないだとき。ボタンの番号がふつうとちがうので、ふつうの並び(0=A 1=B 2=X 3=Y 6=L 7=R 5=Z 9=スタート 12〜15=十字)に直す
// 数字は SDL_GameControllerDB の Windows の欄から。[A,B,X,Y]。残りは同じ: L=4 R=5 Z=7 スタート=9 十字=12上 13右 14下 15左、L と R の深さは axes 3, 4
// タップは、何もささっていない口も「つながっている」と言うので、1回でもボタンが押された口だけを数える
const GCT={'0079:1843':[1,2,0,3],'0079:1844':[1,2,0,3],'0079:1845':[1,0,2,3],'0079:1846':[1,0,2,3],'0079:1847':[1,0,2,3],'1a34:f705':[2,3,1,0]},gcOn=new Set();
const gcKey=p=>{if(p.mapping==='standard')return'';const m=/vendor:\s*([0-9a-f]{4}).*product:\s*([0-9a-f]{4})/i.exec(p.id)||/^([0-9a-f]{4})-([0-9a-f]{4})-/i.exec(p.id);return m?(m[1]+':'+m[2]).toLowerCase():''};
function padList(){const L=[],now=new Set();for(const p of navigator.getGamepads?navigator.getGamepads():[]){if(!p||!p.connected||p.buttons.length<6)continue;const g=GCT[gcKey(p)];if(!g){L.push(p);continue}
  now.add(p.index);const b=n=>!!(p.buttons[n]&&p.buttons[n].pressed),a=n=>p.axes[n]||0;if(p.buttons.some(q=>q.pressed))gcOn.add(p.index);if(!gcOn.has(p.index))continue;
  const o=Array(17).fill(false);g.forEach((n,k)=>{o[k]=b(n)});o[5]=b(7);o[6]=b(4)||a(3)>.2;o[7]=b(5)||a(4)>.2;o[9]=b(9);o[12]=b(12);o[13]=b(14);o[14]=b(15);o[15]=b(13);
  L.push({gc:true,id:p.id,index:p.index,connected:true,axes:[a(0),a(1)],buttons:o.map(v=>({pressed:v,value:+v}))})}
 for(const i of gcOn)if(!now.has(i))gcOn.delete(i);return L}
function padPoll(){if(ptPoll()){PAD.scope=null;PAD.was={};PAD.q=null;PAD.hold=PAD.x=PAD.y=0;if(PAD.el){PAD.el.classList.remove('padon');PAD.el=null}return}let P=null;try{for(const p of padList()){const on=p.buttons.some(b=>b.pressed)||Math.hypot(p.axes[0]||0,p.axes[1]||0)>.4;if(on||!P)P=p;if(on)break}}catch(e){}
 if(!P||!document.hasFocus()){PAD.x=PAD.y=PAD.hold=0;PAD.q=null;return}
 const nin=!P.gc&&/057e|nintendo|joy-con|pro controller/i.test(P.id),d=k=>{const n=nin&&k<4?k^1:k;return!!(P.buttons[n]&&P.buttons[n].pressed)},E=n=>d(n)&&!PAD.was[n],any=L=>L.some(E);let x=P.axes[0]||0,y=P.axes[1]||0;if(Math.hypot(x,y)<.35)x=y=0;if(d(14))x=-1;if(d(15))x=1;if(d(12))y=-1;if(d(13))y=1;
 const sc=padScope(),now=performance.now(),hit=[...Array(16).keys()].some(E);if(hit||x||y){document.body.classList.add('pad');if(hit)try{audio()}catch(e){}}
 if(sc!==PAD.scope){PAD.at=now;if(PAD.el){PAD.el.classList.remove('padon');PAD.el=null}PAD.nav=now+250}
 if(!sc){PAD.scope=null;PAD.x=x;PAD.y=y;if(x||y||hit){KY.on=true;KY.at=now;if(mouse.on){mouse.on=false;curUI()}}
  if(any(padFly)){PAD.q={s:-1,t:10};PAD.hold=-1;PAD.n=0;skipVs()}else if(any(padShot)){PAD.q={s:1,t:10};PAD.hold=1;PAD.n=0;skipVs()}
  if(PAD.hold&&!(PAD.hold<0?padFly:padShot).some(d))PAD.hold=0;if(E(9))pause(true)}
 else{PAD.x=PAD.y=PAD.hold=0;PAD.q=null;if(document.body.classList.contains('pad')){const D=Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)],mv=!!(x||y);if(!mv)PAD.nav=Math.min(PAD.nav,now),PAD.rep=0;
   if(PAD.scope!==sc||!PAD.el||!PAD.el.isConnected||!seen_(PAD.el))padNav(sc,0,0);PAD.scope=sc;if(mv&&now>=PAD.nav){PAD.nav=now+(PAD.rep?95:330);PAD.rep=1;padNav(sc,...D)}
   const wait_=sc.id==='resD'?900:mode==='play'?300:180;if(now-PAD.at>wait_){if(E(0)&&PAD.el){PAD.el.click()}else if(E(1)){const b=$(CLOSE[sc.id]||(sc.id==='sel'?'selBack':sc.id==='menu'&&view==='online'?'onBack':''));if(b)b.click()}
    else if(E(9)){const b=sc.id==='sel'?$('go'):sc.id==='pzD'?$('resume'):sc.id==='resD'?$('again'):null;if(b&&seen_(b))b.click()}}}}
 for(let n=0;n<16;n++)PAD.was[n]=d(n)}
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>3&&document.body.classList.contains('pad')){document.body.classList.remove('pad');if(PAD.el)PAD.el.classList.remove('padon');PAD.el=null}});
function human(i,f){if(W.party)return ptHuman(i,f);if(!i&&PAD.hold&&!(f.s.hold&&PAD.hold<0)&&++PAD.n>22&&!f.cool&&!f.stun&&f.g>=f.s.cost&&!PAD.q){PAD.q={s:PAD.hold,t:4};PAD.n=8}
 if(!i&&mouse.hold&&!(f.s.hold&&mouse.hold<0)&&++mouse.n>22&&!f.cool&&!f.stun&&f.g>=f.s.cost&&!mouse.q){mouse.q={s:mouse.hold,x:mouse.x,y:mouse.y,t:4};mouse.n=8} // 長押しで連射
 let x=0,y=0,fire=false;MAP.forEach((k,m)=>{if(W.humans>1&&m!==i)return;x+=(key[k[1]]|0)-(key[k[0]]|0);y+=(key[k[3]]|0)-(key[k[2]]|0)});
 if(!i&&(PAD.x||PAD.y)){x=PAD.x;y=PAD.y}
 if(!i){if(x||y){KY.x=x;KY.y=y;KY.t=7}else if(KY.t>0){KY.t--;x=KY.x;y=KY.y}else KY.x=KY.y=0; // 矢印をはなした直後のスペースでも、その向きに出す
  const h=MAP.some((k,m)=>(W.humans<2||m===i)&&k[4].some(c=>key[c]));if(!h)KY.n=0;else if(!f.s.hold&&++KY.n>22&&!f.cool&&!f.stun&&f.g>=f.s.cost&&!buf[0]){buf[0]=4;KY.n=8}}
 if(!i&&f.s.hold){const q=holdShot(f);if(q)return q}
 if(buf[i]){buf[i]--;fire=true}
 if(!i&&PAD.q){const q=PAD.q;if(--q.t<0)PAD.q=null;else return x||y?{fire:true,ax:x*(f.s.fwd?-1:q.s),ay:y*(f.s.fwd?-1:q.s)}:{fire:true,ax:0,ay:1}}
 if(!i&&mouse.q){const q=mouse.q;if(--q.t<0)mouse.q=null;else{const[wx,wy]=toW(q.x,q.y),dx=wx-f.x,dy=wy-f.y;if(Math.hypot(dx,dy)<14)return{fire:true,ax:0,ay:1};const sg_=f.s.fwd?-1:q.s;return{fire:true,ax:dx*sg_,ay:dy*sg_}}}
 if(!x&&!y)return{fire,ax:0,ay:1};const q=cfg.kd&&!f.s.fwd?1:-1;return{fire,ax:x*q,ay:y*q}}
// ---------- みんなで(1つの画面で8人まで。Chrome は 155 から8つまで見える。その前は4つまで。コントローラーだけ) ----------
// つないだ順に 1P, 2P…。PT.s[番号]={gp:コントローラーの番号, c:キャラ, ok:準備完了, x,y,q,hold:試合中の操作}
const PT={s:Array(8).fill(null),ord:[],at:0,go:0,c:[0,1,2,3,4,5,6,7]},// 出すわく: いる人とCPUの分だけ(ユーザーの希望。空いたわくは邪魔)。2つより少ないときだけ、「コントローラーをつないで」のわくを足す
 ptShow=()=>{const C=ptCpu(),S=PT.s.map((p,i)=>!!p||C[i]);let k=S.filter(v=>v).length;for(let i=0;k<2;i++)if(!S[i]){S[i]=true;k++}return S},
 // 出る人数(cfg.pn)は、1人ずつ増やしたり減らしたりできる(ユーザーの希望)。つないだ人より多い分が、CPUになる。人が入ると、CPUが1匹ぬける
 ptHu=()=>PT.s.filter(p=>p).length,ptSum=()=>Math.max(ptHu(),cfg.pn),ptCpu=()=>{let n=ptSum()-ptHu();return PT.s.map(p=>!p&&n-->0)},
 ptAdd=v=>{const h=ptHu(),n=clamp(ptSum()+v,h,8);if(n===ptSum())return;cfg.pn=n>h?n:0;PT.rdy=performance.now();SND.ui();ch()};
// キーボードとマウスの人(ユーザーの希望)。2つ合わせて1人分。「コントローラー」の1つとして、同じ仕組みに乗せる(PT.km が真の間だけ、'km' という口がある)
// 選ぶ画面: コインはマウスについてくる。矢印でも動く。クリックかスペースで置く、右クリックか Backspace で持ち直す。試合中は「ひとりで」と同じ
const KM={k:{},l:{},click:null,P:{index:'km',id:'キーボード・マウス',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}};
const KMB={Space:0,Enter:0,NumpadEnter:0,Backspace:1,KeyR:2},kmD=()=>[key,KM.k].map(K=>[(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0)]).find(v=>v[0]||v[1])||[0,0];
const kmPad=()=>{const P=KM.P,sc=padScope();[P.axes[0],P.axes[1]]=sc?kmD():[0,0];for(let n=0;n<3;n++){let on=false;for(const c in KMB)if(KMB[c]===n&&(KM.k[c]||KM.l[c]))on=true;P.buttons[n].pressed=!!sc&&on}KM.l={};return P};
const kmP=()=>PT.s.find(p=>p&&p.km&&!p.lost),kmIn=()=>{if(PT.km)return true;if(mode!=='menu'||view!=='party'||!PT.s.includes(null))return false;return PT.km=true},kmOff=()=>{KM.k={};KM.l={}};
{let tab=false;addEventListener('keydown',e=>{if(e.code==='Tab')tab=true;if(view!=='party'||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;const sc=padScope(),id=sc&&sc.id;if(id!=='sel'&&id!=='resD'||mode==='play'&&id!=='resD')return;
 const nav=/^(Arrow|Key[WASD]$)/.test(e.code);if(!nav&&!(e.code in KMB))return;if(tab&&!PT.km&&KMB[e.code]===0)return; /* Tab でボタンを選んでいる人の決定は、じゃましない */if(!PT.km&&(e.repeat||id!=='sel'))return;
 e.preventDefault();tab=false;if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if(!PT.km){if(kmIn()){try{audio()}catch(x){}}return}if(!e.repeat)KM.l[e.code]=1;KM.k[e.code]=1});
 addEventListener('keyup',e=>{delete KM.k[e.code];if(view==='party'&&PT.km&&e.code==='Space'&&mode!=='play'&&padScope()&&padScope().id==='sel')e.preventDefault()});addEventListener('blur',kmOff);addEventListener('pointerdown',()=>{tab=false},true)}
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||view!=='party'||mode!=='menu')return;const p=kmP();if(p){p.px=e.clientX;p.py=e.clientY}});
$('grid').addEventListener('click',e=>{if(view!=='party'||mode!=='menu'||!e.target.closest('.tile')||!kmIn())return;KM.click={x:e.clientX,y:e.clientY}});
$('sel').addEventListener('contextmenu',e=>{if(view==='party'){e.preventDefault();if(kmP())KM.l.Backspace=1}});
$('resD').addEventListener('click',e=>{if(view==='party'&&W.party&&!e.target.closest('button')&&kmP())KM.l.Space=1});
const ptAll=()=>{const m=new Map();try{for(const p of padList())m.set(p.index??0,p)}catch(e){}if(PT.km)m.set('km',KM.P);return m};
const ptD=P=>{const nin=!P.gc&&/057e|nintendo|joy-con|pro controller/i.test(P.id);return k=>{const n=nin&&k<4?k^1:k;return!!(P.buttons[n]&&P.buttons[n].pressed)}};
const ptWas=P=>{const d=ptD(P),w={};for(let n=0;n<16;n++)w[n]=d(n);return w};
const ptOn=()=>PT.s.filter(p=>p&&!p.lost);
function ptPoll(){if(PT.km)kmPad();const m=ptAll();PT.ord=PT.ord.filter(i=>m.has(i));for(const i of m.keys())if(!PT.ord.includes(i))PT.ord.push(i); // つないだ順は、ページを開いたときからずっと覚えておく
 if(view!=='party')return false;const play=mode==='play',now=performance.now();let re=false;
 PT.s.forEach((p,i)=>{if(!p||m.has(p.gp))return;if(!play){PT.s[i]=null;re=true}else if(!p.lost){p.lost=true;p.x=p.y=p.hold=0;p.q=null;re=true;if($('resD').hidden&&!W.over){pause(true);$('pzT').textContent=`${i+1}Pのコントローラーが切れました`}}});
 for(const gp of PT.ord){if(PT.s.some(p=>p&&p.gp===gp&&!p.lost))continue;const P=m.get(gp);let i=PT.s.findIndex(p=>p&&p.lost);if(i>=0){Object.assign(PT.s[i],{gp,km:gp==='km',lost:false,was:ptWas(P)});if(!$('pzD').hidden)$('pzT').textContent=`${i+1}Pがつながりました`;re=true}
  else if(!play&&(i=PT.s.indexOf(null))>=0){PT.s[i]={gp,km:gp==='km',c:PT.c[i],ok:false,x:0,y:0,q:null,hold:0,n:0,kx:0,ky:0,kt:0,nav:0,rep:0,bk:0,was:ptWas(P)};re=true;SND.pick()}}
 const sc=padScope(),id=sc?sc.id:'',mine=!sc||id==='sel'||id==='resD';if(re){if(id==='sel')ptUI();else if(id==='resD')ptRes()}
 if(!document.hasFocus()){for(const p of PT.s)if(p){p.x=p.y=p.hold=0;p.q=null}return mine}
 PT.s.forEach((p,i)=>{if(!p||p.lost)return;const P=m.get(p.gp),d=ptD(P),E=n=>d(n)&&!p.was[n],any=L=>L.some(E);let x=P.axes[0]||0,y=P.axes[1]||0;if(Math.hypot(x,y)<.35)x=y=0;if(d(14))x=-1;if(d(15))x=1;if(d(12))y=-1;if(d(13))y=1;
  if(!p.km&&[...Array(16).keys()].some(E)){document.body.classList.add('pad');try{audio()}catch(e){}}
  if(p.km&&!sc)kmPlay(p,i);
  else if(!sc){p.x=x;p.y=y;if(any(padFly)){p.q={s:-1,t:10};p.hold=-1;p.n=0;skipVs()}else if(any(padShot)){p.q={s:1,t:10};p.hold=1;p.n=0;skipVs()}if(W.cd>49)p.q=null;if(p.hold&&!(p.hold<0?padFly:padShot).some(d))p.hold=0;if(E(9))pause(true)}
  else{p.x=p.y=p.hold=0;p.q=null;if(p.km){mouse.q=null;buf[0]=buf[1]=0}if(now-PT.at>(id==='resD'?900:300)){if(p.km&&id==='sel'&&KM.click)kmPut(p,i,now);if(id==='sel')ptSel(p,i,P,E,d,now);else if(id==='resD'){if(E(0)||E(9))ptOk(p,true);else if(E(1))ptOk(p,false)}}}
  for(let n=0;n<16;n++)p.was[n]=d(n)});
 // 全員そろったら進む(少しだけ待つ。その間に取り消せる)
 if(mine&&sc&&view==='party'){if(id==='sel'){if(PT.dw){PT.dw=0;ptDraw()}ptCoins()}const L=ptOn(),all=id==='resD'&&L.length>0&&L.every(p=>p.ok);if(!all)PT.go=0;else if(!PT.go)PT.go=now+450;else if(now>PT.go){PT.go=0;SND.big();menu('party')}}
 return mine}
// 試合中のキーボードとマウス。向きは、マウスなら照準へ、キーボードなら矢印。左クリックとスペースで飛び、右クリックで撃つ(「うんちの向き」の設定なら、スペースも)
function kmPlay(p,i){const f=W.fs.find(f=>f.hu===i),[kx,ky]=kmD(),K=buf[0]||buf[1],fire=k=>k[4].some(c=>key[c]);if(mouse.q||mouse.on)p.src='m';if(K||kx||ky)p.src='k';
 if(p.src==='m'&&f){const q=mouse.q||mouse,[wx,wy]=toW(q.x,q.y),dx=wx-f.x,dy=wy-f.y,l=Math.hypot(dx,dy);p.x=l<14?0:dx/l;p.y=l<14?0:dy/l}else{p.x=kx;p.y=ky}
 if(mouse.q){p.q={s:mouse.q.s,t:10};p.hold=mouse.q.s;p.hs='m';p.n=0;mouse.q=null;skipVs()}else if(K){const s=cfg.kd?1:-1;p.q={s,t:10};p.hold=s;p.hs='k';p.n=0;skipVs()}buf[0]=buf[1]=0;
 if(W.cd>49)p.q=null;if(p.hold&&!(p.hs==='m'?mouse.hold:MAP.some(fire)))p.hold=0}
// クリックした所のキャラに置く。置いてあるキャラを、もう一度クリックすると持ち直す
function kmPut(p,i,now){const q=KM.click,t=document.elementFromPoint(q.x,q.y),e=t&&t.closest&&t.closest('.tile');KM.click=null;p.px=q.x;p.py=q.y;if(!e)return;const c=+e.dataset.c;if(p.ok&&c===p.c){p.ok=false;SND.pick()}else{p.c=PT.c[i]=c;p.ok=true;SND.place()}PT.dw=1;PT.rdy=now}
function ptOk(p,v){if(!!p.ok===v)return;p.ok=v;v?SND.place():SND.ui();mode==='play'?ptRes():ptDraw()}
// キャラ選び(ユーザーの希望で、「ひとりで」と同じ、コインを持って置く式)。スティックか十字で、自分のコインを自由に動かして、A で置く(=準備完了)。B で持ち直す。
// 置いたあとの手(輪)でも動かせて、ボタンの上で A を押すと、そのボタンが押せる。全員が置いたら、だれかの A か スタートで始まる
const ptRdy=()=>{const L=ptOn();return L.length>0&&L.every(p=>p.ok)&&ptSum()>1},ptGo=()=>{if(ptRdy()&&performance.now()-PT.rdy>350){SND.big();ptStart()}};
function ptHome(p,i){const t=[...$('grid').children].find(t=>+t.dataset.c===p.c)||$('grid').firstElementChild;if(!t)return;const q=t.getBoundingClientRect();p.px=q.left+q.width/2+(i%4-1.5)*7;p.py=q.top+q.height*.55}
function ptSel(p,i,P,E,d,now){
 const dt=Math.min(50,now-(p.ct||now));p.ct=now;if(p.px===undefined)ptHome(p,i);
 let x=P.axes[0]||0,y=P.axes[1]||0;const m=Math.hypot(x,y);if(m<.22)x=y=0;else{const k=Math.min(1,(m-.22)/.6)/m;x*=k;y*=k}
 if(d(14)||d(15)||d(12)||d(13)){x=d(15)-d(14);y=d(13)-d(12);const k=Math.hypot(x,y)||1;x/=k;y/=k}
 if(x||y){p.mt=Math.min(400,(p.mt||0)+dt);const v=innerWidth*(.26+.44*p.mt/400)*dt/1000,s=$('sel');p.px+=x*v;p.py+=y*v;if(p.py>innerHeight-8)s.scrollTop+=14;else if(p.py<8)s.scrollTop-=14}else p.mt=0;
 p.px=clamp(p.px,6,innerWidth-6);p.py=clamp(p.py,6,innerHeight-6);
 let t=null,b=null,bar=false;for(const[u,v]of[[0,0],[0,-4],[0,4],[-4,0],[4,0]]){const e=document.elementFromPoint(p.px+u,p.py+v);if(!e||!e.closest)continue;if(e.closest('#sel>.bar'))bar=true;t=e.closest('.tile');b=t?null:e.closest('#sel button');if(t||b)break}p.ov=b;p.ot=t?+t.dataset.c:null; // すき間に乗っても、となりを選ぶ
 if(!p.ok&&t){const c=+t.dataset.c;if(c!==p.c){p.c=PT.c[i]=c;PT.dw=1;SND.hov()}}
 const put=v=>{if(!!p.ok===v)return;p.ok=v;PT.dw=1;if(v)SND.place();else SND.pick();PT.rdy=now};
 if(d(1)){if(E(1)){p.bk=p.ok?0:now;put(false)}else if(p.bk&&now-p.bk>800){p.bk=0;SND.ui();menu();return}}else p.bk=0; // B: 持ち直す。持ったまま長押しでメニューへ
 if(E(0)&&b&&b.id!=='go'&&!b.disabled){b.click();return}
 if(E(0)&&(bar||b&&b.id!=='go'))return; // 上の帯の中で A を押しそこねても、始まらない
 if(E(0)||E(9)){if(ptRdy())return ptGo();if(!p.ok&&t)put(true);return}
 if(E(4)||E(5)){cfg.stage=(cfg.stage+(E(5)?1:ST.length-1))%ST.length;SND.ui();return ch()}
 if(E(6)||E(7))return ptAdd(E(7)?1:-1); // ZL・ZR: 人数を1人ずつ
 if(E(8)){SND.ui();return ruleUI()}
 if(!p.ok&&(E(2)||E(3))){p.c=PT.c[i]=-1;put(true)}} // X・Y: ランダムに置く
// コイン(持っている間)と、手の輪(置いたあと)を動かす
function ptCoins(){const L=$('ptC').children,ov=new Set(PT.s.map(p=>p&&p.ov).filter(b=>b&&!b.disabled));for(const b of document.querySelectorAll('#sel .ptov'))if(!ov.has(b))b.classList.remove('ptov');for(const b of ov)b.classList.add('ptov');
 // コインどうしが重なったら、輪の形に広げて、全員分見せる(指している場所は変わらない)。置いたあとの手の輪は、自分のキャラの上にある間は出さない(コインがかくれるため)
 const Q=PT.s.filter(p=>p&&!p.lost&&p.px!==undefined&&!p.ok),G_=[];for(const p of Q){const g=G_.find(g=>g.some(q=>Math.hypot(q.px-p.px,q.py-p.py)<30));if(g)g.push(p);else G_.push([p])}
 for(const g of G_){const n=g.length,cx_=g.reduce((a,p)=>a+p.px,0)/n,cy_=g.reduce((a,p)=>a+p.py,0)/n,R_=n<2?0:n===2?20:Math.max(21,n*33/6.28);g.forEach((p,k)=>{const a=(n===2?Math.PI:-Math.PI/2)+k*6.283/n,X=n<2?0:cx_+Math.cos(a)*R_-p.px,Y=n<2?0:cy_+Math.sin(a)*R_-p.py;p.ox=(p.ox||0)+(X-(p.ox||0))*.3;p.oy=(p.oy||0)+(Y-(p.oy||0))*.3;p.os=(p.os||1)+((n>2?.74:1)-(p.os||1))*.3})}
 for(const p of PT.s)if(p&&p.ok){p.ox=p.oy=0;p.os=1}
 PT.s.forEach((p,i)=>{const e=L[i],v=!!p&&!p.lost&&p.px!==undefined&&!(p.ok&&p.ot===p.c);if(e.hidden===v)e.hidden=!v;if(v){e.style.transform=`translate(${(p.px+(p.ox||0)).toFixed(1)}px,${(p.py+(p.oy||0)).toFixed(1)}px) scale(${(p.os||1).toFixed(2)})`;if(e.classList.contains('put')!==!!p.ok)e.classList.toggle('put',!!p.ok)}})}
function ptEnter(){PT.at=performance.now();PT.go=0;const m=ptAll();PT.s.forEach((p,i)=>{if(!p)return;if(p.lost||!m.has(p.gp)){PT.s[i]=null;return}p.ok=false;p.bk=0;p.px=undefined;p.ov=null;p.was=ptWas(m.get(p.gp))});ptUI()}
function ptUI(){$('selHead').replaceChildren(mkEl('b','','みんなで対戦'));$('copy').hidden=true;$('go').hidden=false;$('go').removeAttribute('aria-pressed');if(!$('ptC').children.length)$('ptC').append(...COL.slice(0,8).map((c,i)=>{const e=mkEl('div','pc',i+1+'P');e.style.setProperty('--c',c);e.hidden=true;return e}));
 $('selOpt').replaceChildren(...modeBtns(),...MSN[cfg.mode].map((n,i)=>btn(n,cfg.stage===i,()=>{cfg.stage=i;ch()})),fixW(btn(ruleT(cfg),null,ruleUI),'wR'));$('panels').removeAttribute('data-many');
 $('selFill').replaceChildren(ptStep(),grp('CPUの強さ',[['よわい',0],['ふつう',1],['つよい',2]],'lv'));
 $('grid').replaceChildren(...[...CH.keys(),-1].map(c=>{const b=mkEl('div','tile'+(c<0?' rand':'')),sp=mkEl('span','',nm(c));fitNm(sp,nm(c));b.dataset.c=c;b.append(img(c),sp,mkEl('div','coins'));return b}));
 ptDraw()}
function stepEl(n,lo,t,add){const d=mkEl('div','step'),mk=(t,v,off,l)=>{const b=btn(t,null,()=>add(v));b.disabled=off;b.setAttribute('aria-label',l);return b};d.append(mkEl('span','','人数'),mk('−',-1,n<=lo,'1人へらす'),mkEl('b','',n+'人'),mk('＋',1,n>=8,'1人ふやす'),mkEl('span','cn',t));return d}
const ptStep=()=>{const h=ptHu(),n=ptSum();return stepEl(n,h,n>h?`うちCPU ${n-h}匹`:'CPUなし',ptAdd)};
function ptDraw(){{const o=document.querySelector('#selFill .step');if(o)o.replaceWith(ptStep())}const CP=ptCpu(),SH=ptShow();const L=ptOn(),left=L.filter(p=>!p.ok).length,at={};PT.s.forEach((p,i)=>{if(p&&!p.lost)(at[p.c]=at[p.c]||[]).push(i)});
 for(const t of $('grid').children){const q=at[t.dataset.c]||[];if(!q.length&&!t.dataset.on)continue;t.dataset.on=q.length?1:'';t.style.boxShadow=ringOf(q.map(i=>COL[i]));t.style.zIndex=q.length?1:'';t.lastElementChild.replaceChildren(...q.filter(i=>PT.s[i].ok).map(i=>{const e=mkEl('i','',i+1+'P');e.style.background=COL[i];return e}));coinLay(t.lastElementChild,+t.dataset.c)}
 {const n=SH.filter(v=>v).length,q=$('panels').style;q.setProperty('--n',n);q.setProperty('--m',Math.min(4,n))}$('panels').toggleAttribute('data-many',true); /* 人数が変わっても、わくの高さは同じ */
 $('panels').replaceChildren(...PT.s.map((p,i)=>{if(!SH[i])return null;const cpu=CP[i],d=mkEl('div','panel'+(p||cpu?'':' off'));d.style.setProperty('--c',COL[i]);d.style.cursor='default';d.dataset.p=p?i+1+'P':cpu?'CPU':'';d.append(mkEl('span','who',p?i+1+'P':cpu?'CPU':i+1+'P'),img(p?p.c:-1),mkEl('b','',p?nm(p.c):cpu?'ランダム':''));if(p&&p.ok)d.append(mkEl('em','ok','準備OK'));if(p&&p.km)d.append(btn('ぬける',null,()=>{PT.km=false;KM.click=null;kmOff()}));if(!p&&!cpu)d.append(mkEl('em','join','コントローラーのボタン、\nスペース、クリックで\n参加'));const u=mkEl('div','pw');const no=!p||p.c<0||modeNow()===3;u.append(d,mkEl('b','ttl',no?'':CH[p.c].t),mkEl('p','desc',p?dsc(p.c):''),bars(p?p.c:0,no));return u}).filter(u=>u));
 $('selMsg').textContent='コントローラー　ボタンで参加　A：置く　B：持ち直す（長押しでもどる）　X・Y：ランダム\nL・R：ステージ　ZL・ZR：人数　−：ルール\nキーボード・マウス　クリックかスペースで参加、置く　右クリック：持ち直す';
 const go=$('go'),rdy=ptRdy();go.disabled=!rdy;go.classList.toggle('rdy',rdy);go.classList.toggle('msg',!rdy);go.textContent=!L.length?'コントローラーのボタンか、キャラをクリックで参加':left?`コインをキャラの上に置いてね（あと${left}人）`:rdy?`${GOW[cfg.mode]}　A か スタート${kmP()?' か スペース':''}`:'あと1人つなぐか、人数の「＋」でCPUを入れてね'}
function ptStart(){save();G={...cfg};PT.go=0;for(const p of PT.s)if(p){p.ok=false;p.x=p.y=p.hold=p.kt=0;p.q=null}
 const CP=ptCpu(),w=world(PT.s.map((p,i)=>p?{c:rnd(p.c),r:'you'}:{c:rnd(-1),r:CP[i]?'cpu':'off'}));w.party=1;for(const f of w.fs)if(f.hu>=0)f.hu=f.i;beginMatch(w)}
function ptRes(){PT.at=PT.resT===W?PT.at:performance.now();PT.resT=W;const L=ptOn();$('again').hidden=true;$('resW').hidden=true;$('back').hidden=L.length>0;$('back').textContent='キャラ選択画面へ';
 $('resP').replaceChildren(mkEl('p','',kmP()?'全員がA（スペースかクリック）を押すと、キャラ選択画面へもどります':'全員がAを押すと、キャラ選択画面へもどります'),...PT.s.map((p,i)=>{if(!p||p.lost)return'';const e=mkEl('span',p.ok?'ok':'',`${i+1}P　${p.ok?'OK！':p.km?'スペースを押してね':'Aを押してね'}`);e.style.setProperty('--c',COL[i]);return e}))}
function ptInk(s){for(const f of W.fs){if(!(f.hu>=0)||f.dead||f.out||!(f.ink>0))continue;const[x,y]=toS(f.x,f.y),R_=(38+f.ink*8)*s;cx.globalAlpha=1;cx.fillStyle='#120d1c';cx.beginPath();for(let k=0;k<=72;k++){const a=k/72*6.283,q=R_*(1+.13*Math.sin(a*5+f.i)+.08*Math.sin(a*9+f.i*2));cx[k?'lineTo':'moveTo'](x+Math.cos(a)*q*1.15,y+Math.sin(a)*q)}cx.fill()}}
function ptHuman(i,f){const p=PT.s[i];if(!p||p.lost)return Z;const rdy=!f.cool&&!f.stun&&f.g>=f.s.cost;
 if(p.hold&&!(f.s.hold&&p.hold<0)&&++p.n>22&&rdy&&!p.q){p.q={s:p.hold,t:4};p.n=8} // 長押しで連射
 if(p.x||p.y){p.kx=p.x;p.ky=p.y;p.kt=7}else if(p.kt>0)p.kt--;else p.kx=p.ky=0;const x=p.kx,y=p.ky;
 if(f.s.hold){if(f.stun>0)f.hold=0;else{if(p.q&&p.q.s<0){p.q=null;f.hold=f.hold||1;f.hr=0}
  if(f.hold){if(p.hold<0){f.hold=Math.min(61,f.hold+1);f.hr=0;return Z}if(f.cool||f.g<f.s.cost){if(++f.hr>20)f.hold=0;return Z}return{fire:true,ax:-x,ay:x||y?-y:1,ch:(f.hold-1)/60}}}}
 if(p.q){if(--p.q.t<0)p.q=null;else{const q=f.s.fwd?-1:p.q.s;return x||y?{fire:true,ax:x*q,ay:y*q}:{fire:true,ax:0,ay:1}}}
 return Z}
// ---------- 進行 ----------
// 計算は1秒60回。画面の書きかえの周期が60の倍数や約数に近いときはぴったりに合わせて、カクつきをなくす
const STEP=1000/60;let last=0,acc=0,drawn=0;function loop(t){requestAnimationFrame(loop);if(!document.hidden)tickG(t)}
function tickG(t){const hid=document.hidden;if(!hid)padPoll();const raw=t-last||16;let d=Math.min(hid?300:100,raw),go=false;last=t;if(!hid)qWatch(raw);if(!hid)for(const v of[STEP/4,STEP/2,STEP,STEP*2])if(Math.abs(d-v)<v*.13){d=v;break}if(mode==='menu')acc=0;else if(!paused){if(slow>0){slow-=d/STEP;acc+=d*.28}else acc+=d;while(acc>=STEP-.05){acc-=STEP;go=true;if(W.guest)guestStep();else{step();if(G.mode===3&&!NET.room&&mode==='play'&&!W.over&&W.humans&&!W.fs.some(f=>f.hu>=0&&!f.dead)&&W.over<1)step(); /* 自分が脱落したら、のこりは2倍の速さで見る */if(NET.room&&NET.host&&mode==='play'&&W.t%3===0)sendSnap();if(W.over>=72&&mode==='play'&&$('resD').hidden)result()}}}
 if(W.guest&&mode==='play'){const lost=performance.now()-NET.seen>2500&&$('resD').hidden;$('note').hidden=!lost;if(lost)$('note').textContent='部屋主からの通信を待っています…'}if(!hid&&(mode!=='menu'||!drawn)&&(go||t-drawn>90||VW!==innerWidth||VH!==innerHeight)){drawn=t;render()}}
// 画面がかくれたとき(ほかのアプリ、ほかのタブ、画面オフ): 音を止めて、オンライン以外はポーズ。部屋主がほかのタブを見ている間は、画面の代わりに時計(Worker)で試合を進める(進めないと、全員が止まる)
{let wk=null;const bg=on=>{if(on&&!wk){try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)']));wk=new Worker(u);URL.revokeObjectURL(u);wk.onmessage=()=>{if(!document.hidden||!NET.room||!NET.host)return;tickG(performance.now());if(window.P2P&&P2P.flush)P2P.flush()}}catch(e){wk=null}}else if(!on&&wk){wk.terminate();wk=null}};
document.addEventListener('visibilitychange',()=>{const h=document.hidden;if(ac){const p=h?ac.suspend():ac.resume();if(p&&p.catch)p.catch(()=>{})}if(h){mouse.hold=0;keyOff();if(mode==='play'&&!paused&&!W.over&&!NET.room)pause(true)}else last=performance.now();bg(h&&!!NET.room&&NET.host)})}

const demo=()=>{G={...rules(),rule:0,team:0,mode:0};W=world([0,1,2,3].map(()=>({c:rnd(-1),r:'cpu'})),true)};
let btl=0; // 対戦の曲: ユーザーの曲、ステージの曲2つを順番に
function beginMatch(w){bigMake(w.fs.map(f=>f.c));inkV=0;audio();$('nmD').hidden=true;dropCoin();wipe();crit=null;slow=0;tw=-1;W=w;mode='play';document.body.dataset.v='play';paused=false;buf.fill(0);keyOff();mouse.q=null;$('menu').hidden=$('title').hidden=$('sel').hidden=$('resD').hidden=$('pzD').hidden=$('howD').hidden=$('ruleD').hidden=$('sndD').hidden=true;sndPaused=false;$('hud').hidden=false;$('tg').hidden=!(W.humans&&(!W.party||kmP())&&(touched||matchMedia('(pointer:coarse)').matches));tgl();bgm(['own',G.stage?'field2':'space2',G.stage?'field':'space'][btl++%3]);gl.style.cursor=W.humans&&(!W.party||kmP())?'none':'default';$('cur').style.setProperty('--c',COL[W.party?Math.max(0,PT.s.indexOf(kmP())):(W.fs.find(f=>f.hu===0)||{i:0}).i]);inGl=mouse.on=true;$('pz').textContent=NET.room?'メニュー':'ポーズ';if(document.activeElement)document.activeElement.blur();lockTry();curUI()}
function start(){if(view==='party')return ptStart();save();G={...cfg};beginMatch(world(cfg.slots.map(s=>({...s,c:rnd(s.c)}))))}
function wipe(){const w=$('wipe');w.classList.remove('go');void w.offsetWidth;w.classList.add('go')}$('wipe').lastElementChild.addEventListener('animationend',()=>setTimeout(()=>$('wipe').classList.remove('go'),200));
function setView(v){if(view!==v||mode==='play')wipe();view=v;const s=v==='local'||v==='room'||v==='party';$('vHome').hidden=v!=='home';$('vOnline').hidden=v!=='online';$('menu').hidden=s;$('title').hidden=v!=='home';document.body.dataset.v=v;$('sel').hidden=!s;/* キャラを選ぶ画面は、ひとりで・みんなで・オンラインの部屋、みんな同じ形(ユーザーの希望)。形の CSS は body.pt */document.body.classList.toggle('pt',s);hov=null;bgm(s?'menu':'title');if(!s)demo()}
// マスの名前: 長い名前は小さくし、8文字より長いときは2段にする
// 同じキャラに置いたコインは、全員分が見えるように、マスの中にきちんと並べる(ユーザーの希望)。3人からは小さくなるので、字も短くする(1P→1、CPU→C)
function coinLay(t,c){const n=t.children.length,q=c<0?(n<4?n:Math.ceil(n/2)):n<3?n:n<5?2:n<7?3:4;t.style.setProperty('--q',Math.max(1,q));t.style.setProperty('--r',Math.max(1,Math.ceil(n/Math.max(1,q))));const T=t.closest('.tile');if(T)T.classList.toggle('many',n>4);if(n>2)for(const k of t.children)k.textContent=k.textContent==='CPU'?'C':parseInt(k.textContent)}
const ringOf=L=>{const w=L.length<3?5:L.length<5?3:2;return L.map((c,k)=>`inset 0 0 0 ${(k+1)*w}px ${c}`).join()};
function fitNm(sp,n){if(n.length>7){const k=Math.ceil(n.length/2);sp.classList.add('two');sp.replaceChildren(n.slice(0,k),mkEl('br'),n.slice(k))}else if(n.length>3)sp.style.fontSize=`min(clamp(11px,.95vw,14px),calc(min(4.1vw,53px)/${n.length}))`}
function menu(v){mode='menu';setCol(null);paused=false;lockEnd();gl.style.cursor='';for(const i of['hud','tg','resD','pzD','note'])$(i).hidden=true;setView(v||'home');act=0;dropCoin();if(v==='room'){NET.sig='';roomUI()}else if(v==='local'){if(matchMedia('(hover:hover)').matches&&fresh){fresh=false;hold(0,cfg.slots[0].r==='you'?'1P':'CPU')}selUI()}else if(v==='party')ptEnter();lbl()}
function pause(p){if(mode!=='play'||!$('resD').hidden)return;if(NET.room){$('pzD').hidden=!p;$('pzT').textContent='オンライン対戦中（試合は止まりません）';$('quit').textContent='部屋を出る';$('retry').hidden=true}else{$('retry').hidden=false;if(W.over)return;paused=p;duck(p?.25:1);$('pzD').hidden=!p;$('pzT').textContent='ポーズ';$('quit').textContent='やめる'}if(p){dlgAt=performance.now();dlgOk=false;keyOff();lockEnd();lockUI();$('resume').focus()}else{if(document.activeElement)document.activeElement.blur();lockTry()}curUI()}
const lockUI=()=>{const b=$('lk');b.hidden=lockNo||touched||!gl.requestPointerLock;b.textContent='マウスを画面から出さない：'+(cfg.lock?'オン':'オフ');$('gq').textContent='画質：'+['自動','きれい','軽い'][cfg.gq|0];$('kd').textContent='矢印キー：'+(cfg.kd?'うんちを撃つ向き':'自分が飛ぶ向き')};
$('kd').onclick=()=>{cfg.kd=cfg.kd?0:1;save();lockUI();SND.ui()};
$('gq').onclick=()=>{cfg.gq=((cfg.gq|0)+1)%3;cfg.qa=0;qStop=false;qb=0;qSet(0);lockUI();SND.ui()};
function result(){const w=W.order[0],net=!!NET.room;if(!w)return;wipe();$('resBg').textContent=w.s.n;dlgAt=performance.now();dlgOk=false;$('pzD').hidden=true;lockEnd();const w2=W.order[1];$('resT').textContent=W.tm?G.rule&&teamPt(0)===teamPt(1)&&!W.fs.some(f=>f.dead)?'引き分け！':`${TEAMN[W.tm[w.i]]}チームの勝ち！`:G.rule&&!G.mode&&w2&&w.ko-w.fall===w2.ko-w2.fall?'引き分け！':w.hu>=0&&!W.party&&(net||W.humans<2)?'きみの勝ち！':`${tag(w)}（${w.s.n}）の勝ち！`;
 $('resD').style.setProperty('--c',COL[w.i]);$('resI').src=bigOf(w.c).src;$('resN').textContent=w.s.n;
 {const t=$('resT'),n=[...t.textContent].length,N=$('resN'),m=[...w.s.n].length;t.style.setProperty('font-size',innerWidth>760?`min(5vw,68px,${41/n}vw)`:`min(30px,${84/n}vw)`,'important');N.style.fontSize=innerWidth>760?`min(6.2vw,92px,${36/m}vw)`:`min(9vw,${70/m}vw)`} // 長い名前でも1行におさめて、まわりを動かさない
 $('resC').replaceChildren(...(W.tm?W.order.filter(f=>isFoe(f,w)):W.order.slice(1,8)).map((f,i)=>{const e=img(f.c);e.style.setProperty('--c',COL[f.i]);e.style.animationDelay=-i*.17+'s';return e})); // 負けたキャラが、下で拍手する
 $('resF').replaceChildren(...(calm?[]:Array.from({length:34},(_,i)=>{const e=mkEl('i');e.style.cssText=`left:${R(0,100)}%;background:${['#ffd400','#ffffff',COL[w.i],'#e60019','#3ad1ff'][i%5]};animation-duration:${R(2.4,4.4)}s;animation-delay:${-R(0,4.4)}s;--r:${R(-1,1)}`;return e}))); // 紙ふぶき
 $('rank').replaceChildren(...W.order.map((f,i)=>{const li=mkEl('li');li.style.setProperty('--c',COL[f.i]);li.append(mkEl('b','',i+1),img(f.c),mkEl('span','',(W.tm?TEAMN[W.tm[f.i]]+'　':'')+tag(f)+'　'+f.s.n),mkEl('em','',G.mode?modeRes(f):G.rule?`${f.ko-f.fall}点　撃墜${f.ko}　落下${f.fall}`:`撃墜 ${f.ko}　落下 ${f.fall}`));return li}));
 if(net&&NET.host){NET.h.ph='res';NET.h.res=W.order.map(f=>W.fs.indexOf(f));if(G.mode===1)NET.h.rd=W.fs.map(f=>f.rd||0);else delete NET.h.rd;sendSnap();pubH()}
 $('again').hidden=$('back').hidden=false;$('resW').hidden=true;$('again').textContent='もういっかい';$('again').classList.remove('rdy');$('again').removeAttribute('aria-pressed');$('back').textContent='えらびなおす';$('hud').hidden=$('tg').hidden=true;$('resD').hidden=false;rkFit();$('resP').hidden=!W.party;if(W.party){ptRes();return}if(net){NET.rs=performance.now();if(NET.host){const m=NET.h.m;setTimeout(()=>{if(NET.room&&NET.h.m===m)okUp()},15100)}okUp()}($('again').hidden?$('back'):$('again')).focus()}
// 順位の行の名前が長いとき、「…」で切らずに字を小さくする
function rkFit(){if(!$('resD').hidden)for(const e of document.querySelectorAll('#rank span')){e.style.fontSize='';let s=parseFloat(getComputedStyle(e).fontSize);const q=document.createRange();q.selectNodeContents(e);while(q.getBoundingClientRect().width>e.getBoundingClientRect().width-2&&s>8.5){s-=.5;e.style.fontSize=s+'px'}}}addEventListener('resize',rkFit);
// オンラインの結果画面。OKのしくみは net.js の setOk
function netRes(){const ok=NET.host?okNow():NET.h.ok||[],on=isOk(),mine=(NET.h.sl||[]).some(s=>s.p&&s.p===NET.me),late=NET.host&&performance.now()-NET.rs>15e3;
 $('resP').hidden=false;$('resP').replaceChildren(mkEl('p','','全員がOKを押すと、キャラ選択画面へもどります'),...(NET.h.sl||[]).map((s,i)=>{const me=s.p&&s.p===NET.me,v=me?on:ok[i]===1;if(!s.p||!me&&ok[i]===-1)return'';const e=mkEl('span',v?'ok':'',`${s.n}　${v?'OK！':'まだ'}`);e.style.setProperty('--c',COL[i]);return e}));
 const a=$('again'),b=$('back');a.hidden=!mine;a.textContent=on?'OKを取り消す':'OK！';a.classList.toggle('rdy',on);a.setAttribute('aria-pressed',on);b.hidden=NET.host&&!late;b.textContent=NET.host?'待たずにもどる':'部屋を出る'}
// ---------- 画面 ----------
const QF=(()=>{const c=document.createElement('canvas');c.width=c.height=200;const g=c.getContext('2d');g.font=`400 150px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=18;g.strokeStyle='#14234b';g.strokeText('?',100,108);g.fillStyle='#ffd21f';g.fillText('?',100,108);return c.toDataURL()})();
const modeNow=()=>(view==='room'&&NET.h&&!NET.host&&NET.h.g||cfg).mode;
const img=c=>{const e=new Image();e.src=c<0?QF:FACE[c].src;e.alt='';e.draggable=false;return e},nm=c=>c<0?'ランダム':CH[c].n,dsc=c=>modeNow()===3?'能力はみんな同じ。見た目で選ぼう':c<0?'試合が始まるときに決まる':CH[c].d;
// 文字の量でUIが動かないように: わくの大きさは CSS で決めておき(index.html の「UIは固定」)、入りきらない文字は、ここで小さくする
function fit(e){if(!e.getClientRects().length)return;e.style.fontSize='';let s=parseFloat(getComputedStyle(e).fontSize);while((e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)&&s>8.5){s-=.5;e.style.fontSize=s+'px'}}
const FITS='.desc,.ttl,.panel b,#selMsg,#onMsg,#pzT,.sum',fitAll=()=>document.querySelectorAll(FITS).forEach(fit),fixW=(b,c)=>{b.classList.add(c);return b};
{let t=0;const later=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;fitAll()})};new MutationObserver(later).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','data-v']});addEventListener('resize',later)}
function btn(t,on,fn){const b=document.createElement('button');b.textContent=t;if(on!==null)b.setAttribute('aria-pressed',!!on);b.onclick=()=>{audio();SND.ui();fn()};return b}
const mkEl=(t,cl,tx)=>{const e=document.createElement(t);if(cl)e.className=cl;if(tx!==undefined)e.textContent=tx;return e};
const grp=(t,opts,k,off)=>{const d=document.createElement('div'),s=document.createElement('span'),r=document.createElement('div');s.textContent=t;r.className='row'+(k==='mode'?' five':'');r.append(...opts.map(([n,v])=>{const b=btn(n,(off||cfg)[k]===v,()=>{cfg[k]=v;ch()});b.disabled=!!off;return b}));d.append(s,r);return d};
const TM=[['なし',0],['交互',1],['前後',2],['1対みんな',3]];
const KB=[['よわめ',.8],['ふつう',1],['つよめ',1.25]],sumup=g=>(g.mode?MODEN[g.mode]+(g.mode===2?` ${g.time}分`:g.mode===4?` ${g.vp}点先取`:''):g.rule?`時間制 ${g.time}分`:`ストック制 残機${g.stock}`)+(g.team?`、チーム戦（${TM[g.team][0]}）`:'')+`、${g.mode===3?'能力はみんな同じ、うんち1発で脱落':g.mode===1?'％はたまらない':g.rate?'％がたまる':'100％固定'}、ふっとび${KB.find(k=>k[1]===g.kb)?.[0]||'ふつう'}、ウンキャン${g.uc?'あり':'なし'}`;

const ruleT=g=>'ルール：'+(g.mode===4?`${g.vp||5}点先取`:g.mode===3?'1発で脱落':g.mode===1?'ゴールまで':g.mode===2?`${g.time}分`:(g.rule?`時間制${g.time}分`:`残機${g.stock}`)+(g.team?'・チーム':''));
function ruleUI(){const re=()=>{if(!$('ruleD').hidden)ruleUI()},L=[grp('あそび',MODEN.map((n,i)=>[n,i]),'mode'),...(cfg.mode?[]:[grp('試合のきまり',[['ストック制',0],['時間制',1]],'rule')]),...(cfg.mode&1?[]:[cfg.mode===4?grp('何点で勝ち',[3,5,7,10].map(v=>[v+'点',v]),'vp'):cfg.mode||cfg.rule?grp('時間',[1,2,3,5].map(v=>[v+'分',v]),'time'):grp('残機（ストック）',[1,2,3,4,5].map(v=>[v,v]),'stock'),cfg.mode?grp('チーム分け',[['交互',1],['前後',2],['1対みんな',3]],'stm'):grp('チーム戦',TM,'team')]),...(cfg.mode&1?[]:[grp('ふっとび率',[['％がたまる',1],['100％固定（本家）',0]],'rate')]),grp('ふっとびの強さ',KB,'kb'),grp(`ウンキャン（${cfg.mode===4?'0.3':'7'}秒に1回）`,[['あり',1],['なし',0]],'uc')];
 for(const e of L)e.addEventListener('click',()=>setTimeout(re));$('ruleG').replaceChildren(...L);$('ruleD').hidden=false}
// ---------- キャラ選択画面(ひとり用と部屋で共通) ----------
let act=0,hov=null,fresh=true;
// コイン: held=手に持っている参加者の番号。押して引っぱって離す、またはクリックで持ち、もう一度クリックで置く
let held=null,grabAt=null,skipClick=false,placeCoin=()=>{};
const coinEl=()=>$('coin');
function showCoin(e){const c=coinEl();if(held===null||$('sel').hidden){c.hidden=true;return}if(e){c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';c.hidden=false}}
function hold(i,label){held=i;act=i;const c=coinEl();c.textContent=label;c.style.background=COL[i];document.querySelectorAll('.coins i').forEach(k=>k.classList.toggle('up',+k.dataset.i===i))}
function dropCoin(){held=null;grabAt=null;coinEl().hidden=true;document.querySelectorAll('.coins i.up').forEach(k=>k.classList.remove('up'))}
const tileAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.closest?t.closest('.tile'):null};
addEventListener('pointermove',e=>{if(held===null||$('sel').hidden)return;showCoin(e);if(grabAt){const t=tileAt(e),c=t?+t.dataset.c:null;if(c!==hov){hov=c;if(t)SND.hov();selPrev()}}});
addEventListener('pointerup',e=>{if(held===null||!grabAt)return;const far=Math.hypot(e.clientX-grabAt.x,e.clientY-grabAt.y)>10;grabAt=null;if(!far){if(e.pointerType!=='mouse'){hov=null}return} // 動かさずに離したら、持ったまま
 const t=tileAt(e);hov=null;if(t)placeCoin(held,+t.dataset.c);else{dropCoin();selUI()}});
addEventListener('pointerdown',()=>{skipClick=false},true);
addEventListener('pointercancel',()=>{if(grabAt){dropCoin();selUI()}});
let selPrev=()=>{};
function selUI(){const net=view==='room',host=!net||NET.host,g=net&&!host?NET.h.g||rules():cfg;
 if(!net&&cfg.slots.some((s,i)=>i&&s.r!=='off'&&cfg.slots[i-1].r==='off'))cfg.slots=[...cfg.slots.filter(s=>s.r!=='off'),...cfg.slots.filter(s=>s.r==='off')]; /* 空きは後ろへ */
 const P=net?(NET.host?slotsNow():NET.h.sl||[]).map((s,i)=>({i,c:s.c,n:s.n,me:s.p===NET.me,cpu:!s.p,off:false,ok:s.p===NET.me?isReady():!!s.r})):cfg.slots.map((s,i)=>({i,c:s.c,n:i?'CPU'+i:s.r==='you'?'きみ':'CPU（観戦）',me:s.r==='you',cpu:s.r==='cpu',off:s.r==='off'}));
 const mine=net?P.findIndex(p=>p.me):act;if(!net&&P[act].off)act=0;const cur=P[net?mine:act];
 $('selHead').replaceChildren(...(net?[mkEl('span','','部屋番号'),mkEl('span','code',NET.code)]:[mkEl('b','','ひとりで対戦')]));$('copy').hidden=!net;
 $('selOpt').replaceChildren(...modeBtns(!host),...MSN[g.mode||0].map((n,i)=>{const b=btn(n,g.stage===i,()=>{cfg.stage=i;ch()});b.disabled=!host;return b}),...(host?[fixW(btn(ruleT(g),null,ruleUI),'wR')]:[]));
 placeCoin=(i,c)=>{SND.place();held=null;grabAt=null;coinEl().hidden=true;hov=null;if(net){cfg.slots[0].c=c;save();NET.rd=0;sendU();setTimeout(()=>{if(NET.room){NET.sig='';pubH();roomUI()}},60)}else{cfg.slots[i].c=c;act=i;ch()}};
 let msg=()=>{};const label=p=>net?(p.cpu?'CPU':(p.i+1)+'P'):p.me?'1P':'CPU',canHold=p=>net?p.me:!p.off,grab=(p,e)=>{hold(p.i,label(p));grabAt=e?{x:e.clientX,y:e.clientY}:null;if(e)showCoin(e);SND.pick();msg()};
 $('grid').replaceChildren(...[...CH.keys(),-1].map(c=>{const b=mkEl('button','tile'+(c<0?' rand':''));b.setAttribute('aria-label',nm(c));b.dataset.c=c;const sp=mkEl('span','',nm(c));fitNm(sp,nm(c));b.append(img(c),sp);if(cur&&cur.c===c)b.classList.add('on');const t=mkEl('div','coins');for(const p of P)if(!p.off&&p.c===c){const k=mkEl('i',(canHold(p)?'own':'')+(held===p.i?' up':''),label(p));k.dataset.i=p.i;k.style.background=COL[p.i];if(canHold(p))k.onpointerdown=e=>{if(held!==null)return;e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse'&&k.hasPointerCapture&&k.hasPointerCapture(e.pointerId))k.releasePointerCapture(e.pointerId);skipClick=true;grab(p,e)};t.append(k)}b.append(t);coinLay(t,c);{const q=P.filter(p=>!p.off&&p.c===c);if(q.length){b.style.boxShadow=ringOf(q.map(p=>COL[p.i]));b.style.zIndex=1}}
  b.onclick=()=>{audio();if(skipClick){skipClick=false;return}const i=held===null?(net?mine:act):held;if(i<0)return;placeCoin(i,c)};b.onpointerenter=e=>{if(e.pointerType!=='mouse')return;hov=c;SND.hov();prev()};b.onpointerleave=()=>{if(grabAt)return;hov=null;prev()};return b}));
 const prev=selPrev=()=>{const cur=P.find(p=>p.i===(held===null?(net?mine:act):held));const c=hov===null?(cur?cur.c:0):hov;const e=cur&&$('panels').querySelector(`[data-i="${cur.i}"]`);if(e){e.querySelector('img').src=img(c).src;e.querySelector('b').textContent=nm(c);e.querySelector('.desc').textContent=dsc(c);fit(e.querySelector('.desc'));{const no=c<0||modeNow()===3,t=e.querySelector('.ttl');t.textContent=no?'':CH[c].t;fit(t);e.querySelector('.bars').replaceWith(bars(c,no))}}};
 const PS=P.filter(p=>!p.off);if(net&&PS.length<2)PS.push({i:1,c:-1,n:'2P',off:true}); /* 1人のときは、待っているわくを足す */$('panels').style.setProperty('--n',PS.length);$('panels').style.setProperty('--m',Math.min(4,PS.length));$('panels').toggleAttribute('data-many',true);
 $('panels').replaceChildren(...PS.map(p=>{const d=mkEl('div','panel'+(p.off?' off':'')+(cur&&p.i===cur.i?' on':''));d.style.setProperty('--c',COL[p.i]);d.dataset.p=p.off?'':label(p);d.append(mkEl('span','who',p.n+(net&&p.me?'（きみ）':'')),img(p.c),mkEl('b','',p.off?'':nm(p.c)));if(p.off)d.append(mkEl('em','join','友だちを\n待っています'));if(net&&p.ok)d.append(mkEl('em','ok','準備OK'));
  if(!net){d.classList.add('pick');d.onclick=e=>{if(held!==null)dropCoin();act=p.i;selUI();grab(p,null);if(e.detail)showCoin(e)};if(!p.i)d.append(btn(p.me?'CPUにする':'自分で遊ぶ',null,()=>{dropCoin();cfg.slots[0].r=p.me?'cpu':'you';act=0;ch()}));else if(PS.length>2)d.append(btn('はずす',null,()=>{dropCoin();cfg.slots[p.i].r='off';act=0;ch()}))}if(net&&p.me)d.append(btn('なまえ',null,()=>{$('nm2').value=cfg.name;$('nmD').hidden=false;$('nm2').focus();$('nm2').select()}));const u=mkEl('div','pw'),no=p.c<0||modeNow()===3;u.dataset.i=p.i;u.append(d,mkEl('b','ttl',no?'':CH[p.c].t),mkEl('p','desc',p.off?'':dsc(p.c)),bars(p.c,no));return u}));
 for(const e of $('panels').querySelectorAll('button'))e.addEventListener('click',v=>v.stopPropagation());prev();
 const n=P.filter(p=>!p.off).length,go=$('go');msg=()=>{$('selMsg').textContent=net&&NET.h.ph!=='lobby'?'試合が終わるのを待っています。':net&&mine<0?'満員なので観戦になります。':held!==null?`${label(P.find(p=>p.i===held)||P[0])}コインを持っています。キャラの上に置いてください。`:net?(n<2?'招待リンクか番号を、友だちに送ってください（最大8人）。':'みんなが準備完了にすると、試合が始まります。'):'コインをつかんで動かすと、キャラを変えられます。'};if(!net){const m0=msg;msg=()=>{m0();$('selMsg').textContent+='\n下のわくを押すと、そのコインを持ちます。'}}msg();
 const lv=()=>grp('CPUの強さ',[['よわい',0],['ふつう',1],['つよい',2]],'lv'),hu=P.filter(p=>!p.cpu).length,cpuT=n>hu?`うちCPU ${n-hu}匹`:'CPUなし';
 $('selFill').replaceChildren(...(!net?[stepEl(n,2,cpuT,v=>{dropCoin();const k=v>0?n:n-1;cfg.slots[k].r=v>0?'cpu':'off';act=v>0?k:0;SND.ui();ch()}),lv(),btn('全員ランダム',null,()=>{dropCoin();cfg.slots.forEach(s=>s.c=-1);ch()})]:host?[fixW(btn(cfg.pub?'だれでも入れる':'招待した人だけ',null,()=>{cfg.pub=cfg.pub?0:1;ch()}),'wP'),stepEl(n,hu,cpuT,v=>{const m=clamp(n+v,hu,8);cfg.fill=m>hu?m:0;SND.ui();ch()}),lv()]:[mkEl('span','sum',sumup(g)),mkEl('span','gn',`人数　${n}人（${cpuT}）`)]));
 const ok=net&&isReady(),left=P.filter(p=>!p.cpu&&!p.ok).length;go.hidden=net&&mine<0;go.disabled=n<2||net&&NET.h.ph==='play';go.classList.toggle('rdy',ok);go.classList.toggle('msg',n<2);if(net)go.setAttribute('aria-pressed',ok);else go.removeAttribute('aria-pressed');
 go.textContent=n<2?(net?'あいてを待っています':'あいてを入れてください'):!net?GOW[cfg.mode]:ok?(left?`準備OK！ あと${left}人（押すと取り消し）`:'準備OK！ はじまります'):'準備完了！'}
function roomUI(){if(!NET.room||!NET.h)return;tryStart();const sig=JSON.stringify([isReady(),NET.host?slotsNow():NET.h.sl,NET.h.g,NET.h.ph,rules(),cfg.fill,members().length,NET.me]);if(sig===NET.sig)return;NET.sig=sig;selUI();lbl()}
async function goOnline(){setView('online');$('nm').value=cfg.name;$('onMsg').textContent='つないでいます…';const n=await netInit();if(view!=='online')return;$('onMsg').textContent=n?'':'ここではオンラインを使えません。claude.ai にログインして、この作品に招待された人だけが使えます。';if(n)roomList()}
const ch=()=>{save();if(view==='room'){NET.sig='';pubH();roomUI()}else if(view==='local')selUI();else if(view==='party')ptUI()},lbl=()=>document.querySelectorAll('.snd').forEach(b=>b.textContent=cfg.mute?'消音中':'音量');
// 強さの棒。ひとりひとりのわくの下に出す
function bars(c,no){const g=mkEl('div','bars'),h=CH[Math.max(0,c)],bar=(v,a,b)=>clamp((v-a)/(b-a),.06,1)*100,S=[['重さ',bar(h.wt/h.def**.5,.72,1.32)],['反動',bar(h.kick*(1+(h.up-1)*.4),.86,1.18)],['うんちの威力',bar(h.pw,.3,1.5)],['うんちの速さ',bar(Math.min(h.sh,1.8),.5,1.8)],['体当たり',bar(h.ram+h.thorn*.1,.75,1.25)],['地上でたまる',bar(h.rg,.3,2.1)],['空中でたまる',bar(h.air,.2,1.8)],['ためられる数',bar(h.gm,2,8)]];
 g.append(...S.map(([n,v])=>{const s=mkEl('span','',n),i=mkEl('i');i.style.setProperty('--w',v+'%');const d=mkEl('div');d.append(s,i);return d}));if(no)g.style.visibility='hidden';return g}
{const N=n=>CH.findIndex(c=>c.n===n),CT=castOf([0,1,...['サメ','パンダ','カエル','ぶた','ねこ','ペンギン','きつね'].map(N)]),[k,a,p,o]=artShots([
 {w:1800,h:1400,L:[...CT,...(CT[0].t?(ARTB[CH[CT[0].c].n]>2?[['u',176,284,-60,.62,0,.3,.6],['u',322,150,-60,.75,0,.3,-.8]]:[['u',192,262,-60,.85,0,.3,-.7],['u',316,280,-120,.7,0,.3,-1]]):[['u',196,262,-60,.85,0,.3,-.7],['u',305,278,-120,.7,0,.3,-1],['u',214,140,-90,.7,0,.2,-.4]]),
  [1,118,-146,60,3.75,-.42,-.1,-.13],[0,-104,-158,120,4.1,.5,-.14,.12]]},
 {w:1300,h:800,L:[[N('サメ'),150,-20,0,8.2,-.55,-.05,-.1]]},
 {w:900,h:760,L:[[N('パンダ'),215,120,-90,4.5,-.5,-.1,-.18],[N('カエル'),-20,150,-110,4.3,.15,-.1,.1],[N('ぶた'),55,-20,40,4.6,.1,-.1,.06],[N('ねこ'),262,-60,20,4.5,-.6,0,-.12]]},
 {w:900,h:760,L:[[N('ペンギン'),200,50,20,6.6,-.75,-.05,-.1],[N('きつね'),-60,90,-60,5.7,.8,-.05,.12]]}]);
 if(k){$('kv').append(k);$('solo').prepend(a);$('party').prepend(p);$('online').prepend(o)}}
$('party').onclick=()=>{audio();SND.big();menu('party')};
const tgl=()=>{$('tg').textContent=tapShoot?'タップ：うんちを撃つ':'タップ：そっちへ飛ぶ';$('tg').classList.toggle('sun',tapShoot)};
$('tg').onpointerdown=e=>{e.preventDefault();tapShoot=!tapShoot;tgl()};
// ---------- 音量 ----------
let sndPaused=false;
function sndUI(){$('vb').value=cfg.vb;$('vs').value=cfg.vs;$('vbN').textContent=cfg.vb;$('vsN').textContent=cfg.vs;$('vv').textContent='実況の声：'+(cfg.vo===0?'オフ':'オン');$('vm').textContent=cfg.mute?'音を出す':'全部消す';$('vm').setAttribute('aria-pressed',cfg.mute);lbl()}
function sndOpen(o){if(o){audio();sndUI();if(mode==='play'&&!NET.room&&!paused&&!W.over&&$('resD').hidden){paused=true;sndPaused=true}$('sndD').hidden=false;lockEnd()}else{$('sndD').hidden=true;if(sndPaused){sndPaused=false;paused=false}save();lockTry()}curUI()}
document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{b.blur();sndOpen(true)});
for(const k of['vb','vs']){$(k).oninput=()=>{cfg[k]=+$(k).value;if(cfg.mute&&cfg[k]>0)cfg.mute=false;setVol();sndUI()};$(k).onchange=()=>{save();if(k==='vs')SND.hit()}}
$('lk').onclick=()=>{cfg.lock=!cfg.lock;save();lockUI();SND.ui()};$('vm').onclick=()=>{cfg.mute=!cfg.mute;setVol();save();sndUI()};$('vv').onclick=()=>{cfg.vo=cfg.vo===0?1:0;save();sndUI();if(cfg.vo)vo('go',1.2);else SND.ui()};$('sndX').onclick=()=>{sndOpen(false);SND.ui()};
$('go').onclick=()=>{audio();SND.big();view==='party'?ptGo():NET.room?setReady(!isReady()):start()};$('again').onclick=()=>NET.room?setOk(!isOk()):start();$('solo').onclick=()=>{audio();SND.big();menu('local')};$('online').onclick=()=>{audio();SND.big();goOnline()};$('selBack').onclick=()=>{fresh=true;dropCoin();NET.room?leaveRoom():menu()};
$('back').onclick=()=>{if(!NET.room)return menu(view==='party'?'party':'local');if(!NET.host)return leaveRoom();toLobby()};$('quit').onclick=()=>NET.room?leaveRoom():menu(view==='party'?'party':'local');
$('retry').onclick=()=>{paused=false;start()};$('resume').onclick=()=>pause(false);$('pz').onclick=()=>pause(true);$('how').onclick=()=>{$('howD').hidden=false;$('howX').focus({preventScroll:true});$('howD').scrollTop=0};$('ruleX').onclick=()=>{$('ruleD').hidden=true;SND.ui()};$('howX').onclick=()=>$('howD').hidden=true;
const nmCut=v=>[...v.trim()].slice(0,10).join(''); // 絵文字を半分に切らない
const nmOK=()=>{cfg.name=nmCut($('nm').value)||cfg.name;save()};$('onBack').onclick=()=>menu();$('mkRoom').onclick=()=>{audio();nmOK();joinRoom('',true)};$('joinRoom').onclick=()=>{audio();nmOK();const c=$('cd').value.normalize('NFKC').replace(/\D/g,'');if(c.length!==4){$('onMsg').textContent='部屋番号は数字4けたです。';return}joinRoom(c,false)};
const nmSet=()=>{$('nmD').hidden=true;cfg.name=nmCut($('nm2').value)||cfg.name;save();if(!NET.room)return;sendU();setTimeout(()=>{if(NET.room&&mode==='menu'){NET.sig='';pubH();roomUI()}},60)};$('nmX').onclick=()=>{SND.ui();nmSet()};$('nm2').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();nmSet()}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(NET.code);$('copy').textContent='コピーした'}catch(e){$('copy').textContent='コピーできません'}setTimeout(()=>$('copy').textContent='コピー',1500)};
addEventListener('pointerdown',audio,{capture:true});addEventListener('keydown',audio,{capture:true});
menu();requestAnimationFrame(loop);
