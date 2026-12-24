// 1対1の全組み合わせを測る(相性表): node ../t/match.js sim.js 出力.json [1組の試合数(8の倍数)] [組のリスト.json]
// 左右 × 終点/戦場 × ふつう/つよい の8通りを同じ回数ずつ。途中経過も出力に保存し、続きから再開できる
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),fs=require('fs');
const src=f=>fs.readFileSync(f,'utf8')+`;const SND=new Proxy({},{get:()=>()=>{},set:()=>true});function clearInput(){}
burst=()=>{};moveFx=()=>{W.fx.length=0}; // 見た目だけの処理をはぶく
return{CH,run(a,b,g){G={stage:(g>>1)%2,stock:3,rate:1,lv:1+((g>>2)%2),rule:0,kb:1,uc:1,time:2};W=world((g&1?[b,a]:[a,b]).map(c=>({c,r:'cpu'})));W.cd=0;while(!W.over&&W.t<24000)step();return W.over?W.order[0].c===a?1:0:-1}}`;
if(isMainThread){const[f,out,K0,list]=process.argv.slice(2),K=+K0||8,CH=new Function(src(f))().CH,N=CH.length;
 let P=[];if(list)P=JSON.parse(fs.readFileSync(list));else for(let a=0;a<N;a++)for(let b=0;b<a;b++)P.push([a,b]);
 let D={names:CH.map(c=>c.n),r:{}};if(fs.existsSync(out))D=JSON.parse(fs.readFileSync(out));
 P=P.filter(([a,b])=>!((D.r[a+','+b]||[0,0])[1]>=K));let i=0,live=2,t=Date.now();
 const save=()=>fs.writeFileSync(out,JSON.stringify(D));
 for(let w=0;w<2;w++){const W=new Worker(__filename,{workerData:{f}}),next=()=>{if(i<P.length)W.postMessage([P[i++],K]);else{W.terminate();if(!--live){save();console.log('終わり',P.length+'組',((Date.now()-t)/1000).toFixed(0)+'秒')}}};
  W.on('message',([k,x])=>{D.r[k]=x;if(Date.now()-(save.t||0)>15000){save();save.t=Date.now()}next()});next()}}
else{const g=new Function(src(workerData.f))();parentPort.on('message',([[a,b],K])=>{let w=0,n=0;for(let k=0;k<K;k++){const r=g.run(a,b,k);if(r>=0){n++;w+=r}}parentPort.postMessage([a+','+b,[w,n]])})}
