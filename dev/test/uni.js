// ユニコーン(または引数のキャラ)の勝率を調べる: node ../t/uni.js sim.js ユニコーン
const fs=require('fs');new Function('nm',fs.readFileSync(process.argv[2],'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const c=CH.findIndex(x=>x.n===nm);let w=0,n=0,T=0,k0=[],k1=[];const kk=knock;knock=(f,nx,ny,k,...a)=>{const r=kk(f,nx,ny,k,...a);return r};
for(let k=0;k<6;k++)for(let o=0;o<CH.length;o++){if(o===c)continue;G={stage:(o+k)%2,stock:3,rate:1,lv:1+((k>>1)+o)%2,rule:0,kb:1,uc:1,time:2};W=world((k%2?[c,o]:[o,c]).map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();if(W.over){n++;if(W.order[0].c===c)w++}}
console.log(nm,'勝率',(w/n*100).toFixed(1)+'%',n+'試合')`)(process.argv[3]||'ユニコーン');
