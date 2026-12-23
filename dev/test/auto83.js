// 反復調整: 勝率が50%に近づくよう wt と pw を少しずつ動かし、sim.js に書き戻す
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),fs=require('fs');
const src=()=>fs.readFileSync(workerData.f,'utf8')+`
;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
CH.forEach((c,i)=>{c.wt=P[i][0];c.pw=P[i][1]});
function run(cs,stage,lv){G={stage,stock:3,rate:1,lv,rule:0,kb:1,uc:1,time:2};W=world(cs.map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();return W.over?W.order[0].c:null}
const N=CH.length,w=Array(N).fill(0),n=Array(N).fill(0);for(let k=0;k<K;k++)for(let a=0;a<N;a++)for(let b=0;b<a;b++){if((a+b+k)%2!==part)continue;const q=run(k&2?[a,b]:[b,a],(k>>1)%2,1+k%2);if(q!=null){w[q]++;n[a]++;n[b]++}}
return{w,n}`;
if(!isMainThread){parentPort.postMessage(new Function('K','part','P',src())(workerData.K,workerData.part,workerData.P))}
else(async()=>{const f=process.argv[2],CH=new Function(fs.readFileSync(f,'utf8')+';return CH')();let P=CH.map(c=>[c.wt,c.pw]);const B=P.map(p=>[...p]);
 for(let it=0;it<6;it++){const K=it===5?4:2,R=await Promise.all([0,1].map(part=>new Promise(r=>new Worker(__filename,{workerData:{part,K,P,f}}).on('message',r))));const W=P.map((_,i)=>(R[0].w[i]+R[1].w[i])/(R[0].n[i]+R[1].n[i]));
  const s=[...W].sort((a,b)=>a-b);console.log(it,'min',(s[0]*100).toFixed(0),'max',(s[82]*100).toFixed(0),'sd',(100*Math.sqrt(W.reduce((t,x)=>t+(x-.5)**2,0)/83)).toFixed(1));
  if(it<5){const q0=[.55,.46,.36,.26,.2][it];P=P.map((p,i)=>{const q=i<48?q0*.4:q0;return[Math.max(B[i][0]*(i<48?.88:.78),Math.min(B[i][0]*(i<48?1.13:1.28),p[0]*(1+(.5-W[i])*q))),Math.max(B[i][1]*(i<48?.8:.6),Math.min(B[i][1]*(i<48?1.25:1.7),p[1]*(1+(.5-W[i])*q*.9)))]})}
  else fs.writeFileSync('/home/claude/t/auto.json',JSON.stringify(P.map((p,i)=>[CH[i].n,+p[0].toFixed(3),+p[1].toFixed(3),Math.round(W[i]*100)])))}})()
