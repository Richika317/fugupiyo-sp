const fs=require('fs');let src=fs.readFileSync('sim.js','utf8');
const a="if(++f.hold<f.ai.hw&&!hurry)return Z;";if(!src.includes(a))throw 1;
src=src.replace(a,"if(++f.hold<f.ai.hw&&!hurry)return Z;GST.push([f.on?'地面':'空中',f.hold,Math.round(f.ai.hw),hurry?(d<150?'近い':W.ps.some(p=>p.o!==f.i&&!p.st&&Math.hypot(p.x-f.x,p.y-f.y)<150)?'うんち':'足場なし'):'予定どおり']);");
new Function(`const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}\nconst GST=[];\n`+src+`
const c=CH.findIndex(s=>s.n==='ゴリラ');for(let m=0;m<10;m++){let o;do o=Math.floor(Math.random()*CH.length);while(o===c);G={stage:m%2,rule:0,stock:3,time:2,rate:1,kb:1,uc:1,lv:2};W=world([{c,r:'cpu'},{c:o,r:'cpu'}]);W.cd=0;let t=0;while(!W.over&&t++<7200)step()}
const K={};for(const g of GST){const k=g[0]+' '+g[3];K[k]=K[k]||[0,0];K[k][0]++;K[k][1]+=g[1]}for(const k in K)console.log(k,K[k][0],'回 平均',(K[k][1]/K[k][0]).toFixed(0),'フレーム');`)();
