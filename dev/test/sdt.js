// 自滅のようすを見る: node ../t/sdt.js sim.js 名前 [何回分=4]  → 地面をはなれてから落ちるまでの、撃った場所とゲージ
const fs=require('fs');const [file,name,N]=process.argv.slice(2);
new Function('name','N',fs.readFileSync(file,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const k0=knock,g0=graze,m0_=miss,s0_=shoot;let me=null,log=[],shown=0;
knock=function(f,...a){f._lh=W.t;if(f===me)log.push('HIT');return k0(f,...a)};graze=function(f,...a){f._lh=W.t;return g0(f,...a)};
shoot=function(f,c){if(f===me)log.push(Math.round(f.x)+','+Math.round(f.y)+' v'+f.vx.toFixed(1)+','+f.vy.toFixed(1)+' g'+f.g.toFixed(1)+' →'+(-c.ax).toFixed(1)+','+(-c.ay).toFixed(1));return s0_(f,c)};
miss=function(f){if(f===me&&!(W.t-(f._lh??-1e9)<150)&&shown<N){shown++;console.log('--- 落ちた',Math.round(f.x)+','+Math.round(f.y),'st'+G.stage,'相手',W.fs.find(o=>o!==f).s.n,'\\n '+log.slice(-9).join('\\n '))}return m0_(f)};
const c=CH.findIndex(x=>x.n===name);for(let k=0;k<12&&shown<N;k++){const o=(c*7+k*9+3)%CH.length;G={stage:k%2,stock:3,rate:1,lv:2,rule:0,kb:1,uc:1,time:2};W=world([c,o].map(c=>({c,r:'cpu'})));me=W.fs[0];W.cd=0;log=[];while(!W.over&&W.t<20000){if(me.on&&log[log.length-1]!=='G')log.push('G');step()}}`)(name,+N||4);
