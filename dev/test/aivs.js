// 新しいCPUと前のCPUを、同じキャラどうしで戦わせる: node ../t/aivs.js 前のsim.js 今のsim.js [回数] [キャラ名,…]
const fs=require('fs'),{Worker,isMainThread,workerData,parentPort}=require('worker_threads');
const body=f=>fs.readFileSync(f,'utf8');
if(isMainThread){const[o,n,K,only]=process.argv.slice(2);Promise.all([0,1].map(part=>new Promise(r=>new Worker(__filename,{workerData:{o,n,K:+K||12,part,only}}).on('message',r)))).then(R=>{const m=R[0].map((x,i)=>[x[0],Math.round(100*(x[1]+R[1][i][1])/(x[2]+R[1][i][2]))]).sort((a,b)=>a[1]-b[1]);console.log('全体',(m.reduce((t,x)=>t+x[1],0)/m.length).toFixed(1)+'%');console.log(m.map(x=>x[0]+x[1]).join(' '))})}
else{const old=body(workerData.o),i=old.indexOf('function plan(f)'),j=old.indexOf('\n// ----------',i),E='*3,-7);return Z}',k=old.indexOf(E,i)+E.length;
 const oldPlan=old.slice(i,k).replace('function plan(f)','function planOld(f)');
 parentPort.postMessage(new Function('K','part','ONLY',body(workerData.n)+';'+oldPlan+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
 const pn=plan;let who=0;plan=f=>{if(f.i===who)return pn(f);const r=planOld(f);f.ai.rec=1;return r}; /* 前のCPUには、今の think の「外へ出ない」確認をかけない */const out=[];
 const LS=CH.map((c,i)=>i).filter(i=>!ONLY||ONLY.split(',').includes(CH[i].n));for(let z=part;z<LS.length*2;z+=2){const c=LS[z>>1];let w=0,n=0;for(let g=0;g<K;g++){if(g%2!==part)continue;who=(g>>1)%2;G={stage:(g>>2)%2,stock:3,rate:1,lv:1+((g>>3)%2),rule:0,kb:1,uc:1,time:2};W=world([{c,r:'cpu'},{c,r:'cpu'}]);W.cd=0;while(!W.over&&W.t<24000)step();if(W.over){n++;if(W.order[0].i===who)w++}}out.push([CH[c].n,w,n])}return out`)(workerData.K,workerData.part,workerData.only))}
