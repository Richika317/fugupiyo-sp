// サルコスクス: 20こまで食べると大きくなる、うんちも同じ割合で大きい、21こ目は食べられずに当たる: node sarco.js [sim.js]
const fs=require('fs');const src=fs.readFileSync(process.argv[2]||'/home/claude/fugu3/sim.js','utf8');
new Function(src+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const S=CH.findIndex(c=>c.n==='サルコスクス');G={mode:0,stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:1,team:0};W=world([{c:S,r:'cpu'},{c:0,r:'cpu'}]);W.cd=0;think=()=>Z;const[a,b]=W.fs;b.x=-500;
const step_=n=>{for(let i=0;i<n;i++){a.x=0;a.face=-1;a.gu=Math.min(a.gu||0,30);step()}};step_(60);
const size=()=>{a.g=a.s.gm;a.cool=0;const n=W.ps.length;shoot(a,{ax:1,ay:0});const p=W.ps[W.ps.length-1];const r=p.r;p.l=0;a.vx=a.vy=0;return r};
const L=[[a.n,a.sz.toFixed(2),size()]];let hit=0;for(let k=1;k<=22;k++){a.gu=0;a.inv=0;a.stun=0;const r0=a.rate,n0=a.n;const p=spawnPoo(b,0,1);p.x=a.x-rad(a)-40;p.y=a.y;p.vx=9;p.vy=0;step_(20);if(a.rate>r0)hit++;if(k%5===0||k>20){step_(60);L.push([a.n,a.sz.toFixed(2),size(),'ダメージ'+(a.rate-r0).toFixed(0)])}a.rate=0;a.x=0;a.y=-27*a.sz;a.vx=a.vy=0}
console.log(L.map(l=>l.join(' ')).join(' | '));console.log(a.n===20&&hit===2?'OK':'NG','食べた数',a.n,'当たった数',hit)`)();
