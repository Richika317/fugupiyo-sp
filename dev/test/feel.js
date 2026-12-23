const src=require('fs').readFileSync('sim.js','utf8')+`
;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
for(const lv of[0,1,2])for(const st of[0,1]){const ko=[],lock=[],T=[];let self=0,falls=0,hits=0,uc=0,dirs={side:0,top:0,bottom:0},longest=[0,''];const oe=ev;
 for(let g=0;g<140;g++){G={stage:st,stock:3,rate:1,lv,rule:0,kb:1,uc:1,time:2};W=world([0,1].map(i=>({c:(g*5+i*11+i*g)%CH.length,r:'cpu'})));W.cd=0;const L=W.fs.map(()=>({s:0,free:99,pct:0}));
  while(!W.over&&W.t<20000){const pre=W.fs.map(f=>[f.rate,f.fall,f.x,f.y,f.by,f.uc]);step();W.fs.forEach((f,i)=>{const l=L[i];if(f.stun>0||f.hs>0){l.s++;l.free=0}else if(++l.free>8){if(l.s>20)lock.push(l.s);if(l.s>longest[0])longest=[l.s,W.fs[1-i].s.n+'→'+f.s.n];l.s=0}
   if(f.uc>pre[i][5])uc++;if(f.fall>pre[i][1]){falls++;ko.push(pre[i][0]);if(pre[i][4]<0)self++;const[x,y]=[pre[i][2],pre[i][3]];dirs[y>B.b-40?'bottom':y<B.t+40?'top':'side']++}})}T.push(W.t/60)}
 const q=(a,p)=>a.sort((x,y)=>x-y)[Math.floor(a.length*p)];console.log('lv'+lv,ST[st].n,'試合',q(T,.5).toFixed(0)+'s','KO時％ 10/50/90:',[.1,.5,.9].map(p=>q(ko,p).toFixed(0)).join('/'),'自滅',(100*self/falls).toFixed(0)+'%','動けない連続 50/90/99:',[.5,.9,.99].map(p=>(q(lock,p)/60).toFixed(1)).join('/')+'s 最長',(longest[0]/60).toFixed(1),longest[1],'方向',JSON.stringify(dirs),'ウンキャン/試合',(uc/140).toFixed(1))}`;new Function(src)()
