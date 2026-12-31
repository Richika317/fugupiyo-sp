// バレーのサーブ・無敵・地面からスタート・ウンキャン、マンボウの30こ を確かめる: node serve.js
const fs=require('fs'),vm=require('vm'),D=process.argv[2]||'/home/claude/fugu3/';const SND=new Proxy({},{get:(o,k)=>k==='mute'?false:()=>{},set:()=>true});
const c=vm.createContext({SND,console,Math,performance,clearInput(){},human(){return{fire:false,ax:0,ay:0}},NET:{}});vm.runInContext(fs.readFileSync(D+'sim.js','utf8')+'\n'+fs.readFileSync(D+'modes.js','utf8').split('// ---------- 見た目')[0].replace("'use strict';",''),c);
vm.runInContext(`
const mk_=(m,cs,hu=[])=>{G={mode:m,stage:0,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:2,team:0,stm:1,vp:3};W=world(cs.map((c,i)=>({c,r:hu.includes(i)?'you':'cpu'})));};
const ix=n=>CH.findIndex(c=>c.n===n),mb=ix('マンボウ');
for(const m of[2,4]){mk_(m,[0,1,2,3]);console.log(MODEN[m],'スタート位置',W.fs.map(f=>[Math.round(f.x),Math.round(f.y+rad(f)),f.on?1:0].join('/')).join(' '),'ボール',W.bl.x,W.bl.y);while(W.cd>0)step();console.log('  GOのとき',W.fs.map(f=>Math.round(f.y+rad(f))).join(' '))}
// CPUだけのサーブ: 何秒で打つか、どちらへ行くか
{const T=[];let own=0;for(let k=0;k<40;k++){mk_(4,[0,1,2,3].map(()=>Math.floor(Math.random()*CH.length)));W.cd=0;let n=0;const s=W.bl.x<0?-1:1;while(W.bl.sv>0&&n<2000){step();n++}T.push(n);if(n>400)console.log("  おそいサーブ",n,W.fs.map(f=>f.s.n+Math.round(f.x)+","+Math.round(f.y)).join(" "),"ボール",s*250,"最後",JSON.stringify(W.bl.lt));let i=0;while(!W.gt&&i++<900&&W.bl.x*s>0&&!W.over)step();if(W.gt&&W.bl.x*s>0)own++}T.sort((a,b)=>a-b);console.log('CPUのサーブまでの時間(秒) まん中',(T[20]/60).toFixed(1),'最大',(T[39]/60).toFixed(1),'サーブで自分のコートに落とした',own,'/40')}
// 人だけのチームが打たない: 無敵か、15秒で落ちるか
{mk_(4,[0,1],[0,1]);W.cd=0;let n=0,mv=0;const y0=W.bl.y;while(W.bl.sv>0){const f=W.fs[0],r0=f.rate;if(n===200){const p=spawnPoo(W.fs[1],0,3);p.x=f.x-50;p.y=f.y;p.vx=6;p.vy=0}step();if(W.bl.sv>0&&W.bl.y!==y0)mv=1;if(f.rate>r0)console.log('無敵なのに当たった')}n=0;while(!W.gt&&n++<2000)step();console.log('だれも打たない: 落ちて点になる',W.gt>0,W.sc+'','止まっていた',!mv,'無敵が終わる',W.fs.every(f=>!f.inv))}
{mk_(4,[0,1],[0,1]);W.cd=0;for(let i=0;i<30;i++)step();console.log('待っている間の無敵',W.fs.map(f=>f.inv).join());const f=W.fs[0];console.log('ウンキャンの待ち(フレーム) バレー',ucT(f),'対戦',(G.mode=0,ucT(f)));G.mode=4}
// マンボウ
{mk_(2,[mb,1,2,3],[0,1,2,3]);W.cd=0;for(let i=0;i<5;i++)step();const f=W.fs[0];f.y=B.b+50;step();{const V=W.ps.filter(p=>p.o===f.i).map(p=>Math.hypot(p.vx,p.vy));console.log('サッカーで場外: うんち',V.length,'こ 速さ',Math.min(...V).toFixed(1),'〜',Math.max(...V).toFixed(1))}}
for(const top of[0,1]){mk_(1,[mb,1,2,3],[0,1,2,3]);W.cd=0;for(let i=0;i<5;i++)step();const f=W.fs[0];f.rk=1;f.x=3000;f.y=top?B.t-5:B.b+5;step();const L=W.ps.filter(p=>p.o===f.i),n=L.length,x=L.map(p=>p.x);for(let i=0;i<100;i++)step();const v=W.ps.filter(p=>p.o===f.i&&p.y>B.t&&p.y<B.b).length;for(let i=0;i<560;i++)step();console.log('レースで場外('+(top?'上':'下')+'): うんち',n,'こ',Math.round(Math.min(...x)),'100フレーム後も画面に',v,'11秒後',W.ps.filter(p=>p.o===f.i).length)}
{mk_(4,[mb,1],[0,1]);W.cd=0;W.bl.sv=0;const f=W.fs[0];f.y=B.b+50;f.x=(W.tm[f.i]?1:-1)*900;step();console.log('バレーで場外: うんち',W.ps.filter(p=>p.o===f.i).length,'こ もどるまで',f.out)}
{mk_(4,[mb,1],[0,1]);W.cd=0;W.bl.sv=0;let L=[],n=0;for(let i=0;i<1900;i++){W.bl.x=300;W.bl.y=-500;W.bl.vx=W.bl.vy=0;const a=W.ps.length;step();if(W.ps.length>a+20)L.push((i/60).toFixed(1));n=Math.max(n,W.ps.length)}console.log('バレーのマンボウ: 30こ出た時(秒)',L.join(' '),'いちばん多いとき',n)}
`,c);
