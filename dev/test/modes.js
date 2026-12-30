// レース(1)、サッカー(2)、バトロワ(3)をCPUだけで最後まで動かす。使い方: node modes.js [1|2] [コース] [試合の数] [CPUの強さ]
const fs=require('fs'),vm=require('vm'),D='/home/claude/fugu3/';const SND=new Proxy({},{get:(o,k)=>k==='mute'?false:()=>{},set:()=>true});
const c=vm.createContext({SND,console,Math,performance,clearInput(){},human(){return Z},NET:{}});vm.runInContext(fs.readFileSync(D+'sim.js','utf8')+'\n'+fs.readFileSync(D+'modes.js','utf8').split('// ---------- 見た目')[0].replace("'use strict';",''),c);
const[M,S,N,L]=[2,3,4,5].map((i,k)=>+(process.argv[i]??[1,0,4,1][k]));c.M=M;c.S=S;c.N=N;c.L=L;
vm.runInContext(`
const all={};for(let n=0;n<N;n++){G={mode:M,stage:S,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:L,team:0,stm:1};const cs=[...Array(8)].map((_,i)=>globalThis.CS?CS[(n*8+i)%CS.length]:Math.floor(Math.random()*CH.length));W=world(cs.map(c=>({c,r:'cpu'})));let t0=Date.now(),mx=0;
 while(!W.over&&W.t<40000){const a=performance.now();step();mx=Math.max(mx,performance.now()-a);for(const f of W.fs)if(!isFinite(f.x+f.y+f.vx))throw new Error('NaN '+f.s.n);if(W.bl&&!isFinite(W.bl.x))throw new Error('ball NaN');if(W.bl&&(Math.abs(W.bl.x)>GX+GD+10||W.bl.y>60||W.bl.y<-900))console.log('ボールが外へ',W.bl.x,W.bl.y)}
 const ms=(Date.now()-t0)/W.t;if(M===1)console.log('時間',(W.rt/60).toFixed(0)+'秒','平均ms',ms.toFixed(2),'最大',mx.toFixed(0),W.order.map(f=>f.s.n+(f.fin?(f.fin/60).toFixed(0)+'s':'x'+Math.round(f.x))+'/落'+f.fall).join(' '));
 else if(M===3)console.log((W.rt/60).toFixed(0)+'秒','平均ms',ms.toFixed(2),'最大',mx.toFixed(0),W.order.map(f=>f.s.n+f.ko).join(' '));else console.log('点',W.sc.join('-'),'延長',W.gd,'平均ms',ms.toFixed(2),'最大',mx.toFixed(0),W.order.map(f=>TEAMN[W.tm[f.i]]+f.s.n+f.ko+"落"+f.fall).join(' '))}`,c);
