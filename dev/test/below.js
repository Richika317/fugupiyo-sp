// 台の下・横の下からの復帰: node ../t/below.js sim.js [名前,…]  いろいろな場所とゲージから落として、もどれた割合を出す
const fs=require('fs');const [file,names]=process.argv.slice(2);
new Function('names',fs.readFileSync(file,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
let bump=0,T=0,O=0;const out=[];const L=names?names.split(',').map(n=>CH.findIndex(x=>x.n===n)):CH.map((_,i)=>i);
for(const c of L){let ok=0,n=0,bp=0;for(let st=0;st<2;st++)for(const sd of[-1,1])for(const dx of[-250,-120,-40,30,90,180])for(const y of[130,190,250])for(const g of[2.05,3.05]){
 G={stage:st,stock:3,rate:1,lv:2,rule:0,kb:1,uc:1,time:2};W=world([c,0].map(c=>({c,r:'cpu'})));W.cd=0;const[f,o]=W.fs;const w=W.sol[0].w;f.x=sd*(w+dx);f.y=y;f.vx=0;f.vy=0;f.on=null;f.inv=0;f.land=0;f.g=Math.min(f.s.gm,g);f.frz=f.pf=0;o.x=-sd*200;
 let r=0,b=0;for(let t=0;t<500;t++){o.x=-sd*300;o.y=-900;o.vx=o.vy=0;o.inv=99;o.g=0;const vy=f.vy;step();if(vy<-2&&f.vy>=0&&f.y>95&&Math.abs(f.x)<w+30&&!f.br)b=1;if(f.dead||f.out||f.stock<3)break;if(f.on||f.y<-60){r=1;break}}
 n++;ok+=r;if(!r&&b)bp++}T+=n;O+=ok;bump+=bp;out.push([CH[c].n,Math.round(ok/n*100),bp])}
out.sort((a,b)=>a[1]-b[1]);console.log('もどれた',(O/T*100).toFixed(1)+'%','台に当たって落ちた',bump,'/',T);console.log(out.slice(0,45).map(x=>x[0]+x[1]+'('+x[2]+')').join(' '))`)(names);
