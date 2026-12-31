'use strict';
// ===== オンライン =====  部屋主の端末が試合を計算し、全員の「presence」で状態と入力をやりとりする
// 部屋主 → h: 部屋の設定と進行, s: 試合の状態   参加者 → u: 名前とキャラ, i: 発射の記録(通し番号つき)
const NET={ns:null,room:null,host:false,code:'',hp:null,me:null,h:null,m:-1,n:0,ax:0,ay:0,k:0,hist:{},q:0,le:0,seen:0,order:[],inp:{},gone:{}};
const VER='dev'; // ゲームの版(build.py が、中身から作った印に入れかえる)。版がちがう部屋には入れない
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,int=(v,a,b)=>Math.round(num(v,a,b,a)),str=(v,n)=>typeof v==='string'?[...v].slice(0,n).join(''):'';
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const swallow=p=>p&&p.catch&&p.catch(()=>{});
let nsP;async function netInit(){if(NET.ns)return NET.ns;nsP=nsP||(async()=>{try{return window.P2P?window.P2P:window.claude&&window.claude.use?await window.claude.use('room'):null}catch(e){return null}})();
 const t=await Promise.race([nsP,new Promise(r=>setTimeout(()=>r(null),20000))]);if(!t)return null;if(!NET.ns){NET.ns=t;t.onPeers(()=>{if(view==='online')roomList()},()=>{})}return t}
function roomList(){const seen={},b=[];for(const p of NET.ns?NET.ns.peers():[]){const o=p.presence&&p.presence.open;if(!o||p.sameTab||!/^\d{4}$/.test(o.code)||seen[o.code])continue;seen[o.code]=1;b.push([o.code,`${str(o.n,10)||'だれか'}の部屋（${int(o.c,1,8)}/8${o.p?'・試合中':''}）`,int(o.c,1,8)>7])}
 $('rooms').replaceChildren(...(b.length?b.map(([c,t,full])=>{const e=btn(t,null,()=>joinRoom(c,false));e.disabled=full;return e}):[Object.assign(document.createElement('span'),{textContent:'いま開いている部屋はありません。'})]))}
const wait=ms=>new Promise(r=>setTimeout(r,ms)),hostPeer=r=>r.peers().find(p=>!p.sameTab&&p.presence&&p.presence.h);
async function joinRoom(code,host){const msg=t=>$('onMsg').textContent=t;if(NET.busy)return;NET.busy=true;try{
 msg('つないでいます…');const ns=await netInit();if(!ns){msg('ここではオンラインを使えません。claude.ai にログインして、この作品に招待された人だけが使えます。');return}
 for(let tr=0;tr<4;tr++){const c=host?String(Math.floor(R(1000,9999))):code;let r;try{r=await(ns.p2p?ns.join(c,host):ns.join('fugu-'+c))}catch(e){if(host&&e&&e.taken)continue;if(e&&e.why){msg(e.why);return}msg('部屋に入れませんでした。少し待ってからもう一度ためしてください。');return}
  let hp;for(let i=0;i<(host?6:28)&&!hp;i++){await wait(180);hp=hostPeer(r)}
  if(host&&hp){swallow(r.leave());continue}if(!host&&!hp){swallow(r.leave());msg(`部屋 ${c} は見つかりませんでした。`);return}
  if(!host&&hp.presence.h.v!==VER){swallow(r.leave());msg('部屋主とゲームの版がちがうので入れません。2人とも、ページを開き直してください。');return}
  Object.assign(NET,{room:r,host,code:c,hp:hp?hp.peer:null,m:-1,h:null,order:[],inp:{},gone:{},s:null,sig:'',hs:'',rd:0,ed:0});msg('');
  sendU();
  if(host)NET.h={ph:'lobby',m:0};else NET.h=readH(hp.presence.h);
  setView('room');r.onPeers(onPeers,()=>leaveRoom('部屋との通信が切れました。'));if(host)pubH();roomUI();return}
 msg('部屋を立てられませんでした。もう一度ためしてください。')}finally{NET.busy=false}}
// 準備完了: 「何試合目の準備ができたか」を送る。試合が進むと番号がずれるので、次の試合では自動で取り消しになる
const sendU=()=>swallow(NET.room.presence({u:{n:cfg.name,c:cfg.slots[0].c,r:NET.rd,e:NET.ed}})),isReady=()=>!!NET.h&&NET.rd===NET.h.m+1;
function setReady(on){if(!NET.room||!NET.h||on===isReady())return;NET.rd=on?NET.h.m+1:0;sendU();if(NET.host)pubH();NET.sig='';roomUI()}
// 部屋にいる人(CPU以外)が全員そろったら、部屋主が試合を始める。最後の人の「OK」が見えるように少しだけ待つ
const allReady=()=>{if(!NET.room||!NET.host||NET.h.ph!=='lobby'||mode!=='menu'||view!=='room')return false;const s=slotsNow();return s.length>1&&s.every(x=>!x.p||x.r)};
function tryStart(){if(!allReady()){clearTimeout(NET.st);NET.st=0;return}if(!NET.st)NET.st=setTimeout(()=>{NET.st=0;if(allReady()){SND.big();hostStart()}},700)}
// 結果画面: 試合に出ていて、まだ部屋にいる人が全員OKを押すと、部屋主がキャラ選択へもどす。だれかが離れているときのため、15秒たつと部屋主だけ待たずにもどれる
// h.ok は、わくごとに 1=OK 0=まだ -1=CPUか、いなくなった人
const isOk=()=>!!NET.h&&NET.ed===NET.h.m,okNow=()=>{const L=members();return(NET.h.sl||[]).map(s=>{const p=s.p&&L.find(q=>q.peer===s.p);return!p?-1:(s.p===NET.me?isOk():int(p.presence.u.e,0,1e9)===NET.h.m)?1:0})};
const allOk=()=>!!NET.room&&NET.host&&NET.h.ph==='res'&&mode==='play'&&okNow().every(v=>v);
function setOk(on){if(!NET.room||!NET.h||NET.h.ph!=='res'||on===isOk())return;NET.ed=on?NET.h.m:0;sendU();on?SND.place():SND.ui();okUp()}
function okUp(){if(!NET.room||mode!=='play'||NET.h.ph!=='res')return;if(NET.host){pubH();if(!allOk()){clearTimeout(NET.et);NET.et=0}else if(!NET.et)NET.et=setTimeout(()=>{NET.et=0;if(allOk()){SND.big();toLobby()}},700)}netRes()}
function toLobby(){clearTimeout(NET.et);NET.et=0;NET.h.ph='lobby';pubH();menu('room')}
function leaveRoom(why){if(!NET.room)return;const r=NET.room;NET.room=null;swallow(r.leave());if(NET.ns)swallow(NET.ns.presence({open:null}));NET.host=false;$('note').hidden=true;menu('online');$('onMsg').textContent=why||'';roomList()}
function members(){const ps=NET.room.peers(),L=ps.filter(p=>p.presence&&p.presence.u),ids=L.map(p=>p.peer);NET.order=NET.order.filter(i=>ids.includes(i));const me=ps.find(p=>p.sameTab);if(me)NET.me=me.peer;
 if(NET.host&&me&&!NET.order.includes(me.peer))NET.order.unshift(me.peer);for(const i of ids)if(!NET.order.includes(i))NET.order.push(i);
 return NET.order.map(i=>L.find(p=>p.peer===i)).filter(Boolean)}
function slotsNow(){const s=members().slice(0,8).map(p=>({p:p.peer,c:int(p.presence.u.c,-1,CH.length-1),n:str(p.presence.u.n,10).trim()||'ななし',r:NET.h&&int(p.presence.u.r,0,1e9)===NET.h.m+1?1:undefined}));while(s.length<cfg.fill)s.push({p:null,c:-1,n:'CPU'});return s}
function readH(h){if(!h||typeof h!=='object')return null;const g=h.g||{};return{ph:['lobby','play','res'].includes(h.ph)?h.ph:'lobby',m:int(h.m,0,1e9),g:{stage:int(g.stage,0,ST.length-1),rule:int(g.rule,0,1),stock:int(g.stock,1,5),time:int(g.time,1,5),rate:int(g.rate,0,1),kb:num(g.kb,.5,2,1),uc:int(g.uc,0,1),lv:int(g.lv,0,2),team:int(g.team,0,3),mode:int(g.mode,0,4),vp:int(g.vp,1,30),stm:int(g.stm,1,3)},fill:int(h.fill,0,8),sl:(Array.isArray(h.sl)?h.sl:[]).slice(0,8).map(s=>({p:typeof(s&&s.p)==='string'?s.p:null,c:int(s&&s.c,-1,CH.length-1),n:str(s&&s.n,10),r:s&&s.r===1?1:undefined})),res:(Array.isArray(h.res)?h.res:[]).slice(0,8).map(x=>int(x,0,7)),rd:(Array.isArray(h.rd)?h.rd:[]).slice(0,8).map(x=>int(x,0,9999)),ok:(Array.isArray(h.ok)?h.ok:[]).slice(0,8).map(x=>int(x,-1,1))}}
function pubH(){if(!NET.host||!NET.room)return;const h=NET.h;if(h.ph==='lobby')h.sl=slotsNow();if(h.ph==='res')h.ok=okNow();else delete h.ok;h.g=rules();h.fill=cfg.fill;h.v=VER;const j=JSON.stringify(h),k=j+cfg.pub+cfg.name+members().length;if(k===NET.hs)return;NET.hs=k;swallow(NET.room.presence({h:JSON.parse(j)}));
 swallow(NET.ns.presence({open:cfg.pub?{code:NET.code,n:cfg.name,c:Math.min(8,members().length),p:h.ph==='play'?1:0}:null}))}
function onPeers(c){if(!NET.room)return;members();
 for(const p of c.left)if(!NET.gone[p.peer])NET.gone[p.peer]=setTimeout(()=>{delete NET.gone[p.peer];if(!NET.room||NET.room.peers().some(q=>q.peer===p.peer))return;if(!NET.host&&p.peer===NET.hp)leaveRoom('部屋主がいなくなったので、部屋を閉じました。');else if(NET.host&&mode==='play'){for(const f of W.fs)if(f.peer===p.peer){f.peer=null;f.nm='CPU';const q=NET.h.sl[f.i];if(q)NET.h.sl[f.i]={...q,p:null,n:'CPU'}}pubH()}},5000);
 for(const p of c.peers){const d=p.presence;if(NET.host){if(!p.sameTab&&d.i)NET.inp[p.peer]=d.i}else if(p.peer===NET.hp){const h=readH(d.h);if(h)hostSays(h,d.s)}}
 if(NET.host){pubH();okUp()}if(NET.room&&view==='room'&&mode==='menu')roomUI()}
function hostSays(h,s){const was=NET.h;NET.h=h;if(h.ph==='play'){if(h.m!==NET.m){NET.m=h.m;guestStart(h)}else if(mode==='play'&&!W.over)h.sl.forEach((q,i)=>{const f=W.fs[i];if(f&&f.hu<0&&f.nm!==q.n)f.nm=q.n})} // ぬけた人の名前を、CPUに変える
 if(h.ph==='lobby'&&mode==='play'){NET.m=-1;menu('room')}
 if(mode==='play'&&s&&s.m===h.m&&s.q!==NET.q){NET.q=s.q;NET.seen=performance.now();applySnap(s)}
 if(h.ph==='res'&&mode==='play'&&$('resD').hidden){W.order=h.res.map(i=>W.fs[i]).filter(Boolean);if(G.mode===1)W.fs.forEach((f,i)=>{f.rd=h.rd[i]}); /* 「あと○m」を、部屋主と同じ数字にする */if(W.order.length)result()}else if(h.ph==='res')okUp()}
// ---------- 部屋主 ----------
function hostStart(){NET.h.sl=slotsNow().map(s=>({...s,c:rnd(s.c),r:undefined}));NET.h.ph='play';NET.h.m++;NET.h.res=[];G={...cfg};beginMatch(world(NET.h.sl.map(s=>({c:s.c,r:s.p===NET.me?'you':'cpu',p:s.p===NET.me?null:s.p,n:s.n}))));for(const f of W.fs)if(f.peer){const i=NET.inp[f.peer];f.ln=i?i.n:0}pubH();NET.q=0;sendSnap()}
function remote(f){const i=NET.inp[f.peer];if(!i)return Z;const n=int(i.n,0,1e9);f.k=int(i.k,0,1e9);if(n!==f.ln){f.ln=n;f.nf={ax:num(i.ax,-1,1),ay:num(i.ay,-1,1),ch:num(i.c,0,1),t:16}}
 const q=f.nf;if(!q)return Z;if(--q.t<0){f.nf=null;return Z}if(f.br>0||f.frz>0||f.stun>0?f.uc>0||!(f.stun>0):f.cool||f.g<f.s.cost-.12)return Z;f.nf=null;return{fire:true,ax:q.ax,ay:q.ay,ch:q.ch}}
const bytes=o=>new TextEncoder().encode(JSON.stringify(o)).length;
// 特技の状態(スミ・羽・はずみ・逆向き・チーズなど)。何もないときは送らない
const EX=['ink','fl','bb','rv','ch','co','n','sh','hold','stk','so','slp','rf','bi','tb','tz','di','frz','pf','cl','th','tt','tk','dr','dt','dl','nd','dk','sl'],exOut=f=>{const a=EX.map(k=>f[k]);return a.some((v,i)=>i===5||i===10?0:v)?[a]:[]};
const exIn=(f,a)=>EX.forEach((k,i)=>{if((k==='hold'||k==='frz'||k==='pf'||k==='cl')&&f.hu>=0)return;f[k]=Array.isArray(a)?int(a[i],k==='co'?-1:0,800):k==='co'?-1:0});
function sendSnap(){if(!NET.room)return;const s={m:NET.h.m,q:++NET.q,t:W.t,cd:W.cd,ov:W.over,tl:W.tl,
 f:W.fs.map(f=>[r1(f.x),r1(f.y),r2(f.vx),r2(f.vy),f.on?1:0,r2(f.g),r1(f.rate),f.stock,f.ko,f.out,f.dead?1:0,f.fall,f.hc,f.k,f.hitT,f.stun,Math.min(f.uc,UC),f.inv,f.hs,...exOut(f)]),
 p:W.ps.slice(-120).map(p=>[p.id,p.o,Math.round(p.x),Math.round(p.y),r1(p.vx),r1(p.vy),p.age,...(p.st||p.sp||W.fs.find(f=>f.i===p.o)?.s.rnd||p.r!==W.fs.find(f=>f.i===p.o)?.s.pr?[Math.round(p.r),...(p.st||p.sp?[p.st||0,p.sp?1:0]:[])]:[])]),e:W.ev};
 if(G.mode)s.md=modeOutS();if(W.zn.length)s.z=W.zn.slice(-32).map(z=>[z.id,z.k,z.o,Math.round(z.x),Math.round(z.y),z.l]);
 // 1回に送れるのは4KBまで。はみ出すときは古いうんちから省く
 const room=3700-bytes(NET.h)-bytes({n:cfg.name});for(let n=bytes(s);n>room&&s.p.length;n=bytes(s))s.p.splice(0,Math.ceil((n-room)/34));if(s.z&&bytes(s)>room)delete s.z;
 swallow(NET.room.presence({s}))}
// ---------- 参加者 ----------
function guestStart(h){G={...h.g};beginMatch(world(h.sl.map(s=>({c:s.c,r:s.p===NET.me?'you':'cpu',n:s.n}))));W.guest=true;NET.le=-1;NET.hist={};NET.k=0;NET.q=0;NET.seen=performance.now()}
function applySnap(s){if(!Array.isArray(s.f)||!Array.isArray(s.p)||!Array.isArray(s.e))return;const t=int(s.t,0,1e9);if(Math.abs(t-W.t)>4)W.t=t;W.cd=int(s.cd,0,400);W.tl=int(s.tl,0,18000);if(G.mode)modeIn(s.md);const ov=int(s.ov,0,1e6);if(ov&&!W.over){W.over=1;SND.win(G.rule&&!W.tl)}
 s.f.slice(0,8).forEach((a,i)=>{const f=W.fs[i];if(!f||!Array.isArray(a))return;const x=num(a[0],-20e3,20e3),y=num(a[1],-20e3,20e3),vx=num(a[2],-40,40),vy=num(a[3],-40,40),g=num(a[5],0,10);
  f.rate=num(a[6],0,150);f.stock=int(a[7],0,99);f.ko=int(a[8],0,99);const out=int(a[9],0,700),dead=!!a[10],back=f.out&&!out;if(back)f.lt=0;if(out>20&&!f.out&&G.mode===1)f.vb=[f.x,f.y,W.t];f.out=out;f.dead=dead;f.fall=int(a[11],0,99);f.inv=int(a[17],0,300);exIn(f,a[19]);const hc=int(a[12],0,1e9),hit=hc!==f.hc;f.hc=hc;
  if(f.hu>=0){const h=NET.hist[int(a[13],0,1e9)];
   if(hit||back||out||dead){Object.assign(f,{x,y,vx,vy,g,on:null,stun:int(a[15],0,99),hs:int(a[18],0,12)});if(G.uc)f.uc=int(a[16],0,UC);f.hitT=int(a[14],0,60);NET.hist={};{const z=!back&&ballG()&&Array.isArray(a[19])?int(a[19][EX.indexOf('frz')],0,99):0;if(z){f.frz=z;f.pf=0;f.vx=f.vy=0;f.inv=30;clearInput(f.hu,true)}else if(ballG()&&W.cd>49)clearInput(f.hu,true)} /* 得点のあとの、全員の復活 */if(back){f.frz=REVD;f.pf=0;f.vx=f.vy=0;clearInput(f.hu,true)}}
   else if(h){const ex=x-h.x,ey=y-h.y,eu=vx-h.vx,ew=vy-h.vy,eg=g-h.g,q=Math.hypot(ex,ey)>90?1:.22;f.x+=ex*q;f.y+=ey*q;f.vx+=eu*q;f.vy+=ew*q;f.g=clamp(f.g+eg*q,0,f.s.gm);for(const k in NET.hist){const z=NET.hist[k];z.x+=ex*q;z.y+=ey*q;z.vx+=eu*q;z.vy+=ew*q;z.g+=eg*q}}}
  else{f.vx=vx;f.vy=vy;f.g=g;f.stun=int(a[15],0,99);f.hs=int(a[18],0,12);f.uc=G.uc?int(a[16],0,UC):1e9;f.gon=!!a[4];if(Math.abs(vx)>1)f.face=sg(vx);if(hit)f.hitT=int(a[14],0,60);if(back||Math.hypot(x-f.x,y-f.y)>160){f.x=x;f.y=y;f.ex=f.ey=0}else{f.ex=x-f.x;f.ey=y-f.y}}});
 const have=new Map(W.ps.map(p=>[p.id,p])),L=[];for(const a of s.p.slice(0,120)){if(!Array.isArray(a))continue;const id=int(a[0],0,1e9),o=int(a[1],0,7),x=num(a[2],-20e3,20e3),y=num(a[3],-20e3,20e3);let p=have.get(id);const mine=W.fs[o]&&W.fs[o].hu>=0;
  if(!p){const g=mine&&W.ps.find(q=>q.id<0&&!q.used);if(g){g.used=true;p={...g,id}}else{p={id,x,y,a:R(0,6),age:0};if(!mine)SND.fire()}}
  if(mine){p.x+=(x-p.x)*.15;p.y+=(y-p.y)*.15}else{p.x+=(x-p.x)*.5;p.y+=(y-p.y)*.5}p.o=o;p.vx=num(a[4],-40,40);p.vy=num(a[5],-40,40);p.l=1;p.age=int(a[6],0,1e5);const cs=W.fs[o]?W.fs[o].s:CH[0];p.r=cs.grow?Math.min(50,17+p.age*.5):a.length>7?num(a[7],8,90,30):cs.pr;p.b=cs.bnc;p.st=int(a[8],0,7);p.sp=int(a[9],0,1);L.push(p)}
 W.zn=(Array.isArray(s.z)?s.z:[]).slice(0,32).filter(Array.isArray).map(z=>({id:int(z[0],0,1e9),k:int(z[1],0,7),o:int(z[2],0,7),x:num(z[3],-20e3,20e3),y:num(z[4],-20e3,20e3),l:int(z[5],0,2000)}));
 W.ps=L.concat(W.ps.filter(p=>p.id<0&&!p.used&&p.age<30));
 const first=NET.le<0;for(const e of s.e.slice(0,8)){if(!Array.isArray(e))continue;const id=int(e[0],0,1e9);if(id>NET.le){NET.le=id;if(!first||t<240)(farX(num(e[2],-20e3,20e3))?(k,...a)=>EVQ(k,...a):(k,...a)=>EV[k](...a))(int(e[1],0,EV.length-1),num(e[2],-20e3,20e3),num(e[3],-20e3,20e3),int(e[4],0,7))}}if(NET.le<0)NET.le=0}
function guestStep(){W.t++;if(G.mode&&rpT()>=0){rpTick();modeGuest();moveFx();return}if(W.cd>0){W.cd--;if(W.cd%26===23&&W.cd>50&&W.cd<128)SND.cnt(Math.ceil((W.cd-50)/26));if(W.cd===49)SND.go()}moveSol();
 for(const f of W.fs){if(f.dead||f.out)continue;const hs=f.hs>0;if(hs)f.hs--;else tick(f);if(f.hu>=0){const shot=hs?false:body(f,W.cd>49||W.over||f.fin?Z:human(f.hu,f));if(G.mode)gimmick(f);if(f.x<B.l||f.x>B.r||f.y<B.t||f.y>B.b){f.x=clamp(f.x,B.l,B.r);f.y=clamp(f.y,B.t,B.b)}if(shot){NET.n++;NET.ax=r2(f.sx);NET.ay=r2(f.sy);NET.c=r2(f.bc||0)}NET.k++;NET.hist[NET.k]={x:f.x,y:f.y,vx:f.vx,vy:f.vy,g:f.g};delete NET.hist[NET.k-150]}
  else if(!hs){if(!f.gon&&!(f.frz>0||f.pf>0))f.vy+=G0*f.s.gr*(f.fl>0?.45:1);const ex=(f.ex||0)*.2,ey=(f.ey||0)*.2;f.ex=(f.ex||0)-ex;f.ey=(f.ey||0)-ey;f.x+=f.vx+ex;f.y+=f.vy+ey;f.on=f.gon?1:null;f.sq*=.9;if(f.hitT)f.hitT--;if(f.stun)f.stun--;if(f.uc)f.uc--;f.rot+=f.gon?f.vx/RAD:f.vx*(f.hitT?.05:.012);if(!f.hitT&&(!f.gon||Math.abs(f.vx)<.35)){const w=Math.round(f.rot/6.283)*6.283;f.rot+=(w-f.rot)*.09}}}
 stepZones();for(const p of W.ps)movePoo(p);W.ps=W.ps.filter(p=>p.l>0);moveFx();if(W.over)W.over++;if(W.tl>0&&W.cd<50&&!W.over&&!(W.gt>0))W.tl--;if(G.mode)modeGuest();
 if(W.t%3===0&&NET.room&&W.humans)swallow(NET.room.presence({i:{n:NET.n,ax:NET.ax,ay:NET.ay,c:NET.c||0,k:NET.k}}))}
