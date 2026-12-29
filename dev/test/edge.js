// 台の下で飛びつづける相手(サイ)を、15秒以内に落とせるか: node ../t/edge.js sim.js
// 出るもの: 落とせた割合、自分が落ちた割合(もどるのが得意なキャラ / 苦手なキャラ)
const fs=require('fs');new Function(fs.readFileSync(process.argv[2],'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
const R_={};const e=CH.findIndex(x=>x.n==='サイ');CH.forEach((s,c)=>{const g=tac(s).rn>1?'苦手':'得意',r=R_[g]??={n:0,ko:0,me:0};for(let k=0;k<6;k++){G={stage:k%2,stock:3,rate:1,lv:2,rule:0,kb:1,uc:1,time:2};W=world([c,e].map(c=>({c,r:'cpu'})));W.cd=0;const[f,o]=W.fs,sd=k%3?1:-1;f.frz=f.pf=o.frz=o.pf=0;f.inv=o.inv=0;f.land=o.land=0;f.x=sd*150;f.y=-RAD;o.x=sd*(W.sol[0].w+60);o.y=[130,220,290][k%3];o.vy=0;o.rate=90;r.n++;
for(let t=0;t<900;t++){if(o.y>270&&!o.stun&&o.stock===3&&!o.out){o.vy=-5.6;o.vx=(sd*(W.sol[0].w+60)-o.x)/80}o.g=0;step();if(o.stock<3){r.ko++;break}if(f.stock<3){r.me++;break}if(o.on)break}}});
for(const g in R_)console.log(g,'落とせた',Math.round(R_[g].ko/R_[g].n*100)+'%','自分が落ちた',Math.round(R_[g].me/R_[g].n*100)+'%',R_[g].n)`)()
