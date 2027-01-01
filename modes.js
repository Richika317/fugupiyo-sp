'use strict';
// ===== レースとサッカー =====  動き(反動、ウンキャン、体当たり、特技)は対戦とまったく同じ。ここには、コース、ボール、勝ち負け、CPU、見た目をまとめてある
// G.mode  0=対戦 1=レース 2=サッカー 3=バトルロイヤル 4=バレー
const MODEN=['対戦','レース','サッカー','バトロワ','バレー'],GOW=['たたかう！','レース開始！','キックオフ！','バトル開始！','プレイボール！'],MSN=[['終点','戦場'],['宇宙コース','遺跡コース'],['ひろい','足場あり'],['ひろい','足場あり'],['ひろい','足場あり']];
// ---------- コース ----------  gr=地面 th=うすい足場 wl=かべ(飛びこえる) mvg=動く足場 dr=上下する門 dash=加速パネル pad=トランポリン。x0〜x1 で書く
const gr=(x0,x1,y=0,h=95)=>({x:(x0+x1)/2,y,w:(x1-x0)/2,h,k:'wood'}),wl=(x,y0,y1,w=26)=>({x,y:y0,w,h:y1-y0,k:'wall'}),th=(x,y,w=95)=>thin(x,y,w);
const mvg=(x,y,w,dx,dy,T,p=0)=>({...thin(x,y,w),mv:t=>[x+Math.sin(t*6.283/T+p)*dx,y+Math.sin(t*6.283/T+p)*dy]}),dr=(x,y,h,dy,T,p=0)=>({x,y,w:24,h,k:'door',mv:t=>[x,y+Math.sin(t*6.283/T+p)*dy]});
// レース(ユーザーの希望): かべ(天井 rf)と床で囲まれた区間と、囲まれていない区間がある。囲まれていない所で外(上も下も)に出ると、バーストして、チェックポイント cp からやり直し。囲まれた区間には、落ちる穴を作らない
const rf=(x0,x1,y)=>({x:(x0+x1)/2,y:-1000,w:(x1-x0)/2,h:1000+y,k:'wall',roof:1});
const RC=[
 {len:15600,b:{l:-560,r:16560,t:-840,b:470},cp:[[60,0],[1200,0],[2150,-110],[3520,0],[5080,0],[6050,-420],[7000,-90],[8620,0],[9500,0],[10700,-380],[12350,-60],[14020,0],[15100,0]],
  mk:()=>[gr(-420,1800),wl(-430,-700,0),rf(-420,2500,-560),wl(1000,-120,0),gr(1800,2500,-110,205),th(2720,-190),th(3000,-250),th(3260,-180),gr(3420,4250),wl(3850,-120,0),mvg(4450,-60,90,90,0,300),mvg(4790,-60,90,0,120,260),gr(4980,5900),rf(4980,5640,-560),wl(5330,-600,-240,150),rf(5640,7550,-715),gr(5900,6650,-420,515),gr(6650,7550,-90,185),th(7800,-60,80),th(8160,-60,80),gr(8450,10400),rf(8450,10120,-560),dr(8900,-290,210,130,240),wl(9400,-560,-300,120),wl(9850,-120,0),rf(10120,11200,-715),gr(10400,11200,-380,475),th(11420,-290),th(11690,-200),mvg(11960,-110,90,100,0,300),gr(12200,13000,-60,155),rf(12200,13000,-600),dr(12600,-350,215,130,230),th(13230,-20,80),th(13600,-20,80),gr(13900,16300),rf(13900,16300,-560),wl(14250,-120,0),wl(14700,-560,-270,130),dr(15100,-290,210,130,240),wl(16290,-700,0)],
  gm:[['dash',560,0],['dash',2280,-110],['dash',4120,0],['pad',5790,0],['dash',6480,-420],['dash',7400,-90],['pad',7800,-60],['pad',8160,-60],['dash',9560,0],['pad',10290,0],['dash',11060,-380],['dash',12330,-60],['pad',13230,-20],['pad',13600,-20],['dash',14450,0],['dash',15300,0]]},
 {len:16300,b:{l:-560,r:17260,t:-840,b:470},cp:[[60,0],[1200,-90],[2700,-60],[3700,0],[4950,-200],[6200,0],[7500,-300],[8800,0],[10000,-80],[10750,0],[12450,-130],[13950,-320],[14900,0],[15850,0]],
  mk:()=>[gr(-420,960),wl(-430,-700,0),rf(-420,1700,-620),gr(960,1330,-90,185),gr(1330,1700,-190,285),mvg(1950,-220,90,0,110,280),mvg(2280,-160,90,110,0,320),gr(2520,3250,-60,155),wl(2960,-170,-60),gr(3500,4100),dr(3900,-280,210,130,220),th(4330,-110),th(4600,-200),gr(4800,5650,-200,295),rf(4800,5650,-640),wl(5250,-660,-430,150),th(5870,-110),gr(6080,7160),rf(6080,6820,-560),wl(6400,-100,0),wl(6680,-125,0),rf(6820,8050,-700),gr(7160,8050,-300,395),mvg(8300,-150,100,120,0,300),gr(8600,9250),dr(8980,-300,220,140,230),dr(9150,-160,220,140,230,3.1),th(9480,-60,85),gr(9750,10350,-80,175),gr(10600,11500),rf(10600,11500,-560),wl(10950,-120,0),mvg(11750,-80,100,0,110,280),mvg(12080,-80,100,110,0,320),gr(12320,13100,-130,225),rf(12320,13100,-660),wl(12700,-690,-370,150),th(13330,-200),th(13590,-280),gr(13800,14500,-320,170),gr(14750,17000),rf(14750,17000,-560),dr(15150,-290,210,130,240),wl(15600,-120,0),wl(16990,-700,0)],
  gm:[['dash',420,0],['dash',3080,-60],['dash',5500,-200],['pad',7020,0],['dash',7900,-300],['pad',9480,-60],['dash',10250,-80],['dash',11250,0],['dash',12450,-130],['dash',14330,-320],['dash',14900,0],['dash',15900,0]]}];
// ---------- サッカー場 ----------(ユーザーの希望)  かべはない。人は外に出るとバーストして、10秒後にもどる。ボールだけは、見えない線(左右 GX、上 BTOP)ではね返る。ゴールは左右の下。赤は左を守り、右へ攻める
const GX=820,GY=175,GD=130,BALL=46,BTOP=-660,SOUT=600;
const SC=[0,1].map(k=>({b:{l:-1230,r:1230,t:-840,b:400},mk:()=>[{x:0,y:0,w:GX+GD+10,h:95,k:'wood'},...(k?[th(-400,-200,110),th(400,-200,110),th(0,-350,120)]:[])],gm:[]}));
// ---------- バレー ----------(ユーザーの希望)  ネットをはさんで赤(左)と青(右)。ボールに当たるのは体当たりだけ。相手のコートに落とすと1点。人は、ネットの上もこえられない
const VX=760,VNH=205,VC=[0,1].map(k=>({b:{l:-1190,r:1190,t:-860,b:400},mk:()=>[{x:0,y:0,w:VX+80,h:95,k:'wood'},{x:0,y:-VNH,w:7,h:VNH,k:'net'},...(k?[th(-390,-180,95),th(390,-180,95)]:[])],gm:null}));
// ボールの動き。床に着いたら true
// ラリーが続くほど(b.h=ネットをこえた回数)、ボールが速くなる
// VK: ボールの動きのゆっくりさ(ユーザーの希望「もっと動き遅く」)。速さは VK 倍、重力は VK の2乗倍なので、飛ぶ高さと距離は変わらず、時間だけ長くなる
const VK=.7,vbS=b=>1+Math.min(.9,Math.max(0,(b.h||0)-3)*.045);
function vbMove(b,sim){b.vy+=.09*VK*VK*vbS(b)*(1+Math.max(0,(b.h||0)-16)*.09); /* 長いラリーは、ボールがだんだん重くなって、かならず終わる */b.vx*=.998;const x0=b.x;b.x+=b.vx;if(!sim&&x0*b.x<0)b.h=(b.h||0)+1;b.y+=b.vy;b.rot+=b.vx/BALL;const hit=(nx,ny,e)=>{const v=b.vx*nx+b.vy*ny;if(v>=0)return;b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;if(!sim&&v<-3){b.fl=W.t;b.fx=nx;b.fy=ny}};
 if(b.y<BTOP+BALL&&b.vy<0){b.y=BTOP+BALL;hit(0,1,.6)}if(Math.abs(b.x)>VX-BALL){const s=sg(b.x);b.x=s*(VX-BALL);hit(-s,0,.7)}
 const px=clamp(b.x,-7,7),py=Math.max(b.y,-VNH),dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy);if(d<BALL){const nx=d?dx/d:sg(b.vx)*-1||1,ny=d?dy/d:0;b.x=px+nx*BALL;b.y=py+ny*BALL;hit(nx,ny,.45)}
 return b.y>=-BALL}
// 体当たり: 当たった向きへ、かならずある程度の強さではね返る。下から当てると上がり、上から当てるとスパイクになる
function vbTouch(b,x,y,vx,vy,s){const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d,a=b.vx*nx+b.vy*ny,o=vx*nx+vy*ny;if(o-a<=0)return 0;const q=Math.max(o*1.12*VK*(1+(s.ram-1)*.4)+Math.max(0,-a)*.5,5.4*VK)*(vbS(b)**.6);b.vx+=nx*(q-a);b.vy+=ny*(q-a)-(ny<.3?.9*VK:0);capB(b,16*VK*vbS(b));return o-a}
function vbStep(){const b=W.bl;if(W.over)return;if(W.gt>0){goalWait();return}if(W.cd>49)return;recRp();if(b.sv&&!serve(b))return;b.ag=(b.ag||0)+1;if(b.ag>1200&&b.ag%120===0)b.h=(b.h||0)+1; /* 片方の中で回しつづけても、20秒たったら、だんだん速くなる */const land=vbMove(b);
 for(const f of W.fs)if(f.s.bomb&&!f.out&&!f.dead&&!(f.frz>0||f.pf>0)&&(f.wb=(f.wb||0)+1)>=600){f.wb=0;bombsW(f)} // マンボウ: 10秒ごとに、弱いうんちを30こ
 for(const f of W.fs){if(f.dead||f.out)continue;const dx=b.x-f.x,dy=b.y-f.y,d=Math.hypot(dx,dy)||1,m=rad(f)+BALL;if(d>=m)continue;b.x=f.x+dx/d*m;b.y=f.y+dy/d*m;const v=vbTouch(b,f.x,f.y,f.vx,f.vy,f.s);if(!v)continue;f.vx-=dx/d*v*.2;f.vy-=dy/d*v*.2;ballHit(b,f.i);ev(v>8?14:3,b.x-dx/d*BALL,b.y-dy/d*BALL,f.i)}
 if(b.y>-BALL)b.y=-BALL;if(land&&b.y>=-BALL-1)point(b.x<0?1:0)}
// サーブ(ユーザーの希望): 点を取られたほうのコートで、ボールは空中に止まっている(b.sv は待っているフレーム数)。体当たりで打つまで、全員が無敵。だれも打たなければ、SVT で落ちはじめる
const SVT=900,SVX=250,SVY=-235,svOn=()=>G.mode===4&&!!W&&!!W.bl&&W.bl.sv>0;
function serve(b){b.sv++;for(const f of W.fs)f.inv=Math.max(f.inv,2);const hit=W.fs.some(f=>{if(f.dead||f.out)return false;const dx=b.x-f.x,dy=b.y-f.y,d=Math.hypot(dx,dy)||1;return d<rad(f)+BALL&&(f.vx*dx+f.vy*dy)/d>.4});if(!hit&&b.sv<=SVT)return false;b.sv=0;for(const f of W.fs)if(f.inv<=2)f.inv=0;return true}
function netWall(f){const t=W.tm[f.i],q=rad(f)+5;if(t?f.x<q:f.x>-q){f.x=t?q:-q;if(t?f.vx<0:f.vx>0)f.vx*=-.4}}
// ---------- 得点とリプレイ(サッカーとバレー) ----------(ユーザーの希望)  決まった所(GTC)→リプレイ→仕切り直し。W.gt は残りのフレーム。リプレイは、それぞれの端末が自分で覚えておいた場面(RP.L)を見せる
const ballG=()=>G.mode===2||G.mode===4,GTC=58,RPS=36,RPK=.42,RPH=26,RPN=()=>G.mode===4?115:170,GTT=()=>GTC+RPN()-RPS+Math.ceil(RPS/RPK)+RPH;
const RP={L:[],end:false,on:false},RPF=['x','y','vx','vy','rot','face','sq','sz','on','stun','hitT','out','dead','inv','br','cool','sh','hold','frz','pf','cl','g','hs','n'];
const rpT=()=>ballG()&&W.gt>0&&!W.demo?GTT()-W.gt-GTC:-1; // リプレイの何フレーム目か(まだなら負の数)
function recRp(){if(typeof document==='undefined')return;if(W.cd>49){RP.L=[];return}const b=W.bl;RP.L.push({f:W.fs.map(f=>RPF.map(k=>f[k])),b:[b.x,b.y,b.rot],p:W.ps.map(p=>({...p}))});if(RP.L.length>RPN())RP.L.shift()}
const rpAt=t=>{const N=RP.L.length,a=Math.max(0,N-RPS);return N?Math.min(N-1,Math.floor(t<a?t:a+(t-a)*RPK)):-1};
// リプレイの間は、試合を止めて、時間だけ進める
function rpTick(){const t=rpT(),i=rpAt(t);if(t===0){W.camInit=false;W.fx=[];W.shake=0;RP.end=false}if(i>=0&&i===RP.L.length-1&&!RP.end){RP.end=true;const q=RP.L[i].b;EV[15](q[0],q[1],W.gs2|0)}}
function rpSwap(){const t=rpT();if(t<0||mode!=='play')return null;const i=rpAt(t);if(i<0)return null;const q=RP.L[i],F=W.fs.map(f=>RPF.map(k=>f[k])),ps=W.ps,zn=W.zn,b=W.bl;W.fs.forEach((f,j)=>RPF.forEach((k,n)=>f[k]=q.f[j][n]));for(const f of W.fs)f.hs=0;W.ps=q.p;W.zn=[];W.bl={...b,x:q.b[0],y:q.b[1],rot:q.b[2]};RP.on=true;RP.done=i===RP.L.length-1;
 return()=>{W.fs.forEach((f,j)=>RPF.forEach((k,n)=>f[k]=F[j][n]));W.ps=ps;W.zn=zn;W.bl=b;RP.on=false}}
// 点が入った。決めた人は、点を入れたチームで、4秒以内に最後にさわった人。だれもさわっていなければオウンゴール(10+番号)
function point(t){const b=W.bl,l=b.lt||[],lt=b.ltt||[],f=l[t]>=0&&W.t-lt[t]<240?W.fs.find(f=>f.i===l[t]):null;W.sc[t]++;W.gs2=t;W.gs=f?f.i:b.by>=0?10+b.by:-1;W.gt=GTT();if(f)f.ko++;ev(15,b.x,b.y,t)}
function goalWait(){if(--W.gt===0){if(G.mode===4?Math.max(...W.sc)>=G.vp:W.gd){soccEnd();return}W.camInit=false;resetRound()}}
// 仕切り直し(ユーザーの希望): バーストして待っている人も、していない人も、全員が復活してから始まる。場所は、いつも地面の上(kickPos)。前は光る台で降りてきていた
function resetRound(){Object.assign(W.bl,newBall());W.ps=[];W.zn=[];for(const f of W.fs)Object.assign(f,{vx:0,vy:0,rot:0,stun:0,hs:0,hitT:0,br:0,on:null,g:f.s.gm,rate:G.rate?0:100,cl:0,th:0,dr:0,dl:0,hold:0,hc:f.hc+1,ink:0,stk:0,tb:0,rv:0,out:0,frz:0,pf:0,inv:0,land:0,by:-1,ec:null,n:f.s.duck?3:f.s.armor?1:0,nt:0,tz:0,di:0,tbc:0,nz:0,hl:0,bo:0,bt:0,bi:0,rf:0,nb:0,pl:0,fl:0,bb:0,ch:0,rt:0,idle:0,stt:0,slp:0,nd:0,nl:null,mem:null,dp:null,cp:CLING,cool:0});kickPos(W);for(const f of W.fs)if(f.hu>=0)clearInput(f.hu,true);W.cd=76}
// ---------- バトルロイヤル ----------(ユーザーの希望)  能力もうんちも全員同じ。うんちに1発当たると脱落。最後の1匹が勝ち。四角い枠が、だんだんちぢむ
const BRS=mk('','みんな同じ','能力はみんな同じ。うんちに1発当たると脱落',{pr:21,sh:.92,rg:.8,air:1.3}),BR0=[1960,1080],BR1=[330,290],BRW=480,BRT=60*60,BRL=66; // はじめの大きさ、最後の大きさ、ちぢみ始めるまで、ちぢみきるまでの時間
const brBox=()=>{const k=clamp(((W&&W.rt||0)-BRW)/BRT,0,1),w=BR0[0]+(BR1[0]-BR0[0])*k,h=BR0[1]+(BR1[1]-BR0[1])*k,cy=-540+120*k;return{k,l:-w/2,r:w/2,t:cy-h/2,b:cy+h/2,w,h}};
const zw=(w,h,f)=>({x:0,y:0,w,h,k:'zone',mv:()=>f(brBox())}),BT=400;
const BRC=[0,1].map(k=>({b:{l:-1300,r:1300,t:-1400,b:320},mk:()=>[zw(1300,BT,q=>[0,q.b]),zw(1300,BT,q=>[0,q.t-BT]),zw(BT/2,2000,q=>[q.l-BT/2,-1600]),zw(BT/2,2000,q=>[q.r+BT/2,-1600]),...(k?[[-.3,.27],[.3,.27],[0,.5]].map(([x,y])=>({...thin(0,0,95),mv:()=>{const q=brBox();return q.w<620?[x*q.w,3000]:[x*q.w,q.b-y*q.h]}})):[])],gm:null}));
function brOut(f,p){if(f.dead||W.over)return;const o=ownerOf(p);if(o&&o!==f)o.ko++;f.dead=true;f.hold=0;if(f.hu>=0)clearInput(f.hu);W.order.unshift(f);ev(17,f.x,f.y,f.i);const L=W.fs.filter(q=>!q.dead);if(L.length<2){W.order.unshift(...L);W.over=1;SND.win()}}
const RLIM=240*60,TOPK=.22,RAFTER=45*60; // レース: 4分で打ち切り。だれかがゴールしたら、あと45秒。反動が弱い動物は、レースのときだけ少し強くしてある(sim.js の kickOf)
function modeInit(w){const n=w.fs.length;w.gm=stg().gm;w.tl=0;
 if(G.mode===3){w.rt=0;const n=w.fs.length;w.fs.forEach((f,k)=>{f.s={...BRS,n:CH[f.c].n};f.g=f.s.gm;f.n=0;f.x=n>1?-860+1720*k/(n-1):0;f.y=k%2?-520:-RAD-60;f.inv=190;f.face=f.x<0?1:-1});const W0=W;W=w;moveSol();W=W0;return}
 if(G.mode===1){w.rt=0;w.re=0;w.top=-1;w.it=ITX[G.stage].map(()=>0);w.fs.forEach((f,k)=>{f.x=-330+k*Math.min(62,440/n);f.face=1;f.rk=0;f.fin=0;f.rb=f.gd=0});const W0=W;W=w;w.ip=items();W=W0}
 else{w.sc=[0,0];w.gt=0;w.gd=0;w.gs=-1;w.gs2=-1;RP.L=[];w.tl=G.mode===2?G.time*3600:0;const W0=W;W=w;w.bl=newBall();W=W0;kickPos(w)}}
// ボールは、はじめは画面の上にいて、GO と同時に降ってくる
const newBall=()=>({sv:G.mode===4?1:0,x:G.mode===4?(W.gs2<0?R(-1,1)<0:W.gs2===1)?-SVX:SVX:0,y:G.mode===4?SVY:-880,vx:0,vy:G.mode===4?0:5,rot:0,by:-1,bt:-1,lt:null,ltt:null,h:0}); // バレーは、点を取られたほうの空中に止まっている
function kickPos(w){const c=[0,0],m=[0,0];for(const f of w.fs)m[w.tm[f.i]]++;for(const f of w.fs){const t=w.tm[f.i],q=c[t]++;f.x=(t?1:-1)*(G.mode===4?m[t]>1?370+q*280/(m[t]-1):430:m[t]>1?170+q*460/(m[t]-1):260)/* バレーは、全員がサーブのボール(SVX)より後ろから */;f.y=-rad(f);f.on=w.sol[0];f.face=t?-1:1}} // スタート位置は地面(ユーザーの希望)
function lane(x){let g=null,c=null;const near=s=>Math.abs(x-(s.mv?s.mv(0)[0]:s.x))<s.w+30;for(const s of W.sol)if(near(s)&&s.k==='wood'&&(g===null||s.y<g))g=s.y;for(const s of W.sol)if(near(s)&&s.k==='wall'&&Math.abs(s.x-x)<s.w+30){if(s.roof||s.y+s.h<(g??0)-60){if(c===null||s.y+s.h>c)c=s.y+s.h}else if(g===null||s.y<g)g=s.y}return{g,c}}
// ---------- 逆転 ----------(ユーザーの希望: 前の人はおそめ、後ろの人は速め)
// f.rb: 順位と、先頭からのはなれぐあいで決まる速さの補正。1位は約 -5〜-12%、いちばん後ろは最大 +20%。反動、たまる速さ、加速パネルにきく
function rubber(){const O=raceOrd().filter(f=>!f.fin),n=O.length;if(!n)return;const a=O[0],gap=n>1?a.x-O[1].x:0;O.forEach((f,i)=>{f.rb=G.cu===0?0:i?.12*i/Math.max(1,n-1)-.02+.1*clamp((a.x-f.x)/3000,0,1):n<2?0:-.05-.07*clamp(gap/1500,0,1)})}
// 金のうんち: 1位は取れない(すりぬける)。取ると GOLDT フレーム、反動が強く、撃ち放題で、ふっとばされない。後ろの順位ほど長い
const ITX=[[1350,3620,6250,9200,10950,14000],[1130,2700,4900,7600,9950,12450,13950]],ITR=100,goldT=r=>r<3?150:r<5?210:270;
const items=()=>ITX[G.stage].map(x=>[x,(lane(x).g??-60)-165]);
function takeGold(f,i){W.it[i]=ITR;f.gd=goldT(rankOf(f));f.g=f.s.gm;f.stun=0;ev(16,W.ip[i][0],W.ip[i][1],f.i)}
const goalX=()=>RC[G.stage].len;
// 順位(1から)。ゴールした人が先、あとは前にいる順
const raceM=f=>Math.max(1,Math.round((goalX()-f.x)/50));
const prog=f=>f.fin?1e6-f.fin:f.x,raceOrd=()=>[...W.fs].sort((a,b)=>prog(b)-prog(a)),rankOf=f=>1+W.fs.filter(o=>o!==f&&prog(o)>prog(f)).length;
const tms=t=>`${Math.floor(t/3600)}:${String(Math.floor(t/60)%60).padStart(2,'0')}.${Math.floor(t%60/6)}`;
// 落ちた・外に出た: 残機はへらず、その場に近い所から、光る台でもどる
function modeOut(f,quietly){if(G.mode===3){const q=brBox();f.x=clamp(f.x,q.l+30,q.r-30);f.y=clamp(f.y,q.t+30,q.b-30);f.vx=f.vy=0;f.hc++;return}
 if(!quietly){ev(2,clamp(f.x,B.l,B.r),clamp(f.y,B.t,B.b),f.i);const k=W.fs.find(o=>o.i===f.by);if(k&&k!==f&&G.mode===1)k.ko++;if(f.s.bomb)bombs(f)}f.fall++;f.ec=null;if(f.hu>=0)clearInput(f.hu);if(ballG()){f.x=0;f.y=-400;f.vx=f.vy=0;f.out=G.mode===4?180:SOUT;return}const c=[...stg().cp[f.rk||0]];c.top=f.y<=B.t;if(!quietly)f.vb=[f.x,f.y,W.t];f.x=c[0];f.y=c[1]-300;f.vx=f.vy=0;f.gd=0;f.out=quietly?14:c.top?62:34}
// 加速パネルとトランポリン(参加者の端末でも、自分の分は計算する)
const DASHW=62,PADW=52;
function gimmick(f){if(G.mode===4){netWall(f);return}if(!W.gm)return;if(G.mode===1){const q=9.5*(1+(f.rb||0)*1.3+(f.gd>0?.35:0));if(Math.abs(f.vx)>q&&!f.stun)f.vx-=sg(f.vx)*(Math.abs(f.vx)-q)*.05;if(f.gd>0){f.gd--;f.g=f.s.gm}else f.g=clamp(f.g+(f.on?RG_GROUND*f.s.rg:RG_AIR*f.s.air)*3*(f.rb||0),0,f.s.gm)} /* 速い子が速くなりすぎないように、ゆるく止める */for(const[k,x,y]of W.gm){if(Math.abs(f.x-x)>(k==='dash'?DASHW:PADW)+8)continue;const d=y-rad(f)-f.y;
  if(k==='dash'){if(f.on&&Math.abs(d)<8&&!(f.gc>W.t)){f.gc=W.t+30;f.vx=Math.max(f.vx,14*(1+(f.rb||0)*1.5));f.vy=-2.6;f.on=null;f.stun=0;f.face=1;if(!farX(f.x)){burst(f.x,f.y+14,12,'#3ad1ff',7);if(!W.demo)SND.star()}}}
  else if(d<16&&d>-12&&f.vy>=-1&&!(f.gc>W.t)){f.gc=W.t+16;f.y=y-rad(f)-4;f.vy=-13;f.vx=clamp(f.vx*1.05,-7,7);if(f.vx>-1)f.vx=Math.max(f.vx,3.6);f.on=null;f.sq=1;if(!farX(f.x)){burst(f.x,y,12,'#ff8fd0',6);if(!W.demo)SND.pop()}}}}
// ---------- 1フレームの進行(部屋主・ひとり用) ----------
function modeStep(){if(G.mode===3){if(W.cd<50&&!W.over)W.rt++}else if(G.mode===1)raceStep();else if(G.mode===4)vbStep();else soccStep()}
function raceStep(){if(W.cd>49||W.over)return;W.rt++;W.top=raceOrd()[0].i;rubber();for(let i=0;i<W.it.length;i++){if(W.it[i]>0){W.it[i]--;continue}const[x,y]=W.ip[i],L=W.fs.filter(f=>!f.out&&!f.fin&&f.i!==W.top&&!(f.gd>0)&&Math.hypot(f.x-x,f.y-y)<rad(f)+34);if(L.length)takeGold(L.sort((a,b)=>a.x-b.x)[0],i)}const S=stg(),L=goalX();
 for(const f of W.fs){if(f.out)continue;if(!f.fin&&f.on)for(let i=(f.rk||0)+1;i<S.cp.length;i++)if(f.x>S.cp[i][0]-60&&f.on)f.rk=i;
  if(!f.fin&&f.x>L){f.fin=W.rt;f.stun=0;ev(13,L,f.y-60,f.i);if(!W.re)W.re=Math.min(RLIM,W.rt+RAFTER)}}
 // みんなで: 先頭からはなれすぎた人は、先頭の近くまでワープする(1つの画面に入るように)
 if(W.party){const H=W.fs.filter(f=>f.hu>=0&&!f.fin);if(H.length>1){const a=Math.max(...H.map(f=>f.x));for(const f of H)if(!f.out&&!(f.frz>0)&&a-f.x>1750){let k=0;S.cp.forEach((c,i)=>{if(c[0]<a-250)k=i});if(k>(f.rk||0)){f.rk=k;ev(3,f.x,f.y);modeOut(f,true)}}}}
 const H=W.fs.filter(f=>f.hu>=0||f.peer),wait=H.length?H:W.fs;
 if(W.fs.every(f=>f.fin)||wait.every(f=>f.fin&&W.rt-f.fin>480)||W.rt>=(W.re||RLIM)){W.over=1;W.order=raceOrd();for(const f of W.fs)f.rd=raceM(f); /* 終わったあとも少し動くので、「あと○m」は順位を決めた瞬間のもの */SND.win()}}
const L3=(x,y)=>{const m=Math.hypot(x,y)||1;return[x/m,y/m]},capB=(b,m)=>{const v=Math.hypot(b.vx,b.vy);if(v>m){b.vx*=m/v;b.vy*=m/v}};
// ボールの動き。参加者の端末でも同じものを動かして、部屋主の位置に寄せる
function ballMove(b){b.vy+=.12;b.vx*=.996;b.x+=b.vx;b.y+=b.vy;b.rot+=b.vx/BALL;const hit=(nx,ny,e=.74)=>{const v=b.vx*nx+b.vy*ny;if(v>=0)return;const q=v<-1.2?1+e:1;b.vx-=q*v*nx;b.vy-=q*v*ny;if(ny<-.7)b.vx*=.988;if(v<-3){if(ny>-.7){b.fl=W.t;b.fx=nx;b.fy=ny}if(v<-5&&!W.guest)ev(3,b.x-nx*BALL,b.y-ny*BALL)}};
 if(b.y>-BALL){b.y=-BALL;hit(0,-1)}if(b.y<BTOP+BALL&&b.vy<0){b.y=BTOP+BALL;hit(0,1)}
 const s=sg(b.x),o=Math.abs(b.x)-GX; // o: ゴールの線をどれだけこえたか
 if(o>-BALL){const dy=b.y+GY;if(b.y>-GY+BALL*.5){ /* ゴールの中: 上のバーと、おくのあみ */if(o>0&&b.y<-GY+BALL){b.y=-GY+BALL;hit(0,1)}if(o>GD-BALL){b.x=s*(GX+GD-BALL);hit(-s,0,.2)}}
  else if(dy>0){const d=Math.hypot(o,dy)||1;if(d<BALL){const nx=s*o/d,ny=dy/d;b.x=s*GX+nx*BALL;b.y=-GY+ny*BALL;hit(nx,ny)}} /* ゴールの角 */
  else{b.x=s*(GX-BALL);hit(-s,0)}}}
function ballHit(b,by){b.by=by;if(W.tm[by]!=null){(b.lt=b.lt||[-1,-1])[W.tm[by]]=by;(b.ltt=b.ltt||[0,0])[W.tm[by]]=W.t}b.bt=W.tm[by]??-1}
function soccStep(){const b=W.bl;if(W.over)return;if(W.gt>0){goalWait();return}
 if(W.cd>49)return;recRp();ballMove(b);
 for(const f of W.fs){if(f.dead||f.out)continue;const dx=b.x-f.x,dy=b.y-f.y,d=Math.hypot(dx,dy)||1,m=rad(f)+BALL;if(d>=m)continue;const nx=dx/d,ny=dy/d;b.x=f.x+nx*m;b.y=f.y+ny*m;const v=(f.vx-b.vx)*nx+(f.vy-b.vy)*ny;if(v<=0)continue; // 体当たり: 速いほど、よく飛ぶ
  const k=v*(.86+.25*(f.s.ram-1))*Math.min(1.15,f.s.wt**.3);b.vx+=nx*k;b.vy+=ny*k-(v>3?1.1:0);f.vx-=nx*v*.35;f.vy-=ny*v*.35;ballHit(b,f.i);if(v>3)ev(v>8?14:3,b.x-nx*BALL,b.y-ny*BALL,f.i)}
 /* うんちは、ボールを通りぬける(ユーザーの希望: タックルだけ当たる) */capB(b,15);if(b.y>-BALL)b.y=-BALL; /* 人に上から押されても、床にめりこまない */
 if(Math.abs(b.x)>GX+BALL*.55&&b.y>-GY-20){point(b.x>0?0:1);return}
 // 同点で時間切れなら、延長1分(先に入れたほうが勝ち)
 if(W.tl>0&&--W.tl===0){if(W.sc[0]===W.sc[1]&&!W.gd){W.gd=1;W.tl=3600}else soccEnd()}}
function soccEnd(){W.over=1;W.order=[...W.fs].sort((a,b)=>W.sc[W.tm[b.i]]-W.sc[W.tm[a.i]]||W.tm[a.i]-W.tm[b.i]||b.ko-a.ko);SND.win(1)}
// ---------- オンライン ----------  部屋主 → 参加者
const modeOutS=()=>G.mode===3?[W.rt]:G.mode===1?[W.rt,W.re,...W.fs.flatMap(f=>[f.rk||0,f.fin||0,f.gd||0]),...W.it]:[r1(W.bl.x),r1(W.bl.y),r2(W.bl.vx),r2(W.bl.vy),W.sc[0],W.sc[1],W.gt,W.gd,W.gs,W.gs2,W.bl.h||0,W.bl.sv||0];
function modeIn(a){if(!Array.isArray(a))return;if(G.mode===3){W.rt=int(a[0],0,1e6);return}if(G.mode===1){W.rt=int(a[0],0,1e6);W.re=int(a[1],0,1e6);W.fs.forEach((f,i)=>{f.rk=int(a[2+i*3],0,stg().cp.length-1);f.fin=int(a[3+i*3],0,1e6);f.gd=int(a[4+i*3],0,400)});W.it=W.it.map((_,i)=>int(a[2+W.fs.length*3+i],0,ITR))}
 else{const b=W.bl,x=num(a[0],-2e3,2e3),y=num(a[1],-2e3,2e3),q=Math.hypot(x-b.x,y-b.y)>160?1:.35;b.x+=(x-b.x)*q;b.y+=(y-b.y)*q;b.vx=num(a[2],-40,40);b.vy=num(a[3],-40,40);W.sc=[int(a[4],0,99),int(a[5],0,99)];{const g=int(a[6],0,500);if(!g||!(W.gt>0)||Math.abs(g-W.gt)>8)W.gt=g}W.gd=int(a[7],0,1);W.gs=int(a[8],-1,20);W.gs2=int(a[9],-1,1);b.h=int(a[10],0,999);b.sv=int(a[11],0,2e3)}}
function modeGuest(){if(G.mode===3){if(W.cd<50&&!W.over)W.rt++;return}if(G.mode===1){if(W.cd<50&&!W.over)W.rt++;W.top=raceOrd()[0].i;rubber();for(const f of W.fs)if(!(f.hu>=0)&&f.gd>0)f.gd--}else if(!W.over&&!(W.gt>0)){recRp();if(W.cd<50&&!W.bl.sv)G.mode===4?vbMove(W.bl):ballMove(W.bl)}else if(W.gt>1)W.gt--}
// ---------- CPU ----------
// 反動 (ux,uy) で飛んだら、どこに着くか。ux==null なら、今の勢いのまま。hit(x,y,vx,vy,t) が true を返したら、そこで止まる
const mIP=[],mX=new Float64Array(200),mW=new Float64Array(200),mY=new Float64Array(200);let mPG=null,mPD=[];/* 先読みを軽くするための入れもの: 近くのアイテム、トランポリン */
let MFN=0,MFT=-1; // このフレームで、CPUが何回先読みしたか。多すぎたら、のこりのCPUは次のフレームで考える(カクつかないように)
function mfly(f,ux,uy,S,T,hit){MFN++;let au=0;const g=G0*f.s.gr*(f.fl>0?.45:1),r=rad(f),k=kickOf(f);let x=f.x,y=f.y,vx=f.vx,vy=f.vy,wall=0,t0=0;if(ux!=null){vx=ux*k*f.s.side;vy=uy*k*(uy<0?f.s.up:1);t0=BRACE}
 if(W.gm!==mPG){mPG=W.gm;mPD=W.gm?W.gm.filter(p=>p[0]==='pad'):[]}
 const chk=W.ip&&f.i!==W.top&&!(f.gd>0),n0=S.length,ir=r+26,bt=B.t+70,bb=B.b-20,bx=ballG()?B.r-60:1e9,wr=r*.75;let nI=0;if(chk)for(let i=0;i<W.ip.length;i++)if(Math.abs(W.ip[i][0]-x)<2400)mIP[nI++]=i;
 for(let j=0;j<n0;j++){const s=S[j];mX[j]=s.x;mW[j]=s.w+wr+(s.mv?260:0);mY[j]=s.mv?-1e9:s.y-r}
 for(let t=1;t<=T;t++){vy+=g;if(f.s.glide)[vx,vy]=glide(f,vx,vy);const y0=y,x0=x;x+=vx;y+=vy;if(y<bt||Math.abs(x)>bx)return{pit:1,x,y,t:t+t0,wall};if(G.mode===4){const q=r+5;if(W.tm[f.i]?x<q:x>-q){x=W.tm[f.i]?q:-q;vx*=-.4}}
  if(vy>0)for(const p of mPD)if(Math.abs(x-p[1])<PADW&&vy>0&&y0<p[2]-r+2&&y>=p[2]-r-2){y=p[2]-r-4;vy=-13;vx=clamp(vx,3.6,7)}
  for(let j=0;j<n0;j++){if(y<mY[j])continue;const q=x-mX[j],w=mW[j];if(q>=w||q<=-w)continue;const s=S[j];let sx=s.x,sy=s.y;if(s.mv){const m=s.mv(W.t+t0+t);sx=m[0];sy=m[1];if(Math.abs(x-sx)>=s.w+wr)continue}
   if(vy>=0&&y0<=sy-r+7&&y>=sy-r)return{land:1,x,y:sy-r,vx,t:t+t0,s,wall,au};if(s.thin)continue;
   if(y>sy-r+7&&y<sy+s.h+r){wall++;if(y0>=sy+s.h+r-7){y=sy+s.h+r;vy=Math.abs(vy)*.4}else{x=x0;vx*=-.45}}}
  if(!au)for(let j=0;j<nI;j++){const i=mIP[j],p=W.ip[i],dx=x-p[0],dy=y-p[1];if(dx<ir&&dx>-ir&&dx*dx+dy*dy<ir*ir&&!(W.it[i]>t)){au=1;break}}
  if(hit&&hit(x,y,vx,vy,t+t0))return{hit:1,x,y,vx,vy,t:t+t0,wall};
  if(y>bb)return{pit:1,x,y,t:t+t0,wall}}
 return{x,y,vx,vy,t:T,wall,au}}
const hasG=f=>f.g>=f.s.cost;
function mfire(f,ux,uy,e){const n=Math.atan2(-uy,-ux)+R(-e,e);return{fire:true,ax:Math.cos(n),ay:Math.sin(n),ch:f.s.hold?.35:0}}
function modeThink(f){if(f.br>0||f.frz>0||f.fin)return Z;f.hold=0;const lv=G.lv,a=f.ai;if(f.stun>0)return f.uc<=0&&f.stun>[50,30,18][lv]&&Math.random()<[.02,.06,.15][lv]?{fire:true,ax:G.mode===1?-.75:R(-1,1),ay:.7}:Z;
 if(Math.hypot(f.vx,f.vy)>.6){a.id=0;a.li=[75,50,32][lv]*R(.4,1.25)}else a.id=(a.id||0)+1;a.cool--;if(f.cool||!hasG(f)||W.gt>0)return Z;
 if(MFT!==W.t){MFT=W.t;MFN=0}if(MFN>40&&a.cool<=0)return Z;const c=a.cool>0?Z:modeAI(f,lv,a);return c.fire||a.id<(a.li??30)||f.g<Math.min(f.s.gm,f.s.cost+1)-.05||G.mode===1?c:fidget(f,lv,a)}
const modeAI=(f,lv,a)=>G.mode===4?vbThink(f,lv,a):G.mode===3?brThink(f,lv,a):G.mode===1?raceThink(f,lv,a):soccThink(f,lv,a);
// ずっと止まっているCPUをなくす(ユーザーの希望): 出番がないときも、持ち場のまわりを動きまわる。サッカーはボールについていき、バレーは自分の場所の近く、バトロワは枠のまん中より
function fidget(f,lv,a){const S=W.sol,t=W.tm?W.tm[f.i]:0;let tx,lim=1e9;if(G.mode===3){const q=brBox();tx=clamp(f.x*.6+R(-330,330),q.l+70,q.r-70)}
 else{const M=W.fs.filter(o=>W.tm[o.i]===t),k=M.indexOf(f),n=M.length,own=t?1:-1;if(G.mode===4){tx=own*clamp((n>1?190+k*430/(n-1):330)+R(-130,130),70,VX-20);lim=VX+40}else{tx=clamp(W.bl.x*(.75-.4*k/Math.max(1,n))+own*(90+k*95)+R(-150,150),-GX,GX);lim=GX+GD-40}}
 const P=G.mode===3?W.ps.filter(p=>p.o!==f.i):[];let b=null,bs=1e9;for(let i=0;i<18;i++){const n=-2.75+i*.139,ux=Math.cos(n),uy=Math.sin(n);let hit=0;const c=mfly(f,ux,uy,S,130,P.length?(x,y,vx,vy,k)=>{for(const p of P)if(k<BRL-p.age&&Math.hypot(p.x+p.vx*k-x,p.y+p.vy*k-y)<rad(f)+p.r+10)hit=1;return hit}:null);if(c.pit||hit)continue;const x=c.x+(c.vx||0)*8,u=Math.abs(x-tx)+(Math.abs(x)>lim?900:0)+R(0,40);if(u<bs){bs=u;b=[ux,uy]}}
 a.id=0;a.cool=6;return b?mfire(f,b[0],b[1],[.2,.1,.04][lv]):Z}
// バトルロイヤル: 24方向をためして、「自分の通り道に、うんちが来ない」「うんちが相手に当たる」がいちばんよいものを撃つ
function brThink(f,lv,a){const E=W.fs.filter(o=>o!==f&&!o.dead),P=W.ps.filter(p=>p.o!==f.i&&p.l>0&&Math.hypot(p.x-f.x,p.y-f.y)<760),r=rad(f),S=W.sol;if(!E.length)return Z;
 const dist=(p,x,y,t)=>Math.hypot(p.x+p.vx*t-x,p.y+p.vy*t+.5*f.s.pg*t*t-y)-r-p.r*.82;
 const safe=(ux,uy)=>{let m=99,tt=99;mfly(f,ux,uy,S,46,(x,y,vx,vy,t)=>{for(const p of P){const d=dist(p,x,y,t);if(d<m){m=d;if(d<12&&t<tt)tt=t}}return m<0});return[m,tt]};
 const[m0,t0]=f.on?(()=>{let m=99,tt=99;for(let t=1;t<46;t+=2)for(const p of P){const d=dist(p,f.x,f.y,t);if(d<m)m=d;if(d<14&&t<tt)tt=t}return[m,tt]})():safe(null,0);
 const danger=m0<14&&t0<[13,24,36][lv]&&Math.random()<[.55,.85,.97][lv],hitV=n=>{const vx=Math.cos(n)*SHOT,vy=Math.sin(n)*SHOT;let b=0;for(const o of E){let m=1e9,T=0;for(let t=4;t<BRL;t+=3){const x=f.x+vx*t,y=f.y+vy*t,k=t+BRACE,oy=o.on?o.y:Math.min(o.y+o.vy*k+.5*G0*k*k,brBox().b-RAD),d=Math.hypot(x-o.x-o.vx*k*(o.on?.4:1),y-oy);if(d<m){m=d;T=t}}if(m<62)b=Math.max(b,(1.25-m/62)*(1.3-T/78)*(clearShot(f,o)?1:.2)+(o.stun>12?.3:0))}return b};
 if(!danger&&f.g<[3.2,2.6,2.2][lv]+(E.length>3?.8:0))return Z;let bb=null,bs=danger?-9:.5;
 for(let i=0;i<24;i++){const n=i/24*6.283+R(0,.2),h=hitV(n);if(!danger&&h<.35)continue;const[m]=safe(-Math.cos(n),-Math.sin(n)),v=h+(m<4?-3:m<22?-.5:0)+(danger?Math.min(m,60)/60:0);if(v>bs){bs=v;bb=n}}
 a.cool=[46,24,11][lv]*(danger?.3:1)*R(.7,1.4);if(bb===null)return !f.on||Math.random()>.12||f.g<f.s.gm-.1?Z:mfire(f,-sg(f.x-(brBox().l+brBox().r)/2||1)*R(.2,.8),-1,.2);const e=[.26,.12,.05][lv];return{fire:true,ax:Math.cos(bb+R(-e,e)),ay:Math.sin(bb+R(-e,e)),ch:0}}
function raceThink(f,lv,a){const S=W.sol.filter(s=>Math.abs(s.x-f.x-350)<s.w+1000),V=5,sc=c=>c.pit?-1e4+c.x:c.x-c.t*V+(c.au?[60,160,260][lv]:0)-c.wall*60+(c.land?Math.min(c.vx||0,7)*12:-120),e=[.2,.08,.025][lv];
 if(a.px===undefined||f.x>a.px+130||f.x<a.px-500){a.px=f.x;a.pt=W.t}else if(W.t-a.pt>170){a.esc=2;a.pt=W.t} /* 行きづまり: 「いちばん前まで行った所」から進めていないとき(行ったり来たりも、行きづまり) */ if(a.esc>1&&f.on&&f.g<Math.min(f.s.gm-.05,f.s.cost*2.2))return Z; // 進めていないときは、上へ高く飛んでから前へ
 if(a.esc>0&&f.g>=f.s.cost*2-.01||a.esc>0&&a.esc<2){a.esc--;a.cool=14;return mfire(f,a.esc?-.08:.62,a.esc?-1:-.78,e)}
 if(f.on&&f.vx>6.5&&S.some(s=>f.x+f.vx*12<s.x+s.w-20&&Math.abs(s.y-f.y-rad(f))<8))return Z; // いい勢いですべっている間は、そのまま
 // すぐ前に、足より高いかべがあるなら、「それをこえられるか」をいちばんに考える(時間だけでくらべると、低くぶつかるほうを選びつづけて、重い動物が進めなくなる)
 let bar=1e9;for(const s of S){const L=s.x-s.w;if(!s.thin&&!s.mv&&!s.roof&&s.k!=='door'&&s.y>-500/* 天井からのかべは、下をくぐる */&&L>f.x&&L<f.x+330&&s.y<f.y+rad(f)-8&&s.y+s.h>f.y-10&&L<bar)bar=L}
 const wal=bar<1e9,ov=c=>wal&&!c.pit&&c.x>bar&&(c.land||c.t>90);
 let b=null,bs=-1e9,can=0,au=0;for(let i=0;i<26;i++){const n=-3.0+i*.125,ux=Math.cos(n),uy=Math.sin(n),c=mfly(f,ux,uy,S,150),v=sc(c)+(ov(c)?700:0);if(ov(c))can=1;if(c.au)au=1;if(v>bs){bs=v;b=[ux,uy]}}
 if(wal&&bar-f.x<250&&!au){const up=f.g>=Math.min(f.s.gm-.05,f.s.cost*2);
  if(!f.on){const c=mfly(f,null,0,S,150);if(ov(c))return Z;if(can){a.cool=6;return mfire(f,b[0],b[1],e*.6)}if(!c.pit&&f.vy>-2&&f.g>=f.s.cost*2){a.cool=8;return mfire(f,.12,-1,e*.6)}if(!c.pit)return Z}
  else if(!can){if(!up)return Z;a.cool=8;return mfire(f,.1,-1,e*.6)}} // ひと飛びでこえられないなら、まず真上へ。空中でもう1回撃ってこえる
 a.cool=[24,11,4][lv];if(!f.on){const c=mfly(f,null,0,S,150),v=sc(c);if(!c.pit&&(bs<v+190||f.g<f.s.cost*2||lv<1))return Z;if(c.pit&&bs<-5e3&&f.vy<1)return Z}
 else if(bs<f.x-600)return Z;return mfire(f,b[0],b[1],e)}
// 外へ落ちそうなら、台(まん中 cx、半分の幅 lim)へもどる向きをさがす。だいじょうぶなら null
function saveMe(f,S,e,lim,cx){const now=mfly(f,null,0,S,150);if(!(now.pit&&!f.on||f.on&&Math.abs(f.x+f.vx*14)>lim))return null;let g=null,gs=1e9;for(let i=0;i<30;i++){const n=i/30*6.283,ux=Math.cos(n),uy=Math.sin(n),c=mfly(f,ux,uy,S,150),u=(c.pit?3e3:0)+Math.abs(c.x+(c.vx||0)*10-cx)+c.t;if(u<gs){gs=u;g=[ux,uy]}}return gs>=3e3&&f.vy<0?Z:mfire(f,g[0],g[1],e*.6)}
// バレー: ボールの落ちる所を読んで、「当たったあと、相手のコートに落ちる」向きをさがして飛ぶ
function vbThink(f,lv,a){const b=W.bl,t=W.tm[f.i],own=t?1:-1,S=W.sol,e=[.24,.1,.03][lv],m=rad(f)+BALL,P=[],q={...b},sv=b.sv>0;if(sv)for(let i=0;i<120;i++)P.push([b.x,b.y,0,0]);else for(let i=0;i<210;i++){const l=vbMove(q,1);P.push([q.x,q.y,q.vx,q.vy]);if(l)break}
 if(sv&&(b.x*own<0||b.sv<[80,60,45][lv]+(W.fs.some(o=>(o.hu>=0||o.peer)&&W.tm[o.i]===t)?240:0)))return Z; /* サーブ: 相手のサーブと、同じチームに人がいる間(4秒)は待つ */
 const T=P.length,lx=P[T-1][0],M=W.fs.filter(o=>W.tm[o.i]===t&&!o.out),mine=lx*own>-20;a.cool=[22,10,4][lv];
 {const q=saveMe(f,S,e,VX+50,own*330);if(q)return q}
 const at=k=>P[Math.min(T-1,Math.max(0,k-1))],val=(x,y,vx,vy,k)=>{const p=at(k),c={x:p[0],y:p[1],vx:p[2],vy:p[3],rot:0,h:b.h},d=Math.hypot(c.x-x,c.y-y)||1;c.x=x+(c.x-x)/d*m;c.y=y+(c.y-y)/d*m;if(!vbTouch(c,x,y,vx,vy,f.s))return -.2;let top=c.y,i=0;for(;i<240;i++){if(vbMove(c,1))break;if(c.y<top)top=c.y}return c.x*own<0?1.1+Math.min(.3,Math.abs(c.x)/2500)-i/1000:top<-300&&c.y>-60?.45-Math.abs(c.x)/3000:-.4};
 const hit=(ux,uy)=>{const c=mfly(f,ux,uy,S,Math.min(100,T),(x,y,vx,vy,k)=>k<=T&&Math.hypot(at(k)[0]-x,at(k)[1]-y)<m);return c.hit?[val(c.x,c.y,c.vx,c.vy,c.t),c.t]:null};
 const rk=[...M].sort((p,o)=>Math.abs(p.x-lx)-Math.abs(o.x-lx)).indexOf(f);
 if(mine&&rk<2){let bb=null,bs=.2,s0=-1;if(f.on){for(let k=1;k<T;k++)if(Math.hypot(P[k-1][0]-f.x,P[k-1][1]-f.y)<m){s0=val(f.x,f.y,0,0,k);break}}else{const h=hit(null,0);if(h)s0=h[0]}
  for(let i=0;i<30;i++){const n=i/30*6.283,h=hit(Math.cos(n),Math.sin(n));if(!h)continue;const v=h[0]-h[1]/400-(rk?.25:0);if(v>bs){bs=v;bb=n}}
  if(s0>=bs-.15&&s0>.2)return Z;if(bb!==null&&(bs>.8||!sv&&(T<62/VK||b.x*own>0&&T<85/VK)))return mfire(f,Math.cos(bb),Math.sin(bb),e)}
 // 場所どり: 落ちる所の近く(1番手)か、自分の持ち場
 const k=M.indexOf(f),tx=mine&&!rk?clamp(lx-own*(sv?-150:-46),own>0?70:-VX,own>0?VX:-70):own*(M.length>1?190+k*430/(M.length-1):330);if(Math.abs(tx-f.x)<(mine&&!rk?48:130)||!f.on||f.g<(mine?1:2.5))return Z;
 let g=null,gs=Math.abs(tx-f.x)-20;for(let i=0;i<22;i++){const n=-3.05+i*.139,ux=Math.cos(n),uy=Math.sin(n),c=mfly(f,ux,uy,S,120);if(c.pit)continue;const u=Math.abs(c.x+(c.vx||0)*8-tx)+(mine?Math.max(0,c.t-T+25)*4:0)+c.t*.4;if(u<gs){gs=u;g=[ux,uy]}}return g?mfire(f,g[0],g[1],e):Z}
// サッカー: ①ボールに体当たりして敵のゴールへ ②うんちを当ててゴールへ ③ボールのうしろへまわる。チームでいちばん後ろの1匹は、守りが多め
function soccThink(f,lv,a){const b=W.bl,t=W.tm[f.i],dir=t?-1:1,mates=W.fs.filter(o=>W.tm[o.i]===t&&!o.out),S=W.sol,e=[.3,.12,.04][lv],gx=dir*(GX+60),gy=-110;
 const P=[];{const q={...b,rot:0};for(let i=0;i<78;i++){q.vy+=.12;q.vx*=.996;q.x+=q.vx;q.y+=q.vy;if(q.y>-BALL){q.y=-BALL;q.vy*=-.72}if(Math.abs(q.x)>GX-BALL&&q.y<-GY){q.x=sg(q.x)*(GX-BALL);q.vx*=-.72}if(q.y<BTOP+BALL&&q.vy<0){q.y=BTOP+BALL;q.vy*=-.72}P.push([q.x,q.y])}} // ボールの先読み
 const near_=[...mates].sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y)),rk=near_.indexOf(f),back=mates.length>1&&mates.every(o=>o===f||o.x*dir>=f.x*dir),danger=b.x*dir<-250;
 a.cool=[30,14,6][lv];const m=rad(f)+BALL;
 // 外へ落ちそうなら、まずもどる
 {const q=saveMe(f,S,e,GX+GD-20,0);if(q)return q}let bb=null,bs=.22;
 if(rk<3||danger||back&&b.x*dir<0)for(let i=0;i<28;i++){const n=i/28*6.283,ux=Math.cos(n),uy=Math.sin(n),c=mfly(f,ux,uy,S,70,(x,y,vx,vy,k)=>{const p=P[Math.min(77,k-1)];return Math.hypot(p[0]-x,p[1]-y)<m});if(!c.hit||Math.abs(c.x)>GX+GD-30&&c.vx*c.x>0)continue;
  const p=P[Math.min(77,c.t-1)],[nx,ny]=L3(p[0]-c.x,p[1]-c.y),[wx,wy]=L3(gx-p[0],gy-p[1]),sp=c.vx*nx+c.vy*ny,v=(nx*wx+ny*wy*.6)*sp/9-c.t*.004-(nx*dir<-.2?.6:0);if(v>bs){bs=v;bb=[ux,uy]}}
 if(bb)return mfire(f,bb[0],bb[1],e);
 // うんちは、じゃまな相手に当てる
 {const t=near(f,f.x,f.y),d=t?Math.hypot(t.x-f.x,t.y-f.y):1e9;if(d<420&&f.g>=2.5&&!f.s.fwd&&!f.s.mine&&Math.random()<[.08,.2,.35][lv]){const n=aimAt(f,t,lv);if(!mfly(f,-Math.cos(n),-Math.sin(n),S,150).pit)return{fire:true,ax:Math.cos(n),ay:Math.sin(n),ch:.6}}}
 // 場所どり
 const home=back&&mates.length>1,tx=clamp(home?-dir*GX*.72+b.x*.18:b.x-dir*(170+rk*130),-GX+60,GX-60),ty=home?-90:-120;if(Math.abs(tx-f.x)<110&&(f.on||f.vy<2)||!f.on&&f.g<2)return Z;
 let g=null,gs=1e9;for(let i=0;i<20;i++){const n=-3.05+i*.153,ux=Math.cos(n),uy=Math.sin(n),c=mfly(f,ux,uy,S,120,(x,y,vx,vy,k)=>{const p=P[Math.min(77,k-1)];return k<78&&(p[0]-x)*dir<20&&Math.hypot(p[0]-x,p[1]-y)<m});if(c.hit||c.pit)continue;const u=Math.abs(c.x+(c.vx||0)*8-tx)+Math.abs(c.y-ty)*.3+c.t*.8;if(u<gs){gs=u;g=[ux,uy]}}
 return g&&gs<Math.abs(f.x-tx)+40?mfire(f,g[0],g[1],e):Z}
// ---------- 見た目 ----------
// 長い地面は、対戦の台と同じ部品を横にならべて作る
function solidMesh(s){if(!G.mode)return stageMesh(s);const g=new THREE.Group();g.position.set(s.x,-s.y,0);const bx=(w,h,d,x,y,z,m)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);g.add(a);return a},gm=(c,k=.8)=>mat(c,{emissive:lin(c),emissiveIntensity:k,roughness:.3});
 if(s.k==='net'){const N=mtex(128,128,q=>{q.strokeStyle='#ffffff';q.lineWidth=5;for(let i=0;i<=128;i+=32){q.beginPath();q.moveTo(i,0);q.lineTo(i,128);q.moveTo(0,i);q.lineTo(128,i);q.stroke()}}),p=new THREE.Mesh(new THREE.PlaneGeometry(200,s.h*.62),new THREE.MeshBasicMaterial({map:N,transparent:true,side:THREE.DoubleSide,fog:false,depthWrite:false}));p.rotation.y=Math.PI/2;p.position.y=-s.h*.31;g.add(p);for(const z of[-100,100])bx(11,s.h+14,11,0,-s.h/2+4,z,gm('#ffd400',.3));bx(12,11,204,0,-3,0,gm('#ffffff',.6));bx(9,s.h*.62,8,0,-s.h*.31,98,mat('#e8ecf6'));return g}
 if(s.k==='zone'){const m=mat('#ff2f4a',{transparent:true,opacity:.2,depthWrite:false}),e=gm('#ff5a6e',1);bx(s.w*2,s.h,170,0,-s.h/2,0,m);if(s.w>600){bx(s.w*2,10,10,0,-4,0,e);bx(s.w*2,10,10,0,-s.h+4,0,e)}else for(const k of[-1,1])bx(10,s.h,10,k*(s.w-4),-s.h/2,0,e);return g}
 if(s.k==='glass'){const m=mat('#9fd4ff',{transparent:true,opacity:.16,depthWrite:false});bx(s.w*2,s.h,150,0,-s.h/2,0,m);const e=gm('#6fc8ff',.5);if(s.w>s.h)bx(s.w*2,6,8,0,-s.h+3,60,e);else{const k=-sg(s.x);bx(6,s.h,8,k*(s.w-3),-s.h/2,60,e)}return g}
 if(s.k==='wall'||s.k==='door'){const d=s.k==='door',c=d?'#ff5a4a':G.stage?'#a08f78':'#454d86',e=d?'#ffd23a':G.stage?'#e2b04a':'#3ad1ff';const b=bx(s.w*2,s.h,150,0,-s.h/2,0,mat(c,{roughness:.6}));b.castShadow=b.receiveShadow=true;for(let y=16;y<s.h;y+=d?44:70)bx(s.w*2+4,d?14:6,154,0,-y,0,gm(e,d?.35:.5));return g}
 const n=s.thin?1:Math.max(1,Math.ceil(s.w/340));for(let i=0;i<n;i++)g.add(stageMesh({...s,x:-s.w+(i*2+1)*s.w/n,y:0,w:s.w/n}));return g}
// コースの形を読みとる: x での地面の上の面 g(穴なら null)と、天井の下の面 c(かべのない所なら null)
// やじるしの道すじ: 地面の少し上を通り、低いかべは飛びこえ、下がったかべはくぐる。穴の上は、前と後をつなぐ
function route(){const P=[];for(let x=260;x<goalX()-120;x+=210){const{g,c}=lane(x);P.push([x,g===null?null:c===null?g-150:Math.max(g-150,Math.min(g-60,c+75))])}for(let i=0;i<P.length;i++)if(P[i][1]===null){let a=i-1,b=i;while(b<P.length&&P[b][1]===null)b++;const p=P[a]||[0,-150],q=P[b]||p;P[i][1]=p[1]+(q[1]-p[1])*(i-a)/(b-a)-40}return P}
// 天井のない区間 [x0,x1]
function opens(){const R_=W.sol.filter(s=>s.roof).map(s=>[s.x-s.w,s.x+s.w]).sort((a,b)=>a[0]-b[0]),O=[];let x=-420;for(const[a,b]of R_){if(a-x>60)O.push([x,a]);x=Math.max(x,b)}return O}
function pits(){const G_=W.sol.filter(s=>s.k==='wood'&&!s.thin).map(s=>[s.x-s.w,s.x+s.w]).sort((a,b)=>a[0]-b[0]),O=[];let x=-420;for(const[a,b]of G_){if(a-x>20)O.push([x,a]);x=Math.max(x,b)}return O}
const DGR=()=>mtex(8,128,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,40,60,0)');q.addColorStop(.75,'rgba(255,40,60,.55)');q.addColorStop(1,'rgba(255,90,90,1)');g.fillStyle=q;g.fillRect(0,0,w,h)});
function raceSigns(){const pl=(w,h,m,x,y,z)=>{const a=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);a.position.set(x,-y,z);dyn.add(a);return a},B_=(c,o)=>new THREE.MeshBasicMaterial({color:lin(c),transparent:true,opacity:o,depthWrite:false,fog:false});
 // かべに囲まれた区間: 後ろにもかべ
 for(const s of W.sol)if(s.roof){const x0=s.x-s.w,x1=s.x+s.w,n=Math.ceil((x1-x0)/420),top=s.y+s.h,m=B_(G.stage?'#6b5638':'#1b2150',G.stage?.62:.72),e=B_(G.stage?'#e2b04a':'#3ad1ff',.4);for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;pl(b-a-10,200-top,m,(a+b)/2,(200+top)/2,-84);pl(5,200-top,e,a+3,(200+top)/2,-82)}}
 // かべのない区間: 出てはいけない所を、赤い光で見せる
 const dg=new THREE.MeshBasicMaterial({map:DGR(),transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide});gimM.dg=dg;
 for(const[a,b]of opens()){pl(b-a,110,dg,(a+b)/2,-690,-60).rotation.z=Math.PI;if(a>0){const t=mtex(1024,256,(q,w,h)=>{q.fillStyle='#ffd400';q.fillRect(0,0,w,h);q.fillStyle='#15182a';for(let i=-2;i<22;i++){for(const y of[0,h-34]){q.beginPath();q.moveTo(i*60,y+34);q.lineTo(i*60+30,y+34);q.lineTo(i*60+60,y);q.lineTo(i*60+30,y);q.fill()}}q.font=`400 74px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText('この先 かべなし！',w/2,94);q.font=`400 50px ${FONT}`;q.fillStyle='#d3122c';q.fillText('外に出るとバースト',w/2,172)});const g=lane(a-190).g??0,hw=stg().mk().find(s=>!s.roof&&s.k==='wall'&&s.y<-430&&s.x+s.w>a-365&&s.x<a),L=hw?hw.x+hw.w+6:a-355,w_=Math.min(330,a-14-L)/* ぶら下がったかべに、かくれないように */;pl(w_,w_*.2485,new THREE.MeshBasicMaterial({map:t,fog:false}),L+w_/2,g-245,-78)}}
 for(const[a,b]of pits())pl(b-a,230,dg,(a+b)/2,5,-60);
 // 道すじのやじるし
 const S=new THREE.Shape();S.moveTo(-20,-26);S.lineTo(-2,-26);S.lineTo(22,0);S.lineTo(-2,26);S.lineTo(-20,26);S.lineTo(4,0);const G2=new THREE.ShapeGeometry(S),R1=route();gimM.ar=R1.map((p,i)=>{const q=R1[i+1]||p,g=new THREE.Group(),A=new THREE.MeshBasicMaterial({color:lin('#ffe14a'),transparent:true,opacity:.8,depthWrite:false,fog:false}),k=new THREE.Mesh(G2,B_('#0b0d18',.5)),m=new THREE.Mesh(G2,A);k.scale.setScalar(1.28);k.position.set(1,0,-1);g.add(k,m);g.position.set(p[0],-p[1],-70);g.rotation.z=-Math.atan2(q[1]-p[1],q[0]-p[0]);dyn.add(g);g.userData.a=A;return g});
 // 金のうんち
 gimM.it=W.ip.map(([x,y])=>{const g=new THREE.Group(),p=poo('#ffc21a');p.scale.setScalar(25);g.add(p);const h=halo(g,'#ffe27a',150,.9);h.position.z=-20;g.position.set(x,-y,0);g.userData.p=p;dyn.add(g);return g});
 gimM.au=W.fs.map(f=>{const g=new THREE.Group();halo(g,'#ffc21a',1,1);dyn.add(g);return g});
 // チェックポイントの旗
 gimM.fl=RC[G.stage].cp.map(([x,y],i)=>{if(!i)return null;const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:lin('#9aa3bf'),side:THREE.DoubleSide,fog:false});bit(g,CYL,mat('#e8ecf6'),0,80,0,4,160,4);const f=new THREE.Shape();f.moveTo(0,0);f.lineTo(66,-22);f.lineTo(0,-44);const k=new THREE.Mesh(new THREE.ShapeGeometry(f),m);k.position.set(3,158,0);g.add(k);g.position.set(x-60,-y,-66);dyn.add(g);g.userData={k,m};return g})}
// 上の小さな地図。コースの形を1回だけ描いておく
let MAPC=null;function mapOf(W_,H_){const k=G.stage+'/'+W_;if(MAPC&&MAPC.k===k)return MAPC;const c=document.createElement('canvas');c.width=W_*2;c.height=H_*2;const g=c.getContext('2d'),L=goalX()+420,X=x=>(x+420)/(L+420)*W_*2,Y=y=>(y+860)/1130*H_*2;
 for(const s of W.sol)if(s.roof){g.fillStyle='#ffffff24';g.fillRect(X(s.x-s.w),Y(s.y+s.h),X(s.x+s.w)-X(s.x-s.w),H_*2)}
 for(const[a,b]of[...pits()]){g.fillStyle='#ff3347cc';g.fillRect(X(a),Y(200),X(b)-X(a),H_*2)}for(const[a,b]of opens()){g.fillStyle='#ff3347cc';g.fillRect(X(a),0,X(b)-X(a),4)}
 for(const s of W.sol){const[x,y]=s.mv?s.mv(0):[s.x,s.y];g.fillStyle=s.k==='door'?'#ff8a5a':s.k==='wall'?'#7f8cc4':s.thin?'#dfe6ff':'#c9d3f5';g.fillRect(X(x-s.w),Y(y),Math.max(3,X(x+s.w)-X(x-s.w)),s.thin?5:Math.max(5,Y(y+s.h)-Y(y)))}
 for(const[t,x,y]of W.gm){g.fillStyle=t==='pad'?'#ff5fa8':'#3ad1ff';g.fillRect(X(x)-6,Y(y)-6,12,6)}for(const[x,y]of W.ip){g.fillStyle='#ffc21a';g.beginPath();g.arc(X(x),Y(y),7,0,6.3);g.fill()}g.fillStyle='#ffd400';g.fillRect(X(goalX())-3,0,6,H_*2);return MAPC={k,c,X:x=>X(x)/2,Y:y=>Y(y)/2}}
let ballM=null,gimM=[];const chk=()=>mtex(128,128,(g,w)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#ffffff':'#15182a';g.fillRect(i*w/8,j*w/8,w/8,w/8)}});
function vbScene(){const gm=(c,k=.8)=>mat(c,{emissive:lin(c),emissiveIntensity:k,roughness:.3}),bx=(w,h,d,x,y,z,m)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);dyn.add(a);return a};
 for(const s of[-1,1]){const c=TCOL[s<0?0:1],f=new THREE.Mesh(new THREE.PlaneGeometry(VX,210),new THREE.MeshBasicMaterial({color:lin(c),transparent:true,opacity:.3,depthWrite:false,fog:false}));f.rotation.x=-Math.PI/2;f.position.set(s*VX/2,3,0);dyn.add(f);bx(8,4,214,s*VX,3,0,gm('#ffffff',.5))}for(const z of[-105,105])bx(VX*2,4,7,0,3,z,gm('#ffffff',.5));
 const ln=()=>new THREE.MeshBasicMaterial({color:lin('#8fe0ff'),transparent:true,opacity:.2,depthWrite:false,fog:false}),H=-BTOP;gimM.ln=[ln(),ln(),ln()];[-1,1].forEach((s,i)=>{bx(5,H,5,s*VX,H/2,0,gimM.ln[i])});bx(VX*2,5,5,0,H,0,gimM.ln[2]);
 ballM=new THREE.Group();const T=mtex(512,256,(q,w,h)=>{const C=['#ffd23a','#2f6fe0','#ffffff'];for(let i=0;i<12;i++){q.fillStyle=C[i%3];q.fillRect(i*w/12,0,w/12+1,h)}q.strokeStyle='#1c2342';q.lineWidth=4;for(let i=0;i<12;i++){q.beginPath();q.moveTo(i*w/12,0);q.lineTo(i*w/12,h);q.stroke()}for(const y of[h*.34,h*.66]){q.beginPath();q.moveTo(0,y);q.lineTo(w,y);q.stroke()}}),b=new THREE.Mesh(new THREE.SphereGeometry(BALL,28,20),new THREE.MeshStandardMaterial({map:T,roughness:.4}));b.castShadow=true;ballM.add(b);ballM.userData.b=b;halo(ballM,'#ffffff',BALL*3.4,.6);dyn.add(ballM);
 // ボールの落ちる所のしるし
 const k=new THREE.Mesh(new THREE.RingGeometry(26,36,28),new THREE.MeshBasicMaterial({color:lin('#ffe14a'),transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false,fog:false}));k.rotation.x=-Math.PI/2;k.position.y=5;dyn.add(k);gimM.mk=k}
function modeScene(){ballM=null;gimM=[];if(!G.mode||W.demo||G.mode===3)return;if(G.mode===4){vbScene();return}const gm=(c,k=.8)=>mat(c,{emissive:lin(c),emissiveIntensity:k,roughness:.3}),bx=(p,w,h,d,x,y,z,m)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);p.add(a);return a};
 for(const[k,x,y]of W.gm){const g=new THREE.Group();g.position.set(x,-y,0);
  if(k==='dash'){bx(g,DASHW*2,5,150,0,2,0,mat('#141a3c'));const L=[];for(let i=0;i<3;i++){const s=new THREE.Shape();s.moveTo(-16,-58);s.lineTo(2,-58);s.lineTo(20,0);s.lineTo(2,58);s.lineTo(-16,58);s.lineTo(2,0);const a=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:lin('#3ad1ff'),transparent:true,side:THREE.DoubleSide,fog:false}));a.rotation.x=-Math.PI/2;a.position.set(-38+i*38,6,0);g.add(a);L.push(a);const u=a.clone();u.material=a.material;u.rotation.x=0;u.scale.set(.62,.42,1);u.position.set(-38+i*38,34,-60);g.add(u)}g.userData.d=L}
  else{bit(g,CYL,mat('#2a2f4d'),0,7,0,PADW*.8,14,PADW*.8);const t=bit(g,CYL,mat('#ff5fa8',{roughness:.3}),0,16,0,PADW,8,PADW);bit(g,CYL,gm('#ffffff',.5),0,20.5,0,PADW*.55,1.5,PADW*.55);g.userData.p=t}
  dyn.add(g);gimM.push(g)}
 if(G.mode===1){raceSigns();for(const[x,c]of[[0,0],[goalX(),1]]){const g=new THREE.Group();g.position.set(x,0,0);const T=chk();T.wrapS=T.wrapT=THREE.RepeatWrapping;const m=new THREE.MeshBasicMaterial({map:T,fog:false});for(const z of[-95,95])bx(g,14,330,14,0,165,z,gm(c?'#ffd400':'#3ad1ff',.4));bx(g,20,70,204,0,345,0,m);const f=new THREE.Mesh(new THREE.PlaneGeometry(56,200),m);f.rotation.x=-Math.PI/2;f.position.y=3;g.add(f);const s=mtex(512,128,(q,w,h)=>{q.fillStyle=c?'#e60019':'#1c6fd8';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font=`400 92px ${FONT}`;q.textAlign='center';q.textBaseline='middle';q.fillText(c?'ゴール':'スタート',w/2,h/2+6)}),b=new THREE.Mesh(new THREE.PlaneGeometry(260,65),new THREE.MeshBasicMaterial({map:s,fog:false}));b.position.set(0,350,106);g.add(b);dyn.add(g)}}
 else{for(const s of[-1,1]){const c=TCOL[s<0?0:1],g=new THREE.Group(),e=gm(c,.6),N=mtex(128,128,q=>{q.strokeStyle='#ffffff';q.lineWidth=3;for(let i=0;i<=128;i+=16){q.beginPath();q.moveTo(i,0);q.lineTo(i,128);q.moveTo(0,i);q.lineTo(128,i);q.stroke()}});g.position.set(s*GX,0,0);for(const z of[-75,75]){bx(g,12,GY,12,0,GY/2,z,e);bx(g,GD,8,8,s*GD/2,GY,z,e)}bx(g,12,12,162,0,GY,0,e);
   const nm=new THREE.MeshBasicMaterial({map:N,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false,fog:false}),b=new THREE.Mesh(new THREE.PlaneGeometry(GD,GY),nm);b.position.set(s*GD/2,GY/2,-75);g.add(b);const k=new THREE.Mesh(new THREE.PlaneGeometry(150,GY),nm);k.rotation.y=Math.PI/2;k.position.set(s*GD,GY/2,0);g.add(k);const fl=new THREE.Mesh(new THREE.PlaneGeometry(GD,150),new THREE.MeshBasicMaterial({color:lin(c),transparent:true,opacity:.5,fog:false,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.set(s*GD/2,3,0);g.add(fl);dyn.add(g)}
  // ボールがはね返る線。ふだんはうすく、当たると光る
  {const ln=()=>new THREE.MeshBasicMaterial({color:lin('#8fe0ff'),transparent:true,opacity:.2,depthWrite:false,fog:false});gimM.ln=[ln(),ln(),ln()];const H=-BTOP-GY;[-1,1].forEach((s,i)=>{bx(dyn,5,H,5,s*GX,GY+H/2,0,gimM.ln[i]);bx(dyn,3,H,110,s*GX,GY+H/2,-20,gimM.ln[i])});bx(dyn,GX*2,5,5,0,-BTOP,0,gimM.ln[2]);bx(dyn,GX*2,3,110,0,-BTOP,-20,gimM.ln[2])}
  const l=bx(dyn,8,3,250,0,2,0,gm('#ffffff',.4));l.receiveShadow=false;
  ballM=new THREE.Group();const T=mtex(512,256,(q,w,h)=>{q.fillStyle='#ffffff';q.fillRect(0,0,w,h);q.fillStyle='#20243c';for(let j=0;j<4;j++)for(let i=0;i<6;i++){const x=(i+(j%2)*.5)*w/6+w/12,y=(j+.5)*h/4,k=1/Math.max(.45,Math.sin(Math.PI*(j+.5)/4));q.beginPath();for(let a=0;a<5;a++)q.lineTo(x+Math.cos(a*1.257-1.57)*20*k,y+Math.sin(a*1.257-1.57)*20);q.fill();if(x>w-40){q.beginPath();for(let a=0;a<5;a++)q.lineTo(x-w+Math.cos(a*1.257-1.57)*20*k,y+Math.sin(a*1.257-1.57)*20);q.fill()}}});
  const b=new THREE.Mesh(new THREE.SphereGeometry(BALL,28,20),new THREE.MeshStandardMaterial({map:T,roughness:.35}));b.castShadow=true;ballM.add(b);ballM.userData.b=b;halo(ballM,'#ffffff',BALL*3.4,.6);dyn.add(ballM)}}
function modeDraw(){if(G.mode===3)return;const t=W.t;for(const g of gimM){if(g.userData.d)g.userData.d.forEach((a,i)=>a.material.opacity=.35+.65*Math.max(0,Math.sin(t*.18-i*1.1)))}if(G.mode===1&&gimM.ar){const n=gimM.ar.length;gimM.ar.forEach((g,i)=>g.userData.a.opacity=.45+.5*Math.max(0,Math.sin(t*.13-i*.9))**2);{const me=W.party?null:W.fs.find(f=>f.hu>=0),no=me&&me.i===W.top&&W.rt>60;gimM.it.forEach((g,i)=>{g.visible=!(W.it[i]>0);g.position.y=-W.ip[i][1]+Math.sin(t*.07+i)*7;g.userData.p.rotation.y=t*.05;g.scale.setScalar(no?.6:1+Math.sin(t*.12)*.06)});gimM.au.forEach((g,i)=>{const f=W.fs[i];g.visible=f.gd>0&&!f.out&&!(f.gd<50&&t%8<4);if(g.visible){g.position.set(f.x,-f.y,-8);g.scale.setScalar(rad(f)*(5.6+Math.sin(t*.4)*.5));if(t%2===0&&W.fx.length<300)W.fx.push({k:'dot',x:f.x-f.vx*1.5+R(-12,12),y:f.y-f.vy*1.5+R(-14,14),z:R(-20,-5),vx:0,vy:R(-.6,.2),vz:0,r:R(6,12),col:t%4?'#ffc21a':'#fff3b0',l:1,d:.04,g:0})}})}gimM.dg.opacity=.65+.3*Math.sin(t*.1);const H=W.fs.filter(f=>f.hu>=0),k=Math.max(0,...(H.length?H:W.fs).map(f=>f.rk||0));gimM.fl.forEach((g,i)=>{if(!g)return;const on=i<=k;if(g.userData.on!==on){g.userData.on=on;g.userData.m.color.copy(lin(on?'#ffd400':'#9aa3bf'));if(on&&W.rt>0&&!W.over&&H.length)SND.pick()}g.userData.k.rotation.y=Math.sin(t*.09+i)*.35})}
 if(ballM&&W.bl){const b=W.bl;ballM.visible=RP.on?!RP.done:!(W.gt>0)&&(W.cd<50||b.sv>0);if(gimM.mk){const k=gimM.mk;if(k.visible=ballM.visible&&!RP.on&&!b.sv){const q={...b};let i=0;while(i++<400&&!vbMove(q,1));k.position.x=q.x;k.scale.setScalar(1+Math.sin(t*.25)*.12)}}gimM.ln.forEach((m,i)=>{const on=b.fl!==undefined&&(i===2?b.fy>.5:Math.abs(b.fx)>.5&&(i===0)===(b.x<0)),q=on?Math.max(0,1-(t-b.fl)/22):0;m.opacity=.2+.75*q});ballM.position.set(b.x,-b.y+(b.sv&&!RP.on?Math.sin(t*.07)*4:0),0);ballM.userData.b.rotation.z=-b.rot}}
// カメラ: レースは自分(みんなでは全員)を追いかけて、前の方を広く見せる。サッカーはいつも全体
// レース: バーストした人は、演出(星、画面に当たる、バーン)が終わるまで、バーストした場所を見せる(ユーザーの希望)。そのあと、光る台で降りてくる間に、チェックポイントへもどる
const seeAt=f=>{const v=f.vb;if(v){const t=W.t-v[2],T=v[1]<=B.t?76:48;if(t>=0&&t<T)return[clamp(v[0],B.l,B.r),clamp(v[1],B.t,B.b)];f.vb=null}return[f.x,f.y]};
function modeView(x0,x1,y0,y1){if(G.mode===3){const q=brBox();return[q.l-70,q.r+70,q.t-90,q.b+45]}if(RP.on&&G.mode===4){const b=W.bl,f=W.fs.find(f=>f.i===(W.gs<0?-1:W.gs%10)),X=f&&!f.out&&Math.abs(f.x-b.x)<760?f.x:b.x;return[Math.min(b.x,X)-300,Math.max(b.x,X)+300,Math.min(b.y,-330)-90,95]}
 if(RP.on){const b=W.bl,f=W.fs.find(f=>f.i===(W.gs<0?-1:W.gs%10)),near_=f&&!f.out&&Math.hypot(f.x-b.x,f.y-b.y)<620,x=near_?(b.x*1.4+f.x*.6)/2:b.x,y=near_?(b.y*1.4+f.y*.6)/2:b.y,z=near_?Math.max(210,Math.abs(f.x-b.x)*.75+120):230;return[x-z*1.6,x+z*1.6,y-z*.95,Math.min(y+z*.85,150)]}
 if(G.mode===4)return[-VX-110,VX+110,-715,125];if(G.mode===2)return[-GX-GD-60,GX+GD+60,-715,125];
 let L=W.fs.filter(f=>f.hu>=0);if(W.party&&L.some(f=>!f.fin))L=L.filter(f=>!f.fin);if(!L.length)L=[raceOrd()[0]];const K=L.map(seeAt),X=K.map(q=>q[0]),Y=K.map(q=>q[1]);const a=Math.min(...X),b=Math.max(...X);let g=-1e9;for(const s of W.sol)if(!s.thin&&s.k==='wood'&&s.x+s.w>a-150&&s.x-s.w<b+450)g=Math.max(g,s.y);if(g<-1e8)g=0;
 return[a-400,b+(W.party?480:700),Math.min(...Y)-240,Math.max(Math.max(...Y)+120,g+110)]} // 高く飛んでも、下の地面が見えるように
// 画面の上: レースはコースのどこにいるか、サッカーは点と時間
function modeHud(w,h){const m=topM(w,h);cx.save();cx.translate(0,m);modeHud_(w,h-m,m);cx.restore()}
let mapA=1;
function modeHud_(w,h,m){if(W.cd>128)return;const u=clamp(w/1280,.62,1.15);
 if(G.mode===3){const n=W.fs.filter(f=>!f.dead).length,y=36*u+4,q=brBox();quad([w/2-120*u,y-30*u],[w/2+134*u,y-30*u],[w/2+120*u,y+30*u],[w/2-134*u,y+30*u],'#0b0d18e0');text('のこり',w/2-68*u,y+1,24*u,'#fff',6);text(n+'',w/2+20*u,y+2,50*u,n<3?'#ff8a5a':'#ffd400',10);text('匹',w/2+76*u,y+5*u,24*u,'#fff',6);if(!W.over&&W.cd<50){const c=Math.ceil((BRW-W.rt)/60);if(c>0)text(`枠がちぢむまで ${c}`,w/2,y+52*u,22*u,'#ffb0b8',6);else if(W.rt<BRW+150)text('枠がちぢんでいくよ！',w/2,y+52*u,24*u,'#ff5a6e',7)}
  const me=W.party?null:W.fs.find(f=>f.hu===0);if(me&&me.dead&&!W.over)text('脱落…　さいごまで見よう',w/2,Math.max(h*.2,36*u+4+92*u),30*u,'#fff',8);return}
 if(G.mode===1){const bw=Math.round(Math.min(760,w*.5)),bh=Math.round(bw*.085+10),x0=Math.round(m?w/2-bw/2:Math.min(w/2-bw/2-20*u,w-212-bw)),y0=8,M=mapOf(bw,bh);{const hid=W.fs.some(f=>{if(!(f.hu>=0)||f.out||f.fin)return false;const[X,Y]=toS(f.x,f.y);return Y<m+y0+bh+34&&X>x0-40&&X<x0+bw+40});mapA+=((hid?.28:1)-mapA)*.15}cx.globalAlpha=mapA; /* 自分が地図の後ろに来たら、地図をうすくする */cx.fillStyle='#0b0d18cc';cx.fillRect(x0-6,y0-4,bw+12,bh+8);cx.drawImage(M.c,x0,y0,bw,bh);
  for(const f of raceOrd().reverse().sort((a,b)=>(a.hu>=0)-(b.hu>=0))){if(f.out)continue;const r=(f.hu>=0?13:9)*Math.max(.8,u),x=x0+M.X(Math.min(f.x,goalX()+350)),y=y0+clamp(M.Y(f.y),r*.6,bh-2),im=FACE[f.c];cx.beginPath();cx.arc(x,y,r,0,6.3);cx.fillStyle=COL[f.i];cx.fill();cx.lineWidth=f.hu>=0?2.5:1.5;cx.strokeStyle='#fff';cx.stroke();if(im.complete)cx.drawImage(im,x-r*1.05,y-r*1.1,r*2.1,r*2.1)}cx.globalAlpha=1;
  const y=y0+bh-14*u;const me=W.party?null:W.fs.find(f=>f.hu===0);if(me){const r=rankOf(me),z=66*u;text(r+'',24*u,20+z*.62,z*1.25,['#ffd400','#dfe6f5','#f0a35a'][r-1]||'#ffffff',12,'left');cx.font=`400 ${z*1.25}px ${FONT}`;text('位',30*u+cx.measureText(r+'').width,20+z*.86,z*.55,'#fff',8,'left')}
  text(tms(W.rt||0),w/2,y+38*u,22*u,'#fff',6);if(W.re&&!W.over)text(`のこり ${Math.max(0,Math.ceil((W.re-W.rt)/60))}秒`,w/2,y+68*u,26*u,'#ff8a5a',7);else if(me&&me.gd>0)text(`逆転モード！ ${Math.ceil(me.gd/60)}`,w/2,y+68*u,30*u,'#ffc21a',8);else if(W.rt<230&&W.cd<50)text('やじるしの方へすすもう！ →',w/2,y+68*u,24*u,'#ffd400',7);
  if(me&&me.fin&&!W.over){const t=W.rt-me.fin;if(t<150)slam(`${rankOf(me)}位でゴール！`,w/2,h*.36,Math.min(84*u,w/9),'#ffd400',1+Math.max(0,.3-t*.03),'#e60019')}}
 else{const y=40*u+4,z=52*u;{const[X,Y]=toS(W.bl.x,W.bl.y),hid=!RP.on&&!(W.gt>0)&&W.cd<50&&Y<m+y+58*u&&Math.abs(X-w/2)<(200*u+30);mapA+=((hid?.35:1)-mapA)*.15;cx.globalAlpha=mapA} /* ボールが点数の後ろに来たら、点数をうすくする */for(const k of[0,1]){const s=k?1:-1,x=w/2+s*118*u;quad([x-62*u,y-32*u],[x+72*u,y-32*u],[x+62*u,y+32*u],[x-72*u,y+32*u],TCOL[k]);text(TEAMN[k],x+s*34*u,y,22*u,'#fff',6);text(W.sc[k]+'',x-s*22*u,y+2,z,'#fff',10)}
  const q=Math.ceil(W.tl/60);quad([w/2-50*u,y-26*u],[w/2+58*u,y-26*u],[w/2+50*u,y+26*u],[w/2-58*u,y+26*u],'#0b0d18e6');if(G.mode===4)text(`${G.vp}点先取`,w/2,y+1,19*u,'#fff',5);else text(Math.floor(q/60)+':'+String(q%60).padStart(2,'0'),w/2,y+1,30*u,q<=10?'#ff5a4a':'#fff',6);if(svOn()&&!(W.gt>0)&&!W.over&&!RP.on){const t=W.bl.x<0?0:1,l=Math.ceil((SVT-W.bl.sv)/60);text(`${TEAMN[t]}チームのサーブ　打つまで全員が無敵${l<6?`　あと${l}`:''}`,w/2,y+52*u,22*u,TCOL[t],7)}else if(G.mode===4&&W.bl.h>2&&!(W.gt>0))text(`ラリー ${W.bl.h}${W.bl.h>5?'　ボールが速くなる！':''}`,w/2,y+52*u,22*u,W.bl.h>12?'#ff6a4a':W.bl.h>5?'#ffd400':'#fff',7);cx.globalAlpha=1;if(W.gd)text('延長！ 次の1点で勝ち',w/2,y+52*u,24*u,'#ffd400',7);
  if(RP.on)rpHud(w,h,u,m);else if(W.gt>0&&!W.over&&rpT()<0)slam(G.mode===4?'ポイント！':'ゴール！',w/2,h*.36,Math.min(120*u,w/7),'#fff',1+Math.max(0,W.gt-GTT()+10)*.06,TCOL[W.gs2]||'#ffd400')}}
// リプレイの画面: 左上に「リプレイ」、下に決めた人の顔と名前
function rpHud(w,h,u,m){const t=rpT(),k=Math.min(1,t/10),f=W.fs.find(f=>f.i===(W.gs<0?-1:W.gs%10)),own=W.gs>=10,C=f?COL[f.i]:'#ffd400';if(t<9){cx.globalAlpha=1-t/9;cx.fillStyle='#fff';cx.fillRect(0,-m,w,h+m);cx.globalAlpha=1}
 cx.save();if(m)cx.translate(0,62*u);quad([0,18*u],[236*u,18*u],[218*u,70*u],[0,70*u],'#e60019');if(W.t%50<32){cx.beginPath();cx.arc(30*u,44*u,9*u,0,6.3);cx.fillStyle='#fff';cx.fill()}text('リプレイ',52*u,45*u,32*u,'#fff',6,'left');cx.restore();
 const y=h-HM-104*u,x=w/2-300*u*k,W_=600*u*k;quad([x+24*u,y],[x+W_+24*u,y],[x+W_-4*u,y+84*u],[x-4*u,y+84*u],'#0b0d18e8');quad([x+24*u,y],[x+130*u,y],[x+102*u,y+84*u],[x-4*u,y+84*u],C);if(k<1)return;
 if(f){const im=bigOf(f.c);if(im.complete)cx.drawImage(im,x+2*u,y-30*u,118*u,118*u);text(own?'オウンゴール…':G.mode===4?'決めたのは':'ゴールを決めたのは',x+134*u,y+22*u,19*u,own?'#ffb0b8':'#ffe14a',5,'left');text(`${tag(f)}　${f.s.n}`,x+134*u,y+56*u,Math.min(34*u,440*u/[...(tag(f)+f.s.n)].length),'#fff',7,'left')}else text(G.mode===4?'だれもさわれなかった！':'ゴール！',x+134*u,y+43*u,30*u,'#fff',7,'left');
 if(!NET.room)small('押すとスキップ',w-18*u,m?h-HM-120*u:h-HM-24*u,m?20*u:15*u,'right')}
const modeTag=f=>G.mode===1||G.mode===3?'':f.ko?f.ko+'点':'';
const modeRes=f=>G.mode===3?`たおした ${f.ko}`:G.mode===1?(f.fin?tms(f.fin):`あと${f.rd||raceM(f)}m`):`${G.mode===4?'決めた':'ゴール'} ${f.ko}`;
const modeBtns=dis=>MODEN.map((n,i)=>{const b=btn(n,(dis?NET.h.g:cfg).mode===i,()=>{cfg.mode=i;ch()});b.classList.add('mB');b.disabled=!!dis;return b});
