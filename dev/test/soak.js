// バグさがし: 全キャラ × 全モード × 全コース × いろいろな人数・チーム分けを、CPUと「めちゃくちゃに押す人」で動かす。node ../t/soak.js [モード,…] [回数の倍率]
const fs=require('fs'),vm=require('vm'),D='/home/claude/fugu3/';const SND=new Proxy({},{get:(o,k)=>k==='mute'?false:()=>{},set:()=>true});
const c=vm.createContext({SND,console,Math,performance,clearInput(){},NET:{},document:{}});vm.runInContext(fs.readFileSync(D+'sim.js','utf8')+'\n'+fs.readFileSync(D+'modes.js','utf8').split('// ---------- 見た目')[0].replace("'use strict';",''),c);
c.MS=(process.argv[2]||'0,1,2,3,4').split(',').map(Number);c.K=+(process.argv[3]||1);
vm.runInContext(`human=(i,f)=>{const r=Math.random();const n=Math.random()*6.283;return r<.06?{fire:true,ax:Math.cos(n),ay:Math.sin(n),ch:Math.random()}:r<.1?{hold:true,ax:Math.cos(n),ay:Math.sin(n),ch:Math.random()}:Z};
const E={},note=(k,m)=>{(E[k]=E[k]||[0,m])[0]++};let games=0;
for(const M of MS)for(let n=0;n<Math.ceil(24*K);n++){const N=[8,8,2,3,5,8][n%6],o=n*8;G={mode:M,stage:n%2,rule:M?0:n%3===2?1:0,stock:2,time:1,rate:n%5?1:0,kb:[1,.8,1.25][n%3],uc:n%4?1:0,lv:n%3,team:M?0:[0,0,1,2,3][n%5],stm:1+n%3,vp:3};const hum=n%4===1?2:0;
 const cs=[...Array(N)].map((_,i)=>({c:(o+i)%CH.length,r:i<hum?'you':'cpu'}));let tag='モード'+M+' 面'+G.stage+' '+N+'匹 組'+G.stm;
 try{W=world(cs);W.fs.forEach((f,i)=>{if(i<hum)f.hu=i});if(hum)W.party=n%8===5;games++;let slow=0,endT=0,ga=0;
  const lim=M===1?17500:M===0?40000:30000;while(W.t<lim){const a=performance.now();step();if(performance.now()-a>25)slow++;if(rpT()>=0){const u=rpSwap;}
   for(const f of W.fs){if(![f.x,f.y,f.vx,f.vy,f.rate,f.g,f.rot,f.sz].every(Number.isFinite))throw new Error('数がこわれた '+f.s.n+' '+JSON.stringify([f.x,f.y,f.vx,f.vy,f.rate,f.g]));
    if(f.g<-.01||f.g>f.s.gm+.01)note('ゲージ範囲外 '+f.s.n+' '+tag,f.g);if(!f.dead&&!f.out&&!W.over&&(f.x<B.l-60||f.x>B.r+60||f.y>B.b+60)&&!(f.frz>0))note('外にいるのに残っている '+f.s.n+' '+tag,[f.x|0,f.y|0,f.inv].join());
    if(M===4&&!f.out&&!(f.frz>0)&&(W.tm[f.i]?f.x<0:f.x>0))note('ネットをこえた '+f.s.n,f.x|0);if(M===3&&!f.dead){const q=brBox();if(f.x<q.l-40||f.x>q.r+40||f.y<q.t-40||f.y>q.b+40)note('枠の外 '+f.s.n+' 面'+G.stage,[f.x|0,f.y|0,q.l|0,q.t|0,W.rt].join())}}
   if(W.bl){const b=W.bl;if(!Number.isFinite(b.x+b.y+b.vx+b.vy))throw new Error('ボール NaN');if(Math.abs(b.x)>(M===2?GX+GD:VX)+5||b.y>5||b.y<-1000)note('ボールが外 '+tag,[b.x|0,b.y|0].join())}
   if(W.ps.length>420)note('うんち多すぎ '+tag,W.ps.length);if(W.over&&++endT>90)break}
  if(slow>3)note('重いフレーム '+tag,slow);if(!W.over)note('終わらない '+tag,W.t);else{if(!W.order||W.order.length!==W.fs.length||new Set(W.order).size!==W.fs.length)note('順位の数がおかしい '+tag,W.order&&W.order.length);if((M===2||M===4)&&W.fs.reduce((q,f)=>q+f.ko,0)>W.sc[0]+W.sc[1])note('得点の合計 '+tag,'')}}
 catch(e){note('エラー '+tag+' '+cs.map(q=>CH[q.c].n).join(),e.stack.split('\\n').slice(0,3).join(' | '))}}
console.log('試合',games);for(const k in E)console.log(E[k][0]+'回',k,'例',E[k][1]);if(!Object.keys(E).length)console.log('問題なし')`,c);
