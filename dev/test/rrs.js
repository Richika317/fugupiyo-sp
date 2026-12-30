const {Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const src=file=>require('fs').readFileSync(file,'utf8')+`
;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
function run(cs,stage,lv){G={stage,stock:3,rate:1,lv,rule:0,kb:1,uc:1,time:2};W=world(cs.map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();return W.over?W.order[0].c:null}
const N=CH.length,w=[0,1,2].map(()=>Array(N).fill(0)),n=[0,1,2].map(()=>Array(N).fill(0));for(let k=0;k<K;k++)for(let a=0;a<N;a++)for(let b=0;b<a;b++){if((a+b+k)%2!==part)continue;const lv=1+((a+b)>>1)%2,q=run((a*7+b)%3?[a,b]:[b,a],+(process.env.S||0),lv);if(q!=null){w[lv][q]++;n[lv][a]++;n[lv][b]++}}
return{w,n,names:CH.map(c=>c.n+' '+c.t)}`;
if(isMainThread){const K=+process.argv[3]||8;Promise.all([0,1].map(part=>new Promise(r=>new Worker(__filename,{workerData:{part,K,f:process.argv[2]}}).on('message',r)))).then(R=>{const N=R[0].names.length,rows=[];for(let i=0;i<N;i++){const s=l=>{const a=R.reduce((t,x)=>t+x.w[l][i],0),b=R.reduce((t,x)=>t+x.n[l][i],0);return[a,b]};const[a,b]=s(1),[c,d]=s(2);rows.push([R[0].names[i],Math.round(100*(a+c)/(b+d)),Math.round(100*a/b),Math.round(100*c/d)])}rows.sort((x,y)=>y[1]-x[1]);console.log(rows.map(r=>r.join(' ')).join('\n'))})}
else{const f=new Function('K','part',src(workerData.f));parentPort.postMessage(f(workerData.K,workerData.part))}
