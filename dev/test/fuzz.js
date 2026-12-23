const src=require('fs').readFileSync('sim.js','utf8')+`
;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
let inp=()=>Z;function human(i,f){return inp(f)}
const bad={};const B_=(k,m)=>{(bad[k]=bad[k]||{n:0,ex:m}).n++};
const wild=f=>Math.random()<.3?{fire:true,ax:Math.random()*2-1,ay:Math.random()*2-1}:Z;
let maxP=0,maxBy={},frames=0;
for(let c=0;c<CH.length;c++)for(const st of[0,1])for(const rule of[0,1])for(const mode of['wild','cpu','idle','zero']){G={stage:st,stock:2,rate:c%2,lv:c%3,rule,kb:[.8,1,1.25][c%3],uc:c%2,time:1};
 inp=mode==='wild'?wild:mode==='zero'?(()=>({fire:true,ax:0,ay:0})):()=>Z;const n=mode==='cpu'?8:4;W=world(Array.from({length:n},(_,i)=>({c:i<n/2?c:(c+i*7)%CH.length,r:i<n/2&&mode!=='cpu'?'you':'cpu'})));W.cd=0;let ps0=0;const seen=new Map();
 for(let k=0;k<4200&&W.over<60;k++){frames++;try{step()}catch(e){B_('throw '+e.message,CH[c].n+' '+mode);break}
  for(const f of W.fs){for(const q of['x','y','vx','vy','g','rate','rot','stun','uc'])if(!Number.isFinite(f[q])&&!(q==='uc'))B_('NaN '+q,CH[c].n+mode);if(f.g<-1e-6||f.g>f.s.gm+1e-6)B_('gauge',f.s.n+f.g);if(!f.dead&&!f.out&&(Math.abs(f.x)>1500||Math.abs(f.y)>1500))B_('far',f.s.n);if(f.stock<0)B_('stock',f.s.n);
   if(!f.dead&&!f.out)for(const s of W.sol)if(!s.thin)if(Math.abs(f.x-s.x)<s.w-5&&f.y>s.y+8&&f.y<s.y+s.h-8){f._in=(f._in||0)+1;if(f._in>4)B_('inside stage>4f',f.s.n+' '+mode)}else f._in=0}
  maxP=Math.max(maxP,W.ps.length);const cnt={};for(const p of W.ps){cnt[p.o]=(cnt[p.o]||0)+1;if(!Number.isFinite(p.x+p.y+p.vx+p.vy+p.r))B_('poo NaN',CH[c].n);if(p.age>1500&&!seen.has(p.id)){seen.set(p.id,1);const o=W.fs.find(f=>f.i===p.o);B_('long poo '+o.s.n,Math.round(p.x)+','+Math.round(p.y)+' v'+Math.hypot(p.vx,p.vy).toFixed(1))}}
  for(const i in cnt){const n=W.fs.find(f=>f.i==i).s.n;maxBy[n]=Math.max(maxBy[n]||0,cnt[i])}}
 if(rule&&W.tl>0&&W.over===0&&mode!=='x'&&W.t>4000)B_('time not ended',W.tl)}
console.log('frames',frames,'max poos',maxP);console.log(bad);console.log(Object.entries(maxBy).sort((a,b)=>b[1]-a[1]).slice(0,8).join(' '))`;new Function(src)()
